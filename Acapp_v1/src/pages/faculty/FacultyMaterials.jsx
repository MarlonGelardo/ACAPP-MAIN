import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { useConfirm } from '../../components/useConfirm';
import { deleteMaterial, downloadMaterial, getFacultyMaterials, uploadMaterial } from '../../services/materialService';
import { getFacultySubjects } from '../../services/subjectService';
import { confirmDiscardChanges } from '../../utils/confirmations';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILES = '.pdf,.doc,.docx,.ppt,.pptx';

function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function FacultyMaterials() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const fileInput = useRef(null);
  const [subjects, setSubjects] = useState([]);
  const [materials, setMaterials] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ subjectId: '', title: '', kind: 'Module' });
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyMaterialId, setBusyMaterialId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const approvedSubjects = useMemo(
    () => subjects.filter(subject => subject.status === 'Approved'),
    [subjects],
  );

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const [subjectResult, materialResult] = await Promise.allSettled([
        getFacultySubjects(),
        getFacultyMaterials(),
      ]);
      if (!active) return;

      const errors = [];
      if (subjectResult.status === 'fulfilled') {
        setSubjects(subjectResult.value);
      } else {
        errors.push(`Subjects could not be loaded: ${subjectResult.reason.message}`);
      }
      if (materialResult.status === 'fulfilled') {
        setMaterials(materialResult.value);
      } else {
        errors.push(`Modules and documents could not be loaded: ${materialResult.reason.message}`);
      }
      setError(errors.join(' '));
      setLoading(false);
    };

    refresh();
    const intervalId = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  function openForm() {
    setForm({
      subjectId: approvedSubjects.length ? String(approvedSubjects[0].id) : '',
      title: '',
      kind: 'Module',
    });
    setFile(null);
    setError('');
    setFeedback('');
    if (fileInput.current) fileInput.current.value = '';
    setShowForm(true);
  }

  function isFormDirty() {
    const initialSubjectId = approvedSubjects.length ? String(approvedSubjects[0].id) : '';
    return form.subjectId !== initialSubjectId
      || form.title !== ''
      || form.kind !== 'Module'
      || file !== null;
  }

  async function cancelForm() {
    if (!await confirmDiscardChanges(isFormDirty(), confirm)) return;
    setShowForm(false);
    setForm({ subjectId: '', title: '', kind: 'Module' });
    setFile(null);
    setError('');
    if (fileInput.current) fileInput.current.value = '';
  }

  async function navigateToDashboard() {
    if (await confirmDiscardChanges(showForm && isFormDirty(), confirm)) navigate('/faculty');
  }

  function handleFileChange(event) {
    const selectedFile = event.target.files?.[0] || null;
    setError('');
    setFile(selectedFile);
    if (!selectedFile) return;
    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      event.target.value = '';
      setError('Files must be 10 MB or smaller.');
      return;
    }
    setForm(current => ({
      ...current,
      title: current.title || selectedFile.name.replace(/\.[^.]+$/, ''),
    }));
  }

  async function handleUpload(event) {
    event.preventDefault();
    setError('');
    setFeedback('');
    if (!form.subjectId || !form.title.trim() || !file) {
      setError('Choose an approved subject, enter a title, and select a file.');
      return;
    }
    const confirmed = await confirm({
      title: 'Share learning material?',
      message: `Upload "${form.title.trim()}" for students in the selected subject?`,
      confirmLabel: 'Upload material',
    });
    if (!confirmed) return;
    const data = new FormData();
    data.append('subjectId', form.subjectId);
    data.append('title', form.title.trim());
    data.append('kind', form.kind);
    data.append('file', file);

    setSaving(true);
    try {
      const created = await uploadMaterial(data);
      setMaterials(current => [created, ...current]);
      setFeedback(`${created.kind} uploaded and shared with enrolled students.`);
      setShowForm(false);
      setForm({ subjectId: '', title: '', kind: 'Module' });
      setFile(null);
      if (fileInput.current) fileInput.current.value = '';
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDownload(material) {
    setBusyMaterialId(material.id);
    setError('');
    try {
      await downloadMaterial(material);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyMaterialId(null);
    }
  }

  async function handleDelete(material) {
    const confirmed = await confirm({
      title: 'Delete material?',
      message: `Delete "${material.title}" from ${material.subjectCode}?`,
      confirmLabel: 'Delete material',
      confirmVariant: 'danger',
    });
    if (!confirmed) return;
    setBusyMaterialId(material.id);
    setError('');
    try {
      await deleteMaterial(material.id);
      setMaterials(current => current.filter(item => item.id !== material.id));
      setFeedback('Material deleted.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyMaterialId(null);
    }
  }

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

        /* ===============================
           Base Variables & Layout
           =============================== */
        .fac-mat-page {
          --mat-bg: #f8fafc;
          --mat-surface: #ffffff;
          --mat-text-main: #0f172a;
          --mat-text-muted: #64748b;
          --mat-border: #e2e8f0;
          --mat-primary: #3b82f6;
          --mat-primary-hover: #2563eb;
          --mat-danger: #ef4444;
          --mat-danger-bg: #fef2f2;
          --mat-success: #10b981;
          --mat-success-bg: #ecfdf5;
          --mat-radius: 16px;
          --mat-radius-sm: 10px;
          --mat-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
          --mat-shadow-md: 0 4px 12px rgba(15, 23, 42, 0.06);
          --mat-shadow-hover: 0 12px 24px -8px rgba(15, 23, 42, 0.12);
          --mat-transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

          background-color: var(--mat-bg);
          min-height: 100vh;
          padding: 16px 16px 0;
          font-family: 'Montserrat', sans-serif;
          animation: matFadeIn 0.4s ease-out both;
        }

        /* ===============================
           Typography Helpers
           =============================== */
        .fac-mat-header-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 32px;
          letter-spacing: 1px;
          line-height: 1;
          flex: 1;
          margin: 0;
          color: var(--mat-text-main);
        }
        
        .fac-mat-form-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 28px;
          letter-spacing: 1px;
          margin: 0 0 20px;
          color: var(--mat-text-main);
        }

        .fac-mat-section-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 24px;
          letter-spacing: 1px;
          margin: 0;
          color: var(--mat-text-main);
        }

        .fac-mat-card-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 20px;
          letter-spacing: 0.5px;
          line-height: 1.1;
          margin: 0;
          color: var(--mat-text-main);
          overflow-wrap: anywhere;
        }

        /* ===============================
           Top Bar & Navigation
           =============================== */
        .fac-mat-topbar {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }
        .fac-mat-icon-btn {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border: 1px solid var(--mat-border);
          border-radius: 50%;
          background: var(--mat-surface);
          color: var(--mat-text-main);
          cursor: pointer;
          box-shadow: var(--mat-shadow-sm);
          transition: var(--mat-transition);
        }
        .fac-mat-icon-btn:hover {
          background: #f1f5f9;
          transform: translateX(-2px);
        }
        .fac-mat-icon-btn:active {
          transform: scale(0.95);
        }
        .fac-mat-add-btn {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border: none;
          border-radius: 12px;
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: #ffffff;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3), inset 0 2px 0 rgba(255,255,255,0.2);
          transition: var(--mat-transition);
        }
        .fac-mat-add-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4), inset 0 2px 0 rgba(255,255,255,0.2);
        }
        .fac-mat-add-btn:active:not(:disabled) {
          transform: translateY(1px) scale(0.96);
        }
        .fac-mat-add-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          box-shadow: none;
          background: #94a3b8;
        }
        .fac-mat-subtitle {
          margin: 0 0 20px;
          color: var(--mat-text-muted);
          font-size: 13px;
          font-weight: 500;
          line-height: 1.5;
        }

        /* ===============================
           Forms
           =============================== */
        .fac-mat-form-card {
          background: var(--mat-surface);
          border-radius: var(--mat-radius);
          padding: 24px;
          box-shadow: var(--mat-shadow-md);
          border: 1px solid var(--mat-border);
          margin-bottom: 20px;
          animation: matSlideUp 0.3s ease-out both;
        }
        .fac-mat-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 16px;
        }
        .fac-mat-field > span {
          color: #475569;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .fac-mat-input {
          width: 100%;
          box-sizing: border-box;
          padding: 14px 16px;
          border: 1px solid var(--mat-border);
          border-radius: var(--mat-radius-sm);
          background: #f8fafc;
          color: var(--mat-text-main);
          font-family: inherit;
          font-size: 14px;
          transition: var(--mat-transition);
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
          appearance: none;
        }
        .fac-mat-input:focus {
          outline: none;
          background: #ffffff;
          border-color: var(--mat-primary);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
        }
        
        /* Custom File Upload Zone */
        .fac-mat-file-zone {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px 16px;
          border: 2px dashed var(--mat-border);
          border-radius: var(--mat-radius-sm);
          background: #f8fafc;
          text-align: center;
          transition: var(--mat-transition);
          cursor: pointer;
        }
        .fac-mat-file-zone:hover {
          border-color: var(--mat-primary);
          background: #eff6ff;
        }
        .fac-mat-file-zone input[type="file"] {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          opacity: 0;
          cursor: pointer;
        }
        .fac-mat-file-zone svg {
          color: #64748b;
          margin-bottom: 8px;
          transition: var(--mat-transition);
        }
        .fac-mat-file-zone:hover svg {
          color: var(--mat-primary);
          transform: translateY(-2px);
        }
        .fac-mat-file-text {
          color: var(--mat-text-main);
          font-size: 13px;
          font-weight: 600;
        }
        .fac-mat-file-hint {
          color: var(--mat-text-muted);
          font-size: 11px;
          font-weight: 500;
          margin-top: 4px;
        }

        .fac-mat-form-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 24px;
        }
        .fac-mat-btn-primary,
        .fac-mat-btn-secondary {
          width: 100%;
          padding: 15px;
          border-radius: var(--mat-radius-sm);
          font-family: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: var(--mat-transition);
          text-align: center;
        }
        .fac-mat-btn-primary {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: #ffffff;
          border: none;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3), inset 0 2px 0 rgba(255,255,255,0.2);
        }
        .fac-mat-btn-primary:hover:not(:disabled) {
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4);
        }
        .fac-mat-btn-primary:active:not(:disabled) {
          transform: translateY(1px) scale(0.98);
        }
        .fac-mat-btn-primary:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .fac-mat-btn-secondary {
          background: #ffffff;
          color: var(--mat-primary);
          border: 1px solid var(--mat-border);
          box-shadow: var(--mat-shadow-sm);
        }
        .fac-mat-btn-secondary:hover:not(:disabled) {
          background: #f8fafc;
          border-color: #cbd5e1;
        }
        .fac-mat-btn-secondary:active:not(:disabled) {
          transform: scale(0.98);
        }

        /* ===============================
           Material Cards (List)
           =============================== */
        .fac-mat-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          padding: 0 4px;
        }
        .fac-mat-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 24px;
          height: 24px;
          padding: 0 8px;
          border-radius: 8px;
          background: #e2e8f0;
          color: #475569;
          font-family: 'Montserrat', sans-serif;
          font-size: 11px;
          font-weight: 700;
        }

        .fac-mat-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .fac-mat-card {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          background: linear-gradient(145deg, #ffffff 0%, #fcfdfe 100%);
          border: 1px solid var(--mat-border);
          border-radius: var(--mat-radius);
          padding: 20px;
          box-shadow: var(--mat-shadow-md);
          transition: var(--mat-transition);
          position: relative;
          overflow: hidden;
        }
        .fac-mat-card::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 4px;
          background: linear-gradient(to bottom, #60a5fa, #2563eb);
          opacity: 0;
          transition: opacity 0.2s ease;
        }
        .fac-mat-card:hover {
          transform: translateY(-3px);
          box-shadow: var(--mat-shadow-hover);
          border-color: #cbd5e1;
        }
        .fac-mat-card:hover::before {
          opacity: 1;
        }

        .fac-mat-icon-box {
          display: grid;
          place-items: center;
          width: 46px;
          height: 46px;
          flex-shrink: 0;
          border-radius: 14px;
          background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
          color: #2563eb;
          box-shadow: inset 0 1px 2px rgba(255,255,255,0.8);
        }
        
        .fac-mat-info {
          flex: 1;
          min-width: 0;
        }
        .fac-mat-card-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 8px;
        }
        .fac-mat-badge {
          padding: 3px 8px;
          border-radius: 6px;
          background: #eff6ff;
          color: #2563eb;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          flex-shrink: 0;
        }
        
        .fac-mat-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          color: var(--mat-text-muted);
          font-size: 12px;
          font-weight: 500;
          margin-bottom: 4px;
        }
        .fac-mat-subject-pill {
          padding: 2px 8px;
          border-radius: 6px;
          background: #f1f5f9;
          color: #475569;
          font-weight: 700;
          font-size: 11px;
          border: 1px solid #e2e8f0;
        }
        .fac-mat-dot {
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #cbd5e1;
        }

        .fac-mat-actions {
          display: flex;
          gap: 12px;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px dashed var(--mat-border);
        }
        .fac-mat-btn-action {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: 8px;
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: var(--mat-transition);
          flex: 1;
          justify-content: center;
        }
        .fac-mat-btn-action.is-download {
          background: #eff6ff;
          color: #2563eb;
          border: 1px solid #bfdbfe;
        }
        .fac-mat-btn-action.is-download:hover:not(:disabled) {
          background: #dbeafe;
          border-color: #93c5fd;
        }
        .fac-mat-btn-action.is-delete {
          background: #ffffff;
          color: #ef4444;
          border: 1px solid #fecaca;
        }
        .fac-mat-btn-action.is-delete:hover:not(:disabled) {
          background: #fef2f2;
        }
        .fac-mat-btn-action:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        /* ===============================
           Empty States & Alerts
           =============================== */
        .fac-mat-alert {
          padding: 14px 16px;
          border-radius: var(--mat-radius-sm);
          font-size: 13px;
          font-weight: 500;
          line-height: 1.5;
          margin-bottom: 16px;
          animation: matSlideUp 0.3s ease-out both;
        }
        .fac-mat-alert.is-error {
          background: #fef2f2;
          color: #991b1b;
          border: 1px solid #fecaca;
          border-left: 4px solid #ef4444;
        }
        .fac-mat-alert.is-success {
          background: #ecfdf5;
          color: #065f46;
          border: 1px solid #a7f3d0;
          border-left: 4px solid #10b981;
        }

        .fac-mat-empty-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 2px dashed #cbd5e1;
          border-radius: var(--mat-radius);
          text-align: center;
          margin-top: 12px;
        }
        .fac-mat-empty-icon {
          display: grid;
          place-items: center;
          margin-bottom: 16px;
          filter: drop-shadow(0 8px 16px rgba(59, 130, 246, 0.15));
        }
        .fac-mat-empty-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 28px;
          letter-spacing: 1px;
          margin: 0 0 8px;
          color: var(--mat-text-main);
        }
        .fac-mat-empty-desc {
          margin: 0;
          color: var(--mat-text-muted);
          font-size: 14px;
          line-height: 1.5;
          max-width: 280px;
        }

        /* ===============================
           Loading Skeleton
           =============================== */
        .fac-mat-skeleton-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .fac-mat-skeleton-item {
          height: 140px;
          border-radius: var(--mat-radius);
          background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
          background-size: 200% 100%;
          animation: matShimmer 1.5s infinite;
          box-shadow: var(--mat-shadow-sm);
        }

        /* ===============================
           Animations & Responsive
           =============================== */
        @keyframes matSlideUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes matFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes matShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        @media (min-width: 640px) {
          .fac-mat-form-actions {
            flex-direction: row;
          }
          .fac-mat-btn-primary {
            flex: 2;
          }
          .fac-mat-btn-secondary {
            flex: 1;
          }
        }
      `}</style>

      <div className="fac-mat-page">
        <div className="fac-mat-topbar">
          <button className="fac-mat-icon-btn" onClick={navigateToDashboard} aria-label="Back to dashboard">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 className="fac-mat-header-title">Modules & Documents</h1>
          <button className="fac-mat-add-btn" onClick={openForm} disabled={!approvedSubjects.length} aria-label="Upload a module or document">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>
        
        <p className="fac-mat-subtitle">Upload course files and attach them to an approved subject.</p>
        
        {error && <div role="alert" className="fac-mat-alert is-error">{error}</div>}
        {feedback && <div role="status" className="fac-mat-alert is-success">{feedback}</div>}

        {showForm && (
          <form className="fac-mat-form-card" onSubmit={handleUpload}>
            <h2 className="fac-mat-form-title">Upload Learning Material</h2>
            
            <label className="fac-mat-field">
              <span>Approved Subject</span>
              <select
                className="fac-mat-input"
                value={form.subjectId}
                onChange={event => setForm(current => ({ ...current, subjectId: event.target.value }))}
                required
              >
                {approvedSubjects.map(subject => (
                  <option key={subject.id} value={subject.id}>{subject.code} · {subject.section}</option>
                ))}
              </select>
            </label>
            
            <label className="fac-mat-field">
              <span>Type</span>
              <select className="fac-mat-input" value={form.kind} onChange={event => setForm(current => ({ ...current, kind: event.target.value }))}>
                <option value="Module">Module</option>
                <option value="Document">Document</option>
              </select>
            </label>
            
            <label className="fac-mat-field">
              <span>Title</span>
              <input
                className="fac-mat-input"
                value={form.title}
                onChange={event => setForm(current => ({ ...current, title: event.target.value }))}
                maxLength={120}
                placeholder="e.g. Module 1 — Introduction"
                required
              />
            </label>
            
            <div className="fac-mat-field">
              <span>File</span>
              <div className="fac-mat-file-zone">
                <input
                  ref={fileInput}
                  type="file"
                  accept={ACCEPTED_FILES}
                  onChange={handleFileChange}
                  required
                />
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                <div className="fac-mat-file-text">
                  {file ? file.name : 'Click to upload file'}
                </div>
                <div className="fac-mat-file-hint">PDF, Word, or PowerPoint · Max 10 MB</div>
              </div>
            </div>
            
            <div className="fac-mat-form-actions">
              <button className="fac-mat-btn-primary" type="submit" disabled={saving}>
                {saving ? 'Uploading...' : 'Upload and Attach'}
              </button>
              <button className="fac-mat-btn-secondary" type="button" onClick={cancelForm} disabled={saving}>
                Cancel
              </button>
            </div>
          </form>
        )}

        <div className="fac-mat-section-heading">
          <h2 className="fac-mat-section-title">Uploaded Materials</h2>
          <span className="fac-mat-count">{loading ? '…' : materials.length}</span>
        </div>
        
        {loading ? (
          <div className="fac-mat-skeleton-list">
            {[1, 2, 3].map(i => <div key={i} className="fac-mat-skeleton-item"></div>)}
          </div>
        ) : materials.length ? (
          <div className="fac-mat-list">
            {materials.map(material => (
              <div key={material.id} className="fac-mat-card">
                <div className="fac-mat-icon-box">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                
                <div className="fac-mat-info">
                  <div className="fac-mat-card-heading">
                    <h3 className="fac-mat-card-title">{material.title}</h3>
                    <span className="fac-mat-badge">{material.kind}</span>
                  </div>
                  
                  <div className="fac-mat-meta">
                    <span className="fac-mat-subject-pill">{material.subjectCode}</span>
                    <span>{material.section}</span>
                    <span className="fac-mat-dot"></span>
                    <span>{material.fileName} · {formatSize(material.fileSize)}</span>
                  </div>
                  <div className="fac-mat-meta">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                    <span>Uploaded {formatDate(material.uploadedAt)}</span>
                  </div>
                  
                  <div className="fac-mat-actions">
                    <button className="fac-mat-btn-action is-download" onClick={() => handleDownload(material)} disabled={busyMaterialId === material.id}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                      {busyMaterialId === material.id ? 'Wait...' : 'Download'}
                    </button>
                    <button className="fac-mat-btn-action is-delete" onClick={() => handleDelete(material)} disabled={busyMaterialId === material.id}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="fac-mat-empty-card">
            <div className="fac-mat-empty-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <defs>
                  <linearGradient id="matGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#e0e7ff" />
                    <stop offset="100%" stopColor="#bfdbfe" />
                  </linearGradient>
                  <linearGradient id="matGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#2563eb" />
                  </linearGradient>
                </defs>
                <rect x="3" y="4" width="18" height="16" rx="4" fill="url(#matGrad1)"/>
                <path d="M7 9h10M7 13h6" stroke="url(#matGrad2)" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="18" cy="7" r="3" fill="#fca5a5" />
              </svg>
            </div>
            <h3 className="fac-mat-empty-title">No materials yet</h3>
            <p className="fac-mat-empty-desc">
              {approvedSubjects.length 
                ? 'Upload a file to share it with students enrolled in one of your approved subjects.' 
                : 'An approved subject is required before you can attach learning materials.'}
            </p>
          </div>
        )}
        <div style={{ height: '24px' }} />
      </div>
    </PhoneShell>
  );
}