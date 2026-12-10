import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { getStudentExams } from '../../services/examService';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function StudentExamSchedule() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo;
  const subjectId = location.state?.subjectId;
  const [tab, setTab] = useState('upcoming');
  const [exams, setExams] = useState([]);
  const [now, setNow] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const records = await getStudentExams();
        if (active) {
          setExams(records);
          setNow(Date.now());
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

  const visibleExams = useMemo(() => {
    return exams.filter(exam => {
      const matchesSubject = !subjectId || exam.subjectId === subjectId;
      const isUpcoming = new Date(exam.startsAt).getTime() >= now;
      return matchesSubject && (tab === 'upcoming' ? isUpcoming : !isUpcoming);
    });
  }, [exams, now, subjectId, tab]);

  function goBack() {
    navigate(returnTo === '/student' || returnTo === '/student/pulse' || returnTo === '/student/assessments' || /^\/student\/class\/[^/]+$/.test(returnTo || '') ? returnTo : '/student', { replace: true });
  }

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page} className="student-workspace-page">
        
        <div style={s.heroHeader} className="student-workspace-hero">
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button className="uniform-btn" style={s.backOnHero} onClick={goBack} aria-label="Go back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={s.heroEyebrow}>Academic Record</p>
            <h1 style={s.heroTitle}>Exam Schedules</h1>
            <p style={s.heroSub}>{subjectId ? 'Exam records for this enrolled subject.' : 'Exam records for your enrolled subjects.'}</p>
          </div>
        </div>

        <div style={s.content}>
          {error && (
            <div role="alert" style={s.errorBanner}>
              <p style={s.errorText}>{error}</p>
            </div>
          )}

          <div style={s.tabs}>
            {['upcoming', 'past'].map(value => {
              const isActive = tab === value;
              return (
                <button
                  key={value}
                  className="uniform-btn"
                  style={{ ...s.tab, ...(isActive ? s.tabActive : {}) }}
                  onClick={() => setTab(value)}
                  aria-pressed={tab === value}
                >
                  {value === 'upcoming' ? 'Upcoming' : 'Past'}
                </button>
              );
            })}
          </div>

          {loading ? (
            <div style={s.list}>
              {[0, 1, 2].map(i => (
                <div key={i} style={s.skeletonCard}>
                  <div style={s.skeletonIcon} />
                  <div style={{ flex: 1 }}>
                    <div style={{ ...s.skeletonLine, width: '40%', height: 16, marginBottom: 8 }} />
                    <div style={{ ...s.skeletonLine, width: '70%' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : visibleExams.length ? (
            <>
              <div style={s.list}>
                {visibleExams.map((exam, idx) => (
                  <button
                    key={exam.id}
                    className="uniform-btn uniform-card animate-fade-in"
                    style={{ ...s.examCard, animationDelay: `${idx * 0.05}s` }}
                    onClick={() => navigate(`/student/exams/${exam.id}`, { state: location.state })}
                  >
                    <div style={s.examIcon}>
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/>
                      </svg>
                    </div>
                    <div style={s.examInfo}>
                      <p style={s.examName}>{exam.title}</p>
                      <p style={s.examMeta}>{exam.subjectCode} · {exam.section} · Room {exam.room} · {exam.durationMinutes ?? 120} min</p>
                      <p style={s.examDate}>{formatDate(exam.startsAt)}</p>
                    </div>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#c7cdd4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                  </button>
                ))}
              </div>
              <p style={s.count}>{visibleExams.length} {tab} {visibleExams.length === 1 ? 'exam' : 'exams'}</p>
            </>
          ) : (
            <div className="animate-fade-in" style={s.emptyCard}>
              <div style={s.emptyIconWrap}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
              </div>
              <p style={s.emptyTitle}>No {tab} exams</p>
              <p style={s.emptySub}>{error ? 'Exam schedules could not be loaded.' : 'Exam schedules published for your enrolled subjects will appear here.'}</p>
            </div>
          )}
        </div>
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#f4fafd', minHeight: '100vh', paddingBottom: 24 },
  content: { padding: '0 32px', width: '100%', boxSizing: 'border-box' },

  heroHeader: { position: 'relative', padding: '32px', background: 'linear-gradient(135deg, #dff2f8 0%, #c7eaf3 55%, #b3e2ef 100%)', borderBottomLeftRadius: 26, borderBottomRightRadius: 26, overflow: 'hidden', marginBottom: 24 },
  heroBlobA: { position: 'absolute', width: 250, height: 250, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.22) 0%, rgba(6,182,212,0) 70%)', top: -70, right: -50 },
  heroBlobB: { position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,0.18) 0%, rgba(37,99,235,0) 70%)', bottom: -60, left: -30 },
  backOnHero: { width: 36, height: 36, borderRadius: 12, border: 'none', background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginBottom: 16, position: 'relative', zIndex: 1, boxShadow: '0 2px 6px rgba(15,20,25,0.08)' },
  heroEyebrow: { fontSize: 11, fontWeight: 700, letterSpacing: 1.2, color: '#0891b2', textTransform: 'uppercase', margin: '0 0 4px' },
  heroTitle: { fontSize: 26, fontWeight: 800, color: '#0f1419', margin: '0 0 4px', letterSpacing: -0.5 },
  heroSub: { fontSize: 13, color: '#4b5563', margin: 0, fontWeight: 500 },

  /* TABS WITH BLUE ACTIVE STATE */
  tabs: { display: 'flex', gap: 8, marginBottom: 20, backgroundColor: '#e2e8f0', borderRadius: 12, padding: 4 },
  tab: { flex: 1, padding: '12px', borderRadius: 8, border: 'none', fontSize: 13, fontWeight: 600, color: '#64748b', backgroundColor: 'transparent', cursor: 'pointer', textAlign: 'center', outline: 'none' },
  tabActive: { backgroundColor: '#2563eb', color: '#ffffff', fontWeight: 700, boxShadow: '0 2px 8px rgba(37,99,235,0.28)', outline: 'none' },

  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  examCard: { width: '100%', display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', backgroundColor: '#fff', border: 'none', borderRadius: 16, textAlign: 'left', cursor: 'pointer', boxShadow: '0 4px 16px rgba(15,20,25,0.06)' },
  examIcon: { width: 48, height: 48, borderRadius: 14, backgroundColor: '#ecfeff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  examInfo: { flex: 1, minWidth: 0 },
  examName: { fontSize: 15, fontWeight: 700, color: '#0f1419', margin: '0 0 4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  examMeta: { fontSize: 13, color: '#6b7280', margin: '0 0 4px' },
  examDate: { fontSize: 12, fontWeight: 600, color: '#2563eb', margin: 0 },
  count: { textAlign: 'center', fontSize: 13, color: '#9ca3af', margin: '16px 0 0', fontWeight: 500 },

  emptyCard: { backgroundColor: '#fff', borderRadius: 18, padding: '48px 24px', textAlign: 'center', boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  emptyIconWrap: { width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #ecfeff, #e0f2fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' },
  emptyTitle: { fontSize: 16, fontWeight: 700, color: '#0f1419', margin: '0 0 4px' },
  emptySub: { fontSize: 14, color: '#6b7280', margin: 0, lineHeight: 1.5 },
  
  skeletonCard: { display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px', backgroundColor: '#fff', borderRadius: 16, boxShadow: '0 4px 16px rgba(15,20,25,0.06)' },
  skeletonIcon: { width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' },
  skeletonLine: { height: 12, borderRadius: 6, background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' },

  errorBanner: { display: 'flex', alignItems: 'flex-start', gap: 10, background: '#fef2f2', borderRadius: 12, padding: '14px 16px', marginBottom: 16, border: '1px solid #fecaca' },
  errorText: { fontSize: 13, lineHeight: 1.45, color: '#b91c1c', margin: 0, overflowWrap: 'anywhere' },
};
