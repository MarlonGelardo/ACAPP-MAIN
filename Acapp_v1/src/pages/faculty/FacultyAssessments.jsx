import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { useConfirm } from '../../components/useConfirm';
import {
  createAssignment,
  deleteAssignment,
  downloadAssignmentSubmission,
  getAssignmentSubmissions,
  getFacultyAssignments,
} from '../../services/assignmentService';
import { createExam, deleteExam, getFacultyExams } from '../../services/examService';
import { getFacultySubjects } from '../../services/subjectService';
import { confirmDiscardChanges } from '../../utils/confirmations';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILES = '.pdf,.doc,.docx,.ppt,.pptx';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FacultyAssessments({ assessmentType }) {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const attachmentInput = useRef(null);
  const tab = assessmentType;
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState({});
  const [openSubmissionsId, setOpenSubmissionsId] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [examForm, setExamForm] = useState({ subjectId: '', title: '', startsAt: '', room: '', details: '' });
  const [assignmentForm, setAssignmentForm] = useState({ subjectId: '', title: '', instructions: '', dueAt: '' });
  const [attachment, setAttachment] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  const approvedSubjects = useMemo(
    () => subjects.filter(subject => subject.status === 'Approved'),
    [subjects],
  );
  const subjectOptions = approvedSubjects.map(subject => (
    <option key={subject.id} value={subject.id}>{subject.code} · {subject.section}</option>
  ));

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const results = await Promise.allSettled([
          getFacultySubjects(),
          getFacultyExams(),
          getFacultyAssignments(),
        ]);
        if (!active) return;
        const errors = [];
        if (results[0].status === 'fulfilled') setSubjects(results[0].value);
        else errors.push(`Subjects could not be loaded: ${results[0].reason?.message || String(results[0].reason)}`);
        if (results[1].status === 'fulfilled') setExams(results[1].value);
        else errors.push(`Exams could not be loaded: ${results[1].reason?.message || String(results[1].reason)}`);
        if (results[2].status === 'fulfilled') setAssignments(results[2].value);
        else errors.push(`Assignments could not be loaded: ${results[2].reason?.message || String(results[2].reason)}`);
        setError(errors.join(' '));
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

  function openForm() {
    const firstSubjectId = approvedSubjects.length ? String(approvedSubjects[0].id) : '';
    setError('');
    setFeedback('');
    setFormOpen(true);
    if (tab === 'Exams') {
      setExamForm({ subjectId: firstSubjectId, title: '', startsAt: '', room: '', details: '' });
    } else {
      setAssignmentForm({ subjectId: firstSubjectId, title: '', instructions: '', dueAt: '' });
      setAttachment(null);
      if (attachmentInput.current) attachmentInput.current.value = '';
    }
  }

  function isAssessmentFormDirty() {
    const initialSubjectId = approvedSubjects.length ? String(approvedSubjects[0].id) : '';
    if (tab === 'Exams') {
      return examForm.subjectId !== initialSubjectId
        || examForm.title !== ''
        || examForm.startsAt !== ''
        || examForm.room !== ''
        || examForm.details !== '';
    }

    return assignmentForm.subjectId !== initialSubjectId
      || assignmentForm.title !== ''
      || assignmentForm.instructions !== ''
      || assignmentForm.dueAt !== ''
      || attachment !== null;
  }

  function resetForm() {
    setFormOpen(false);
    setExamForm({ subjectId: '', title: '', startsAt: '', room: '', details: '' });
    setAssignmentForm({ subjectId: '', title: '', instructions: '', dueAt: '' });
    setAttachment(null);
    if (attachmentInput.current) attachmentInput.current.value = '';
  }

  async function cancelForm() {
    if (!await confirmDiscardChanges(isAssessmentFormDirty(), confirm)) return;
    resetForm();
  }

  async function navigateBack() {
    if (formOpen && !await confirmDiscardChanges(isAssessmentFormDirty(), confirm)) return;
    navigate('/faculty');
  }

  async function handleExamSubmit(event) {
    event.preventDefault();
    const confirmed = await confirm({
      title: 'Publish exam schedule?',
      message: `Publish "${examForm.title.trim()}" to students in the selected subject?`,
      confirmLabel: 'Publish exam',
    });
    if (!confirmed) return;
    setError('');
    setFeedback('');
    setSaving(true);
    try {
      const saved = await createExam({
        ...examForm,
        subjectId: Number(examForm.subjectId),
        startsAt: new Date(examForm.startsAt).toISOString(),
      });
      setExams(current => [...current, saved].sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt)));
      setFeedback('Exam schedule published to enrolled students.');
      setFormOpen(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleAssignmentSubmit(event) {
    event.preventDefault();
    const confirmed = await confirm({
      title: 'Publish assignment?',
      message: `Publish "${assignmentForm.title.trim()}" to students in the selected subject?`,
      confirmLabel: 'Publish assignment',
    });
    if (!confirmed) return;
    setError('');
    setFeedback('');
    const data = new FormData();
    data.append('subjectId', assignmentForm.subjectId);
    data.append('title', assignmentForm.title.trim());
    data.append('instructions', assignmentForm.instructions.trim());
    data.append('dueAt', new Date(assignmentForm.dueAt).toISOString());
    if (attachment) data.append('attachment', attachment);

    setSaving(true);
    try {
      const saved = await createAssignment(data);
      setAssignments(current => [...current, saved].sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt)));
      setFeedback('Assignment published to enrolled students.');
      setFormOpen(false);
      setAttachment(null);
      if (attachmentInput.current) attachmentInput.current.value = '';
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteExam(exam) {
    const confirmed = await confirm({
      title: 'Delete exam schedule?',
      message: `Delete "${exam.title}" from ${exam.subjectCode}?`,
      confirmLabel: 'Delete exam',
      confirmVariant: 'danger',
    });
    if (!confirmed) return;
    setBusyId(exam.id);
    setError('');
    try {
      await deleteExam(exam.id);
      setExams(current => current.filter(item => item.id !== exam.id));
      setFeedback('Exam schedule deleted.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteAssignment(assignment) {
    const confirmed = await confirm({
      title: 'Delete assignment?',
      message: `Delete "${assignment.title}" from ${assignment.subjectCode}? This also removes student submissions.`,
      confirmLabel: 'Delete assignment',
      confirmVariant: 'danger',
    });
    if (!confirmed) return;
    setBusyId(assignment.id);
    setError('');
    try {
      await deleteAssignment(assignment.id);
      setAssignments(current => current.filter(item => item.id !== assignment.id));
      setSubmissions(current => {
        const next = { ...current };
        delete next[assignment.id];
        return next;
      });
      if (openSubmissionsId === assignment.id) setOpenSubmissionsId(null);
      setFeedback('Assignment and its submissions deleted.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function toggleSubmissions(assignment) {
    if (openSubmissionsId === assignment.id) {
      setOpenSubmissionsId(null);
      return;
    }
    setOpenSubmissionsId(assignment.id);
    if (submissions[assignment.id]) return;

    setBusyId(assignment.id);
    setError('');
    try {
      const data = await getAssignmentSubmissions(assignment.id);
      setSubmissions(current => ({ ...current, [assignment.id]: data }));
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDownloadSubmission(assignmentId, submission) {
    setBusyId(assignmentId);
    setError('');
    try {
      await downloadAssignmentSubmission(assignmentId, submission);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  const visibleRecords = tab === 'Exams' ? exams : assignments;

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button
            style={s.back}
            onClick={formOpen ? cancelForm : navigateBack}
            aria-label={formOpen ? 'Cancel assessment form' : 'Back to dashboard'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>{tab}</h1>
          {!formOpen && (
            <button style={s.addBtn} onClick={openForm} disabled={!approvedSubjects.length} aria-label={`Add ${tab.toLowerCase()}`}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
          )}
        </div>
        {!formOpen && (
          <p style={s.subtitle}>
            {tab === 'Exams'
              ? 'Publish exam schedules to students enrolled in your approved subjects.'
              : 'Publish assignments to students enrolled in your approved subjects.'}
          </p>
        )}
        {error && <p role="alert" style={s.error}>{error}</p>}
        {feedback && <p role="status" style={s.success}>{feedback}</p>}

        {formOpen && (
          tab === 'Exams' ? (
            <form style={s.form} onSubmit={handleExamSubmit}>
              <h2 style={s.formTitle}>Publish exam schedule</h2>
              <label style={s.field}>Approved subject
                <select style={s.input} value={examForm.subjectId} onChange={event => setExamForm(current => ({ ...current, subjectId: event.target.value }))} required>
                  {subjectOptions}
                </select>
              </label>
              <label style={s.field}>Exam title
                <input style={s.input} value={examForm.title} maxLength={150} onChange={event => setExamForm(current => ({ ...current, title: event.target.value }))} required />
              </label>
              <label style={s.field}>Date and time
                <input style={s.input} type="datetime-local" value={examForm.startsAt} onChange={event => setExamForm(current => ({ ...current, startsAt: event.target.value }))} required />
              </label>
              <label style={s.field}>Room
                <input style={s.input} value={examForm.room} maxLength={50} onChange={event => setExamForm(current => ({ ...current, room: event.target.value }))} required />
              </label>
              <label style={s.field}>Additional details
                <textarea style={s.textarea} value={examForm.details} maxLength={3000} onChange={event => setExamForm(current => ({ ...current, details: event.target.value }))} />
              </label>
              <div style={s.formActions}>
                <button style={s.primaryBtn} type="submit" disabled={saving}>{saving ? 'Publishing...' : 'Publish exam'}</button>
                <button style={s.cancelBtn} type="button" onClick={cancelForm} disabled={saving}>Cancel</button>
              </div>
            </form>
          ) : (
            <form style={s.form} onSubmit={handleAssignmentSubmit}>
              <h2 style={s.formTitle}>Publish assignment</h2>
              <label style={s.field}>Approved subject
                <select style={s.input} value={assignmentForm.subjectId} onChange={event => setAssignmentForm(current => ({ ...current, subjectId: event.target.value }))} required>
                  {subjectOptions}
                </select>
              </label>
              <label style={s.field}>Assignment title
                <input style={s.input} value={assignmentForm.title} maxLength={150} onChange={event => setAssignmentForm(current => ({ ...current, title: event.target.value }))} required />
              </label>
              <label style={s.field}>Due date and time
                <input style={s.input} type="datetime-local" value={assignmentForm.dueAt} onChange={event => setAssignmentForm(current => ({ ...current, dueAt: event.target.value }))} required />
              </label>
              <label style={s.field}>Instructions
                <textarea style={s.textarea} value={assignmentForm.instructions} maxLength={3000} onChange={event => setAssignmentForm(current => ({ ...current, instructions: event.target.value }))} required />
              </label>
              <label style={s.field}>Optional attachment
                <input
                  ref={attachmentInput}
                  style={s.input}
                  type="file"
                  accept={ACCEPTED_FILES}
                  onChange={event => {
                    const selected = event.target.files?.[0] || null;
                    if (selected && selected.size > MAX_FILE_SIZE) {
                      event.target.value = '';
                      setAttachment(null);
                      setError('Attachments must be 10 MB or smaller.');
                    } else {
                      setError('');
                      setAttachment(selected);
                    }
                  }}
                />
                <span style={s.fileNote}>PDF, Word, or PowerPoint · Max 10 MB</span>
              </label>
              <div style={s.formActions}>
                <button style={s.primaryBtn} type="submit" disabled={saving}>{saving ? 'Publishing...' : 'Publish assignment'}</button>
                <button style={s.cancelBtn} type="button" onClick={cancelForm} disabled={saving}>Cancel</button>
              </div>
            </form>
          )
        )}

        {!formOpen && (
          <>
            <div style={s.sectionHeading}>
              <h2 style={s.sectionTitle}>{tab === 'Exams' ? 'Published exam schedules' : 'Published assignments'}</h2>
              <span style={s.count}>{loading ? '…' : visibleRecords.length}</span>
            </div>
            {loading ? <p style={s.empty}>Loading records...</p> : visibleRecords.length === 0 ? (
              <p style={s.empty}>No {tab.toLowerCase()} have been published for your approved subjects.</p>
            ) : (
              <div style={s.list}>
                {visibleRecords.map(record => (
                  <div key={record.id} style={s.recordCard}>
                    <div style={s.recordHeading}>
                      <div style={s.recordInfo}>
                        <p style={s.recordTitle}>{record.title}</p>
                        <p style={s.recordMeta}>{record.subjectCode} · {record.subjectName} · {record.section}</p>
                        <p style={s.recordMeta}>{tab === 'Exams' ? formatDate(record.startsAt) : `Due ${formatDate(record.dueAt)}`}</p>
                        {tab === 'Exams' && <p style={s.recordMeta}>Room {record.room}</p>}
                        {tab === 'Assignments' && <p style={s.recordMeta}>{record.submissionCount} submissions{record.attachmentFileName ? ` · Attachment: ${record.attachmentFileName}` : ''}</p>}
                      </div>
                      <button
                        style={s.deleteBtn}
                        onClick={() => tab === 'Exams' ? handleDeleteExam(record) : handleDeleteAssignment(record)}
                        disabled={busyId === record.id}
                        aria-label={`Delete ${record.title}`}
                      >
                        {busyId === record.id ? '...' : 'Delete'}
                      </button>
                    </div>
                    {tab === 'Exams' && record.details && <p style={s.recordDetails}>{record.details}</p>}
                    {tab === 'Assignments' && (
                      <>
                        <p style={s.recordDetails}>{record.instructions}</p>
                        <button style={s.submissionsBtn} onClick={() => toggleSubmissions(record)} disabled={busyId === record.id}>
                          {openSubmissionsId === record.id ? 'Hide submissions' : `View submissions (${record.submissionCount})`}
                        </button>
                        {openSubmissionsId === record.id && (
                          <div style={s.submissionsList}>
                            {busyId === record.id && <p style={s.empty}>Loading submissions...</p>}
                            {!busyId && submissions[record.id]?.length === 0 && <p style={s.empty}>No student submissions yet.</p>}
                            {submissions[record.id]?.map(submission => (
                              <div key={submission.studentId} style={s.submissionRow}>
                                <div style={s.recordInfo}>
                                  <p style={s.recordTitle}>{submission.studentName} · {submission.studentUsername}</p>
                                  <p style={s.recordMeta}>{submission.fileName} · {formatSize(submission.fileSize)} · {formatDate(submission.uploadedAt)}{submission.isLate ? ' · Late' : ''}</p>
                                </div>
                                <button
                                  style={s.downloadBtn}
                                  onClick={() => handleDownloadSubmission(record.id, submission)}
                                  disabled={busyId === record.id}
                                >
                                  Download
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </div>
                ))}
              </div>
            )}
            {!approvedSubjects.length && !loading && <p style={s.empty}>You need an approved subject before you can publish exams or assignments.</p>}
          </>
        )}
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0' },
  header: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' },
  back: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title: { flex: 1, fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  addBtn: { width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#2563eb', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '14px' },
  tab: { flex: 1, padding: '11px', borderRadius: '12px', border: '1px solid #d1d5db', fontSize: '13px', fontWeight: '700', color: '#374151', backgroundColor: '#fff', cursor: 'pointer' },
  activeTab: { backgroundColor: '#2563eb', color: '#fff', borderColor: '#2563eb' },
  form: { backgroundColor: '#fff', borderRadius: '14px', padding: '16px', marginBottom: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  formTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 14px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '12px' },
  input: { width: '100%', boxSizing: 'border-box', padding: '11px 12px', border: '1.5px solid #e5e7eb', borderRadius: '9px', fontSize: '13px', color: '#0f1419', backgroundColor: '#fff' },
  textarea: { width: '100%', minHeight: '90px', boxSizing: 'border-box', padding: '11px 12px', border: '1.5px solid #e5e7eb', borderRadius: '9px', fontSize: '13px', color: '#0f1419', resize: 'vertical' },
  fileNote: { fontSize: '11px', fontWeight: '400', color: '#6b7280' },
  formActions: { display: 'flex', gap: '8px', marginTop: '4px' },
  primaryBtn: { flex: 1, padding: '12px', border: 'none', borderRadius: '10px', backgroundColor: '#2563eb', color: '#fff', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  cancelBtn: { padding: '12px 16px', border: 'none', borderRadius: '10px', backgroundColor: '#f3f4f6', color: '#374151', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  sectionHeading: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: 0 },
  count: { fontSize: '12px', fontWeight: '700', color: '#2563eb' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  recordCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  recordHeading: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px' },
  recordInfo: { minWidth: 0, flex: 1 },
  recordTitle: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 4px' },
  recordMeta: { fontSize: '11px', lineHeight: '1.45', color: '#6b7280', margin: '0 0 3px', overflowWrap: 'anywhere' },
  recordDetails: { fontSize: '12px', lineHeight: '1.5', color: '#374151', margin: '8px 0 0', whiteSpace: 'pre-wrap' },
  deleteBtn: { border: 'none', borderRadius: '8px', padding: '7px 10px', backgroundColor: '#fef2f2', color: '#dc2626', fontSize: '11px', fontWeight: '700', cursor: 'pointer', flexShrink: 0 },
  submissionsBtn: { border: 'none', background: 'none', padding: '10px 0 0', color: '#2563eb', fontSize: '12px', fontWeight: '700', cursor: 'pointer' },
  submissionsList: { borderTop: '1px solid #e5e7eb', marginTop: '10px', paddingTop: '8px' },
  submissionRow: { display: 'flex', alignItems: 'center', gap: '10px', borderTop: '1px solid #f3f4f6', padding: '10px 0' },
  downloadBtn: { border: '1px solid #dbeafe', borderRadius: '8px', padding: '7px 10px', backgroundColor: '#eff6ff', color: '#2563eb', fontSize: '11px', fontWeight: '700', cursor: 'pointer', flexShrink: 0 },
  empty: { backgroundColor: '#fff', borderRadius: '14px', padding: '20px 14px', textAlign: 'center', fontSize: '13px', color: '#6b7280' },
  error: { backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', lineHeight: '1.4', color: '#dc2626', overflowWrap: 'anywhere', margin: '0 0 12px' },
  success: { backgroundColor: '#f0fdf4', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', color: '#15803d', margin: '0 0 12px' },
};
