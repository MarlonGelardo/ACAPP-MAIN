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
    { label: 'Enrolled subjects', value: records.subjects?.length, color: '#2563eb' },
    { label: 'Published grades', value: records.grades?.length, color: '#16a34a' },
    { label: 'Shared materials', value: records.materials?.length, color: '#0891b2' },
    { label: 'Announcements', value: records.announcements?.length, color: '#ea580c' },
    { label: 'Upcoming exams', value: records.exams === null ? undefined : upcomingExams.length, color: '#7c3aed' },
    { label: 'Upcoming deadlines', value: records.assignments === null ? undefined : upcomingAssignments.length, color: '#db2777' },
  ];

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page} className="student-workspace-page">
        
        {/* Full-Width Hero */}
        <div className="student-pulse-hero student-workspace-hero" style={s.heroHeader}>
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button className="uniform-btn student-pulse-back" style={s.backOnHero} onClick={() => navigate(-1)} aria-label="Go back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p className="student-pulse-eyebrow" style={s.heroEyebrow}>Live Overview</p>
            <h1 className="student-pulse-title" style={s.heroTitle}>Academic Pulse</h1>
            <p className="student-pulse-subtitle" style={s.heroSub}>Live records for your enrolled subjects.</p>
          </div>
        </div>

        <div className="student-pulse-content" style={s.content}>
          {errors.map(error => (
            <div key={error} role="alert" style={s.errorBanner}>
              <p style={s.errorText}>{error}</p>
            </div>
          ))}

          {/* Stats Grid */}
          <div className="animate-fade-in student-pulse-stats" style={s.statsGrid}>
            {counts.map((item, idx) => (
              <div key={item.label} className="uniform-card student-pulse-stat-card" style={{ ...s.statCard, animationDelay: `${idx * 0.05}s` }}>
                <div className="student-pulse-stat-icon" style={{ ...s.statIconWrap, backgroundColor: `${item.color}15`, color: item.color }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                  </svg>
                </div>
                <div>
                  <p className="student-pulse-stat-value" style={{ ...s.statValue, color: item.value === undefined ? '#9ca3af' : item.color }}>
                    {item.value === undefined ? '—' : item.value}
                  </p>
                  <p className="student-pulse-stat-label" style={s.statLabel}>{item.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Enrolled Subjects Card */}
          <div className="animate-fade-in" style={s.card}>
            <div style={s.cardHeaderRow}>
              <div style={s.cardIconBubble}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>
              </div>
              <p style={s.cardTitle}>My enrolled subjects</p>
            </div>
            
            {loading && records.subjects === null && <p style={s.empty}>Loading subjects...</p>}
            {!loading && records.subjects === null && <p style={s.empty}>Subject records are unavailable.</p>}
            {records.subjects?.length === 0 && <p style={s.empty}>No approved subjects are currently assigned to your account.</p>}
            
            {records.subjects?.map((subject, index) => (
              <button
                key={subject.id}
                className="uniform-btn"
                style={{ ...s.rowItem, borderTopWidth: index === 0 ? 0 : 1 }}
                onClick={() => navigate(`/student/class/${encodeURIComponent(subject.code)}`)}
              >
                <span style={s.rowInfo}>
                  <span style={s.rowTitle}>{subject.code} · {subject.name}</span>
                  <span style={s.rowMeta}>{subject.section} · {subject.schedule} · {subject.room}</span>
                </span>
                <span style={s.actionPill}>Open</span>
              </button>
            ))}
          </div>

          {/* Upcoming Exams & Deadlines Card */}
          <div className="animate-fade-in" style={s.card}>
            <div style={s.cardHeaderRow}>
              <div style={s.cardIconBubble}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <p style={s.cardTitle}>Upcoming exams & deadlines</p>
              <button className="uniform-btn" style={s.viewAllBtn} onClick={() => navigate('/student/exams', { state: { returnTo: '/student/pulse' } })}>
                View All
              </button>
            </div>
            
            {records.exams === null || records.assignments === null ? (
              <p style={s.empty}>{loading ? 'Loading exam schedules and assignments...' : 'Some assessment records are unavailable.'}</p>
            ) : upcomingExams.length === 0 && upcomingAssignments.length === 0 ? (
              <p style={s.empty}>No upcoming exams or deadlines for your enrolled subjects.</p>
            ) : (
              <>
                {upcomingExams.slice(0, 3).map((exam, idx) => (
                  <button 
                    key={`exam-${exam.id}`} 
                    className="uniform-btn"
                    style={{ ...s.rowItem, borderTopWidth: idx === 0 ? 0 : 1 }} 
                    onClick={() => navigate(`/student/exams/${exam.id}`, { state: { returnTo: '/student/pulse' } })}
                  >
                    <span style={s.rowInfo}>
                      <span style={s.rowTitle}>{exam.title} · {exam.subjectCode}</span>
                      <span style={s.rowMeta}>{formatDate(exam.startsAt)} · Room {exam.room}</span>
                    </span>
                    <span style={{ ...s.actionPill, color: '#ea580c', backgroundColor: '#fff7ed', borderColor: '#fed7aa' }}>Exam</span>
                  </button>
                ))}
                {upcomingAssignments.slice(0, 3).map((assignment, idx) => (
                  <button 
                    key={`assignment-${assignment.id}`} 
                    className="uniform-btn"
                    style={{ ...s.rowItem, borderTopWidth: (upcomingExams.length === 0 && idx === 0) ? 0 : 1 }} 
                    onClick={() => navigate('/student/deadlines')}
                  >
                    <span style={s.rowInfo}>
                      <span style={s.rowTitle}>{assignment.title} · {assignment.subjectCode}</span>
                      <span style={s.rowMeta}>Due {formatDate(assignment.dueAt)} · {assignment.isSubmitted ? 'Submitted' : 'Not submitted'}</span>
                    </span>
                    <span style={{ ...s.actionPill, color: '#7c3aed', backgroundColor: '#f5f3ff', borderColor: '#ddd6fe' }}>Task</span>
                  </button>
                ))}
              </>
            )}
          </div>

        </div>
      </div>
    </PhoneShell>
  );
}

/* ─────────── STYLES ─────────── */
const s = {
  page: { backgroundColor: '#f4fafd', minHeight: '100vh', paddingBottom: 24 },
  content: { padding: '0 32px', width: '100%', boxSizing: 'border-box' },

  /* HERO */
  heroHeader: { position: 'relative', padding: '32px', background: 'linear-gradient(135deg, #dff2f8 0%, #c7eaf3 55%, #b3e2ef 100%)', borderBottomLeftRadius: 26, borderBottomRightRadius: 26, overflow: 'hidden', marginBottom: 24 },
  heroBlobA: { position: 'absolute', width: 250, height: 250, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.22) 0%, rgba(6,182,212,0) 70%)', top: -70, right: -50 },
  heroBlobB: { position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,0.18) 0%, rgba(37,99,235,0) 70%)', bottom: -60, left: -30 },
  backOnHero: { width: 36, height: 36, borderRadius: 12, border: 'none', background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginBottom: 16, position: 'relative', zIndex: 1, boxShadow: '0 2px 6px rgba(15,20,25,0.08)' },
  heroEyebrow: { fontSize: 11, fontWeight: 700, letterSpacing: 1.2, color: '#FFFFFF', textTransform: 'uppercase', margin: '0 0 4px' },
  heroTitle: { fontSize: 26, fontWeight: 800, color: '#FFFFFF', margin: '0 0 4px', letterSpacing: -0.5 },
  heroSub: { fontSize: 13, color: '#FFFFFF', margin: 0, fontWeight: 500 },

  /* STATS GRID */
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 16 },
  statCard: { backgroundColor: '#fff', borderRadius: 16, padding: '20px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 16px rgba(15,20,25,0.06)' },
  statIconWrap: { width: 42, height: 42, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statValue: { fontSize: 24, fontWeight: 800, margin: '0 0 2px', lineHeight: 1 },
  statLabel: { fontSize: 12, color: '#6b7280', margin: 0, fontWeight: 500 },

  /* CARDS */
  card: { backgroundColor: '#fff', borderRadius: 18, padding: '20px', marginBottom: 16, boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  cardHeaderRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 },
  cardIconBubble: { width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, #ecfeff, #e0f2fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardTitle: { fontSize: 15, fontWeight: 700, color: '#172b45', margin: 0, flex: 1 },
  viewAllBtn: { background: 'none', border: '1px solid #dbeafe', borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 700, color: '#2563eb', cursor: 'pointer' },

  /* ROW ITEMS */
  rowItem: { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, borderTop: '1px solid #f1f5f9', padding: '14px 0', background: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none', textAlign: 'left', cursor: 'pointer' },
  rowInfo: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 },
  rowTitle: { fontSize: 14, fontWeight: 600, color: '#0f1419' },
  rowMeta: { fontSize: 12, color: '#6b7280' },
  actionPill: { flexShrink: 0, color: '#2563eb', backgroundColor: '#eff6ff', border: '1px solid #dbeafe', padding: '5px 12px', borderRadius: 20, fontSize: 11.5, fontWeight: 700 },
  
  /* EMPTY & BANNERS */
  empty: { fontSize: 13, color: '#9ca3af', textAlign: 'center', padding: '24px 0', margin: 0 },
  errorBanner: { display: 'flex', alignItems: 'flex-start', gap: 10, background: '#fef2f2', borderRadius: 12, padding: '14px 16px', marginBottom: 16, border: '1px solid #fecaca' },
  errorText: { fontSize: 13, lineHeight: 1.45, color: '#b91c1c', margin: 0, overflowWrap: 'anywhere' },
};