import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import DocumentPreviewModal from '../../components/DocumentPreviewModal';
import { useConfirm } from '../../components/useConfirm';
import {
  createAssignment,
  deleteAssignment,
  downloadAssignmentSubmission,
  getAssignmentAttachmentPreview,
  getAssignmentSubmissionPreview,
  getAssignmentSubmissions,
  getFacultyAssignments,
  publishAssignmentSubmissionScore,
  saveAssignmentSubmissionScore,
  updateAssignmentDueDate,
} from '../../services/assignmentService';
import { createExam, deleteExam, getFacultyExams } from '../../services/examService';
import { getFacultySubjects } from '../../services/subjectService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { formatDisplayName } from '../../utils/displayName';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILES = '.pdf,.doc,.docx,.ppt,.pptx';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

function getExamEndAt(startsAt, durationMinutes) {
  const start = new Date(startsAt);
  const duration = Number(durationMinutes);
  if (!startsAt || Number.isNaN(start.getTime()) || !Number.isFinite(duration) || duration <= 0) return null;
  return new Date(start.getTime() + duration * 60_000);
}

function toLocalDateTimeInputValue(date = new Date()) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return localDate.toISOString().slice(0, 16);
}

function formatSize(bytes) {
  return bytes < 1024 * 1024
    ? `${Math.max(1, Math.round(bytes / 1024))} KB`
    : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function FacultyAssessments({ assessmentType }) {
  const navigate = useNavigate();
  const location = useLocation();
  const confirm = useConfirm();
  const attachmentInput = useRef(null);
  const [selectedType, setSelectedType] = useState(assessmentType || 'Exams');
  const [hubOpen, setHubOpen] = useState(() => !assessmentType);
  const tab = assessmentType || selectedType;
  const tabLabel = tab === 'Exams' ? 'Exams' : 'Schoolworks';
  const earliestDateTime = toLocalDateTimeInputValue();
  const [subjects, setSubjects] = useState([]);
  const [exams, setExams] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState({});
  const [openSubmissionsId, setOpenSubmissionsId] = useState(null);
  const [editingDueDateId, setEditingDueDateId] = useState(null);
  const [dueDateDraft, setDueDateDraft] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [examForm, setExamForm] = useState({ subjectId: '', title: '', startsAt: '', durationMinutes: '120', room: '', details: '' });
  const [assignmentForm, setAssignmentForm] = useState({ subjectId: '', title: '', instructions: '', dueAt: '', maxScore: '100' });
  const [attachment, setAttachment] = useState(null);
  const [scoreDrafts, setScoreDrafts] = useState({});
  const [preview, setPreview] = useState(null);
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
    <option key={subject.id} value={String(subject.id ?? '')}>{subject.code} · {subject.section}</option>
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
        else errors.push(`Schoolworks could not be loaded: ${results[2].reason?.message || String(results[2].reason)}`);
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

  function openForm(subjectId = null) {
    const firstSubjectId = subjectId !== null
      ? String(subjectId)
      : approvedSubjects.length ? String(approvedSubjects[0].id) : '';
    setError('');
    setFeedback('');
    setFormOpen(true);
    if (tab === 'Exams') {
      setExamForm({ subjectId: firstSubjectId, title: '', startsAt: '', durationMinutes: '120', room: '', details: '' });
    } else {
      setAssignmentForm({ subjectId: firstSubjectId, title: '', instructions: '', dueAt: '', maxScore: '100' });
      setAttachment(null);
      if (attachmentInput.current) attachmentInput.current.value = '';
    }
  }

  useEffect(() => {
    const requestedSubjectId = location.state?.createForSubjectId;
    if (requestedSubjectId == null || subjects.length === 0) return;

    const subject = approvedSubjects.find(item => String(item.id) === String(requestedSubjectId));
    if (!subject) return;

    openForm(subject.id);
    navigate(location.pathname, { replace: true, state: null });
  }, [approvedSubjects, location.pathname, location.state, navigate, subjects.length, tab]);

  function isAssessmentFormDirty() {
    const initialSubjectId = approvedSubjects.length ? String(approvedSubjects[0].id) : '';
    if (tab === 'Exams') {
      return examForm.subjectId !== initialSubjectId
        || examForm.title !== ''
        || examForm.startsAt !== ''
        || examForm.durationMinutes !== '120'
        || examForm.room !== ''
        || examForm.details !== '';
    }

    return assignmentForm.subjectId !== initialSubjectId
      || assignmentForm.title !== ''
      || assignmentForm.instructions !== ''
      || assignmentForm.dueAt !== ''
      || assignmentForm.maxScore !== '100'
      || attachment !== null;
  }

  function resetForm() {
    setFormOpen(false);
    setExamForm({ subjectId: '', title: '', startsAt: '', durationMinutes: '120', room: '', details: '' });
    setAssignmentForm({ subjectId: '', title: '', instructions: '', dueAt: '', maxScore: '100' });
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
    const subjectId = Number(examForm.subjectId);
    if (!Number.isSafeInteger(subjectId) || subjectId < 1
      || !approvedSubjects.some(subject => Number(subject.id) === subjectId)) {
      setError('Choose an approved class before publishing the exam.');
      return;
    }
    if (!examForm.startsAt || new Date(examForm.startsAt).getTime() <= Date.now()) {
      setError('Choose an exam start time in the future.');
      return;
    }
    const durationMinutes = Number(examForm.durationMinutes);
    if (!Number.isInteger(durationMinutes) || durationMinutes < 15 || durationMinutes > 480) {
      setError('Exam duration must be between 15 minutes and 8 hours.');
      return;
    }
    const confirmed = await confirm({
      title: 'Publish exam schedule?',
      message: `Publish "${examForm.title.trim()}" to students in the selected class?`,
      confirmLabel: 'Publish exam',
    });
    if (!confirmed) return;
    setError('');
    setFeedback('');
    setSaving(true);
    try {
      const saved = await createExam({
        ...examForm,
        subjectId,
        startsAt: new Date(examForm.startsAt).toISOString(),
        durationMinutes,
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
    const subjectId = Number(assignmentForm.subjectId);
    if (!Number.isSafeInteger(subjectId) || subjectId < 1
      || !approvedSubjects.some(subject => Number(subject.id) === subjectId)) {
      setError('Choose an approved class before publishing schoolwork.');
      return;
    }
    if (!assignmentForm.dueAt || new Date(assignmentForm.dueAt).getTime() <= Date.now()) {
      setError('Choose a schoolwork closing date and time in the future.');
      return;
    }
    const confirmed = await confirm({
      title: 'Publish schoolwork?',
      message: `Publish "${assignmentForm.title.trim()}" to students in the selected class?`,
      confirmLabel: 'Publish schoolwork',
    });
    if (!confirmed) return;
    setError('');
    setFeedback('');
    const data = new FormData();
    data.append('subjectId', String(subjectId));
    data.append('title', assignmentForm.title.trim());
    data.append('instructions', assignmentForm.instructions.trim());
    data.append('dueAt', new Date(assignmentForm.dueAt).toISOString());
    data.append('maxScore', assignmentForm.maxScore);
    if (attachment) data.append('attachment', attachment);

    setSaving(true);
    try {
      const saved = await createAssignment(data);
      setAssignments(current => [...current, saved].sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt)));
      setFeedback('Schoolwork published to enrolled students.');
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
      title: 'Delete schoolwork?',
      message: `Delete "${assignment.title}" from ${assignment.subjectCode}? This also removes student submissions.`,
      confirmLabel: 'Delete schoolwork',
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
      setFeedback('Schoolwork and its submissions deleted.');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  function startDueDateEdit(assignment) {
    setEditingDueDateId(assignment.id);
    const existingDueAt = new Date(assignment.dueAt);
    const initialDueAt = existingDueAt.getTime() > Date.now()
      ? existingDueAt
      : new Date(Date.now() + 60_000);
    setDueDateDraft(toLocalDateTimeInputValue(initialDueAt));
    setError('');
    setFeedback('');
  }

  async function handleUpdateAssignmentDueDate(event, assignment) {
    event.preventDefault();
    const parsedDueAt = new Date(dueDateDraft);
    if (!dueDateDraft || Number.isNaN(parsedDueAt.getTime()) || parsedDueAt.getTime() <= Date.now()) {
      setError('Choose a due date and time in the future.');
      return;
    }

    setBusyId(assignment.id);
    setError('');
    setFeedback('');
    try {
      const updated = await updateAssignmentDueDate(assignment.id, parsedDueAt.toISOString());
      setAssignments(current => current.map(item => item.id === assignment.id
        ? { ...item, dueAt: updated.dueAt }
        : item));
      setEditingDueDateId(null);
      setDueDateDraft('');
      setFeedback(`Due date for "${assignment.title}" updated.`);
    } catch (requestError) {
      setError(requestError.message || 'Could not update the due date.');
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
      const data = (await getAssignmentSubmissions(assignment.id)).sort((left, right) => {
        const leftParts = (left.studentName || '').trim().split(/\s+/);
        const rightParts = (right.studentName || '').trim().split(/\s+/);
        const leftLast = left.studentLastName || leftParts.at(-1) || '';
        const rightLast = right.studentLastName || rightParts.at(-1) || '';
        const lastNameOrder = leftLast.localeCompare(rightLast, undefined, { sensitivity: 'base' });
        return lastNameOrder || (left.studentFirstName || leftParts[0] || '').localeCompare(right.studentFirstName || rightParts[0] || '', undefined, { sensitivity: 'base' });
      });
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

  async function handlePreviewSubmission(assignmentId, submission) {
    setBusyId(assignmentId);
    setError('');
    try {
      const blob = await getAssignmentSubmissionPreview(assignmentId, submission);
      setPreview({ fileName: submission.fileName, blob });
    } catch (requestError) {
      setError(`Could not preview ${submission.fileName}: ${requestError.message}`);
    } finally {
      setBusyId(null);
    }
  }

  async function handlePreviewAssignmentAttachment(assignment) {
    setBusyId(assignment.id);
    setError('');
    try {
      const blob = await getAssignmentAttachmentPreview(assignment);
      setPreview({ fileName: assignment.attachmentFileName, blob });
    } catch (requestError) {
      setError('Could not preview ' + assignment.attachmentFileName + ': ' + requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleSaveSubmissionScore(assignment, submission) {
    const rawScore = scoreDrafts[assignment.id]?.[submission.studentId] ?? submission.score ?? '';
    const score = Number(rawScore);
    if (rawScore === '' || !Number.isFinite(score) || score < 0 || score > assignment.maxScore) {
      setError(`Enter a score from 0 to ${assignment.maxScore}.`);
      return;
    }

    setBusyId(assignment.id);
    setError('');
    setFeedback('');
    try {
      const saved = await saveAssignmentSubmissionScore(assignment.id, submission.studentId, score);
      setSubmissions(current => ({
        ...current,
        [assignment.id]: current[assignment.id].map(item => item.studentId === submission.studentId ? saved : item),
      }));
      setScoreDrafts(current => ({
        ...current,
        [assignment.id]: { ...current[assignment.id], [submission.studentId]: String(saved.score) },
      }));
      setFeedback(`Score saved for ${formatDisplayName(submission)}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handlePublishSubmissionScore(assignment, submission) {
    if (submission.score === null || submission.score === undefined) {
      setError('Save a score before publishing it.');
      return;
    }
    setBusyId(assignment.id);
    setError('');
    setFeedback('');
    try {
      const published = await publishAssignmentSubmissionScore(assignment.id, submission.studentId);
      setSubmissions(current => ({
        ...current,
        [assignment.id]: current[assignment.id].map(item => item.studentId === submission.studentId ? published : item),
      }));
      setFeedback(`Score published to ${formatDisplayName(submission)}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  function closePreview() {
    setPreview(null);
  }

  const visibleRecords = tab === 'Exams' ? exams : assignments;
  const subjectGroups = [...visibleRecords.reduce((groups, record) => {
    const key = String(record.subjectId ?? `${record.subjectCode || ''}|${record.subjectName || ''}|${record.section || ''}`);
    if (!groups.has(key)) {
      groups.set(key, {
        key,
        subjectCode: record.subjectCode || 'Subject',
        subjectName: record.subjectName || '',
        section: record.section || '',
        records: [],
      });
    }
    groups.get(key).records.push(record);
    return groups;
  }, new Map()).values()].sort((first, second) =>
    `${first.subjectCode} ${first.section}`.localeCompare(`${second.subjectCode} ${second.section}`),
  );

  if (!assessmentType && hubOpen) {
    const hubCardStyle = {
      display: 'flex', alignItems: 'center', gap: 16, width: '100%', padding: 18,
      border: 0, borderRadius: 16, background: '#fff', color: '#0c2347',
      font: 'inherit', textAlign: 'left', cursor: 'pointer', boxShadow: '0 4px 16px rgba(15,20,25,.06)',
    };
    const openType = type => {
      setSelectedType(type);
      setHubOpen(false);
    };

    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <style>{`
          .fac-assess-hub-page { min-height: 100vh; padding: 16px 10px 28px; background: #eaf5ff; color: #0c2347; font-family: system-ui, 'Segoe UI', sans-serif; }
          .fac-assess-hub-cards { display: grid; gap: 14px; padding: 0 32px; }
          @media (max-width: 760px) {
            .fac-assess-hub-page { padding: 17px 14px 24px; }
            .fac-assess-hub-cards { padding-right: 16px; padding-left: 16px; }
          }
          @media (max-width: 360px) {
            .fac-assess-hub-page { padding-right: 11px; padding-left: 11px; }
            .fac-assess-hub-cards { padding-right: 12px; padding-left: 12px; }
          }
        `}</style>
        <main className="fac-assess-hub-page">
          <header style={{ position: 'relative', marginBottom: 24, padding: '22px', overflow: 'hidden', border: '1px solid rgba(255,255,255,.18)', borderRadius: 18, background: 'linear-gradient(128deg,#081f48 0%,#123b77 38%,#1d5eab 70%,#2f86cd 100%)', boxShadow: '0 6px 18px rgba(10,42,94,.14)', color: '#fff' }}>
            <button type="button" onClick={navigateBack} aria-label="Back to dashboard" style={{ display: 'grid', placeItems: 'center', width: 38, height: 38, marginBottom: 18, border: '1px solid rgba(255,255,255,.24)', borderRadius: 12, background: 'rgba(255,255,255,.14)', color: '#fff', cursor: 'pointer' }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
            </button>
            <p style={{ margin: '0 0 5px', color: '#c7ddf6', fontSize: 11, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase' }}>Academic Record</p>
            <h1 style={{ margin: '0 0 6px', color: '#fff', fontSize: 26, fontWeight: 800, letterSpacing: -0.5 }}>Exams &amp; Schoolworks</h1>
            <p style={{ margin: 0, color: 'rgba(255,255,255,.86)', fontSize: 13, fontWeight: 500, lineHeight: 1.5 }}>Manage exam schedules and class assignments in one place.</p>
          </header>

          <section className="fac-assess-hub-cards" aria-label="Exams and schoolworks">
            <button type="button" onClick={() => openType('Exams')} style={hubCardStyle}>
              <span aria-hidden="true" style={{ display: 'grid', placeItems: 'center', width: 48, height: 48, flex: '0 0 48px', borderRadius: 14, background: '#ecfeff', color: '#0891b2' }}>
                <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 15h3M8 18h8"/></svg>
              </span>
              <span style={{ display: 'grid', flex: 1, gap: 5 }}><strong style={{ fontSize: 14 }}>Exam schedules</strong><span style={{ fontSize: 13, lineHeight: 1.5 }}>Publish and manage exams for your approved classes.</span></span>
              <span aria-hidden="true" style={{ color: '#94a3b8', fontSize: 26, lineHeight: 1 }}>›</span>
            </button>
            <button type="button" onClick={() => openType('Assignments')} style={hubCardStyle}>
              <span aria-hidden="true" style={{ display: 'grid', placeItems: 'center', width: 48, height: 48, flex: '0 0 48px', borderRadius: 14, background: '#f5f3ff', color: '#7c3aed' }}>
                <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M8 13h8M8 17h8"/></svg>
              </span>
              <span style={{ display: 'grid', flex: 1, gap: 5 }}><strong style={{ fontSize: 14 }}>Schoolworks</strong><span style={{ fontSize: 13, lineHeight: 1.5 }}>Publish coursework, review submissions, and manage scores.</span></span>
              <span aria-hidden="true" style={{ color: '#94a3b8', fontSize: 26, lineHeight: 1 }}>›</span>
            </button>
          </section>
        </main>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

        /* ===============================
           Base Variables & Layout
           =============================== */
        .fac-assess-page {
          --ass-bg: #f8fafc;
          --ass-surface: #ffffff;
          --ass-text-main: #0f172a;
          --ass-text-muted: #64748b;
          --ass-border: #e2e8f0;
          --ass-primary: #3b82f6;
          --ass-primary-hover: #2563eb;
          --ass-danger: #ef4444;
          --ass-danger-bg: #fef2f2;
          --ass-success: #10b981;
          --ass-success-bg: #ecfdf5;
          --ass-radius: 16px;
          --ass-radius-sm: 10px;
          --ass-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
          --ass-shadow-md: 0 4px 12px rgba(15, 23, 42, 0.06);
          --ass-shadow-hover: 0 12px 24px -8px rgba(15, 23, 42, 0.12);
          --ass-transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);

          background-color: var(--ass-bg);
          min-height: 100vh;
          padding: 16px 10px 0;
          font-family: 'Montserrat', sans-serif;
          animation: assFadeIn 0.4s ease-out both;
        }

        /* ===============================
           Typography Helpers
           =============================== */
        .fac-assess-header-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 34px;
          letter-spacing: 1px;
          line-height: 1;
          flex: 1;
          margin: 0;
          color: var(--ass-text-main);
        }
        
        .fac-assess-form-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 28px;
          letter-spacing: 1px;
          margin: 0 0 20px;
          color: var(--ass-text-main);
        }

        .fac-assess-section-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 24px;
          letter-spacing: 1px;
          margin: 0;
          color: var(--ass-text-main);
        }

        .fac-assess-card-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 22px;
          letter-spacing: 0.5px;
          line-height: 1.1;
          margin: 0 0 8px;
          color: var(--ass-text-main);
        }

        /* ===============================
           Top Bar & Navigation
           =============================== */
        .fac-assess-topbar {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }
        .fac-assess-icon-btn {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border: 1px solid var(--ass-border);
          border-radius: 50%;
          background: var(--ass-surface);
          color: var(--ass-text-main);
          cursor: pointer;
          box-shadow: var(--ass-shadow-sm);
          transition: var(--ass-transition);
        }
        .fac-assess-icon-btn:hover {
          background: #f1f5f9;
          transform: translateX(-2px);
        }
        .fac-assess-icon-btn:active {
          transform: scale(0.95);
        }
        .fac-assess-subtitle {
          margin: 0 0 20px;
          color: var(--ass-text-muted);
          font-size: 13px;
          font-weight: 500;
          line-height: 1.5;
        }
        .fac-assess-add-btn {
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
          transition: var(--ass-transition);
        }
        .fac-assess-add-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4), inset 0 2px 0 rgba(255,255,255,0.2);
        }
        .fac-assess-add-btn:active:not(:disabled) {
          transform: translateY(1px) scale(0.96);
        }
        .fac-assess-add-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          box-shadow: none;
          background: #94a3b8;
        }

        /* ===============================
           Buttons & Inputs
           =============================== */
        .fac-assess-btn-primary {
          width: 100%;
          padding: 14px;
          border: none;
          border-radius: var(--ass-radius-sm);
          background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
          color: #ffffff;
          font-family: inherit;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
          transition: var(--ass-transition);
        }
        .fac-assess-btn-primary:hover:not(:disabled) {
          background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%);
          transform: translateY(-1px);
        }
        .fac-assess-btn-primary:active:not(:disabled) {
          transform: translateY(1px) scale(0.98);
        }
        .fac-assess-btn-primary:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        
        .fac-assess-cancel-btn {
          padding: 14px 20px;
          border: 1px solid var(--ass-border);
          border-radius: var(--ass-radius-sm);
          background: #ffffff;
          color: #475569;
          font-family: inherit;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: var(--ass-transition);
        }
        .fac-assess-cancel-btn:hover {
          background: #f1f5f9;
          color: var(--ass-text-main);
        }

        /* ===============================
           Forms
           =============================== */
        .fac-assess-form-card {
          background: var(--ass-surface);
          border-radius: var(--ass-radius);
          padding: 24px;
          box-shadow: var(--ass-shadow-md);
          border: 1px solid var(--ass-border);
          margin-bottom: 20px;
          animation: assSlideUp 0.3s ease-out both;
        }
        .fac-assess-field {
          display: flex;
          flex-direction: column;
          gap: 6px;
          margin-bottom: 16px;
        }
        .fac-assess-field > span {
          color: #475569;
          font-size: 11px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }
        .fac-assess-input {
          width: 100%;
          box-sizing: border-box;
          padding: 14px 16px;
          border: 1px solid var(--ass-border);
          border-radius: var(--ass-radius-sm);
          background: #f8fafc;
          color: var(--ass-text-main);
          font-family: inherit;
          font-size: 14px;
          transition: var(--ass-transition);
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
        }
        .fac-assess-input:focus {
          outline: none;
          background: #ffffff;
          border-color: var(--ass-primary);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
        }
        .fac-assess-textarea {
          width: 100%;
          min-height: 100px;
          box-sizing: border-box;
          padding: 14px 16px;
          border: 1px solid var(--ass-border);
          border-radius: var(--ass-radius-sm);
          background: #f8fafc;
          color: var(--ass-text-main);
          font-family: inherit;
          font-size: 14px;
          resize: vertical;
          transition: var(--ass-transition);
          box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
        }
        .fac-assess-textarea:focus {
          outline: none;
          background: #ffffff;
          border-color: var(--ass-primary);
          box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
        }
        
        .fac-assess-file-input-wrapper {
          padding: 16px;
          border: 2px dashed var(--ass-border);
          border-radius: var(--ass-radius-sm);
          background: #f8fafc;
          text-align: center;
          transition: var(--ass-transition);
          cursor: pointer;
          position: relative;
        }
        .fac-assess-file-input-wrapper:hover {
          border-color: var(--ass-primary);
          background: #eff6ff;
        }
        .fac-assess-file-input-wrapper input[type="file"] {
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          width: 100%; height: 100%;
          opacity: 0;
          cursor: pointer;
        }
        .fac-assess-file-hint {
          font-size: 12px;
          font-weight: 500;
          color: var(--ass-text-muted);
          margin-top: 4px;
        }

        .fac-assess-form-actions {
          display: flex;
          gap: 12px;
          margin-top: 24px;
        }
        .fac-assess-form-actions .fac-assess-btn-primary {
          flex: 1;
        }

        /* ===============================
           Records List
           =============================== */
        .fac-assess-section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
          padding: 0 4px;
        }
        .fac-assess-count {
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

        .fac-assess-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .fac-assess-subject-group { display: flex; flex-direction: column; gap: 10px; }
        .fac-assess-subject-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 15px; border: 1px solid var(--ass-border); border-radius: 13px; background: #eef5ff; }
        .fac-assess-subject-heading-main { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px; min-width: 0; }
        .fac-assess-subject-heading-code { color: #1d4ed8; font-size: 12px; font-weight: 800; }
        .fac-assess-subject-heading-name { color: var(--ass-text-main); font-size: 14px; font-weight: 800; }
        .fac-assess-subject-heading-section { color: var(--ass-text-muted); font-size: 12px; font-weight: 600; }
        .fac-assess-subject-heading-count { flex: 0 0 auto; padding: 4px 9px; border-radius: 999px; background: #dbeafe; color: #1d4ed8; font-size: 11px; font-weight: 700; }
        .fac-assess-card {
          background: linear-gradient(145deg, #ffffff 0%, #fcfdfe 100%);
          border: 1px solid var(--ass-border);
          border-radius: var(--ass-radius);
          padding: 20px;
          box-shadow: var(--ass-shadow-md);
          transition: var(--ass-transition);
          position: relative;
          overflow: hidden;
        }
        .fac-assess-card::before {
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
        .fac-assess-card:hover {
          transform: translateY(-3px);
          box-shadow: var(--ass-shadow-hover);
          border-color: #cbd5e1;
        }
        .fac-assess-card:hover::before {
          opacity: 1;
        }

        .fac-assess-card-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 16px;
        }
        .fac-assess-card-info {
          flex: 1;
          min-width: 0;
        }
        .fac-assess-card-meta {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 8px;
          color: var(--ass-text-muted);
          font-size: 12px;
          font-weight: 500;
          margin-bottom: 4px;
        }
        .fac-assess-subject-pill {
          padding: 2px 8px;
          border-radius: 6px;
          background: #eff6ff;
          color: var(--ass-primary);
          font-weight: 700;
          font-size: 11px;
        }
        .fac-assess-dot {
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #cbd5e1;
        }
        
        .fac-assess-card-details {
          font-size: 13px;
          line-height: 1.6;
          color: #334155;
          margin: 12px 0 0;
          padding: 12px;
          background: #f8fafc;
          border-radius: var(--ass-radius-sm);
          border: 1px solid #f1f5f9;
          white-space: pre-wrap;
        }

        .fac-assess-delete-btn {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 8px 12px;
          border: none;
          border-radius: 8px;
          background: #fef2f2;
          color: var(--ass-danger);
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: var(--ass-transition);
          flex-shrink: 0;
        }
        .fac-assess-delete-btn:hover {
          background: #fee2e2;
        }

        /* Submissions Area */
        .fac-assess-submissions-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 16px;
          padding: 10px 16px;
          border: 1px solid #bfdbfe;
          border-radius: var(--ass-radius-sm);
          background: #eff6ff;
          color: var(--ass-primary);
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: var(--ass-transition);
        }
        .fac-assess-submissions-btn:hover {
          background: #dbeafe;
          border-color: #93c5fd;
        }

        .fac-assess-submissions-container {
          margin-top: 16px;
          border-top: 1px solid var(--ass-border);
          padding-top: 16px;
          animation: assSlideDown 0.3s ease-out;
        }
        .fac-assess-submission-row {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 12px;
          padding: 12px;
          background: #f8fafc;
          border-radius: var(--ass-radius-sm);
          border: 1px solid var(--ass-border);
          margin-bottom: 8px;
        }
        .fac-assess-avatar {
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          flex-shrink: 0;
          border-radius: 50%;
          background: linear-gradient(135deg, #e0e7ff 0%, #bfdbfe 100%);
          color: #1e40af;
          font-size: 13px;
          font-weight: 800;
        }
        .fac-assess-sub-info {
          flex: 1;
          min-width: 0;
        }
        .fac-assess-sub-name {
          margin: 0 0 2px;
          color: var(--ass-text-main);
          font-size: 13px;
          font-weight: 700;
        }
        .fac-assess-sub-meta {
          margin: 0;
          color: var(--ass-text-muted);
          font-size: 11px;
          font-weight: 500;
        }
        .fac-assess-download-btn {
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 8px 12px;
          border: none;
          border-radius: 8px;
          background: #ffffff;
          color: var(--ass-primary);
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          box-shadow: 0 1px 3px rgba(0,0,0,0.1);
          transition: var(--ass-transition);
        }
        .fac-assess-download-btn:hover {
          color: #1d4ed8;
          box-shadow: 0 2px 6px rgba(0,0,0,0.15);
          transform: translateY(-1px);
        }

        /* ===============================
           Empty States & Alerts
           =============================== */
        .fac-assess-alert {
          padding: 14px 16px;
          border-radius: var(--ass-radius-sm);
          font-size: 13px;
          font-weight: 500;
          line-height: 1.5;
          margin-bottom: 16px;
          animation: assSlideUp 0.3s ease-out both;
        }
        .fac-assess-alert.is-error {
          background: #fef2f2;
          color: #991b1b;
          border: 1px solid #fecaca;
          border-left: 4px solid #ef4444;
        }
        .fac-assess-alert.is-success {
          background: #ecfdf5;
          color: #065f46;
          border: 1px solid #a7f3d0;
          border-left: 4px solid #10b981;
        }

        .fac-assess-empty-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 2px dashed #cbd5e1;
          border-radius: var(--ass-radius);
          text-align: center;
          margin-top: 12px;
        }
        .fac-assess-empty-icon {
          display: grid;
          place-items: center;
          margin-bottom: 16px;
          filter: drop-shadow(0 8px 16px rgba(59, 130, 246, 0.15));
        }
        .fac-assess-empty-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 28px;
          letter-spacing: 1px;
          margin: 0 0 8px;
          color: var(--ass-text-main);
        }
        .fac-assess-empty-desc {
          margin: 0;
          color: var(--ass-text-muted);
          font-size: 14px;
          line-height: 1.5;
          max-width: 280px;
        }

        /* ===============================
           Loading Skeleton
           =============================== */
        .fac-assess-skeleton-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .fac-assess-skeleton-item {
          height: 140px;
          border-radius: var(--ass-radius);
          background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
          background-size: 200% 100%;
          animation: assShimmer 1.5s infinite;
          box-shadow: var(--ass-shadow-sm);
        }

        @media (max-width: 760px) {
          .fac-assess-page { padding: 17px 14px 0; }
        }
        @media (max-width: 360px) {
          .fac-assess-page { padding-right: 11px; padding-left: 11px; }
        }

        /* ===============================
           Animations
           =============================== */
        @keyframes assSlideUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes assSlideDown {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes assFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes assShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>

      <div className="fac-assess-page">
        <div className="fac-assess-topbar">
          <button
            className="fac-assess-icon-btn"
            onClick={formOpen ? cancelForm : !assessmentType ? () => setHubOpen(true) : navigateBack}
            aria-label={formOpen ? 'Cancel assessment form' : assessmentType ? 'Back to dashboard' : 'Back to exams and schoolworks'}
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 className="fac-assess-header-title">{!assessmentType && hubOpen ? 'Exams & Schoolworks' : tabLabel}</h1>
          {!formOpen && (
            <button 
              className="fac-assess-add-btn" 
              onClick={openForm} 
              disabled={!approvedSubjects.length} 
              aria-label={`Add ${tabLabel.toLowerCase()}`}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
          )}
        </div>

        {!assessmentType && !formOpen && (
          <div role="tablist" aria-label="Exams and schoolworks" style={{ display: 'flex', gap: 8, margin: '0 0 16px' }}>
            {['Exams', 'Assignments'].map(type => {
              const active = tab === type;
              const label = type === 'Exams' ? 'Exams' : 'Schoolworks';
              return (
                <button
                  key={type}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedType(type)}
                  style={{ border: active ? '1px solid #1d4ed8' : '1px solid #dbe7f3', borderRadius: 999, padding: '9px 16px', background: active ? '#1d4ed8' : '#fff', color: active ? '#fff' : '#0c2347', font: 'inherit', fontWeight: 700, cursor: 'pointer' }}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {!formOpen && (
          <p className="fac-assess-subtitle">
            {tab === 'Exams'
              ? 'Publish exam schedules to students enrolled in your approved classes.'
              : 'Publish schoolwork to students enrolled in your approved classes.'}
          </p>
        )}

        {error && <div role="alert" className="fac-assess-alert is-error">{error}</div>}
        {feedback && <div role="status" className="fac-assess-alert is-success">{feedback}</div>}

        {formOpen && (
          tab === 'Exams' ? (
            <form className="fac-assess-form-card" onSubmit={handleExamSubmit}>
              <h2 className="fac-assess-form-title">Publish Exam Schedule</h2>
              
              <label className="fac-assess-field">
                <span>Approved Class</span>
                <select className="fac-assess-input" value={examForm.subjectId} onChange={e => { setError(''); setExamForm(c => ({ ...c, subjectId: e.target.value })); }} required>
                  <option value="">Select an approved class</option>
                  {subjectOptions}
                </select>
              </label>
              
              <label className="fac-assess-field">
                <span>Exam Title</span>
                <input className="fac-assess-input" value={examForm.title} maxLength={150} onChange={e => setExamForm(c => ({ ...c, title: e.target.value }))} placeholder="e.g. Midterm Examination" required />
              </label>
              
              <label className="fac-assess-field">
                <span>Date and Time</span>
                <input className="fac-assess-input" type="datetime-local" min={earliestDateTime} value={examForm.startsAt} onChange={e => setExamForm(c => ({ ...c, startsAt: e.target.value }))} required />
              </label>

              <label className="fac-assess-field">
                <span>Duration (minutes)</span>
                <input className="fac-assess-input" type="number" min="15" max="480" step="15" value={examForm.durationMinutes} onChange={e => setExamForm(c => ({ ...c, durationMinutes: e.target.value }))} required />
              </label>

              <div className="fac-assess-field">
                <span>Calculated end time</span>
                <div className="fac-assess-input" aria-live="polite" style={{ display: 'flex', alignItems: 'center', minHeight: 44 }}>
                  {getExamEndAt(examForm.startsAt, examForm.durationMinutes)
                    ? formatDate(getExamEndAt(examForm.startsAt, examForm.durationMinutes))
                    : 'Choose a start time and duration'}
                </div>
              </div>
              
              <label className="fac-assess-field">
                <span>Room</span>
                <input className="fac-assess-input" value={examForm.room} maxLength={50} onChange={e => setExamForm(c => ({ ...c, room: e.target.value }))} placeholder="e.g. Room 302" required />
              </label>
              
              <label className="fac-assess-field">
                <span>Additional Details</span>
                <textarea className="fac-assess-textarea" value={examForm.details} maxLength={3000} onChange={e => setExamForm(c => ({ ...c, details: e.target.value }))} placeholder="Instructions for students..." />
              </label>
              
              <div className="fac-assess-form-actions">
                <button className="fac-assess-btn-primary" type="submit" disabled={saving}>{saving ? 'Publishing...' : 'Publish Exam'}</button>
                <button className="fac-assess-cancel-btn" type="button" onClick={cancelForm} disabled={saving}>Cancel</button>
              </div>
            </form>
          ) : (
            <form className="fac-assess-form-card" onSubmit={handleAssignmentSubmit}>
              <h2 className="fac-assess-form-title">Publish Schoolwork</h2>
              
              <label className="fac-assess-field">
                <span>Approved Class</span>
                <select className="fac-assess-input" value={assignmentForm.subjectId} onChange={e => { setError(''); setAssignmentForm(c => ({ ...c, subjectId: e.target.value })); }} required>
                  <option value="">Select an approved class</option>
                  {subjectOptions}
                </select>
              </label>
              
              <label className="fac-assess-field">
                <span>Schoolwork Title</span>
                <input className="fac-assess-input" value={assignmentForm.title} maxLength={150} onChange={e => setAssignmentForm(c => ({ ...c, title: e.target.value }))} placeholder="e.g. Final Project Proposal" required />
              </label>
              
              <label className="fac-assess-field">
                <span>Submission Closing Date and Time</span>
                <input className="fac-assess-input" type="datetime-local" min={earliestDateTime} value={assignmentForm.dueAt} onChange={e => setAssignmentForm(c => ({ ...c, dueAt: e.target.value }))} required />
                <small>Students can submit or replace their work until this exact time.</small>
              </label>

              <label className="fac-assess-field">
                <span>Maximum Score</span>
                <input
                  className="fac-assess-input"
                  type="number"
                  min="0.01"
                  max="9999999.99"
                  step="0.01"
                  value={assignmentForm.maxScore}
                  onChange={e => setAssignmentForm(c => ({ ...c, maxScore: e.target.value }))}
                  required
                />
              </label>
              
              <label className="fac-assess-field">
                <span>Instructions</span>
                <textarea className="fac-assess-textarea" value={assignmentForm.instructions} maxLength={3000} onChange={e => setAssignmentForm(c => ({ ...c, instructions: e.target.value }))} placeholder="Detailed instructions..." required />
              </label>
              
              <div className="fac-assess-field">
                <span>Optional Attachment</span>
                <div className="fac-assess-file-input-wrapper">
                  <input
                    ref={attachmentInput}
                    type="file"
                    accept={ACCEPTED_FILES}
                    onChange={(event) => {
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
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{margin: '0 auto 8px'}}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                  <div style={{color: '#0f172a', fontSize: '13px', fontWeight: '600'}}>
                    {attachment ? attachment.name : 'Click to upload file'}
                  </div>
                  <div className="fac-assess-file-hint">PDF, Word, or PowerPoint · Max 10 MB</div>
                </div>
              </div>
              
              <div className="fac-assess-form-actions">
                <button className="fac-assess-btn-primary" type="submit" disabled={saving}>{saving ? 'Publishing...' : 'Publish Schoolwork'}</button>
                <button className="fac-assess-cancel-btn" type="button" onClick={cancelForm} disabled={saving}>Cancel</button>
              </div>
            </form>
          )
        )}

        {!formOpen && (
          <>
            <div className="fac-assess-section-heading">
              <h2 className="fac-assess-section-title">{tab === 'Exams' ? 'Published Exams' : 'Published Schoolworks'}</h2>
              <span className="fac-assess-count">{loading ? '…' : visibleRecords.length}</span>
            </div>

            {loading ? (
              <div className="fac-assess-skeleton-list">
                {[1, 2, 3].map(i => <div key={i} className="fac-assess-skeleton-item"></div>)}
              </div>
            ) : visibleRecords.length === 0 ? (
              <div className="fac-assess-empty-card">
                <div className="fac-assess-empty-icon">
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                    <defs>
                      <linearGradient id="assGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#e0e7ff" />
                        <stop offset="100%" stopColor="#bfdbfe" />
                      </linearGradient>
                      <linearGradient id="assGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#2563eb" />
                      </linearGradient>
                    </defs>
                    <rect x="3" y="4" width="18" height="16" rx="4" fill="url(#assGrad1)"/>
                    <path d="M7 9h10M7 13h6" stroke="url(#assGrad2)" strokeWidth="2.5" strokeLinecap="round"/>
                  </svg>
                </div>
                <h3 className="fac-assess-empty-title">No {tab.toLowerCase()} yet</h3>
                <p className="fac-assess-empty-desc">
                  {approvedSubjects.length 
                    ? `Publish your first ${tabLabel.toLowerCase()} to share it with your students.`
                    : 'You need an approved class before you can publish exams or schoolworks.'}
                </p>
              </div>
            ) : (
              <div className="fac-assess-list">
                {subjectGroups.map(group => (
                  <section key={group.key} className="fac-assess-subject-group">
                    <div className="fac-assess-subject-heading">
                      <div className="fac-assess-subject-heading-main">
                        <span className="fac-assess-subject-heading-code">{group.subjectCode}</span>
                        {group.subjectName && <span className="fac-assess-subject-heading-name">{group.subjectName}</span>}
                        {group.section && <span className="fac-assess-subject-heading-section">{group.section}</span>}
                      </div>
                      <span className="fac-assess-subject-heading-count">{group.records.length} {group.records.length === 1 ? 'item' : 'items'}</span>
                    </div>
                    <div className="fac-assess-list">
                {group.records.map(record => (
                  <div key={record.id} className="fac-assess-card">
                    <div className="fac-assess-card-header">
                      <div className="fac-assess-card-info">
                        <div className="fac-assess-card-meta">
                          <span className="fac-assess-subject-pill">{record.subjectCode}</span>
                          <span>{record.subjectName}</span>
                          <span className="fac-assess-dot"></span>
                          <span>{record.section}</span>
                        </div>
                        <h3 className="fac-assess-card-title">{record.title}</h3>
                        <div className="fac-assess-card-meta">
                          {tab === 'Exams' ? (
                            <>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                              <span>{formatDate(record.startsAt)}</span>
                              <span className="fac-assess-dot"></span>
                              <span>{record.durationMinutes ?? 120} min</span>
                              <span className="fac-assess-dot"></span>
                              <span>Ends {formatDate(getExamEndAt(record.startsAt, record.durationMinutes ?? 120))}</span>
                              <span className="fac-assess-dot"></span>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                              <span>{record.room}</span>
                            </>
                          ) : (
                            <>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                              <span>Due {formatDate(record.dueAt)}</span>
                              <span className="fac-assess-dot"></span>
                              <span>Max score {record.maxScore ?? 100}</span>
                              <span className="fac-assess-dot"></span>
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                              <span>{record.submissionCount} submissions</span>
                              {record.attachmentFileName && (
                                <>
                                  <span className="fac-assess-dot"></span>
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.44 11.05l-9.19 9.19a6 6 0 0 1-8.49-8.49l9.19-9.19a4 4 0 0 1 5.66 5.66l-9.2 9.19a2 2 0 0 1-2.83-2.83l8.49-8.48"/></svg>
                                  <button
                                    type="button"
                                    onClick={() => handlePreviewAssignmentAttachment(record)}
                                    disabled={busyId === record.id}
                                    style={{ border: 0, padding: 0, background: 'transparent', color: '#2563eb', font: 'inherit', cursor: 'pointer', textDecoration: 'underline' }}
                                  >
                                    {record.attachmentFileName}
                                  </button>
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                      <button
                        className="fac-assess-delete-btn"
                        onClick={() => tab === 'Exams' ? handleDeleteExam(record) : handleDeleteAssignment(record)}
                        disabled={busyId === record.id}
                        aria-label={`Delete ${record.title}`}
                      >
                        {busyId === record.id ? '...' : (
                          <>
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                            Delete
                          </>
                        )}
                      </button>
                    </div>

                    {tab === 'Exams' && record.details && (
                      <div className="fac-assess-card-details">{record.details}</div>
                    )}

                    {tab === 'Exams' && (
                      <button
                        type="button"
                        className="fac-assess-submissions-btn"
                        onClick={() => navigate('/faculty/grades', { state: { scoreExam: {
                          subjectId: record.subjectId,
                          title: record.title,
                          maxScore: record.maxScore || 100,
                          semester: record.semester || '1st',
                        } } })}
                      >
                        Enter student scores
                      </button>
                    )}

                    {tab === 'Assignments' && (
                      <>
                        <div className="fac-assess-card-details">{record.instructions}</div>
                        {new Date(record.dueAt).getTime() <= Date.now() && (
                          <div style={{ margin: '12px 0' }}>
                            {editingDueDateId === record.id ? (
                              <form
                                onSubmit={event => handleUpdateAssignmentDueDate(event, record)}
                                style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'end', gap: 9, padding: 12, border: '1px solid #cfe0f4', borderRadius: 12, background: '#f8fbff' }}
                              >
                                <label style={{ display: 'grid', flex: '1 1 220px', gap: 6, color: '#334155', fontSize: 12, fontWeight: 700 }}>
                                  New due date and time
                                  <input
                                    type="datetime-local"
                                    min={earliestDateTime}
                                    value={dueDateDraft}
                                    onChange={event => setDueDateDraft(event.target.value)}
                                    required
                                    style={{ minHeight: 40, padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 8, color: '#0f172a', font: 'inherit', background: '#fff' }}
                                  />
                                </label>
                                <button type="submit" className="fac-assess-submissions-btn" disabled={busyId === record.id}>
                                  {busyId === record.id ? 'Saving…' : 'Save date'}
                                </button>
                                <button
                                  type="button"
                                  className="fac-assess-submissions-btn"
                                  onClick={() => { setEditingDueDateId(null); setDueDateDraft(''); }}
                                  disabled={busyId === record.id}
                                >
                                  Cancel
                                </button>
                              </form>
                            ) : (
                              <button
                                type="button"
                                className="fac-assess-submissions-btn"
                                onClick={() => startDueDateEdit(record)}
                                disabled={busyId === record.id}
                              >
                                Change due date
                              </button>
                            )}
                          </div>
                        )}
                        <button className="fac-assess-submissions-btn" onClick={() => toggleSubmissions(record)} disabled={busyId === record.id}>
                          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                          {openSubmissionsId === record.id ? 'Hide Submissions' : `View Submissions (${record.submissionCount})`}
                        </button>
                        
                        {openSubmissionsId === record.id && (
                          <div className="fac-assess-submissions-container">
                            {busyId === record.id && <p style={{textAlign:'center', fontSize:'13px', color:'#64748b'}}>Loading submissions...</p>}
                            {!busyId && submissions[record.id]?.length === 0 && (
                              <div className="fac-assess-empty-mini">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                                <p>No student submissions yet.</p>
                              </div>
                            )}
                            {submissions[record.id]?.map(submission => (
                              <div key={submission.studentId} className="fac-assess-submission-row">
                                <div className="fac-assess-avatar">
                                  {submission.studentName?.[0] || submission.studentUsername?.[0]}
                                </div>
                                <div className="fac-assess-sub-info">
                                  <p className="fac-assess-sub-name">{formatDisplayName(submission)}</p>
                                  <p className="fac-assess-sub-meta">
                                    {submission.score !== null && submission.score !== undefined && <span>Score {submission.score} / {record.maxScore ?? 100} · </span>}
                                    {submission.score !== null && submission.score !== undefined && (
                                      <span style={{ color: submission.isScorePublished ? '#15803d' : '#b45309', fontWeight: 700 }}>
                                        {submission.isScorePublished ? 'Published · ' : 'Draft · '}
                                      </span>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => handlePreviewSubmission(record.id, submission)}
                                      disabled={busyId === record.id}
                                      style={{ border: 0, padding: 0, background: 'transparent', color: '#2563eb', font: 'inherit', cursor: 'pointer', textDecoration: 'underline' }}
                                    >
                                      {submission.fileName}
                                    </button>
                                    {' · ' + formatSize(submission.fileSize) + ' · ' + formatDate(submission.uploadedAt)}
                                    {(submission.isLate || new Date(submission.uploadedAt).getTime() >= new Date(record.dueAt).getTime()) && (
                                      <span style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 999, marginLeft: 6, padding: '3px 8px', background: '#fee2e2', color: '#b91c1c', fontSize: 11, fontWeight: 800, lineHeight: 1.2, whiteSpace: 'nowrap' }}>
                                        Late
                                      </span>
                                    )}
                                  </p>
                                </div>
                                <input
                                  aria-label={'Score for ' + formatDisplayName(submission)}
                                  type="number"
                                  min="0"
                                  max={record.maxScore ?? 100}
                                  step="0.01"
                                  value={scoreDrafts[record.id]?.[submission.studentId] ?? submission.score ?? ''}
                                  onChange={event => setScoreDrafts(current => ({
                                    ...current,
                                    [record.id]: { ...current[record.id], [submission.studentId]: event.target.value },
                                  }))}
                                  placeholder={'0-' + (record.maxScore ?? 100)}
                                  disabled={busyId === record.id}
                                  style={{ width: 90, padding: '8px 9px', border: '1px solid #cbd5e1', borderRadius: 8, font: 'inherit' }}
                                />
                                <button className="fac-assess-download-btn" onClick={() => handleSaveSubmissionScore(record, submission)} disabled={busyId === record.id}>
                                  Save score
                                </button>
                                {submission.isScorePublished ? (
                                  <span style={{ color: '#15803d', fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap' }}>Published to student</span>
                                ) : (
                                  <button className="fac-assess-download-btn" onClick={() => handlePublishSubmissionScore(record, submission)} disabled={busyId === record.id || submission.score === null || submission.score === undefined}>
                                    Publish score
                                  </button>
                                )}
                                <button className="fac-assess-download-btn" onClick={() => handlePreviewSubmission(record.id, submission)} disabled={busyId === record.id}>
                                  Preview
                                </button>
                                <button
                                  className="fac-assess-download-btn"
                                  onClick={() => handleDownloadSubmission(record.id, submission)}
                                  disabled={busyId === record.id}
                                >
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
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
                  </section>
                ))}
              </div>
            )}
          </>
        )}
        {preview && (
          <DocumentPreviewModal
            fileName={preview.fileName}
            blob={preview.blob}
            onClose={closePreview}
          />
        )}
        <div style={{ height: '24px' }} />
      </div>
    </PhoneShell>
  );
}
