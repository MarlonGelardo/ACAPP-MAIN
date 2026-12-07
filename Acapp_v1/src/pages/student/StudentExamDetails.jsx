import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { getStudentExams } from '../../services/examService';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' });
}

export default function StudentExamDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { examId } = useParams();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const backToSchedule = () => navigate('/student/exams', { state: location.state, replace: true });

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const exams = await getStudentExams();
        if (active) {
          setExam(exams.find(item => String(item.id) === examId) || null);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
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
  }, [examId]);

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page} className="student-workspace-page">
        
        {/* Full-Width Hero */}
        <div style={s.heroHeader} className="student-workspace-hero">
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button className="uniform-btn" style={s.backOnHero} onClick={backToSchedule} aria-label="Back to exam schedule">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={s.heroEyebrow}>Academic Record</p>
            <h1 style={s.heroTitle}>Exam details</h1>
          </div>
        </div>

        <div style={s.content}>
          {error && (
            <div role="alert" style={s.errorBanner}>
              <p style={s.errorText}>{error}</p>
            </div>
          )}

          {loading ? (
            <div style={s.skeletonCard}>
              <div style={{ ...s.skeletonLine, width: '40%', height: 20, marginBottom: 16 }} />
              <div style={{ ...s.skeletonLine, width: '70%', height: 24, marginBottom: 24 }} />
              <div style={{ ...s.skeletonLine, width: '100%', height: 60 }} />
            </div>
          ) : exam ? (
            <div className="animate-fade-in" style={s.card}>
              <span style={s.subjectTag}>{exam.subjectCode} · {exam.section}</span>
              <h2 style={s.cardTitle}>{exam.title}</h2>
              
              <div style={s.metaGrid}>
                <div style={s.metaItem}>
                  <span style={s.label}>Subject</span>
                  <span style={s.value}>{exam.subjectName}</span>
                </div>
                <div style={s.metaItem}>
                  <span style={s.label}>Date & Time</span>
                  <span style={s.value}>{formatDate(exam.startsAt)}</span>
                </div>
                <div style={s.metaItem}>
                  <span style={s.label}>Duration</span>
                  <span style={s.value}>{exam.durationMinutes ?? 120} minutes</span>
                </div>
                <div style={s.metaItem}>
                  <span style={s.label}>Room</span>
                  <span style={s.value}>{exam.room}</span>
                </div>
                <div style={s.metaItem}>
                  <span style={s.label}>Instructor</span>
                  <span style={s.value}>{exam.facultyName}</span>
                </div>
              </div>

              {exam.details && (
                <div style={s.detailsBox}>
                  <p style={s.detailsLabel}>Additional details</p>
                  <p style={s.detailsText}>{exam.details}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="animate-fade-in" style={s.emptyCard}>
              <div style={s.emptyIconWrap}>
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                </svg>
              </div>
              <h2 style={s.emptyTitle}>Exam record unavailable</h2>
              <p style={s.emptySub}>This exam is no longer available or is not part of your current enrollment.</p>
              <button className="uniform-btn" style={s.primaryBtn} onClick={backToSchedule}>Back to exam schedule</button>
            </div>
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

  /* CARD */
  card: { backgroundColor: '#fff', borderRadius: 18, padding: '28px', boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  subjectTag: { display: 'inline-block', backgroundColor: '#eff6ff', borderRadius: 20, padding: '6px 12px', fontSize: 11, fontWeight: 700, color: '#2563eb', marginBottom: 16, letterSpacing: 0.3 },
  cardTitle: { fontSize: 22, fontWeight: 800, color: '#0f1419', margin: '0 0 24px', letterSpacing: -0.4 },
  
  metaGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' },
  metaItem: { display: 'flex', flexDirection: 'column', gap: 6, padding: '16px', backgroundColor: '#f8fafc', borderRadius: 12, border: '1px solid #eef2f7' },
  label: { fontSize: 11, fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: 0.5 },
  value: { fontSize: 14, fontWeight: 600, color: '#0f1419', lineHeight: 1.4 },

  detailsBox: { borderTop: '1px solid #eef2f7', marginTop: 24, paddingTop: 24 },
  detailsLabel: { fontSize: 13, fontWeight: 700, color: '#374151', margin: '0 0 8px' },
  detailsText: { fontSize: 14, lineHeight: 1.6, color: '#4b5563', margin: 0, whiteSpace: 'pre-wrap' },

  /* EMPTY STATE */
  emptyCard: { backgroundColor: '#fff', borderRadius: 18, padding: '48px 24px', textAlign: 'center', boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  emptyIconWrap: { width: 64, height: 64, borderRadius: '50%', background: 'linear-gradient(135deg, #ecfeff, #e0f2fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' },
  emptyTitle: { fontSize: 18, fontWeight: 700, color: '#0f1419', margin: '0 0 8px' },
  emptySub: { fontSize: 14, color: '#6b7280', margin: '0 0 20px', lineHeight: 1.5 },
  primaryBtn: { display: 'inline-flex', border: 'none', borderRadius: 50, padding: '12px 24px', background: 'linear-gradient(135deg, #0891b2, #2563eb)', color: '#fff', fontSize: 14, fontWeight: 700, boxShadow: '0 4px 12px rgba(37,99,235,0.24)' },

  /* SKELETON & BANNERS */
  skeletonCard: { backgroundColor: '#fff', borderRadius: 18, padding: '28px', boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  skeletonLine: { height: 12, borderRadius: 6, background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' },
  errorBanner: { display: 'flex', alignItems: 'flex-start', gap: 10, background: '#fef2f2', borderRadius: 12, padding: '14px 16px', marginBottom: 16, border: '1px solid #fecaca' },
  errorText: { fontSize: 13, lineHeight: 1.45, color: '#b91c1c', margin: 0, overflowWrap: 'anywhere' },
};
