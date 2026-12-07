import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { getStudentAnnouncements } from '../../services/announcementService';
import { getStudentSubjectGrades } from '../../services/gradeService';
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
          getStudentSubjectGrades(),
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
        else nextErrors.push(`Subject grades could not be loaded: ${results[2].reason?.message || String(results[2].reason)}`);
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
    { label: 'Submitted subject grade', sub: relatedCount(grades, 'published grades', 'Subject grades could not be loaded'), route: '/student/grades' },
    { label: 'Exam schedules', sub: relatedCount(exams, 'exam schedules', 'Exams could not be loaded'), route: '/student/exams' },
    { label: 'Assignments & deadlines', sub: relatedCount(assignments, 'assignments', 'Assignments could not be loaded'), route: '/student/deadlines' },
  ] : [];

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page} className="student-workspace-page">
        
        {/* Full-Width Hero */}
        <div style={s.heroHeader} className="student-workspace-hero">
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button className="uniform-btn" style={s.backOnHero} onClick={() => navigate('/student/classes', { replace: true })} aria-label="Back to classes">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={s.heroEyebrow}>Class Overview</p>
            <h1 style={s.heroTitle}>{subject ? subject.code : 'Class details'}</h1>
            <p style={s.heroSub}>Your enrolled subject details and records.</p>
          </div>
        </div>

        <div style={s.content}>
          {errors.map(error => (
            <div key={error} role="alert" style={s.errorBanner}>
              <p style={s.errorText}>{error}</p>
            </div>
          ))}

          {loading && !subject && (
            <div style={s.skeletonCard}>
              <div style={{ ...s.skeletonLine, width: '60%', height: 20 }} />
              <div style={{ ...s.skeletonLine, width: '40%', marginTop: 12 }} />
            </div>
          )}

          {!loading && !subject && !errors.some(error => error.startsWith('Enrolled subjects could not be loaded')) && (
            <div className="animate-fade-in" style={s.classCard}>
              <p style={s.emptyTitle}>Not Enrolled</p>
              <p style={s.emptySub}>This subject is not in your current enrollment.</p>
              <button className="uniform-btn" style={s.primaryBtn} onClick={() => navigate('/student/classes')}>Return to my classes</button>
            </div>
          )}

          {subject && (
            <>
              {/* Class Info Card */}
              <div className="animate-fade-in" style={s.classCard}>
                <div style={s.cardHeaderRow}>
                  <div style={s.cardIconBubble}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>
                  </div>
                  <h2 style={s.className}>{subject.name}</h2>
                </div>
                <div style={s.metaGrid}>
                  <div style={s.metaItem}>
                    <span style={s.metaLabel}>Instructor</span>
                    <span style={s.metaValue}>{subject.facultyName}</span>
                  </div>
                  <div style={s.metaItem}>
                    <span style={s.metaLabel}>Section</span>
                    <span style={s.metaValue}>{subject.section}</span>
                  </div>
                  <div style={s.metaItem}>
                    <span style={s.metaLabel}>Schedule</span>
                    <span style={s.metaValue}>{subject.schedule}</span>
                  </div>
                  <div style={s.metaItem}>
                    <span style={s.metaLabel}>Room</span>
                    <span style={s.metaValue}>{subject.room}</span>
                  </div>
                </div>
              </div>

              {/* Navigation Cards */}
              <div style={s.navList}>
                {cards.map((card, idx) => (
                  <button
                    key={card.label}
                    className="uniform-btn uniform-card animate-fade-in"
                    style={{ ...s.navCard, animationDelay: `${idx * 0.05}s` }}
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
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c7cdd4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                  </button>
                ))}
              </div>
            </>
          )}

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
  heroEyebrow: { fontSize: 11, fontWeight: 700, letterSpacing: 1.2, color: '#0891b2', textTransform: 'uppercase', margin: '0 0 4px' },
  heroTitle: { fontSize: 26, fontWeight: 800, color: '#0f1419', margin: '0 0 4px', letterSpacing: -0.5 },
  heroSub: { fontSize: 13, color: '#4b5563', margin: 0, fontWeight: 500 },

  /* CLASS CARD */
  classCard: { backgroundColor: '#fff', borderRadius: 18, padding: '24px', marginBottom: 20, boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  cardHeaderRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 },
  cardIconBubble: { width: 36, height: 36, borderRadius: 12, background: 'linear-gradient(135deg, #ecfeff, #e0f2fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  className: { fontSize: 20, fontWeight: 800, color: '#0f1419', margin: 0, letterSpacing: -0.3 },
  
  metaGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' },
  metaItem: { display: 'flex', flexDirection: 'column', gap: 4, padding: '12px', backgroundColor: '#f8fafc', borderRadius: 12, border: '1px solid #eef2f7' },
  metaLabel: { fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5 },
  metaValue: { fontSize: 14, fontWeight: 600, color: '#0f1419' },

  /* NAV LIST */
  navList: { display: 'flex', flexDirection: 'column', gap: 12 },
  navCard: { width: '100%', backgroundColor: '#fff', borderRadius: 16, padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 16px rgba(15,20,25,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  navIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  navInfo: { flex: 1, minWidth: 0 },
  navLabel: { fontSize: 15, fontWeight: 700, color: '#0f1419', margin: '0 0 2px' },
  navSub: { fontSize: 13, color: '#6b7280', margin: 0 },

  /* EMPTY & SKELETON */
  emptyTitle: { fontSize: 16, fontWeight: 700, color: '#0f1419', margin: '0 0 4px' },
  emptySub: { fontSize: 14, color: '#6b7280', margin: '0 0 16px', lineHeight: 1.5 },
  primaryBtn: { width: 'auto', display: 'inline-flex', border: 'none', borderRadius: 50, padding: '10px 20px', background: 'linear-gradient(135deg, #0891b2, #2563eb)', color: '#fff', fontSize: 14, fontWeight: 700, boxShadow: '0 4px 12px rgba(37,99,235,0.24)' },
  skeletonCard: { backgroundColor: '#fff', borderRadius: 18, padding: '24px', boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  skeletonLine: { height: 12, borderRadius: 6, background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' },

  /* BANNERS */
  errorBanner: { display: 'flex', alignItems: 'flex-start', gap: 10, background: '#fef2f2', borderRadius: 12, padding: '14px 16px', marginBottom: 16, border: '1px solid #fecaca' },
  errorText: { fontSize: 13, lineHeight: 1.45, color: '#b91c1c', margin: 0, overflowWrap: 'anywhere' },
};
