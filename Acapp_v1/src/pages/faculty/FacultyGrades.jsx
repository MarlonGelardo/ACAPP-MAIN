import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { useConfirm } from '../../components/useConfirm';
import { getFacultyGrades, saveAssessmentGrades } from '../../services/gradeService';
import { getFacultySubjects, getSubjectStudents } from '../../services/subjectService';
import { confirmDiscardChanges } from '../../utils/confirmations';

const EMPTY_FORM = { subjectId: '', assessmentName: '', semester: '1st', maxScore: '100' };

function getGroupKey(grade) {
  return `${grade.subjectId}:${grade.semester}:${grade.assessmentName.toLowerCase()}`;
}

export default function FacultyGrades() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [tab, setTab] = useState('Pending Upload');
  const [subjects, setSubjects] = useState([]);
  const [records, setRecords] = useState([]);
  const [roster, setRoster] = useState([]);
  const [scores, setScores] = useState({});
  const [form, setForm] = useState(EMPTY_FORM);
  const [editing, setEditing] = useState(false);
  const [existingAssessment, setExistingAssessment] = useState(false);
  const [loading, setLoading] = useState(true);
  const [rosterLoading, setRosterLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const gradeBaseline = useRef(null);

  const approvedSubjects = useMemo(
    () => subjects.filter(subject => subject.status === 'Approved'),
    [subjects],
  );
  const groups = useMemo(() => {
    const grouped = new Map();
    records.forEach(record => {
      const key = getGroupKey(record);
      if (!grouped.has(key)) {
        grouped.set(key, { ...record, key, records: [] });
      }
      grouped.get(key).records.push(record);
    });
    return [...grouped.values()];
  }, [records]);
  const visibleGroups = groups.filter(group =>
    tab === 'Pending Upload' ? !group.isPublished : group.isPublished
  );

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const [subjectsResult, gradesResult] = await Promise.allSettled([
        getFacultySubjects(),
        getFacultyGrades(),
      ]);
      if (!active) return;

      const errors = [];
      if (subjectsResult.status === 'fulfilled') {
        setSubjects(subjectsResult.value);
      } else {
        errors.push(`Subjects could not be loaded: ${subjectsResult.reason.message}`);
      }
      if (gradesResult.status === 'fulfilled') {
        setRecords(gradesResult.value);
      } else {
        errors.push(`Grades could not be loaded: ${gradesResult.reason.message}`);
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

  async function loadRoster(subjectId, existingRecords = []) {
    setRosterLoading(true);
    setError('');
    try {
      const students = await getSubjectStudents(Number(subjectId));
      setRoster(students);
      const existingByStudent = new Map(existingRecords.map(record => [record.studentId, record]));
      setScores(Object.fromEntries(students.map(student => [
        student.id,
        existingByStudent.has(student.id) ? String(existingByStudent.get(student.id).score) : '',
      ])));
    } catch (requestError) {
      setRoster([]);
      setScores({});
      setError(requestError.message);
    } finally {
      setRosterLoading(false);
    }
  }

  async function openAssessment(group = null) {
    if (!approvedSubjects.length) {
      setError('An approved subject with enrolled students is required to enter grades.');
      return;
    }

    const subjectId = group?.subjectId ?? approvedSubjects[0].id;
    const initialForm = group ? {
      subjectId: String(group.subjectId),
      assessmentName: group.assessmentName,
      semester: group.semester,
      maxScore: String(group.maxScore),
    } : { ...EMPTY_FORM, subjectId: String(subjectId) };
    gradeBaseline.current = {
      form: initialForm,
      scores: Object.fromEntries((group?.records ?? []).map(record => [record.studentId, String(record.score)])),
    };
    setForm(initialForm);
    setExistingAssessment(Boolean(group));
    setFeedback('');
    setEditing(true);
    await loadRoster(subjectId, group?.records ?? []);
  }

  function isGradeFormDirty() {
    const baseline = gradeBaseline.current;
    if (!baseline) return true;
    const formChanged = Object.keys(baseline.form).some(field => form[field] !== baseline.form[field]);
    const scoresChanged = roster.some(student => (scores[student.id] ?? '') !== (baseline.scores[student.id] ?? ''));
    return formChanged || scoresChanged;
  }

  async function cancelAssessment() {
    if (!await confirmDiscardChanges(isGradeFormDirty(), confirm)) return;
    setEditing(false);
    setForm(EMPTY_FORM);
    setRoster([]);
    setScores({});
    gradeBaseline.current = null;
  }

  async function navigateBack() {
    if (editing) {
      await cancelAssessment();
      return;
    }
    navigate(-1);
  }

  async function handleSubjectChange(subjectId) {
    setForm(current => ({ ...current, subjectId }));
    await loadRoster(subjectId);
  }

  async function handleSave(isPublished) {
    setError('');
    setFeedback('');
    const maxScore = Number(form.maxScore);
    if (!form.subjectId || !form.assessmentName.trim()) {
      setError('Select a subject and enter an assessment name.');
      return;
    }
    if (!Number.isFinite(maxScore) || maxScore <= 0) {
      setError('Maximum score must be greater than zero.');
      return;
    }
    const grades = roster.map(student => ({
      studentId: student.id,
      score: scores[student.id] === '' ? null : Number(scores[student.id]),
    }));
    if (grades.every(grade => grade.score === null)) {
      setError('Enter at least one student grade before saving.');
      return;
    }
    if (grades.some(grade =>
      grade.score !== null && (!Number.isFinite(grade.score) || grade.score < 0 || grade.score > maxScore)
    )) {
      setError(`Scores must be between 0 and ${maxScore}.`);
      return;
    }
    if (isPublished) {
      const confirmed = await confirm({
        title: 'Publish grades?',
        message: `Publish "${form.assessmentName.trim()}" grades to ${grades.length} enrolled students?`,
        confirmLabel: 'Publish grades',
      });
      if (!confirmed) return;
    } else {
      const confirmed = await confirm({
        title: 'Save grade draft?',
        message: `Save "${form.assessmentName.trim()}" as a draft?`,
        confirmLabel: 'Save draft',
      });
      if (!confirmed) return;
    }

    setSaving(true);
    try {
      const saved = await saveAssessmentGrades({
        subjectId: Number(form.subjectId),
        assessmentName: form.assessmentName.trim(),
        semester: form.semester,
        maxScore,
        isPublished,
        grades,
      });
      const updatedKey = getGroupKey({
        subjectId: Number(form.subjectId),
        semester: form.semester,
        assessmentName: form.assessmentName.trim(),
      });
      setRecords(current => [
        ...current.filter(record => getGroupKey(record) !== updatedKey),
        ...saved,
      ]);
      setTab(isPublished ? 'Submitted' : 'Pending Upload');
      setFeedback(isPublished ? 'Grades published to enrolled students.' : 'Grade draft saved.');
      setEditing(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  if (editing) {
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={cancelAssessment} aria-label="Back to grades">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>{existingAssessment ? 'Edit Grades' : 'New Assessment'}</h1>
          </div>
          {error && <p role="alert" style={s.error}>{error}</p>}
          <div style={s.card}>
            <label style={s.field}>
              Subject
              <select
                style={s.input}
                value={form.subjectId}
                onChange={event => handleSubjectChange(event.target.value)}
                disabled={existingAssessment}
                required
              >
                {approvedSubjects.map(subject => (
                  <option key={subject.id} value={subject.id}>{subject.code} · {subject.section}</option>
                ))}
              </select>
            </label>
            <label style={s.field}>
              Assessment
              <input
                style={s.input}
                value={form.assessmentName}
                onChange={event => setForm(current => ({ ...current, assessmentName: event.target.value }))}
                maxLength={120}
                required
                placeholder="e.g. Midterm Exam"
              />
            </label>
            <div style={s.formRow}>
              <label style={s.field}>
                Semester
                <select style={s.input} value={form.semester} onChange={event => setForm(current => ({ ...current, semester: event.target.value }))}>
                  <option value="1st">1st Semester</option>
                  <option value="2nd">2nd Semester</option>
                </select>
              </label>
              <label style={s.field}>
                Maximum score
                <input
                  style={s.input}
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.maxScore}
                  onChange={event => setForm(current => ({ ...current, maxScore: event.target.value }))}
                  required
                />
              </label>
            </div>
          </div>

          <div style={s.sectionHeading}>
            <h2 style={s.sectionTitle}>Student scores</h2>
            {roster.length > 0 && <span style={s.studentCount}>{roster.length} enrolled</span>}
          </div>
          {rosterLoading ? <p style={s.empty}>Loading enrolled students...</p> : roster.length ? (
            <div style={s.card}>
              {roster.map((student, index) => (
                <label key={student.id} style={{ ...s.studentRow, borderTopWidth: index === 0 ? 0 : 1 }}>
                  <span style={s.studentName}>{student.firstName} {student.lastName}</span>
                  <input
                    style={s.scoreInput}
                    type="number"
                    min="0"
                    max={form.maxScore}
                    step="0.01"
                    value={scores[student.id] ?? ''}
                    onChange={event => setScores(current => ({ ...current, [student.id]: event.target.value }))}
                    placeholder="Score"
                    aria-label={`Score for ${student.firstName} ${student.lastName}`}
                  />
                </label>
              ))}
            </div>
          ) : (
            <div style={s.card}><p style={s.empty}>No students are enrolled in this subject yet.</p></div>
          )}

          <div style={s.formActions}>
            <button style={s.draftBtn} onClick={() => handleSave(false)} disabled={saving || rosterLoading || !roster.length}>
              {saving ? 'Saving...' : 'Save draft'}
            </button>
            <button style={s.publishBtn} onClick={() => handleSave(true)} disabled={saving || rosterLoading || !roster.length}>
              {saving ? 'Saving...' : 'Publish grades'}
            </button>
          </div>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={navigateBack} aria-label="Back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={{ ...s.title, flex: 1 }}>Academic Grades</h1>
          <button style={s.addBtn} onClick={() => openAssessment()} disabled={!approvedSubjects.length} aria-label="Add assessment">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          </button>
        </div>
        <p style={s.subtitle}>Manage and publish student assessment grades</p>
        {error && <p role="alert" style={s.error}>{error}</p>}
        {feedback && <p role="status" style={s.success}>{feedback}</p>}

        <div style={s.tabs}>
          {['Pending Upload', 'Submitted'].map(value => (
            <button key={value} style={{ ...s.tab, ...(tab === value ? s.tabActive : {}) }} onClick={() => setTab(value)}>{value}</button>
          ))}
        </div>

        {loading ? <p style={s.empty}>Loading grades...</p> : visibleGroups.length ? (
          <div style={s.list}>
            {visibleGroups.map(group => (
              <div key={group.key} style={s.card}>
                <div style={s.cardTop}>
                  <p style={s.classCode}>{group.subjectCode} · {group.subjectName}</p>
                  <span style={{ ...s.statusBadge, ...(group.isPublished ? s.publishedBadge : s.draftBadge) }}>
                    {group.isPublished ? 'PUBLISHED' : 'DRAFT'}
                  </span>
                </div>
                <p style={s.sectionText}>{group.section} · {group.semester} Semester · {group.records.length} graded students</p>
                <p style={s.assessText}>{group.assessmentName}</p>
                <button style={s.editLink} onClick={() => openAssessment(group)}>Edit Grades</button>
              </div>
            ))}
          </div>
        ) : (
          <div style={s.emptyCard}>
            <p style={s.emptyTitle}>{tab === 'Submitted' ? 'No published grades yet.' : 'No grade drafts yet.'}</p>
            <p style={s.empty}>{approvedSubjects.length ? 'Add an assessment to enter student grades.' : 'An approved subject with enrolled students is required to enter grades.'}</p>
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
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  addBtn: { backgroundColor: '#2563eb', borderRadius: '50%', width: '40px', height: '40px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  tabs: { display: 'flex', gap: '0', marginBottom: '14px', backgroundColor: '#e5e7eb', borderRadius: '10px', padding: '3px' },
  tab: { flex: 1, padding: '10px', borderRadius: '8px', border: 'none', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: 'transparent', cursor: 'pointer', textAlign: 'center' },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', fontWeight: '700' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', marginBottom: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  classCode: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: 0 },
  statusBadge: { fontSize: '10px', fontWeight: '700', padding: '4px 8px', borderRadius: '6px', flexShrink: 0 },
  draftBadge: { color: '#ea580c', backgroundColor: '#fff7ed' },
  publishedBadge: { color: '#16a34a', backgroundColor: '#f0fdf4' },
  sectionText: { fontSize: '12px', color: '#6b7280', margin: '0 0 4px' },
  assessText: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 8px' },
  editLink: { background: 'none', border: 'none', fontSize: '13px', fontWeight: '700', color: '#2563eb', cursor: 'pointer', padding: 0 },
  emptyCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '24px 16px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  emptyTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' },
  empty: { textAlign: 'center', fontSize: '13px', color: '#6b7280', padding: '16px 0', margin: 0 },
  error: { fontSize: '12px', lineHeight: '1.45', color: '#dc2626', backgroundColor: '#fef2f2', padding: '10px 12px', borderRadius: '10px', margin: '0 0 12px', overflowWrap: 'anywhere' },
  success: { fontSize: '12px', color: '#15803d', backgroundColor: '#f0fdf4', padding: '10px 12px', borderRadius: '10px', margin: '0 0 12px' },
  field: { display: 'block', flex: 1, fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '12px' },
  input: { display: 'block', width: '100%', boxSizing: 'border-box', marginTop: '5px', padding: '10px 12px', fontSize: '13px', color: '#0f1419', border: '1px solid #d1d5db', borderRadius: '9px', backgroundColor: '#fff', fontFamily: 'inherit' },
  formRow: { display: 'flex', gap: '10px' },
  sectionHeading: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', margin: '4px 0 8px' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: 0 },
  studentCount: { fontSize: '11px', color: '#6b7280' },
  studentRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '9px 0', borderTop: '1px solid #f3f4f6' },
  studentName: { minWidth: 0, fontSize: '13px', color: '#0f1419' },
  scoreInput: { width: '88px', boxSizing: 'border-box', padding: '8px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '13px', textAlign: 'center' },
  formActions: { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px' },
  draftBtn: { width: '100%', backgroundColor: '#fff', color: '#2563eb', border: '1px solid #2563eb', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  publishBtn: { width: '100%', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
};
