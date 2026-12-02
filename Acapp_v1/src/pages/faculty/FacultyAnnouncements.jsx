import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { useConfirm } from '../../components/useConfirm';
import { createAnnouncement, getFacultyAnnouncements } from '../../services/announcementService';
import { getFacultySubjects } from '../../services/subjectService';
import { confirmDiscardChanges } from '../../utils/confirmations';

const TABS = ['All', 'General', 'Important'];
const EMPTY_FORM = { title: '', content: '', tag: 'General', subjectId: '' };

function formatDate(value) {
  return new Date(value).toLocaleString([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

export default function FacultyAnnouncements() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [tab, setTab] = useState('All');
  const [announcements, setAnnouncements] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [selected, setSelected] = useState(null);
  const [showCompose, setShowCompose] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;
    Promise.all([getFacultyAnnouncements(), getFacultySubjects()])
      .then(([announcementData, subjectData]) => {
        if (!active) return;
        setAnnouncements(announcementData);
        setSubjects(subjectData.filter(subject => subject.status === 'Approved'));
      })
      .catch(requestError => { if (active) setError(requestError.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const filtered = useMemo(() => announcements.filter(announcement =>
    tab === 'All' || announcement.tag.toLowerCase() === tab.toLowerCase()
  ), [announcements, tab]);

  function updateForm(field, value) {
    setForm(current => ({ ...current, [field]: value }));
    setError('');
  }

  function isComposeDirty() {
    return Object.keys(EMPTY_FORM).some(field => form[field] !== EMPTY_FORM[field]);
  }

  async function cancelCompose() {
    if (!await confirmDiscardChanges(isComposeDirty(), confirm)) return;
    setForm(EMPTY_FORM);
    setShowCompose(false);
    setError('');
  }

  async function navigateToDashboard() {
    if (await confirmDiscardChanges(showCompose && isComposeDirty(), confirm)) navigate('/faculty');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const confirmed = await confirm({
      title: 'Publish announcement?',
      message: `Publish "${form.title.trim()}" to students in the selected subject?`,
      confirmLabel: 'Publish announcement',
    });
    if (!confirmed) return;
    setSaving(true);
    setError('');
    setFeedback('');
    try {
      const created = await createAnnouncement({
        ...form,
        subjectId: Number(form.subjectId),
      });
      setAnnouncements(current => [created, ...current]);
      setForm(EMPTY_FORM);
      setShowCompose(false);
      setFeedback('Announcement published successfully.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  // ==========================================
  // DETAIL VIEW
  // ==========================================
  const renderDetailView = () => (
    <div className="fac-ann-page">
      <div className="fac-ann-topbar">
        <button className="fac-ann-icon-btn" onClick={() => setSelected(null)} aria-label="Back to announcements">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
        </button>
        <h1 className="fac-ann-header-title">Announcement Details</h1>
      </div>
      
      <div className="fac-ann-detail-card">
        <div className="fac-ann-detail-meta">
          <span className={`fac-ann-badge ${selected.tag === 'Important' ? 'is-important' : 'is-general'}`}>
            {selected.tag}
          </span>
          <span className="fac-ann-date">{formatDate(selected.createdAt)}</span>
        </div>
        
        <h2 className="fac-ann-detail-title">{selected.title}</h2>
        <p className="fac-ann-detail-subject">
          <span className="fac-ann-subject-pill">{selected.subjectCode}</span> · {selected.section}
        </p>
        
        <div className="fac-ann-divider"></div>
        <p className="fac-ann-detail-body">{selected.content}</p>
      </div>
      
      <button className="fac-ann-secondary-btn" onClick={() => setSelected(null)}>
        Back to announcements
      </button>
      <div style={{ height: '24px' }} />
    </div>
  );

  // ==========================================
  // MAIN LIST VIEW
  // ==========================================
  const renderMainView = () => (
    <div className="fac-ann-page">
      
      <div className="fac-ann-topbar">
        <button
          className="fac-ann-icon-btn"
          onClick={showCompose ? cancelCompose : navigateToDashboard}
          aria-label={showCompose ? 'Cancel' : 'Back'}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
        </button>
        <h1 className="fac-ann-header-title">Announcements</h1>
        {!showCompose && (
          <button
            className="fac-ann-add-btn"
            onClick={() => { setShowCompose(true); setError(''); setFeedback(''); }}
            disabled={!subjects.length}
            title={subjects.length ? 'Create announcement' : 'An approved subject is required'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        )}
      </div>

      {error && (
        <div role="alert" className="fac-ann-alert is-error">
          <svg className="fac-ann-alert-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {error}
        </div>
      )}
      {feedback && (
        <div role="status" className="fac-ann-alert is-success">
          <svg className="fac-ann-alert-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
          {feedback}
        </div>
      )}

      {showCompose && (
        <form className="fac-ann-compose-card" onSubmit={handleSubmit}>
          <h2 className="fac-ann-form-title">New Announcement</h2>
          
          <label className="fac-ann-field">
            <span>Subject</span>
            <div className="fac-ann-select-wrapper">
              <select className="fac-ann-input" value={form.subjectId} onChange={e => updateForm('subjectId', e.target.value)} required>
                <option value="" disabled>Select an approved subject</option>
                {subjects.map(subject => (
                  <option key={subject.id} value={subject.id}>{subject.code} · {subject.section}</option>
                ))}
              </select>
              <svg className="fac-ann-select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg>
            </div>
          </label>

          <label className="fac-ann-field">
            <span>Title</span>
            <input className="fac-ann-input" value={form.title} onChange={e => updateForm('title', e.target.value)} maxLength={150} required placeholder="e.g., Midterm Exam Schedule Update" />
          </label>

          <label className="fac-ann-field">
            <span>Content</span>
            <textarea className="fac-ann-input is-textarea" value={form.content} onChange={e => updateForm('content', e.target.value)} maxLength={3000} required placeholder="Write your announcement details here..." />
          </label>

          <label className="fac-ann-field">
            <span>Category</span>
            <div className="fac-ann-select-wrapper">
              <select className="fac-ann-input" value={form.tag} onChange={e => updateForm('tag', e.target.value)}>
                <option value="General">General Update</option>
                <option value="Important">Important Alert</option>
              </select>
              <svg className="fac-ann-select-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6"/></svg>
            </div>
          </label>

          <div className="fac-ann-form-actions">
            <button className="fac-ann-primary-btn" type="submit" disabled={saving}>
              {saving ? 'Publishing...' : 'Publish Announcement'}
            </button>
            <button className="fac-ann-cancel-btn" type="button" onClick={cancelCompose}>
              Cancel
            </button>
          </div>
        </form>
      )}

      {!showCompose && (
        <>
          <div className="fac-ann-tabs">
            {TABS.map(value => (
              <button 
                key={value} 
                className={`fac-ann-tab ${tab === value ? 'is-active' : ''}`} 
                onClick={() => setTab(value)}
              >
                {value}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="fac-ann-skeleton-list">
              {[1, 2, 3].map(i => <div key={i} className="fac-ann-skeleton-item"></div>)}
            </div>
          ) : filtered.length ? (
            <div className="fac-ann-list">
              {filtered.map(announcement => (
                <button key={announcement.id} className="fac-ann-card" onClick={() => setSelected(announcement)}>
                  <div className={`fac-ann-icon-box ${announcement.tag === 'Important' ? 'is-important' : ''}`}>
                    {announcement.tag === 'Important' ? (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
                      </svg>
                    ) : (
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/>
                      </svg>
                    )}
                  </div>
                  <div className="fac-ann-card-info">
                    <div className="fac-ann-card-heading">
                      <h3 className="fac-ann-card-title">{announcement.title}</h3>
                      <span className={`fac-ann-badge ${announcement.tag === 'Important' ? 'is-important' : 'is-general'}`}>
                        {announcement.tag}
                      </span>
                    </div>
                    <p className="fac-ann-card-desc">{announcement.content}</p>
                    <div className="fac-ann-card-meta">
                      <span className="fac-ann-subject-pill">{announcement.subjectCode}</span>
                      <span>{announcement.section}</span>
                      <span className="fac-ann-dot"></span>
                      <span>{formatDate(announcement.createdAt)}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="fac-ann-empty-card">
              <div className="fac-ann-empty-icon">
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                  <defs>
                    <linearGradient id="emptyGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#e0e7ff" />
                      <stop offset="100%" stopColor="#bfdbfe" />
                    </linearGradient>
                    <linearGradient id="emptyGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#2563eb" />
                    </linearGradient>
                  </defs>
                  <rect x="2" y="4" width="20" height="16" rx="4" fill="url(#emptyGrad1)"/>
                  <path d="M6 10h12M6 14h8" stroke="url(#emptyGrad2)" strokeWidth="2.5" strokeLinecap="round"/>
                  <circle cx="18" cy="7" r="3" fill="#fca5a5" />
                </svg>
              </div>
              <h3 className="fac-ann-empty-title">It's quiet here...</h3>
              <p className="fac-ann-empty-desc">
                {subjects.length ? 'Create your first announcement to share updates and important information with your students.' : 'An approved subject is required before you can publish an announcement.'}
              </p>
            </div>
          )}
        </>
      )}
      <div style={{ height: '24px' }} />
    </div>
  );

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

        /* ===============================
           Base Variables & Layout
           =============================== */
        .fac-ann-page {
          --ann-bg: #f8fafc;
          --ann-surface: #ffffff;
          --ann-text-main: #0f172a;
          --ann-text-muted: #64748b;
          --ann-border: #e2e8f0;
          --ann-primary: #3b82f6;
          --ann-primary-hover: #2563eb;
          --ann-danger: #ef4444;
          --ann-danger-bg: #fef2f2;
          --ann-success: #10b981;
          --ann-success-bg: #ecfdf5;
          --ann-warning: #f59e0b;
          --ann-warning-bg: #fffbeb;
          --ann-radius: 16px;
          --ann-radius-sm: 10px;
          --ann-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
          --ann-shadow-md: 0 4px 12px rgba(15, 23, 42, 0.06);
          --ann-shadow-hover: 0 12px 24px -8px rgba(15, 23, 42, 0.12);
          --ann-transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

          background-color: var(--ann-bg);
          min-height: 100vh;
          padding: 16px 16px 0;
          font-family: 'Montserrat', sans-serif;
          animation: annFadeIn 0.4s ease-out both;
        }

        /* ===============================
           Typography Helpers
           =============================== */
        .fac-ann-header-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 34px;
          letter-spacing: 1px;
          line-height: 1;
          flex: 1;
          margin: 0;
          color: var(--ann-text-main);
        }
        
        .fac-ann-form-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 28px;
          letter-spacing: 1px;
          margin: 0 0 20px;
          color: var(--ann-text-main);
        }

        .fac-ann-card-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 20px;
          letter-spacing: 0.5px;
          line-height: 1.1;
          margin: 0;
          color: var(--ann-text-main);
        }

        .fac-ann-detail-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 32px;
          letter-spacing: 1px;
          line-height: 1.1;
          margin: 0 0 12px;
          color: var(--ann-text-main);
        }

        .fac-ann-empty-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 28px;
          letter-spacing: 1px;
          margin: 0 0 8px;
          color: var(--ann-text-main);
        }

        /* ===============================
           Top Bar & Navigation
           =============================== */
        .fac-ann-topbar {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }
        .fac-ann-icon-btn {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border: 1px solid var(--ann-border);
          border-radius: 50%;
          background: var(--ann-surface);
          color: var(--ann-text-main);
          cursor: pointer;
          box-shadow: var(--ann-shadow-sm);
          transition: var(--ann-transition);
        }
        .fac-ann-icon-btn:hover {
          background: #f1f5f9;
          transform: translateX(-2px);
        }
        .fac-ann-icon-btn:active {
          transform: scale(0.95);
        }
        .fac-ann-add-btn {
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
          transition: var(--ann-transition);
        }
        .fac-ann-add-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4), inset 0 2px 0 rgba(255,255,255,0.2);
        }
        .fac-ann-add-btn:active:not(:disabled) {
          transform: translateY(1px) scale(0.96);
        }
        .fac-ann-add-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          box-shadow: none;
          background: #94a3b8;
        }

        /* ===============================
           Tabs
           =============================== */
        .fac-ann-tabs {
          display: flex;
          gap: 8px;
          margin-bottom: 20px;
          overflow-x: auto;
          padding-bottom: 4px;
        }
        .fac-ann-tabs::-webkit-scrollbar {
          display: none;
        }
        .fac-ann-tab {
          padding: 10px 20px;
          border-radius: 20px;
          border: 1px solid var(--ann-border);
          background: var(--ann-surface);
          color: var(--ann-text-muted);
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          white-space: nowrap;
          cursor: pointer;
          transition: var(--ann-transition);
        }
        .fac-ann-tab:hover {
          background: #f8fafc;
          color: var(--ann-text-main);
          border-color: #cbd5e1;
        }
        .fac-ann-tab:active {
          transform: scale(0.96);
        }
        .fac-ann-tab.is-active {
          background: linear-gradient(135deg, #0f172a 0%, #1e293b 100%);
          color: #ffffff;
          border-color: transparent;
          box-shadow: 0 4px 10px rgba(15, 23, 42, 0.2);
        }

        /* ===============================
           Cards (List)
           =============================== */
        .fac-ann-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .fac-ann-card {
          display: flex;
          gap: 16px;
          width: 100%;
          padding: 16px;
          border: 1px solid var(--ann-border);
          border-radius: var(--ann-radius);
          background: linear-gradient(145deg, #ffffff 0%, #fcfdfe 100%);
          text-align: left;
          cursor: pointer;
          box-shadow: var(--ann-shadow-md);
          transition: var(--ann-transition);
          position: relative;
          overflow: hidden;
        }
        .fac-ann-card::before {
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
        .fac-ann-card:hover {
          transform: translateY(-3px);
          box-shadow: var(--ann-shadow-hover);
          border-color: #cbd5e1;
        }
        .fac-ann-card:hover::before {
          opacity: 1;
        }
        .fac-ann-card:active {
          transform: translateY(-1px) scale(0.99);
        }
        .fac-ann-icon-box {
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
        .fac-ann-icon-box.is-important {
          background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
          color: #dc2626;
          box-shadow: inset 0 1px 2px rgba(255,255,255,0.8);
        }
        .fac-ann-card-info {
          flex: 1;
          min-width: 0;
        }
        .fac-ann-card-heading {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 6px;
        }
        .fac-ann-badge {
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          flex-shrink: 0;
        }
        .fac-ann-badge.is-general {
          background: #eff6ff;
          color: #2563eb;
        }
        .fac-ann-badge.is-important {
          background: #fef2f2;
          color: #dc2626;
        }
        .fac-ann-card-desc {
          margin: 0 0 12px;
          color: var(--ann-text-muted);
          font-size: 13px;
          line-height: 1.5;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        .fac-ann-card-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          color: var(--ann-text-muted);
          font-size: 11px;
          font-weight: 500;
        }
        .fac-ann-subject-pill {
          padding: 3px 8px;
          border-radius: 6px;
          background: #f1f5f9;
          color: #475569;
          font-weight: 700;
          border: 1px solid #e2e8f0;
        }
        .fac-ann-dot {
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #cbd5e1;
        }

        /* ===============================
           Detail View
           =============================== */
        .fac-ann-detail-card {
          background: var(--ann-surface);
          border-radius: var(--ann-radius);
          padding: 24px;
          box-shadow: var(--ann-shadow-md);
          border: 1px solid var(--ann-border);
          margin-bottom: 20px;
          position: relative;
          overflow: hidden;
        }
        .fac-ann-detail-card::after {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #3b82f6, #8b5cf6);
        }
        .fac-ann-detail-meta {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: 16px;
        }
        .fac-ann-date {
          color: var(--ann-text-muted);
          font-size: 12px;
          font-weight: 500;
        }
        .fac-ann-detail-subject {
          margin: 0 0 20px;
          color: var(--ann-text-muted);
          font-size: 13px;
          font-weight: 600;
        }
        .fac-ann-divider {
          height: 1px;
          background: var(--ann-border);
          margin: 20px 0;
        }
        .fac-ann-detail-body {
          margin: 0;
          color: #334155;
          font-size: 15px;
          line-height: 1.7;
          white-space: pre-wrap;
        }

        /* ===============================
           Compose Form
           =============================== */
        .fac-ann-compose-card {
          background: var(--ann-surface);
          border-radius: var(--ann-radius);
          padding: 24px;
          box-shadow: var(--ann-shadow-hover);
          border: 1px solid var(--ann-border);
          margin-bottom: 20px;
          animation: annSlideUp 0.3s ease-out both;
        }
        .fac-ann-field {
          display: block;
          margin-bottom: 16px;
        }
        .fac-ann-field > span {
          display: block;
          margin-bottom: 6px;
          color: #475569;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .fac-ann-select-wrapper {
          position: relative;
        }
        .fac-ann-select-arrow {
          position: absolute;
          right: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #64748b;
          pointer-events: none;
        }
        .fac-ann-input {
          width: 100%;
          box-sizing: border-box;
          padding: 14px 16px;
          border: 1px solid var(--ann-border);
          border-radius: var(--ann-radius-sm);
          background: #f8fafc;
          color: var(--ann-text-main);
          font-family: inherit;
          font-size: 14px;
          transition: var(--ann-transition);
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
          appearance: none;
        }
        .fac-ann-input:focus {
          outline: none;
          background: #ffffff;
          border-color: var(--ann-primary);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15), inset 0 2px 4px rgba(0,0,0,0.01);
        }
        .fac-ann-input.is-textarea {
          min-height: 120px;
          resize: vertical;
          line-height: 1.5;
        }
        .fac-ann-form-actions {
          display: flex;
          flex-direction: column;
          gap: 12px;
          margin-top: 24px;
        }
        .fac-ann-primary-btn,
        .fac-ann-secondary-btn,
        .fac-ann-cancel-btn {
          width: 100%;
          padding: 15px;
          border-radius: var(--ann-radius-sm);
          font-family: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          transition: var(--ann-transition);
          text-align: center;
        }
        .fac-ann-primary-btn {
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: #ffffff;
          border: none;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3), inset 0 2px 0 rgba(255,255,255,0.2);
        }
        .fac-ann-primary-btn:hover:not(:disabled) {
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          transform: translateY(-1px);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4), inset 0 2px 0 rgba(255,255,255,0.2);
        }
        .fac-ann-primary-btn:active:not(:disabled) {
          transform: translateY(1px) scale(0.98);
          box-shadow: 0 2px 4px rgba(37, 99, 235, 0.3);
        }
        .fac-ann-primary-btn:disabled {
          opacity: 0.7;
          cursor: not-allowed;
        }
        .fac-ann-cancel-btn {
          background: #f1f5f9;
          color: #475569;
          border: 1px solid transparent;
        }
        .fac-ann-cancel-btn:hover {
          background: #e2e8f0;
          color: var(--ann-text-main);
        }
        .fac-ann-cancel-btn:active {
          transform: scale(0.98);
        }
        .fac-ann-secondary-btn {
          background: var(--ann-surface);
          color: var(--ann-primary);
          border: 1px solid var(--ann-border);
          box-shadow: var(--ann-shadow-sm);
        }
        .fac-ann-secondary-btn:hover {
          background: #f8fafc;
          border-color: #cbd5e1;
        }
        .fac-ann-secondary-btn:active {
          transform: scale(0.98);
        }

        /* ===============================
           Empty States & Alerts
           =============================== */
        .fac-ann-skeleton-list {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }
        .fac-ann-skeleton-item {
          height: 110px;
          border-radius: var(--ann-radius);
          background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
          background-size: 200% 100%;
          animation: annShimmer 1.5s infinite;
          box-shadow: var(--ann-shadow-sm);
        }
        .fac-ann-empty-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 2px dashed #cbd5e1;
          border-radius: var(--ann-radius);
          text-align: center;
        }
        .fac-ann-empty-icon {
          display: grid;
          place-items: center;
          margin-bottom: 16px;
          filter: drop-shadow(0 8px 16px rgba(59, 130, 246, 0.2));
        }
        .fac-ann-empty-desc {
          margin: 0;
          color: var(--ann-text-muted);
          font-size: 14px;
          line-height: 1.5;
          max-width: 280px;
        }

        .fac-ann-alert {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 16px;
          border-radius: var(--ann-radius-sm);
          font-size: 13px;
          font-weight: 500;
          line-height: 1.4;
          margin-bottom: 16px;
          animation: annSlideUp 0.3s ease-out both;
        }
        .fac-ann-alert-icon {
          flex-shrink: 0;
        }
        .fac-ann-alert.is-error {
          background: #fef2f2;
          color: #991b1b;
          border: 1px solid #fecaca;
          border-left: 4px solid #ef4444;
        }
        .fac-ann-alert.is-success {
          background: #ecfdf5;
          color: #065f46;
          border: 1px solid #a7f3d0;
          border-left: 4px solid #10b981;
        }

        /* ===============================
           Animations & Responsive
           =============================== */
        @keyframes annSlideUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes annFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes annShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }

        @media (min-width: 640px) {
          .fac-ann-form-actions {
            flex-direction: row;
          }
          .fac-ann-primary-btn {
            flex: 2;
          }
          .fac-ann-cancel-btn {
            flex: 1;
          }
        }
      `}</style>

      {selected ? renderDetailView() : renderMainView()}
    </PhoneShell>
  );
}