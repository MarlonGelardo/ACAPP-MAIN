import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { useConfirm } from '../../components/useConfirm';
import { getPendingSubjects, reviewSubject } from '../../services/subjectService';

export default function AdminSubjectApprovals() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [subjects, setSubjects] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const syncSubjects = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const data = await getPendingSubjects();
        if (active) {
          setSubjects(data);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
        refreshing = false;
      }
    };

    syncSubjects();
    const intervalId = window.setInterval(syncSubjects, 30000);
    window.addEventListener('focus', syncSubjects);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncSubjects);
    };
  }, []);

  async function handleReview(subject, status) {
    if (status === 'Rejected') {
      const confirmed = await confirm({
        title: 'Reject subject proposal?',
        message: `Reject ${subject.code} · ${subject.name}?`,
        confirmLabel: 'Reject proposal',
        confirmVariant: 'danger',
      });
      if (!confirmed) return;
    }
    setBusyId(subject.id);
    setError('');
    setFeedback('');
    try {
      await reviewSubject(subject.id, status, notes[subject.id] || '');
      setSubjects(current => current.filter(item => item.id !== subject.id));
      setFeedback(`${subject.code} · ${subject.name} ${status.toLowerCase()}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page} className="admin-page admin-subjects-page">
        <div style={s.header} className="admin-page-header">
          <button style={s.back} onClick={() => navigate('/admin')} aria-label="Back to admin dashboard">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>Subject approvals</h1>
        </div>
        <p style={s.subtitle}>Review subject proposals submitted by faculty.</p>

        {error && <p role="alert" style={s.error}>{error}</p>}
        {feedback && <p role="status" style={s.success}>{feedback}</p>}
        {loading ? <p style={s.empty}>Loading proposals...</p> : subjects.length === 0 ? (
          <div style={s.emptyCard}>
            <p style={s.emptyTitle}>No pending subject proposals</p>
            <p style={s.empty}>New faculty submissions will appear here.</p>
          </div>
        ) : (
          <div style={s.list}>
            {subjects.map(subject => (
              <article key={subject.id} className="admin-page-card" style={s.card}>
                <p style={s.code}>{subject.code} · {subject.section}</p>
                <h2 style={s.subjectName}>{subject.name}</h2>
                <p style={s.meta}>Faculty · {subject.facultyName} ({subject.facultyEmail})</p>
                <p style={s.meta}>Schedule · {subject.schedule}</p>
                <p style={s.meta}>Room · {subject.room}</p>
                <p style={s.submitted}>Submitted {new Date(subject.createdAt).toLocaleDateString()}</p>
                <label style={s.noteLabel}>
                  Review note <span style={s.optional}>(optional, visible to faculty)</span>
                  <textarea
                    style={s.noteInput}
                    rows={2}
                    maxLength={500}
                    value={notes[subject.id] || ''}
                    onChange={event => setNotes(current => ({ ...current, [subject.id]: event.target.value }))}
                    placeholder="Add feedback for the faculty member"
                  />
                </label>
                <div style={s.actions}>
                  <button
                    style={s.approveBtn}
                    onClick={() => handleReview(subject, 'Approved')}
                    disabled={busyId !== null}
                  >
                    {busyId === subject.id ? 'Saving...' : 'Approve'}
                  </button>
                  <button
                    style={s.rejectBtn}
                    onClick={() => handleReview(subject, 'Rejected')}
                    disabled={busyId !== null}
                  >
                    Reject
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  header: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' },
  back: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title: { fontSize: '21px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  code: { fontSize: '12px', fontWeight: '700', color: '#2563eb', margin: '0 0 5px' },
  subjectName: { fontSize: '16px', fontWeight: '700', color: '#0f1419', margin: '0 0 10px' },
  meta: { fontSize: '12px', lineHeight: '1.4', color: '#4b5563', margin: '0 0 5px', overflowWrap: 'anywhere' },
  submitted: { fontSize: '11px', color: '#6b7280', margin: '8px 0 12px' },
  noteLabel: { display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151' },
  optional: { fontWeight: '400', color: '#6b7280' },
  noteInput: { width: '100%', boxSizing: 'border-box', resize: 'vertical', border: '1px solid #d1d5db', borderRadius: '9px', padding: '9px 10px', marginTop: '6px', fontSize: '12px', fontFamily: 'inherit' },
  actions: { display: 'flex', gap: '8px', marginTop: '12px' },
  approveBtn: { flex: 1, border: 'none', borderRadius: '10px', padding: '11px', backgroundColor: '#2563eb', color: '#fff', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  rejectBtn: { flex: 1, border: '1px solid #fecaca', borderRadius: '10px', padding: '11px', backgroundColor: '#fff', color: '#dc2626', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  error: { fontSize: '12px', color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px' },
  success: { fontSize: '12px', color: '#15803d', backgroundColor: '#f0fdf4', borderRadius: '10px', padding: '10px 12px' },
  emptyCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '24px 16px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  emptyTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' },
  empty: { fontSize: '12px', color: '#6b7280', textAlign: 'center', margin: '8px 0' },
};
