import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { getMyProfile } from '../../services/authService';
import { getFacultyAssignments, getAssignmentSubmissions } from '../../services/assignmentService';
import { getFacultyExams } from '../../services/examService';
import { getFacultyGrades } from '../../services/gradeService';
import { getFacultySubjects, getSubjectStudents } from '../../services/subjectService';
import { getGradeHealth, getWeightedPercentage } from '../../utils/gradeHealth';
import { formatDisplayName } from '../../utils/displayName';
import './FacultyPulse.css';

export default function FacultyPulse() {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(() => {
    const fn = localStorage.getItem('firstName') || '';
    const ln = localStorage.getItem('lastName') || '';
    const full = (fn + ' ' + ln).trim();
    return full || localStorage.getItem('name') || '';
  });
  const [profileError, setProfileError] = useState('');
  const [assignments, setAssignments] = useState(null);
  const [exams, setExams] = useState(null);
  const [submissionActivity, setSubmissionActivity] = useState([]);
  const [pendingScores, setPendingScores] = useState([]);
  const [dataError, setDataError] = useState('');
  const [gradeRecords, setGradeRecords] = useState([]);
  const [classRosters, setClassRosters] = useState([]);
  const [gradeLoading, setGradeLoading] = useState(true);
  const [gradeError, setGradeError] = useState('');
  const [gradeSemester, setGradeSemester] = useState('1st');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const syncProfile = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const account = await getMyProfile();
        if (!active) return;
        const fullName = `${account.firstName} ${account.lastName}`.trim();
        localStorage.setItem('name', fullName);
        setDisplayName(fullName);
        setProfileError('');
      } catch (error) {
        if (active) setProfileError(error.message);
      } finally {
        refreshing = false;
      }
    };

    syncProfile();
    const intervalId = window.setInterval(syncProfile, 30000);
    window.addEventListener('focus', syncProfile);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncProfile);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const loadGradeHealth = async () => {
      const [subjectsResult, gradesResult] = await Promise.allSettled([getFacultySubjects(), getFacultyGrades()]);
      if (!active) return;
      const subjects = subjectsResult.status === 'fulfilled'
        ? subjectsResult.value.filter(subject => subject.status === 'Approved')
        : [];
      const grades = gradesResult.status === 'fulfilled'
        ? gradesResult.value.filter(grade => grade.isPublished)
        : [];
      setGradeRecords(grades);
      if (subjectsResult.status === 'rejected' || gradesResult.status === 'rejected') {
        setGradeError('Grade health data could not be fully loaded.');
      }
      const rosters = await Promise.allSettled(subjects.map(async subject => ({
        subject,
        students: await getSubjectStudents(subject.id),
      })));
      if (!active) return;
      setClassRosters(rosters.flatMap(result => result.status === 'fulfilled' ? [result.value] : []));
      if (rosters.some(result => result.status === 'rejected')) setGradeError('Some class rosters could not be loaded.');
      setGradeLoading(false);
    };
    loadGradeHealth();
    const intervalId = window.setInterval(loadGradeHealth, 30000);
    window.addEventListener('focus', loadGradeHealth);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', loadGradeHealth);
    };
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([getFacultyAssignments(), getFacultyExams()]).then(async ([items, scheduledExams]) => {
      const results = await Promise.allSettled(items.map(async assignment => {
        const submissions = await getAssignmentSubmissions(assignment.id);
        return submissions.map(submission => ({ ...submission, assignment }));
      }));
      if (!active) return;
      setAssignments(items);
      setExams(scheduledExams);
      const submissionsByAssignment = results.map(result => result.status === 'fulfilled' ? result.value : []);
      setPendingScores(submissionsByAssignment.flatMap(submissions => submissions.filter(submission => submission.score === null || submission.score === undefined)));
      setSubmissionActivity(submissionsByAssignment.flatMap(submissions => submissions));
      const failed = results.filter(result => result.status === 'rejected').length;
      if (failed) setDataError(`Could not load submissions for ${failed} assignment${failed === 1 ? '' : 's'}.`);
    }).catch(error => { if (active) setDataError(error.message); });
    return () => { active = false; };
  }, []);

  const upcomingExams = (exams || []).filter(exam => new Date(exam.startsAt) >= new Date()).sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  const upcomingAssignments = (assignments || []).filter(item => new Date(item.dueAt) >= new Date()).sort((a, b) => new Date(a.dueAt) - new Date(b.dueAt));
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const submissionDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + index);
    const count = submissionActivity.filter(submission => {
      const uploadedAt = new Date(submission.uploadedAt);
      return uploadedAt.toDateString() === date.toDateString();
    }).length;
    const assessmentsForDay = [...(assignments || []), ...(exams || [])].filter(assessment => {
      const scheduleDate = new Date(assessment.dueAt || assessment.startsAt);
      return scheduleDate.toDateString() === date.toDateString();
    });
    const classCount = new Set(assessmentsForDay.map(assessment => `${assessment.subjectCode || 'Unknown'} · ${assessment.section || ''}`)).size;
    return { date, day: date.toLocaleDateString([], { weekday: 'short' }), count, classCount };
  });
  const busiestDay = submissionDays.reduce((busy, day) => day.count > busy.count ? day : busy, submissionDays[0]);
  const busiestClassDay = submissionDays.reduce((busy, day) => day.classCount > busy.classCount ? day : busy, submissionDays[0]);
  const maxActivity = Math.max(...submissionDays.flatMap(day => [day.count, day.classCount]), 1);
  const semesterOptions = [...new Set([
    ...gradeRecords.map(record => record.semester),
    ...submissionActivity.map(submission => submission.assignment?.semester),
  ].filter(Boolean))].sort((left, right) => left.localeCompare(right));
  const activeGradeSemester = semesterOptions.includes(gradeSemester) ? gradeSemester : semesterOptions[0] || gradeSemester;
  const scoreRecords = [
    ...gradeRecords.filter(record => record.semester === activeGradeSemester),
    ...submissionActivity
      .filter(submission => submission.score !== null && submission.score !== undefined && submission.isScorePublished && submission.assignment?.semester === activeGradeSemester)
      .map(submission => ({
        ...submission,
        subjectId: submission.assignment.subjectId,
        subjectCode: submission.assignment.subjectCode,
        subjectName: submission.assignment.subjectName,
        section: submission.assignment.section,
        assessmentName: submission.assignment.title,
        semester: submission.assignment.semester,
        maxScore: submission.assignment.maxScore,
        isPublished: true,
        courseAssignmentId: submission.assignment.id,
      })),
  ].filter(record => record.isPublished !== false);
  const uniqueScores = [...new Map(scoreRecords.map(record => [
    record.courseAssignmentId ? `assignment:${record.studentId}:${record.courseAssignmentId}` : `grade:${record.id}`,
    record,
  ])).values()];
  const classHealth = classRosters.map(({ subject, students }) => ({
    subject,
    students: students.map(student => {
      const studentRecords = uniqueScores.filter(record => record.subjectId === subject.id && record.studentId === student.id);
      const percentage = getWeightedPercentage(studentRecords);
      return { student, percentage, status: getGradeHealth(percentage) };
    }),
  }));
  const supportStudents = classHealth.flatMap(({ subject, students }) => students
    .filter(item => item.status.key === 'priority' || item.status.key === 'support')
    .map(item => ({ ...item, subject })))
    .sort((left, right) => (left.status.key === 'priority' ? 0 : 1) - (right.status.key === 'priority' ? 0 : 1)
      || left.percentage - right.percentage
      || `${left.student.lastName || ''} ${left.student.firstName || ''}`.localeCompare(`${right.student.lastName || ''} ${right.student.firstName || ''}`, undefined, { sensitivity: 'base' }));
  const scoresToPublish = submissionActivity.filter(submission =>
    submission.score !== null && submission.score !== undefined && !submission.isScorePublished
  );
  const statusByStudent = new Map();
  classHealth.flatMap(group => group.students).forEach(item => {
    const existing = statusByStudent.get(item.student.id);
    const rank = { priority: 0, support: 1, 'on-track': 2, unavailable: 3 };
    if (!existing || rank[item.status.key] < rank[existing]) statusByStudent.set(item.student.id, item.status.key);
  });
  const priorityCount = [...statusByStudent.values()].filter(status => status === 'priority').length;
  const supportCount = [...statusByStudent.values()].filter(status => status === 'support').length;
  const onTrackCount = [...statusByStudent.values()].filter(status => status === 'on-track').length;
  const noGradeCount = classHealth.reduce((sum, group) => sum + group.students.filter(item => item.status.key === 'unavailable').length, 0);

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div className="faculty-pulse-page">
        <header className="faculty-pulse-hero">
          <div className="faculty-pulse-hero-copy">
            <div className="faculty-pulse-heading">
              <button
                type="button"
                className="faculty-pulse-back"
                onClick={() => navigate(-1)}
                aria-label="Go back"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M19 12H5M12 5l-7 7 7 7" />
                </svg>
              </button>
              <p className="faculty-pulse-eyebrow">Faculty overview</p>
            </div>
            <h1 className="faculty-pulse-title">Workload Pulse</h1>
            <p className="faculty-pulse-subtitle">Faculty · {displayName} · Your classes</p>
          </div>
          <div className="faculty-pulse-hero-mark" aria-hidden="true">
            <svg viewBox="0 0 72 72" fill="none">
              <circle cx="36" cy="36" r="32" stroke="currentColor" strokeOpacity=".24" strokeWidth="1.5" />
              <path d="M17 44h8l6-17 9 28 7-19h9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx="56" cy="36" r="3" fill="currentColor" />
            </svg>
            <span>Live overview</span>
          </div>
        </header>

        {profileError && <p role="alert" className="faculty-pulse-error">{profileError}</p>}
        {dataError && <p role="alert" className="faculty-pulse-error">{dataError}</p>}

        <section className="faculty-pulse-card">
          <h2 className="faculty-pulse-card-title">Submission and class activity</h2>
          <p className="faculty-pulse-card-sub">Submissions and classes with assessments · {weekStart.toLocaleDateString([], { month: 'short', day: 'numeric' })}–{submissionDays[6].date.toLocaleDateString([], { month: 'short', day: 'numeric' })}</p>
          <div className="faculty-pulse-chart" role="img" aria-label={`Daily submissions and class assessment activity. Busiest submission day: ${busiestDay.day}, ${busiestDay.count}. Busiest class day: ${busiestClassDay.day}, ${busiestClassDay.classCount} classes.`}>
            {submissionDays.map((day, index) => {
              const isBusiest = busiestDay.count > 0 && day.count === busiestDay.count;
              const isBusiestClassDay = busiestClassDay.classCount > 0 && day.classCount === busiestClassDay.classCount;
              const submissionHeight = day.count === 0 ? 4 : (day.count / maxActivity) * 84;
              const classHeight = day.classCount === 0 ? 4 : (day.classCount / maxActivity) * 84;
              return (
                <div key={day.date.toISOString()} className="faculty-pulse-bar-col" style={{ '--bar-delay': `${index * 55}ms` }}>
                  <span className="faculty-pulse-chart-count-pair">{day.count}/{day.classCount}</span>
                  <div className="faculty-pulse-bar-pair">
                    <div className={`faculty-pulse-bar${isBusiest ? ' is-highlight' : day.count === 0 ? ' is-empty' : ''}`} style={{ '--bar-h': `${submissionHeight}px` }} />
                    <div className={`faculty-pulse-bar is-class${isBusiestClassDay ? ' is-class-highlight' : ''}${day.classCount === 0 ? ' is-empty' : ''}`} style={{ '--bar-h': `${classHeight}px` }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="faculty-pulse-axis">
            {submissionDays.map(day => (
              <div key={day.date.toISOString()} className="faculty-pulse-axis-item">
                <span className="faculty-pulse-bar-day">{day.day}</span>
                <span className="faculty-pulse-bar-hrs">{day.date.getDate()}</span>
              </div>
            ))}
          </div>
          <p className="faculty-pulse-chart-note">
            <span className="faculty-pulse-pill is-crowded">{busiestDay.count ? `${busiestDay.day} busiest · ${busiestDay.count} submissions` : 'No submissions recorded this week'}</span>
            <span className="faculty-pulse-pill is-light">{assignments === null || exams === null ? 'Loading class schedule…' : busiestClassDay.classCount ? `${busiestClassDay.day} busiest for classes · ${busiestClassDay.classCount}` : 'No class assessments scheduled this week'}</span>
          </p>
          <p className="faculty-pulse-chart-legend"><span><i className="is-submission" /> Submissions</span><span><i className="is-class" /> Classes with assessments</span></p>
        </section>

        <section className="faculty-pulse-card">
          <div className="faculty-pulse-grade-health-head">
            <div>
              <h2 className="faculty-pulse-card-title">Student grade health</h2>
              <p className="faculty-pulse-card-sub">Weighted published scores · 75% is the passing threshold</p>
            </div>
            <label className="faculty-pulse-semester-label">Semester
              <select value={activeGradeSemester} onChange={event => setGradeSemester(event.target.value)} aria-label="Grade health semester">
                {(semesterOptions.length ? semesterOptions : ['1st', '2nd']).map(semester => <option key={semester} value={semester}>{semester}</option>)}
              </select>
            </label>
          </div>
          {!gradeError && <div className="faculty-pulse-health-summary">
            <span className="is-priority">{priorityCount} priority support</span>
            <span className="is-support">{supportCount} need support</span>
            <span className="is-on-track">{onTrackCount} on track</span>
            <span className="is-ungraded">{noGradeCount} class enrollments without scores</span>
          </div>}
          {gradeError && <p role="status" className="faculty-pulse-card-sub">{gradeError}</p>}
          {gradeLoading ? <p className="faculty-pulse-footnote">Loading class grade records…</p> : supportStudents.length === 0 ? (
            <p className="faculty-pulse-footnote">{gradeError ? 'The available grade data is incomplete; check the gradebook for a full picture.' : noGradeCount ? 'No students are below the passing threshold in the published records. Some students do not have published scores yet.' : 'No students are currently below the passing threshold.'}</p>
          ) : (
            <div className="faculty-pulse-health-list">
              {supportStudents.slice(0, 10).map(({ student, subject, percentage, status }) => (
                <div className="faculty-pulse-health-row" key={`${subject.id}-${student.id}`}>
                  <div className="faculty-pulse-health-student">
                    <strong>{formatDisplayName(student)}</strong>
                    <span>{subject.code} · {subject.section}</span>
                  </div>
                  <div className="faculty-pulse-health-result">
                    <strong>{percentage.toFixed(1)}%</strong>
                    <span className={`faculty-pulse-health-badge is-${status.key}`}>{status.label}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="faculty-pulse-health-note">This is an early support signal based on published scores so far. Students without grades are listed separately and are not classified.</p>
          <button type="button" className="faculty-pulse-apply-button" onClick={() => navigate('/faculty/grades')}>Open gradebook</button>
        </section>

        <section className="faculty-pulse-card">
          <h2 className="faculty-pulse-card-title">Needs grading</h2>
          <p className="faculty-pulse-card-sub">Submissions without a score</p>
          {pendingScores.length === 0 ? <p className="faculty-pulse-footnote">{assignments === null ? 'Loading submissions…' : 'No submissions are waiting to be graded.'}</p> : pendingScores.slice(0, 6).map(item => (
            <button key={`${item.assignment.id}-${item.studentId}`} type="button" className="faculty-pulse-date-card" style={{ width: '100%', marginTop: 8, textAlign: 'left' }} onClick={() => navigate('/faculty/assignments')}>
              <strong>{formatDisplayName(item) || item.studentUsername || 'Student'} · {item.assignment.title}</strong>
              <span className="faculty-pulse-card-sub">{item.assignment.subjectCode} · Submitted {new Date(item.uploadedAt).toLocaleDateString()}</span>
            </button>
          ))}
          <button type="button" className="faculty-pulse-apply-button" onClick={() => navigate('/faculty/assignments')}>Open assignments</button>
        </section>

        <section className="faculty-pulse-card">
          <h2 className="faculty-pulse-card-title">Scores ready to publish</h2>
          <p className="faculty-pulse-card-sub">Students cannot see scores until you publish them</p>
          {assignments === null ? <p className="faculty-pulse-footnote">Loading saved scores…</p> : scoresToPublish.length === 0 ? (
            <p className="faculty-pulse-footnote">No saved scores are waiting to be published.</p>
          ) : (
            scoresToPublish.slice(0, 6).map(item => (
              <button key={`${item.assignment.id}-${item.studentId}`} type="button" className="faculty-pulse-date-card" style={{ width: '100%', marginTop: 8, textAlign: 'left' }} onClick={() => navigate('/faculty/assignments')}>
                <strong>{formatDisplayName(item) || item.studentUsername || 'Student'} · {item.assignment.title}</strong>
                <span className="faculty-pulse-card-sub">{item.assignment.subjectCode} · Saved score {item.score} / {item.assignment.maxScore}</span>
              </button>
            ))
          )}
        </section>

        <section className="faculty-pulse-card">
          <h2 className="faculty-pulse-card-title">Upcoming assessments</h2>
          <p className="faculty-pulse-card-sub">{upcomingExams.length} exams · {upcomingAssignments.length} assignment deadlines</p>
          {assignments === null || exams === null ? <p className="faculty-pulse-footnote">Loading assessments…</p> : [...upcomingExams.map(item => ({ ...item, date: item.startsAt, kind: 'Exam' })), ...upcomingAssignments.map(item => ({ ...item, date: item.dueAt, kind: 'Assignment' }))].sort((a, b) => new Date(a.date) - new Date(b.date)).slice(0, 6).map(item => (
            <div key={`${item.kind}-${item.id}`} className="faculty-pulse-date-card" style={{ marginTop: 8 }}>
              <strong>{item.title} · {item.subjectCode}</strong>
              <span className="faculty-pulse-card-sub">{item.kind} · {new Date(item.date).toLocaleString()}</span>
            </div>
          ))}
        </section>

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}
