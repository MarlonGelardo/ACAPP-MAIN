import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { useConfirm } from '../../components/useConfirm';
import {
  downloadAssignmentAttachment,
  downloadMySubmission,
  getStudentAssignments,
  submitAssignment,
} from '../../services/assignmentService';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILES = '.pdf,.doc,.docx,.ppt,.pptx';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function Deadlines() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const location = useLocation();
  const subjectId = location.state?.subjectId;
  const returnTo = location.state?.returnTo;
  const [assignments, setAssignments] = useState([]);
  const [files, setFiles] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const records = await getStudentAssignments();
        if (active) {
          setAssignments(records);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
        refreshing = false;
      }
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

  const visibleAssignments = useMemo(
    () => assignments.filter(assignment => !subjectId || assignment.subjectId === subjectId),
    [assignments, subjectId],
  );

  async function handleSubmit(event, assignment) {
    event.preventDefault();
    const file = files[assignment.id];
    if (!file) {
      setError('Choose a file before submitting.');
      return;
    }
    const confirmed = await confirm({
      title: assignment.isSubmitted ? 'Replace submission?' : 'Submit assignment?',
      message: assignment.isSubmitted
        ? `Replace your existing submission for "${assignment.title}"?`
        : `Submit your file for "${assignment.title}"?`,
      confirmLabel: assignment.isSubmitted ? 'Replace submission' : 'Submit assignment',
      ...(assignment.isSubmitted ? { confirmVariant: 'danger' } : {}),
    });
    if (!confirmed) return;

    setBusyId(assignment.id);
    setError('');
    setFeedback('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const result = await submitAssignment(assignment.id, formData);
      setAssignments(current => current.map(item => item.id === assignment.id ? {
        ...item,
        isSubmitted: true,
        submissionFileName: result.fileName,
        submissionUploadedAt: result.uploadedAt,
        isLate: result.isLate,
      } : item));
      setFiles(current => {
        const next = { ...current };
        delete next[assignment.id];
        return next;
      });
      setFeedback(`Your submission for "${assignment.title}" was uploaded.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDownload(action, assignment) {
    setBusyId(assignment.id);
    setError('');
    try {
      await action(assignment);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={() => navigate(returnTo || '/student')} aria-label="Go back">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>Assignments & Deadlines</h1>
        </div>
        <p style={s.subtitle}>{subjectId ? 'Assignments for this enrolled subject.' : 'Live assignments for your enrolled subjects.'}</p>
        {error && <p role="alert" style={s.error}>{error}</p>}
        {feedback && <p role="status" style={s.success}>{feedback}</p>}

        {loading ? (
          <div style={s.emptyCard}><p style={s.emptyText}>Loading your assignments...</p></div>
        ) : visibleAssignments.length === 0 ? (
          <div style={s.emptyCard}>
            <p style={s.emptyTitle}>No assignments yet</p>
            <p style={s.emptyText}>Assignments published for your enrolled subjects will appear here.</p>
            <button style={s.link} onClick={() => navigate('/student/classes')}>View my enrolled classes</button>
          </div>
        ) : (
          <div style={s.list}>
            {visibleAssignments.map(assignment => {
              const isPastDue = new Date(assignment.dueAt) < new Date();
              return (
                <article key={assignment.id} style={s.card}>
                  <div style={s.cardHeader}>
                    <div style={s.subjectTag}>{assignment.subjectCode} · {assignment.section}</div>
                    <span style={{ ...s.status, ...(assignment.isSubmitted ? s.submitted : isPastDue ? s.overdue : s.pending) }}>
                      {assignment.isSubmitted ? (assignment.isLate ? 'Submitted late' : 'Submitted') : isPastDue ? 'Past due' : 'Not submitted'}
                    </span>
                  </div>
                  <h2 style={s.cardTitle}>{assignment.title}</h2>
                  <p style={s.meta}>Due {formatDate(assignment.dueAt)}</p>
                  <p style={s.meta}>Instructor: {assignment.facultyName}</p>
                  <p style={s.instructions}>{assignment.instructions}</p>

                  {assignment.hasAttachment && (
                    <button
                      style={s.secondaryBtn}
                      onClick={() => handleDownload(downloadAssignmentAttachment, assignment)}
                      disabled={busyId === assignment.id}
                    >
                      Download {assignment.attachmentFileName}
                    </button>
                  )}

                  {assignment.isSubmitted && (
                    <div style={s.submission}>
                      <p style={s.submissionInfo}>
                        Submitted: {assignment.submissionFileName}
                        {assignment.submissionUploadedAt ? ` · ${formatDate(assignment.submissionUploadedAt)}` : ''}
                      </p>
                      <button
                        style={s.secondaryBtn}
                        onClick={() => handleDownload(downloadMySubmission, assignment)}
                        disabled={busyId === assignment.id}
                      >
                        Download my submission
                      </button>
                    </div>
                  )}

                  <form style={s.uploadForm} onSubmit={event => handleSubmit(event, assignment)}>
                    <label style={s.fileLabel}>
                      {assignment.isSubmitted ? 'Replace submission' : 'Upload your work'}
                      <input
                        style={s.fileInput}
                        type="file"
                        accept={ACCEPTED_FILES}
                        onChange={event => {
                          const file = event.target.files?.[0] || null;
                          if (file && file.size > MAX_FILE_SIZE) {
                            event.target.value = '';
                            setFiles(current => ({ ...current, [assignment.id]: null }));
                            setError('Files must be 10 MB or smaller.');
                          } else {
                            setError('');
                            setFiles(current => ({ ...current, [assignment.id]: file }));
                          }
                        }}
                      />
                    </label>
                    <p style={s.fileHint}>PDF, Word, or PowerPoint · Max 10 MB</p>
                    <button style={s.primaryBtn} type="submit" disabled={busyId === assignment.id || !files[assignment.id]}>
                      {busyId === assignment.id ? 'Uploading...' : assignment.isSubmitted ? 'Replace submission' : 'Submit assignment'}
                    </button>
                  </form>
                </article>
              );
            })}
          </div>
        )}
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '20px 20px 0' },
  header: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  back: { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title: { fontSize: '20px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle: { fontSize: '13px', color: '#6b7280', margin: '0 0 16px' },
  list: { display: 'flex', flexDirection: 'column', gap: '12px' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '10px' },
  subjectTag: { fontSize: '11px', fontWeight: '700', color: '#2563eb' },
  status: { borderRadius: '20px', padding: '5px 8px', fontSize: '10px', fontWeight: '700', flexShrink: 0 },
  submitted: { backgroundColor: '#dcfce7', color: '#15803d' },
  overdue: { backgroundColor: '#fee2e2', color: '#b91c1c' },
  pending: { backgroundColor: '#ffedd5', color: '#c2410c' },
  cardTitle: { fontSize: '16px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' },
  meta: { fontSize: '12px', color: '#6b7280', margin: '0 0 3px' },
  instructions: { fontSize: '13px', lineHeight: '1.5', color: '#374151', margin: '12px 0' , whiteSpace: 'pre-wrap' },
  submission: { borderTop: '1px solid #e5e7eb', paddingTop: '10px', marginTop: '10px' },
  submissionInfo: { fontSize: '11px', lineHeight: '1.5', color: '#15803d', margin: '0 0 8px', overflowWrap: 'anywhere' },
  uploadForm: { borderTop: '1px solid #e5e7eb', paddingTop: '12px', marginTop: '12px' },
  fileLabel: { display: 'block', fontSize: '12px', fontWeight: '700', color: '#374151' },
  fileInput: { display: 'block', width: '100%', marginTop: '8px', fontSize: '12px' },
  fileHint: { fontSize: '10px', color: '#6b7280', margin: '6px 0 10px' },
  primaryBtn: { width: '100%', border: 'none', borderRadius: '9px', padding: '11px', backgroundColor: '#2563eb', color: '#fff', fontSize: '12px', fontWeight: '700', cursor: 'pointer' },
  secondaryBtn: { border: '1px solid #dbeafe', borderRadius: '8px', padding: '8px 10px', backgroundColor: '#eff6ff', color: '#2563eb', fontSize: '11px', fontWeight: '700', cursor: 'pointer', margin: '2px 6px 2px 0' },
  emptyCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '24px 16px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  emptyTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' },
  emptyText: { fontSize: '13px', lineHeight: '1.5', color: '#6b7280', margin: '0 0 12px' },
  link: { border: 'none', background: 'none', color: '#2563eb', fontWeight: '700', padding: 0, cursor: 'pointer' },
  error: { backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', lineHeight: '1.4', color: '#dc2626', overflowWrap: 'anywhere', margin: '0 0 12px' },
  success: { backgroundColor: '#f0fdf4', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', color: '#15803d', margin: '0 0 12px' },
};
