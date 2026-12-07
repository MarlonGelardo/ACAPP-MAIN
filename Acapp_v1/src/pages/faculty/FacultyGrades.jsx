import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { useConfirm } from '../../components/useConfirm';
import {
  getFacultyGrades,
  getFacultySubjectGrades,
  saveAssessmentGrades,
  submitSubjectGrades,
} from '../../services/gradeService';
import { getFacultySubjects, getSubjectStudents } from '../../services/subjectService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { formatDisplayName } from '../../utils/displayName';

const EMPTY_FORM = { subjectId: '', assessmentName: '', semester: '1st', maxScore: '100' };

function getGroupKey(grade) {
  return `${grade.subjectId}:${grade.semester}:${grade.assessmentName.toLowerCase()}`;
}

function sortStudentsAlphabetically(students) {
  return [...students].sort((left, right) =>
    `${left.lastName || ''} ${left.firstName || ''}`.localeCompare(`${right.lastName || ''} ${right.firstName || ''}`, undefined, { sensitivity: 'base' })
  );
}

function groupAddedDate(group) {
  return Math.max(0, ...(group.records || []).map(record => {
    const date = new Date(record.updatedAt || record.createdAt || 0).getTime();
    return Number.isFinite(date) ? date : 0;
  }));
}

export default function FacultyGrades() {
  const navigate = useNavigate();
  const location = useLocation();
  const confirm = useConfirm();
  const [activeWorkspace, setActiveWorkspace] = useState('grades');
  const [tab, setTab] = useState('Scores awaiting publish');
  const [subjects, setSubjects] = useState([]);
  const [records, setRecords] = useState([]);
  const [subjectGradeRecords, setSubjectGradeRecords] = useState([]);
  const [subjectGradeSubjectId, setSubjectGradeSubjectId] = useState('');
  const [subjectGradeSemester, setSubjectGradeSemester] = useState('1st');
  const [subjectGradePeriod, setSubjectGradePeriod] = useState('Midterm');
  const [subjectGradeRoster, setSubjectGradeRoster] = useState([]);
  const [subjectGradeRosterLoaded, setSubjectGradeRosterLoaded] = useState(false);
  const [subjectGradeInputs, setSubjectGradeInputs] = useState({});
  const [subjectGradeBusy, setSubjectGradeBusy] = useState(false);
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
  const handledExamScoreRequest = useRef(false);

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
  
  const visibleGroups = groups
    .filter(group => tab === 'Scores awaiting publish' ? !group.isPublished : group.isPublished)
    .sort((left, right) => groupAddedDate(right) - groupAddedDate(left)
      || left.assessmentName.localeCompare(right.assessmentName, undefined, { sensitivity: 'base' }));

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const [subjectsResult, gradesResult, subjectGradesResult] = await Promise.allSettled([
        getFacultySubjects(),
        getFacultyGrades(),
        getFacultySubjectGrades(),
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
        errors.push(`Scores could not be loaded: ${gradesResult.reason.message}`);
      }
      if (subjectGradesResult.status === 'fulfilled') {
        setSubjectGradeRecords(subjectGradesResult.value);
      } else {
        errors.push(`Submitted subject grades could not be loaded: ${subjectGradesResult.reason.message}`);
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

  useEffect(() => {
    if (!subjectGradeSubjectId && approvedSubjects.length) setSubjectGradeSubjectId(String(approvedSubjects[0].id));
  }, [approvedSubjects, subjectGradeSubjectId]);

  useEffect(() => {
    const requestedExam = location.state?.scoreExam;
    if (!requestedExam || handledExamScoreRequest.current || !approvedSubjects.length) return;
    const subject = approvedSubjects.find(item => String(item.id) === String(requestedExam.subjectId));
    if (!subject) return;
    handledExamScoreRequest.current = true;
    setActiveWorkspace('scores');
    navigate(location.pathname, { replace: true, state: null });
    openAssessment(null, {
      subjectId: subject.id,
      assessmentName: requestedExam.title,
      semester: requestedExam.semester || '1st',
      maxScore: requestedExam.maxScore || 100,
    });
  }, [approvedSubjects, location.pathname, location.state, navigate]);

  async function handleLoadSubjectGradeRoster() {
    if (!subjectGradeSubjectId) {
      setError('Choose a subject before loading its students.');
      return;
    }
    setError('');
    setFeedback('');
    setSubjectGradeBusy(true);
    try {
      const students = sortStudentsAlphabetically(await getSubjectStudents(Number(subjectGradeSubjectId)));
      const existingByStudent = new Map(subjectGradeRecords
        .filter(grade => grade.subjectId === Number(subjectGradeSubjectId) && grade.semester === subjectGradeSemester && grade.gradePeriod === subjectGradePeriod)
        .map(grade => [grade.studentId, String(grade.collegeGrade)]));
      setSubjectGradeRoster(students);
      setSubjectGradeRosterLoaded(true);
      setSubjectGradeInputs(Object.fromEntries(students.map(student => [student.id, existingByStudent.get(student.id) ?? ''])));
    } catch (requestError) {
      setError(requestError.message);
      setSubjectGradeRoster([]);
      setSubjectGradeRosterLoaded(false);
      setSubjectGradeInputs({});
    } finally {
      setSubjectGradeBusy(false);
    }
  }

  async function handleSubmitSubjectGrade() {
    if (!subjectGradeRoster.length) return;
    if (subjectGradeRoster.some(student => subjectGradeInputs[student.id] === '' || subjectGradeInputs[student.id] === undefined)) {
      setError('Enter a grade for every student in the selected subject before submitting.');
      return;
    }
    const grades = subjectGradeRoster.map(student => ({ studentId: student.id, collegeGrade: Number(subjectGradeInputs[student.id]) }));
    if (grades.some(grade => !Number.isFinite(grade.collegeGrade) || grade.collegeGrade < 1 || grade.collegeGrade > 5)) {
      setError('Enter grades between 1.0 and 5.0.');
      return;
    }
    const subject = approvedSubjects.find(item => String(item.id) === subjectGradeSubjectId);
    const confirmed = await confirm({
      title: 'Submit subject grades?',
      message: `Submit ${grades.length} ${subjectGradePeriod} ${subject?.code || 'subject'} grades for ${subjectGradeSemester} semester? Students will see them after submission.`,
      confirmLabel: 'Submit grades',
    });
    if (!confirmed) return;

    setSubjectGradeBusy(true);
    setError('');
    setFeedback('');
    try {
      const saved = await submitSubjectGrades(Number(subjectGradeSubjectId), subjectGradeSemester, subjectGradePeriod, grades);
      setSubjectGradeRecords(current => [
        ...current.filter(item => !(item.subjectId === Number(subjectGradeSubjectId) && item.semester === subjectGradeSemester && item.gradePeriod === subjectGradePeriod)),
        ...saved,
      ]);
      setSubjectGradeRoster([]);
      setSubjectGradeRosterLoaded(false);
      setSubjectGradeInputs({});
      setFeedback(`Subject grades submitted for ${subject?.code || 'the selected subject'}.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSubjectGradeBusy(false);
    }
  }

  async function loadRoster(subjectId, existingRecords = []) {
    setRosterLoading(true);
    setError('');
    try {
      const students = sortStudentsAlphabetically(await getSubjectStudents(Number(subjectId)));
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

  async function openAssessment(group = null, preset = null) {
    if (!approvedSubjects.length) {
      setError('An approved subject with enrolled students is required to enter assessment scores.');
      return;
    }

    const subjectId = group?.subjectId ?? preset?.subjectId ?? approvedSubjects[0].id;
    const initialForm = group ? {
      subjectId: String(group.subjectId),
      assessmentName: group.assessmentName,
      semester: group.semester,
      maxScore: String(group.maxScore),
    } : {
      ...EMPTY_FORM,
      subjectId: String(subjectId),
      ...(preset ? {
        assessmentName: preset.assessmentName || '',
        semester: preset.semester || '1st',
        maxScore: String(preset.maxScore || 100),
      } : {}),
    };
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
      setError('Enter at least one student score before saving.');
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
        title: 'Publish assessment scores?',
        message: `Publish "${form.assessmentName.trim()}" scores to ${grades.length} enrolled students for their performance tracker?`,
        confirmLabel: 'Publish scores',
      });
      if (!confirmed) return;
    } else {
      const confirmed = await confirm({
        title: 'Save score draft?',
        message: `Save "${form.assessmentName.trim()}" scores as a draft?`,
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
      setTab(isPublished ? 'Published scores' : 'Scores awaiting publish');
      setFeedback(isPublished ? 'Scores published to students’ performance trackers.' : 'Score draft saved.');
      setEditing(false);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSaving(false);
    }
  }

  // ==========================================
  // EDIT VIEW
  // ==========================================
  if (editing) {
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');
          
          .fac-grade-page {
            --grd-bg: #f8fafc;
            --grd-surface: #ffffff;
            --grd-text-main: #0f172a;
            --grd-text-muted: #64748b;
            --grd-border: #e2e8f0;
            --grd-primary: #3b82f6;
            --grd-primary-hover: #2563eb;
            --grd-radius: 16px;
            --grd-radius-sm: 10px;
            --grd-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
            --grd-shadow-md: 0 4px 12px rgba(15, 23, 42, 0.06);
            --grd-shadow-hover: 0 12px 24px -8px rgba(15, 23, 42, 0.12);
            --grd-transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
            
            background-color: var(--grd-bg);
            min-height: 100vh;
            padding: 16px 16px 0;
            font-family: 'Montserrat', sans-serif;
            animation: grdFadeIn 0.4s ease-out both;
          }

          .fac-grade-header-title {
            font-family: 'Bebas Neue', sans-serif;
            font-weight: 400;
            font-size: 34px;
            letter-spacing: 1px;
            line-height: 1;
            flex: 1;
            margin: 0;
            color: var(--grd-text-main);
          }

          .fac-grade-topbar {
            display: flex;
            align-items: center;
            gap: 12px;
            margin-bottom: 20px;
          }
          .fac-grade-icon-btn {
            display: grid;
            place-items: center;
            width: 42px;
            height: 42px;
            border: 1px solid var(--grd-border);
            border-radius: 50%;
            background: var(--grd-surface);
            color: var(--grd-text-main);
            cursor: pointer;
            box-shadow: var(--grd-shadow-sm);
            transition: var(--grd-transition);
          }
          .fac-grade-icon-btn:hover {
            background: #f1f5f9;
            transform: translateX(-2px);
          }

          .fac-grade-alert {
            padding: 14px 16px;
            border-radius: var(--grd-radius-sm);
            font-size: 13px;
            font-weight: 500;
            line-height: 1.5;
            margin-bottom: 16px;
            animation: grdSlideUp 0.3s ease-out both;
          }
          .fac-grade-alert.is-error {
            background: #fef2f2;
            color: #991b1b;
            border: 1px solid #fecaca;
            border-left: 4px solid #ef4444;
          }

          .fac-grade-card {
            background: var(--grd-surface);
            border-radius: var(--grd-radius);
            padding: 24px;
            box-shadow: var(--grd-shadow-md);
            border: 1px solid var(--grd-border);
            margin-bottom: 20px;
          }

          .fac-grade-field {
            display: block;
            margin-bottom: 16px;
          }
          .fac-grade-field > span {
            display: block;
            margin-bottom: 6px;
            color: #475569;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 0.05em;
          }
          .fac-grade-input {
            width: 100%;
            box-sizing: border-box;
            padding: 14px 16px;
            border: 1px solid var(--grd-border);
            border-radius: var(--grd-radius-sm);
            background: #f8fafc;
            color: var(--grd-text-main);
            font-family: inherit;
            font-size: 14px;
            transition: var(--grd-transition);
            box-shadow: inset 0 2px 4px rgba(0,0,0,0.02);
            appearance: none;
          }
          .fac-grade-input:focus {
            outline: none;
            background: #ffffff;
            border-color: var(--grd-primary);
            box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
          }
          
          .fac-grade-form-row {
            display: flex;
            gap: 16px;
          }
          .fac-grade-form-row .fac-grade-field {
            flex: 1;
          }

          .fac-grade-section-heading {
            display: flex;
            align-items: center;
            justify-content: space-between;
            margin: 24px 0 12px;
            padding: 0 4px;
          }
          .fac-grade-section-title {
            font-family: 'Bebas Neue', sans-serif;
            font-weight: 400;
            font-size: 24px;
            letter-spacing: 1px;
            margin: 0;
            color: var(--grd-text-main);
          }
          .fac-grade-count-pill {
            display: inline-flex;
            align-items: center;
            justify-content: center;
            padding: 4px 10px;
            border-radius: 20px;
            background: #eff6ff;
            color: var(--grd-primary);
            font-size: 11px;
            font-weight: 700;
          }

          .fac-grade-student-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            padding: 12px 0;
            border-top: 1px solid var(--grd-border);
          }
          .fac-grade-student-row:first-of-type {
            border-top: none;
          }
          .fac-grade-student-info {
            display: flex;
            align-items: center;
            gap: 12px;
            flex: 1;
            min-width: 0;
          }
          .fac-grade-avatar {
            display: grid;
            place-items: center;
            width: 36px;
            height: 36px;
            flex-shrink: 0;
            border-radius: 50%;
            background: linear-gradient(135deg, #e0e7ff 0%, #bfdbfe 100%);
            color: #1e40af;
            font-size: 12px;
            font-weight: 800;
          }
          .fac-grade-student-name {
            font-size: 14px;
            font-weight: 600;
            color: var(--grd-text-main);
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
          .fac-grade-score-wrapper {
            display: flex;
            align-items: center;
            gap: 8px;
            flex-shrink: 0;
          }
          .fac-grade-score-input {
            width: 80px;
            box-sizing: border-box;
            padding: 10px;
            border: 1px solid var(--grd-border);
            border-radius: 8px;
            background: #ffffff;
            color: var(--grd-text-main);
            font-family: inherit;
            font-size: 15px;
            font-weight: 700;
            text-align: center;
            transition: var(--grd-transition);
          }
          .fac-grade-score-input:focus {
            outline: none;
            border-color: var(--grd-primary);
            box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
          }
          .fac-grade-max-score {
            font-size: 13px;
            font-weight: 600;
            color: var(--grd-text-muted);
          }

          .fac-grade-form-actions {
            display: flex;
            flex-direction: column;
            gap: 12px;
            margin-top: 24px;
          }
          .fac-grade-btn-primary,
          .fac-grade-btn-secondary {
            width: 100%;
            padding: 15px;
            border-radius: var(--grd-radius-sm);
            font-family: inherit;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;
            transition: var(--grd-transition);
            text-align: center;
          }
          .fac-grade-btn-primary {
            background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
            color: #ffffff;
            border: none;
            box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3), inset 0 2px 0 rgba(255,255,255,0.2);
          }
          .fac-grade-btn-primary:hover:not(:disabled) {
            transform: translateY(-1px);
            box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4);
          }
          .fac-grade-btn-primary:active:not(:disabled) {
            transform: translateY(1px) scale(0.98);
          }
          .fac-grade-btn-secondary {
            background: #ffffff;
            color: var(--grd-primary);
            border: 1px solid var(--grd-border);
            box-shadow: var(--grd-shadow-sm);
          }
          .fac-grade-btn-secondary:hover:not(:disabled) {
            background: #f8fafc;
            border-color: #cbd5e1;
          }
          .fac-grade-btn-secondary:active:not(:disabled) {
            transform: scale(0.98);
          }
          .fac-grade-btn-primary:disabled,
          .fac-grade-btn-secondary:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }

          .fac-grade-empty-text {
            text-align: center;
            font-size: 13px;
            color: var(--grd-text-muted);
            padding: 24px 0;
            margin: 0;
          }

          @keyframes grdFadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          @keyframes grdSlideUp {
            from { opacity: 0; transform: translateY(15px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        <div className="fac-grade-page">
          <div className="fac-grade-topbar">
            <button className="fac-grade-icon-btn" onClick={cancelAssessment} aria-label="Back to grades">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 className="fac-grade-header-title">{existingAssessment ? 'Edit Scores' : 'New Score Set'}</h1>
          </div>
          
          {error && <div role="alert" className="fac-grade-alert is-error">{error}</div>}
          
          <div className="fac-grade-card">
            <label className="fac-grade-field">
              <span>Subject</span>
              <select
                className="fac-grade-input"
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
            
            <label className="fac-grade-field">
              <span>Assessment Name</span>
              <input
                className="fac-grade-input"
                value={form.assessmentName}
                onChange={event => setForm(current => ({ ...current, assessmentName: event.target.value }))}
                maxLength={120}
                required
                placeholder="e.g. Midterm Exam"
              />
            </label>
            
            <div className="fac-grade-form-row">
              <label className="fac-grade-field">
                <span>Semester</span>
                <select className="fac-grade-input" value={form.semester} onChange={event => setForm(current => ({ ...current, semester: event.target.value }))}>
                  <option value="1st">1st Semester</option>
                  <option value="2nd">2nd Semester</option>
                </select>
              </label>
              <label className="fac-grade-field">
                <span>Maximum Score</span>
                <input
                  className="fac-grade-input"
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

          <div className="fac-grade-section-heading">
            <h2 className="fac-grade-section-title">Student Scores</h2>
            {roster.length > 0 && <span className="fac-grade-count-pill">{roster.length} Enrolled</span>}
          </div>
          
          {rosterLoading ? (
            <div className="fac-grade-card"><p className="fac-grade-empty-text">Loading enrolled students...</p></div>
          ) : roster.length ? (
            <div className="fac-grade-card" style={{ padding: '8px 24px' }}>
              {roster.map((student) => (
                <label key={student.id} className="fac-grade-student-row">
                  <div className="fac-grade-student-info">
                    <div className="fac-grade-avatar">
                      {student.firstName[0]}{student.lastName[0]}
                    </div>
                    <span className="fac-grade-student-name">{formatDisplayName(student)}</span>
                  </div>
                  <div className="fac-grade-score-wrapper">
                    <input
                      className="fac-grade-score-input"
                      type="number"
                      min="0"
                      max={form.maxScore}
                      step="0.01"
                      value={scores[student.id] ?? ''}
                      onChange={event => setScores(current => ({ ...current, [student.id]: event.target.value }))}
                      placeholder="—"
                      aria-label={`Score for ${formatDisplayName(student)}`}
                    />
                    <span className="fac-grade-max-score">/ {form.maxScore}</span>
                  </div>
                </label>
              ))}
            </div>
          ) : (
            <div className="fac-grade-card"><p className="fac-grade-empty-text">No students are enrolled in this subject yet.</p></div>
          )}

          <div className="fac-grade-form-actions">
            <button className="fac-grade-btn-secondary" onClick={() => handleSave(false)} disabled={saving || rosterLoading || !roster.length}>
              {saving ? 'Saving...' : 'Save score draft'}
            </button>
            <button className="fac-grade-btn-primary" onClick={() => handleSave(true)} disabled={saving || rosterLoading || !roster.length}>
              {saving ? 'Publishing...' : 'Publish scores'}
            </button>
          </div>
          <div style={{ height: '24px' }} />
        </div>
      </PhoneShell>
    );
  }

  // ==========================================
  // LIST VIEW
  // ==========================================
  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');
        
        .fac-grade-page {
          --grd-bg: #f8fafc;
          --grd-surface: #ffffff;
          --grd-text-main: #0f172a;
          --grd-text-muted: #64748b;
          --grd-border: #e2e8f0;
          --grd-primary: #3b82f6;
          --grd-primary-hover: #2563eb;
          --grd-radius: 16px;
          --grd-radius-sm: 10px;
          --grd-shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.04);
          --grd-shadow-md: 0 4px 12px rgba(15, 23, 42, 0.06);
          --grd-shadow-hover: 0 12px 24px -8px rgba(15, 23, 42, 0.12);
          --grd-transition: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
          
          background-color: var(--grd-bg);
          min-height: 100vh;
          padding: 16px 16px 0;
          font-family: 'Montserrat', sans-serif;
          animation: grdFadeIn 0.4s ease-out both;
        }

        .fac-grade-header-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 34px;
          letter-spacing: 1px;
          line-height: 1;
          flex: 1;
          margin: 0;
          color: var(--grd-text-main);
        }

        .fac-grade-topbar {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }
        .fac-grade-icon-btn {
          display: grid;
          place-items: center;
          width: 42px;
          height: 42px;
          border: 1px solid var(--grd-border);
          border-radius: 50%;
          background: var(--grd-surface);
          color: var(--grd-text-main);
          cursor: pointer;
          box-shadow: var(--grd-shadow-sm);
          transition: var(--grd-transition);
        }
        .fac-grade-icon-btn:hover {
          background: #f1f5f9;
          transform: translateX(-2px);
        }

        .fac-grade-add-btn {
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
          transition: var(--grd-transition);
        }
        .fac-grade-add-btn:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(37, 99, 235, 0.4), inset 0 2px 0 rgba(255,255,255,0.2);
        }
        .fac-grade-add-btn:active:not(:disabled) {
          transform: translateY(1px) scale(0.96);
        }
        .fac-grade-add-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
          box-shadow: none;
          background: #94a3b8;
        }

        .fac-grade-subtitle {
          margin: 0 0 24px;
          color: var(--grd-text-muted);
          font-size: 13px;
          font-weight: 500;
          line-height: 1.5;
        }

        .fac-grade-alert {
          padding: 14px 16px;
          border-radius: var(--grd-radius-sm);
          font-size: 13px;
          font-weight: 500;
          line-height: 1.5;
          margin-bottom: 16px;
          animation: grdSlideUp 0.3s ease-out both;
        }
        .fac-grade-alert.is-error {
          background: #fef2f2;
          color: #991b1b;
          border: 1px solid #fecaca;
          border-left: 4px solid #ef4444;
        }
        .fac-grade-alert.is-success {
          background: #ecfdf5;
          color: #065f46;
          border: 1px solid #a7f3d0;
          border-left: 4px solid #10b981;
        }

        /* Segmented Control Tabs */
        .fac-grade-tabs {
          display: flex;
          background: #e2e8f0;
          border-radius: 12px;
          padding: 4px;
          margin-bottom: 20px;
        }
        .fac-grade-tab {
          flex: 1;
          padding: 10px;
          border-radius: 8px;
          border: none;
          background: transparent;
          color: #64748b;
          font-family: inherit;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: var(--grd-transition);
          text-align: center;
        }
        .fac-grade-tab:hover {
          color: var(--grd-text-main);
        }
        .fac-grade-tab.is-active {
          background: #ffffff;
          color: var(--grd-text-main);
          font-weight: 700;
          box-shadow: 0 2px 8px rgba(15, 23, 42, 0.08);
        }

        /* Grade Cards */
        .fac-grade-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .fac-grade-workspace-tabs {
          display: flex;
          gap: 6px;
          margin: 14px 0 18px;
          padding: 5px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #edf2f8;
        }
        .fac-grade-workspace-tab {
          flex: 1;
          min-height: 42px;
          padding: 8px 12px;
          border: 0;
          border-radius: 9px;
          background: transparent;
          color: #64748b;
          font: 700 12px 'Montserrat', sans-serif;
          cursor: pointer;
          transition: all 0.18s ease;
        }
        .fac-grade-workspace-tab:hover { color: #1d4ed8; }
        .fac-grade-workspace-tab.is-active {
          background: #fff;
          color: #1d4ed8;
          box-shadow: 0 1px 4px rgba(15, 23, 42, 0.12);
        }
        .fac-subject-grade-card {
          overflow: hidden;
          border-top: 3px solid #2563eb;
        }
        .fac-subject-grade-heading {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 8px;
        }
        .fac-subject-grade-icon {
          display: grid;
          place-items: center;
          width: 40px;
          height: 40px;
          flex: 0 0 40px;
          border-radius: 12px;
          background: #eff6ff;
          color: #2563eb;
        }
        .fac-subject-grade-heading-copy { min-width: 0; flex: 1; }
        .fac-subject-grade-heading-copy .fac-grade-section-title { margin: 0; }
        .fac-subject-grade-heading-copy p {
          margin: 3px 0 0;
          color: #64748b;
          font-size: 12px;
          line-height: 1.45;
        }
        .fac-subject-grade-controls {
          display: grid;
          grid-template-columns: minmax(0, 2fr) minmax(120px, 1fr) minmax(120px, 1fr) auto;
          align-items: end;
          gap: 12px;
          margin: 17px 0 12px;
          padding: 14px;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          background: #f8fafc;
        }
        .fac-subject-grade-controls .fac-grade-field { margin: 0; }
        .fac-subject-grade-controls .fac-grade-input { padding: 11px 12px; background: #fff; }
        .fac-subject-grade-scale {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 6px;
          margin: 0 0 4px;
          color: #64748b;
          font-size: 11px;
        }
        .fac-subject-grade-scale strong { color: #1e3a8a; }
        .fac-subject-grade-roster-title {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin: 18px 0 3px;
        }
        .fac-subject-grade-roster-title .fac-grade-section-title { margin: 0; font-size: 21px; }
        .fac-subject-grade-roster { max-height: 380px; overflow-y: auto; }
        .fac-subject-grade-row { display: flex; align-items: center; justify-content: space-between; gap: 16px; }
        .fac-subject-grade-row .fac-grade-score-input { width: 92px; }
        .fac-subject-grade-submit { margin-top: 16px; }
        @media (max-width: 600px) {
          .fac-grade-workspace-tabs { gap: 4px; }
          .fac-grade-workspace-tab { padding: 8px 5px; font-size: 11px; }
          .fac-subject-grade-controls { grid-template-columns: 1fr 1fr; gap: 10px; }
          .fac-subject-grade-controls .fac-grade-field:first-child { grid-column: 1 / -1; }
          .fac-subject-grade-controls .fac-grade-edit-btn { grid-column: 1 / -1; }
        }
        .fac-grade-field { display: block; margin-bottom: 16px; }
        .fac-grade-field > span {
          display: block;
          margin-bottom: 6px;
          color: #475569;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.05em;
          text-transform: uppercase;
        }
        .fac-grade-input {
          width: 100%;
          min-height: 42px;
          box-sizing: border-box;
          padding: 11px 12px;
          border: 1px solid #cbd5e1;
          border-radius: 9px;
          background: #fff;
          color: #0f172a;
          font: 500 13px 'Montserrat', sans-serif;
        }
        .fac-grade-input:focus {
          outline: none;
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.14);
        }
        .fac-grade-section-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin: 20px 0 10px;
        }
        .fac-grade-section-title {
          margin: 0;
          color: #0f172a;
          font-family: 'Bebas Neue', sans-serif;
          font-size: 23px;
          font-weight: 400;
          letter-spacing: 0.04em;
        }
        .fac-grade-count-pill {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 5px 10px;
          border-radius: 999px;
          background: #eff6ff;
          color: #2563eb;
          font-size: 10px;
          font-weight: 800;
          white-space: nowrap;
        }
        .fac-grade-student-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 11px 0;
          border-top: 1px solid #e2e8f0;
        }
        .fac-grade-student-info { display: flex; align-items: center; gap: 10px; min-width: 0; flex: 1; }
        .fac-grade-avatar {
          display: grid;
          place-items: center;
          width: 34px;
          height: 34px;
          flex: 0 0 34px;
          border-radius: 50%;
          background: #eaf2ff;
          color: #1d4ed8;
          font-size: 11px;
          font-weight: 800;
        }
        .fac-grade-student-name {
          overflow: hidden;
          color: #1e293b;
          font-size: 12px;
          font-weight: 650;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .fac-grade-score-input {
          width: 88px;
          min-height: 38px;
          box-sizing: border-box;
          padding: 7px 9px;
          border: 1px solid #cbd5e1;
          border-radius: 8px;
          background: #fff;
          color: #0f172a;
          font: 700 14px 'Montserrat', sans-serif;
          text-align: center;
        }
        .fac-grade-score-input:focus {
          outline: none;
          border-color: #2563eb;
          box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.13);
        }
        .fac-grade-btn-primary {
          width: 100%;
          min-height: 44px;
          padding: 11px 15px;
          border: 0;
          border-radius: 9px;
          background: #2563eb;
          color: #fff;
          font: 700 13px 'Montserrat', sans-serif;
          cursor: pointer;
        }
        .fac-grade-btn-primary:hover:not(:disabled) { background: #1d4ed8; }
        .fac-grade-btn-primary:disabled { opacity: 0.5; cursor: not-allowed; }
        .fac-grade-empty-text { color: #64748b; font-size: 13px; text-align: center; }
        .fac-grade-card {
          background: linear-gradient(145deg, #ffffff 0%, #fcfdfe 100%);
          border: 1px solid var(--grd-border);
          border-radius: var(--grd-radius);
          padding: 20px;
          box-shadow: var(--grd-shadow-md);
          transition: var(--grd-transition);
          position: relative;
          overflow: hidden;
        }
        .fac-grade-card::before {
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
        .fac-grade-card:hover {
          transform: translateY(-3px);
          box-shadow: var(--grd-shadow-hover);
          border-color: #cbd5e1;
        }
        .fac-grade-card:hover::before {
          opacity: 1;
        }

        .fac-grade-card-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 12px;
          margin-bottom: 8px;
        }
        .fac-grade-class-code {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 20px;
          letter-spacing: 0.5px;
          line-height: 1;
          margin: 0;
          color: var(--grd-text-main);
        }

        .fac-grade-badge {
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 10px;
          font-weight: 800;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          flex-shrink: 0;
        }
        .fac-grade-badge.is-published {
          background: #ecfdf5;
          color: #10b981;
        }
        .fac-grade-badge.is-draft {
          background: #fffbeb;
          color: #f59e0b;
        }

        .fac-grade-section-text {
          font-size: 12px;
          color: var(--grd-text-muted);
          font-weight: 500;
          margin: 0 0 12px;
        }

        .fac-grade-assess-text {
          font-size: 15px;
          font-weight: 700;
          color: var(--grd-text-main);
          margin: 0 0 16px;
        }

        .fac-grade-edit-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 8px 14px;
          border-radius: var(--grd-radius-sm);
          border: 1px solid #bfdbfe;
          background: #eff6ff;
          color: var(--grd-primary);
          font-family: inherit;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: var(--grd-transition);
        }
        .fac-grade-edit-btn:hover {
          background: #dbeafe;
          border-color: #93c5fd;
        }

        /* Empty State */
        .fac-grade-empty-card {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 48px 24px;
          background: linear-gradient(180deg, #ffffff 0%, #f8fafc 100%);
          border: 2px dashed #cbd5e1;
          border-radius: var(--grd-radius);
          text-align: center;
          margin-top: 12px;
        }
        .fac-grade-empty-icon {
          display: grid;
          place-items: center;
          margin-bottom: 16px;
          filter: drop-shadow(0 8px 16px rgba(59, 130, 246, 0.15));
        }
        .fac-grade-empty-title {
          font-family: 'Bebas Neue', sans-serif;
          font-weight: 400;
          font-size: 28px;
          letter-spacing: 1px;
          margin: 0 0 8px;
          color: var(--grd-text-main);
        }
        .fac-grade-empty-desc {
          margin: 0;
          color: var(--grd-text-muted);
          font-size: 14px;
          line-height: 1.5;
          max-width: 280px;
        }

        /* Skeleton */
        .fac-grade-skeleton-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .fac-grade-skeleton-item {
          height: 140px;
          border-radius: var(--grd-radius);
          background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
          background-size: 200% 100%;
          animation: grdShimmer 1.5s infinite;
          box-shadow: var(--grd-shadow-sm);
        }

        @keyframes grdSlideUp {
          from { opacity: 0; transform: translateY(15px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes grdFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes grdShimmer {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>

      <div className="fac-grade-page">
        <div className="fac-grade-topbar">
          <button className="fac-grade-icon-btn" onClick={navigateBack} aria-label="Back">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 className="fac-grade-header-title">{activeWorkspace === 'grades' ? 'Subject Grades' : 'Assessment Scores'}</h1>
          {activeWorkspace === 'scores' && (
            <button className="fac-grade-add-btn" onClick={() => openAssessment()} disabled={!approvedSubjects.length} aria-label="Add assessment score">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
          )}
        </div>
        
        <p className="fac-grade-subtitle">{activeWorkspace === 'grades' ? 'Submit official final grades for each subject.' : 'Publish activity and assessment scores to student performance trackers.'}</p>
        
        {error && <div role="alert" className="fac-grade-alert is-error">{error}</div>}
        {feedback && <div role="status" className="fac-grade-alert is-success">{feedback}</div>}

        <div className="fac-grade-workspace-tabs" role="tablist" aria-label="Scores and grades">
          <button type="button" role="tab" aria-selected={activeWorkspace === 'grades'} className={`fac-grade-workspace-tab ${activeWorkspace === 'grades' ? 'is-active' : ''}`} onClick={() => setActiveWorkspace('grades')}>Subject grades</button>
          <button type="button" role="tab" aria-selected={activeWorkspace === 'scores'} className={`fac-grade-workspace-tab ${activeWorkspace === 'scores' ? 'is-active' : ''}`} onClick={() => setActiveWorkspace('scores')}>Assessment scores</button>
        </div>

        {activeWorkspace === 'grades' && <section className="fac-grade-card fac-subject-grade-card" style={{ marginBottom: 18 }}>
          <div className="fac-subject-grade-heading">
            <div className="fac-subject-grade-icon" aria-hidden="true">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>
              </svg>
            </div>
            <div className="fac-subject-grade-heading-copy">
              <h2 className="fac-grade-section-title">Submit grades by subject</h2>
              <p>Enter the official college grade for each student.</p>
            </div>
            <span className="fac-grade-count-pill">FINAL GRADE</span>
          </div>
          <div className="fac-subject-grade-controls">
            <label className="fac-grade-field">
              <span>Subject</span>
              <select className="fac-grade-input" value={subjectGradeSubjectId} onChange={event => { setSubjectGradeSubjectId(event.target.value); setSubjectGradeRoster([]); setSubjectGradeRosterLoaded(false); setSubjectGradeInputs({}); }}>
                <option value="">Select subject</option>
                {approvedSubjects.map(subject => <option key={subject.id} value={subject.id}>{subject.code} · {subject.name}</option>)}
              </select>
            </label>
            <label className="fac-grade-field">
              <span>Semester</span>
              <select className="fac-grade-input" value={subjectGradeSemester} onChange={event => { setSubjectGradeSemester(event.target.value); setSubjectGradeRoster([]); setSubjectGradeRosterLoaded(false); setSubjectGradeInputs({}); }}>
                <option value="1st">1st semester</option>
                <option value="2nd">2nd semester</option>
              </select>
            </label>
            <label className="fac-grade-field">
              <span>Grade period</span>
              <select className="fac-grade-input" value={subjectGradePeriod} onChange={event => { setSubjectGradePeriod(event.target.value); setSubjectGradeRoster([]); setSubjectGradeRosterLoaded(false); setSubjectGradeInputs({}); }}>
                <option value="Midterm">Midterm</option>
                <option value="Finals">Finals</option>
              </select>
            </label>
            <button className="fac-grade-edit-btn" type="button" onClick={handleLoadSubjectGradeRoster} disabled={subjectGradeBusy || !approvedSubjects.length}>
              {subjectGradeBusy ? 'Loading…' : 'Load students'}
            </button>
          </div>

          <div className="fac-subject-grade-scale">
            <span>College scale:</span><strong>1.0</strong><span>highest</span><span>·</span><strong>3.0</strong><span>passing</span><span>·</span><strong>5.0</strong><span>lowest</span>
          </div>

          {subjectGradeRoster.length > 0 && (
            <>
              <div className="fac-subject-grade-roster-title">
                <h3 className="fac-grade-section-title">{subjectGradePeriod} grades · {subjectGradeSemester} semester</h3>
                <span className="fac-grade-count-pill">{subjectGradeRoster.length} students</span>
              </div>
              <div className="fac-subject-grade-roster">
                {subjectGradeRoster.map(student => (
                  <div key={student.id} className="fac-grade-student-row fac-subject-grade-row">
                    <div className="fac-grade-student-info">
                      <div className="fac-grade-avatar">{student.firstName[0]}{student.lastName[0]}</div>
                      <span className="fac-grade-student-name">{formatDisplayName(student)}</span>
                    </div>
                    <input
                      className="fac-grade-score-input"
                      type="number"
                      min="1"
                      max="5"
                      step="0.01"
                      value={subjectGradeInputs[student.id] ?? ''}
                      onChange={event => setSubjectGradeInputs(current => ({ ...current, [student.id]: event.target.value }))}
                      placeholder="1.0 to 5.0"
                      aria-label={`College grade for ${formatDisplayName(student)}`}
                    />
                  </div>
                ))}
              </div>
              <button className="fac-grade-btn-primary fac-subject-grade-submit" type="button" onClick={handleSubmitSubjectGrade} disabled={subjectGradeBusy || subjectGradeRoster.some(student => subjectGradeInputs[student.id] === '' || subjectGradeInputs[student.id] === undefined)}>
                {subjectGradeBusy ? 'Submitting grades…' : `Submit ${subjectGradeRoster.length} grades`}
              </button>
            </>
          )}
          {subjectGradeRosterLoaded && subjectGradeRoster.length === 0 && <p className="fac-grade-empty-text">No students are enrolled in this subject yet.</p>}
        </section>}
        {activeWorkspace === 'scores' && <>
        <div className="fac-grade-tabs">
          {['Scores awaiting publish', 'Published scores'].map(value => (
            <button key={value} className={`fac-grade-tab ${tab === value ? 'is-active' : ''}`} onClick={() => setTab(value)}>
              {value}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="fac-grade-skeleton-list">
            {[1, 2, 3].map(i => <div key={i} className="fac-grade-skeleton-item"></div>)}
          </div>
        ) : visibleGroups.length ? (
          <div className="fac-grade-list">
            {visibleGroups.map(group => (
              <div key={group.key} className="fac-grade-card">
                <div className="fac-grade-card-top">
                  <p className="fac-grade-class-code">{group.subjectCode} · {group.subjectName}</p>
                  <span className={`fac-grade-badge ${group.isPublished ? 'is-published' : 'is-draft'}`}>
                    {group.isPublished ? 'PUBLISHED SCORES' : 'SCORE DRAFT'}
                  </span>
                </div>
                <p className="fac-grade-section-text">
                  {group.section} · {group.semester} Semester · {group.records.length} scored students
                </p>
                <p className="fac-grade-assess-text">{group.assessmentName}</p>
                <button className="fac-grade-edit-btn" onClick={() => openAssessment(group)}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  Edit Scores
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="fac-grade-empty-card">
            <div className="fac-grade-empty-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none">
                <defs>
                  <linearGradient id="grdGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#e0e7ff" />
                    <stop offset="100%" stopColor="#bfdbfe" />
                  </linearGradient>
                  <linearGradient id="grdGrad2" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#3b82f6" />
                    <stop offset="100%" stopColor="#2563eb" />
                  </linearGradient>
                </defs>
                <rect x="3" y="4" width="18" height="16" rx="4" fill="url(#grdGrad1)"/>
                <path d="M7 9h10M7 13h6" stroke="url(#grdGrad2)" strokeWidth="2.5" strokeLinecap="round"/>
                <circle cx="18" cy="7" r="3" fill="#fca5a5" />
              </svg>
            </div>
            <h3 className="fac-grade-empty-title">
              {tab === 'Published scores' ? 'No published scores yet' : 'No score drafts yet'}
            </h3>
            <p className="fac-grade-empty-desc">
              {approvedSubjects.length 
                ? 'Add an assessment to enter and publish performance scores.'
                : 'An approved subject with enrolled students is required to enter scores.'}
            </p>
          </div>
        )}
        <div style={{ height: '24px' }} />
        </>}
      </div>
    </PhoneShell>
  );
}
