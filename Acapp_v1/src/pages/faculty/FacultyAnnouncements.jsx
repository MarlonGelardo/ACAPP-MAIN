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
      setFeedback('Announcement published to the selected subject.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  if (selected) {
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={() => setSelected(null)} aria-label="Back to announcements">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>Announcement</h1>
          </div>
          <div style={s.detailCard}>
            <div style={s.detailMeta}>
              <span style={{ ...s.badge, ...(selected.tag === 'Important' ? s.importantBadge : s.generalBadge) }}>{selected.tag}</span>
              <span style={s.date}>{formatDate(selected.createdAt)}</span>
            </div>
            <h2 style={s.detailTitle}>{selected.title}</h2>
            <p style={s.subjectLabel}>{selected.subjectCode} · {selected.section}</p>
            <p style={s.detailBody}>{selected.content}</p>
          </div>
          <button style={s.secondaryBtn} onClick={() => setSelected(null)}>Back to announcements</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>
        <div style={s.topBar}>
          <button
            style={s.backBtn}
            onClick={showCompose ? cancelCompose : navigateToDashboard}
            aria-label={showCompose ? 'Cancel new announcement' : 'Back to dashboard'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={{ ...s.title, flex: 1 }}>Announcements</h1>
          {!showCompose && (
            <button
              style={{ ...s.addBtn, opacity: subjects.length ? 1 : 0.5 }}
              onClick={() => { setShowCompose(true); setError(''); }}
              disabled={!subjects.length}
              aria-label="Create announcement"
              title={subjects.length ? 'Create announcement' : 'An approved subject is required'}
            >
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
          )}
        </div>

        {error && <p role="alert" style={s.error}>{error}</p>}
        {feedback && <p role="status" style={s.success}>{feedback}</p>}

        {showCompose && (
          <form style={s.composeCard} onSubmit={handleSubmit}>
            <h2 style={s.sectionTitle}>New announcement</h2>
            <label style={s.field}>
              Subject
              <select style={s.input} value={form.subjectId} onChange={event => updateForm('subjectId', event.target.value)} required>
                <option value="">Select an approved subject</option>
                {subjects.map(subject => (
                  <option key={subject.id} value={subject.id}>{subject.code} · {subject.section}</option>
                ))}
              </select>
            </label>
            <label style={s.field}>
              Title
              <input style={s.input} value={form.title} onChange={event => updateForm('title', event.target.value)} maxLength={150} required placeholder="Announcement title" />
            </label>
            <label style={s.field}>
              Content
              <textarea style={{ ...s.input, minHeight: '90px', resize: 'vertical' }} value={form.content} onChange={event => updateForm('content', event.target.value)} maxLength={3000} required placeholder="Write the announcement..." />
            </label>
            <label style={s.field}>
              Category
              <select style={s.input} value={form.tag} onChange={event => updateForm('tag', event.target.value)}>
                <option value="General">General</option>
                <option value="Important">Important</option>
              </select>
            </label>
            <div style={s.formActions}>
              <button style={s.primaryBtn} type="submit" disabled={saving}>{saving ? 'Publishing...' : 'Publish announcement'}</button>
              <button style={s.cancelBtn} type="button" onClick={cancelCompose}>Cancel</button>
            </div>
          </form>
        )}

        {!showCompose && (
          <>
            <div style={s.tabs}>
              {TABS.map(value => (
                <button key={value} style={{ ...s.tab, ...(tab === value ? s.tabActive : {}) }} onClick={() => setTab(value)}>{value}</button>
              ))}
            </div>

            {loading ? <p style={s.empty}>Loading announcements...</p> : filtered.length ? (
              <div style={s.list}>
                {filtered.map(announcement => (
                  <button key={announcement.id} style={s.card} onClick={() => setSelected(announcement)}>
                    <div style={s.cardTop}>
                      <div style={s.iconBox}>
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>
                      </div>
                      <div style={s.cardInfo}>
                        <div style={s.cardHeading}>
                          <p style={s.cardTitle}>{announcement.title}</p>
                          <span style={{ ...s.badge, ...(announcement.tag === 'Important' ? s.importantBadge : s.generalBadge) }}>{announcement.tag}</span>
                        </div>
                        <p style={s.cardDesc}>{announcement.content}</p>
                        <p style={s.cardDate}>{announcement.subjectCode} · {announcement.section} · {formatDate(announcement.createdAt)}</p>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <div style={s.emptyCard}>
                <p style={s.emptyTitle}>No announcements yet</p>
                <p style={s.empty}>{subjects.length ? 'Create an announcement for one of your approved subjects.' : 'An approved subject is required before you can publish an announcement.'}</p>
              </div>
            )}
          </>
        )}
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  addBtn: { backgroundColor: '#2563eb', borderRadius: '50%', width: '40px', height: '40px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  composeCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 12px' },
  field: { display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '10px' },
  input: { display: 'block', width: '100%', boxSizing: 'border-box', marginTop: '5px', padding: '10px 12px', fontSize: '13px', color: '#0f1419', border: '1px solid #d1d5db', borderRadius: '9px', backgroundColor: '#fff', fontFamily: 'inherit' },
  formActions: { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' },
  primaryBtn: { width: '100%', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  cancelBtn: { width: '100%', backgroundColor: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '10px', padding: '11px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  secondaryBtn: { width: '100%', backgroundColor: '#fff', color: '#2563eb', border: '1px solid #dbe3eb', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '14px', overflowX: 'auto' },
  tab: { padding: '7px 16px', borderRadius: '20px', border: '1px solid #e5e7eb', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: '#fff', cursor: 'pointer', flexShrink: 0 },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', borderColor: '#2563eb' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  card: { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  cardTop: { display: 'flex', gap: '12px' },
  iconBox: { backgroundColor: '#eff6ff', borderRadius: '10px', padding: '8px', flexShrink: 0, width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1, minWidth: 0 },
  cardHeading: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' },
  cardTitle: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: 0, flex: 1 },
  badge: { fontSize: '10px', fontWeight: '700', padding: '3px 8px', borderRadius: '6px', flexShrink: 0 },
  generalBadge: { backgroundColor: '#eff6ff', color: '#2563eb' },
  importantBadge: { backgroundColor: '#fef2f2', color: '#dc2626' },
  cardDesc: { fontSize: '12px', color: '#4b5563', margin: '0 0 6px', lineHeight: '1.4', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical' },
  cardDate: { fontSize: '11px', color: '#6b7280', margin: 0 },
  detailCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '16px', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  detailMeta: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '12px' },
  date: { fontSize: '11px', color: '#6b7280' },
  detailTitle: { fontSize: '19px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' },
  subjectLabel: { fontSize: '12px', fontWeight: '600', color: '#2563eb', margin: '0 0 14px' },
  detailBody: { fontSize: '14px', lineHeight: '1.6', color: '#374151', margin: 0, whiteSpace: 'pre-wrap' },
  emptyCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '24px 16px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  emptyTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' },
  empty: { textAlign: 'center', fontSize: '13px', color: '#6b7280', padding: '16px 0', margin: 0 },
  error: { fontSize: '12px', lineHeight: '1.45', color: '#dc2626', backgroundColor: '#fef2f2', padding: '10px 12px', borderRadius: '10px', margin: '0 0 12px', overflowWrap: 'anywhere' },
  success: { fontSize: '12px', color: '#15803d', backgroundColor: '#f0fdf4', padding: '10px 12px', borderRadius: '10px', margin: '0 0 12px' },
};
