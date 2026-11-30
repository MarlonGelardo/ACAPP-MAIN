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
      <div style={s.page}>
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={navigateToDashboard} aria-label="Back to dashboard">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={{ ...s.title, flex: 1 }}>Modules & Documents</h1>
          <button style={s.addBtn} onClick={openForm} disabled={!approvedSubjects.length} aria-label="Upload a module or document">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>
        <p style={s.subtitle}>Upload course files and attach them to an approved subject.</p>
        {error && <p role="alert" style={s.error}>{error}</p>}
        {feedback && <p role="status" style={s.success}>{feedback}</p>}

        {showForm && (
          <form style={s.formCard} onSubmit={handleUpload}>
            <h2 style={s.formTitle}>Upload a module or document</h2>
            <label style={s.field}>
              Approved subject
              <select
                style={s.input}
                value={form.subjectId}
                onChange={event => setForm(current => ({ ...current, subjectId: event.target.value }))}
                required
              >
                {approvedSubjects.map(subject => (
                  <option key={subject.id} value={subject.id}>{subject.code} · {subject.section}</option>
                ))}
              </select>
            </label>
            <label style={s.field}>
              Type
              <select style={s.input} value={form.kind} onChange={event => setForm(current => ({ ...current, kind: event.target.value }))}>
                <option value="Module">Module</option>
                <option value="Document">Document</option>
              </select>
            </label>
            <label style={s.field}>
              Title
              <input
                style={s.input}
                value={form.title}
                onChange={event => setForm(current => ({ ...current, title: event.target.value }))}
                maxLength={120}
                placeholder="e.g. Module 1 — Introduction"
                required
              />
            </label>
            <label style={s.field}>
              File
              <input
                ref={fileInput}
                style={s.fileInput}
                type="file"
                accept={ACCEPTED_FILES}
                onChange={handleFileChange}
                required
              />
              <span style={s.fileNote}>PDF, Word, or PowerPoint · Max 10 MB</span>
            </label>
            <div style={s.formActions}>
              <button style={s.primaryBtn} type="submit" disabled={saving}>{saving ? 'Uploading...' : 'Upload and attach'}</button>
              <button style={s.cancelBtn} type="button" onClick={cancelForm} disabled={saving}>Cancel</button>
            </div>
          </form>
        )}

        <div style={s.sectionHeading}>
          <h2 style={s.sectionTitle}>Uploaded materials</h2>
          <span style={s.count}>{loading ? '…' : materials.length}</span>
        </div>
        {loading ? <p style={s.empty}>Loading modules and documents...</p> : materials.length ? (
          <div style={s.list}>
            {materials.map(material => (
              <div key={material.id} style={s.materialCard}>
                <div style={s.fileIcon}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <div style={s.materialInfo}>
                  <div style={s.cardHeading}>
                    <p style={s.materialTitle}>{material.title}</p>
                    <span style={s.badge}>{material.kind}</span>
                  </div>
                  <p style={s.meta}>{material.subjectCode} · {material.section}</p>
                  <p style={s.meta}>{material.fileName} · {formatSize(material.fileSize)}</p>
                  <p style={s.meta}>Uploaded {formatDate(material.uploadedAt)}</p>
                  <div style={s.actions}>
                    <button style={s.downloadBtn} onClick={() => handleDownload(material)} disabled={busyMaterialId === material.id}>
                      {busyMaterialId === material.id ? 'Please wait...' : 'Download'}
                    </button>
                    <button style={s.deleteBtn} onClick={() => handleDelete(material)} disabled={busyMaterialId === material.id}>Delete</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div style={s.emptyCard}>
            <p style={s.emptyTitle}>No modules or documents uploaded yet.</p>
            <p style={s.empty}>{approvedSubjects.length ? 'Upload a file to share it with students enrolled in one of your approved subjects.' : 'An approved subject is required before you can attach learning materials.'}</p>
          </div>
        )}
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title: { fontSize: '21px', fontWeight: '700', color: '#0f1419', margin: 0 },
  addBtn: { backgroundColor: '#2563eb', borderRadius: '50%', width: '40px', height: '40px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  sectionHeading: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '4px 0 10px' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: 0 },
  count: { fontSize: '12px', color: '#6b7280' },
  formCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  formTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 12px' },
  field: { display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '10px' },
  input: { display: 'block', width: '100%', boxSizing: 'border-box', marginTop: '5px', padding: '10px 12px', fontSize: '13px', color: '#0f1419', border: '1px solid #d1d5db', borderRadius: '9px', backgroundColor: '#fff', fontFamily: 'inherit' },
  fileInput: { display: 'block', width: '100%', boxSizing: 'border-box', marginTop: '5px', padding: '8px', fontSize: '12px', color: '#374151', border: '1px solid #d1d5db', borderRadius: '9px', backgroundColor: '#fff' },
  fileNote: { display: 'block', marginTop: '4px', fontSize: '11px', fontWeight: '400', color: '#6b7280' },
  formActions: { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' },
  primaryBtn: { width: '100%', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  cancelBtn: { width: '100%', backgroundColor: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '10px', padding: '11px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  materialCard: { display: 'flex', alignItems: 'flex-start', gap: '12px', backgroundColor: '#fff', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  fileIcon: { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  materialInfo: { flex: 1, minWidth: 0 },
  cardHeading: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' },
  materialTitle: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: 0, overflowWrap: 'anywhere' },
  badge: { fontSize: '10px', fontWeight: '700', padding: '3px 8px', borderRadius: '6px', color: '#2563eb', backgroundColor: '#eff6ff', flexShrink: 0 },
  meta: { fontSize: '11px', color: '#6b7280', margin: '0 0 3px', overflowWrap: 'anywhere' },
  actions: { display: 'flex', gap: '14px', marginTop: '8px' },
  downloadBtn: { background: 'none', border: 'none', padding: 0, color: '#2563eb', fontSize: '12px', fontWeight: '700', cursor: 'pointer' },
  deleteBtn: { background: 'none', border: 'none', padding: 0, color: '#dc2626', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
  emptyCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '24px 16px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  emptyTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' },
  empty: { textAlign: 'center', fontSize: '13px', color: '#6b7280', padding: '16px 0', margin: 0 },
  error: { fontSize: '12px', lineHeight: '1.45', color: '#dc2626', backgroundColor: '#fef2f2', padding: '10px 12px', borderRadius: '10px', margin: '0 0 12px', overflowWrap: 'anywhere' },
  success: { fontSize: '12px', color: '#15803d', backgroundColor: '#f0fdf4', padding: '10px 12px', borderRadius: '10px', margin: '0 0 12px' },
};
