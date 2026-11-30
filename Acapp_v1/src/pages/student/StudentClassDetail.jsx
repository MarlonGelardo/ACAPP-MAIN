import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { getStudentAnnouncements } from '../../services/announcementService';
import { getStudentGrades } from '../../services/gradeService';
import { getStudentMaterials } from '../../services/materialService';
import { getStudentSubjects } from '../../services/subjectService';
import { getStudentExams } from '../../services/examService';
import { getStudentAssignments } from '../../services/assignmentService';

export default function StudentClassDetail() {
  const navigate = useNavigate();
  const { code } = useParams();
  const [subjects, setSubjects] = useState(null);
  const [announcements, setAnnouncements] = useState(null);
  const [grades, setGrades] = useState(null);
  const [materials, setMaterials] = useState(null);
  const [exams, setExams] = useState(null);
  const [assignments, setAssignments] = useState(null);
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
          getStudentAnnouncements(),
          getStudentGrades(),
          getStudentMaterials(),
          getStudentExams(),
          getStudentAssignments(),
        ]);
        if (!active) return;

        const nextErrors = [];
        if (results[0].status === 'fulfilled') setSubjects(results[0].value);
        else nextErrors.push(`Enrolled subjects could not be loaded: ${results[0].reason?.message || String(results[0].reason)}`);
        if (results[1].status === 'fulfilled') setAnnouncements(results[1].value);
        else nextErrors.push(`Announcements could not be loaded: ${results[1].reason?.message || String(results[1].reason)}`);
        if (results[2].status === 'fulfilled') setGrades(results[2].value);
        else nextErrors.push(`Grades could not be loaded: ${results[2].reason?.message || String(results[2].reason)}`);
        if (results[3].status === 'fulfilled') setMaterials(results[3].value);
        else nextErrors.push(`Learning materials could not be loaded: ${results[3].reason?.message || String(results[3].reason)}`);
        if (results[4].status === 'fulfilled') setExams(results[4].value);
        else nextErrors.push(`Exams could not be loaded: ${results[4].reason?.message || String(results[4].reason)}`);
        if (results[5].status === 'fulfilled') setAssignments(results[5].value);
        else nextErrors.push(`Assignments could not be loaded: ${results[5].reason?.message || String(results[5].reason)}`);
        setErrors(nextErrors);
        setLoading(false);
      } finally {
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

  const subject = subjects?.find(item => item.code.toLowerCase() === code?.toLowerCase());
  const relatedCount = (records, field, errorPrefix) => {
    if (records === null) {
      return errors.some(error => error.startsWith(errorPrefix)) ? 'Unavailable' : 'Loading...';
    }
    return `${records.filter(record => record.subjectId === subject.id).length} ${field}`;
  };
  const cards = subject ? [
    { label: 'Class announcements', sub: relatedCount(announcements, 'announcements', 'Announcements could not be loaded'), route: '/student/announcements' },
    { label: 'Learning materials', sub: relatedCount(materials, 'shared files', 'Learning materials could not be loaded'), route: '/student/learning-materials' },
    { label: 'Published grades', sub: relatedCount(grades, 'published records', 'Grades could not be loaded'), route: '/student/grades' },
    { label: 'Exam schedules', sub: relatedCount(exams, 'exam schedules', 'Exams could not be loaded'), route: '/student/exams' },
    { label: 'Assignments & deadlines', sub: relatedCount(assignments, 'assignments', 'Assignments could not be loaded'), route: '/student/deadlines' },
  ] : [];

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={() => navigate('/student/classes', { replace: true })} aria-label="Back to classes">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>{subject ? `${subject.code} · ${subject.section}` : 'Class details'}</h1>
        </div>
        <p style={s.sub}>Your enrolled subject details and records.</p>

        {errors.map(error => <p key={error} role="alert" style={s.error}>{error}</p>)}
        {loading && !subject && <p style={s.empty}>Loading your enrollment...</p>}
        {!loading && !subject && !errors.some(error => error.startsWith('Enrolled subjects could not be loaded')) && (
          <div style={s.classCard}>
            <p style={s.className}>This subject is not in your current enrollment.</p>
            <button style={s.backLink} onClick={() => navigate('/student/classes')}>Return to my classes</button>
          </div>
        )}

        {subject && (
          <>
            <div style={s.classCard}>
              <h2 style={s.className}>{subject.name}</h2>
              <p style={s.classMeta}>Instructor: {subject.facultyName}</p>
              <p style={s.classMeta}>Schedule: {subject.schedule}</p>
              <p style={s.classMeta}>Room: {subject.room}</p>
            </div>

            {cards.map(card => (
              <button
                key={card.label}
                style={s.navCard}
                onClick={() => navigate(card.route, { state: { subjectId: subject.id, subjectCode: subject.code, returnTo: `/student/class/${encodeURIComponent(subject.code)}` } })}
              >
                <div style={s.navIcon}>
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>
                  </svg>
                </div>
                <div style={s.navInfo}>
                  <p style={s.navLabel}>{card.label}</p>
                  <p style={s.navSub}>{card.sub}</p>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            ))}
          </>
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
  sub: { fontSize: '13px', color: '#6b7280', marginBottom: '14px' },
  classCard: { backgroundColor: '#fff', borderRadius: '16px', padding: '20px', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  className: { fontSize: '18px', fontWeight: '700', color: '#0f1419', margin: '0 0 12px' },
  classMeta: { fontSize: '13px', color: '#6b7280', margin: '0 0 5px' },
  navCard: { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  navIcon: { width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  navInfo: { flex: 1 },
  navLabel: { fontSize: '14px', fontWeight: '600', color: '#0f1419', margin: '0 0 3px' },
  navSub: { fontSize: '12px', color: '#6b7280', margin: 0 },
  empty: { fontSize: '13px', color: '#6b7280', textAlign: 'center', padding: '20px 14px', backgroundColor: '#fff', borderRadius: '14px' },
  error: { fontSize: '12px', lineHeight: '1.4', color: '#dc2626', backgroundColor: '#fef2f2', padding: '10px 12px', borderRadius: '10px', overflowWrap: 'anywhere' },
  backLink: { border: 'none', background: 'none', color: '#2563eb', fontWeight: '700', padding: 0, cursor: 'pointer' },
};
