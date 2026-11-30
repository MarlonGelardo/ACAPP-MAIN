import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';
import { getStudentAnnouncements } from '../../services/announcementService';
import { getStudentGrades } from '../../services/gradeService';
import { getStudentMaterials } from '../../services/materialService';
import { getStudentSubjects } from '../../services/subjectService';
import { getStudentExams } from '../../services/examService';
import { getStudentAssignments } from '../../services/assignmentService';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function StudentPulse() {
  const navigate = useNavigate();
  const [records, setRecords] = useState({
    subjects: null,
    grades: null,
    announcements: null,
    materials: null,
    exams: null,
    assignments: null,
  });
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const results = await Promise.allSettled([
          getStudentSubjects(),
          getStudentGrades(),
          getStudentAnnouncements(),
          getStudentMaterials(),
          getStudentExams(),
          getStudentAssignments(),
        ]);
        if (!active) return;

        const nextRecords = {};
        const nextErrors = [];
        [
          ['subjects', 'Enrolled subjects'],
          ['grades', 'Published grades'],
          ['announcements', 'Announcements'],
          ['materials', 'Learning materials'],
          ['exams', 'Exam schedules'],
          ['assignments', 'Assignments'],
        ].forEach(([key, label], index) => {
          if (results[index].status === 'fulfilled') nextRecords[key] = results[index].value;
          else nextErrors.push(`${label} could not be loaded: ${results[index].reason?.message || String(results[index].reason)}`);
        });
        setRecords(current => ({ ...current, ...nextRecords }));
        setErrors(nextErrors);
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

  const upcomingExams = records.exams?.filter(exam => new Date(exam.startsAt) >= new Date()) || [];
  const upcomingAssignments = records.assignments?.filter(assignment => new Date(assignment.dueAt) >= new Date()) || [];
  const counts = [
    { label: 'Enrolled subjects', value: records.subjects?.length },
    { label: 'Published grades', value: records.grades?.length },
    { label: 'Shared materials', value: records.materials?.length },
    { label: 'Announcements', value: records.announcements?.length },
    { label: 'Upcoming exams', value: records.exams === null ? undefined : upcomingExams.length },
    { label: 'Upcoming deadlines', value: records.assignments === null ? undefined : upcomingAssignments.length },
  ];

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)} aria-label="Go back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>Academic Pulse</h1>
        </div>
        <p style={s.subtitle}>Live records for your enrolled subjects.</p>

        {errors.map(error => <p key={error} role="alert" style={s.error}>{error}</p>)}
        <div style={s.stats}>
          {counts.map(item => (
            <div key={item.label} style={s.statCard}>
              <p style={s.statValue}>{item.value === undefined ? '—' : item.value}</p>
              <p style={s.statLabel}>{item.label}</p>
            </div>
          ))}
        </div>

        <div style={s.card}>
          <p style={s.cardTitle}>My enrolled subjects</p>
          {loading && records.subjects === null && <p style={s.empty}>Loading subjects...</p>}
          {!loading && records.subjects === null && <p style={s.empty}>Subject records are unavailable.</p>}
          {records.subjects?.length === 0 && <p style={s.empty}>No approved subjects are currently assigned to your account.</p>}
          {records.subjects?.map((subject, index) => (
            <button
              key={subject.id}
              style={{ ...s.subjectRow, borderTopWidth: index === 0 ? 0 : 1 }}
              onClick={() => navigate(`/student/class/${encodeURIComponent(subject.code)}`)}
            >
              <span style={s.subjectInfo}>
                <span style={s.subjectTitle}>{subject.code} · {subject.name}</span>
                <span style={s.subjectMeta}>{subject.section} · {subject.schedule} · {subject.room}</span>
              </span>
              <span style={s.open}>Open</span>
            </button>
          ))}
        </div>

        <div style={s.card}>
          <div style={s.recordHeading}>
            <p style={s.cardTitle}>Upcoming exams & deadlines</p>
            <button style={s.open} onClick={() => navigate('/student/exams', { state: { returnTo: '/student/pulse' } })}>Exams</button>
          </div>
          {records.exams === null || records.assignments === null ? (
            <p style={s.empty}>{loading ? 'Loading exam schedules and assignments...' : 'Some assessment records are unavailable.'}</p>
          ) : upcomingExams.length === 0 && upcomingAssignments.length === 0 ? (
            <p style={s.empty}>No upcoming exams or deadlines for your enrolled subjects.</p>
          ) : (
            <>
              {upcomingExams.slice(0, 3).map(exam => (
                <button key={`exam-${exam.id}`} style={s.assessmentRow} onClick={() => navigate(`/student/exams/${exam.id}`, { state: { returnTo: '/student/pulse' } })}>
                  <span style={s.assessmentInfo}>
                    <span style={s.subjectTitle}>{exam.title} · {exam.subjectCode}</span>
                    <span style={s.subjectMeta}>{formatDate(exam.startsAt)} · Room {exam.room}</span>
                  </span>
                  <span style={s.open}>Exam</span>
                </button>
              ))}
              {upcomingAssignments.slice(0, 3).map(assignment => (
                <button key={`assignment-${assignment.id}`} style={s.assessmentRow} onClick={() => navigate('/student/deadlines')}>
                  <span style={s.assessmentInfo}>
                    <span style={s.subjectTitle}>{assignment.title} · {assignment.subjectCode}</span>
                    <span style={s.subjectMeta}>Due {formatDate(assignment.dueAt)} · {assignment.isSubmitted ? 'Submitted' : 'Not submitted'}</span>
                  </span>
                  <span style={s.open}>Task</span>
                </button>
              ))}
            </>
          )}
        </div>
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
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },
  stats: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px', marginBottom: '12px' },
  statCard: { backgroundColor: '#fff', borderRadius: '12px', padding: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statValue: { fontSize: '22px', fontWeight: '700', color: '#2563eb', margin: '0 0 4px' },
  statLabel: { fontSize: '11px', color: '#6b7280', margin: 0 },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' },
  subjectRow: { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', borderTop: '1px solid #f3f4f6', padding: '10px 0', background: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none', textAlign: 'left', cursor: 'pointer' },
  subjectInfo: { display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 },
  subjectTitle: { fontSize: '13px', fontWeight: '600', color: '#0f1419' },
  subjectMeta: { fontSize: '11px', lineHeight: '1.4', color: '#6b7280' },
  open: { flexShrink: 0, color: '#2563eb', fontSize: '12px', fontWeight: '700' },
  empty: { fontSize: '13px', color: '#6b7280', textAlign: 'center', padding: '12px 0' },
  error: { backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', lineHeight: '1.4', color: '#dc2626', overflowWrap: 'anywhere' },
  recordHeading: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' },
  assessmentRow: { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '12px', borderTop: '1px solid #f3f4f6', padding: '10px 0', background: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none', textAlign: 'left', cursor: 'pointer' },
  assessmentInfo: { display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 },
};
