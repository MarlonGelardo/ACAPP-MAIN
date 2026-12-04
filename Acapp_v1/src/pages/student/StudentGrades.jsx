import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';
import { getStudentGrades } from '../../services/gradeService';

function formatPoints(value) {
  return Number(value).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

export default function StudentGrades() {
  const navigate = useNavigate();
  const location = useLocation();
  const subjectId = location.state?.subjectId;
  const [semester, setSemester] = useState('1st');
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const grades = await getStudentGrades();
        if (active) {
          setRecords(grades);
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
  }, []);

  const semesterRecords = useMemo(
    () => records.filter(record => record.semester === semester && (!subjectId || record.subjectId === subjectId)),
    [records, semester, subjectId],
  );
  const earned = semesterRecords.reduce((sum, record) => sum + Number(record.score), 0);
  const total = semesterRecords.reduce((sum, record) => sum + Number(record.maxScore), 0);
  const overall = total > 0 ? (earned / total) * 100 : null;

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page} className="student-workspace-page">
        
        {/* Full-Width Hero */}
        <div style={s.heroHeader} className="student-workspace-hero">
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button className="uniform-btn" style={s.backOnHero} onClick={() => navigate(-1)} aria-label="Back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={s.heroEyebrow}>Academic Record</p>
            <h1 style={s.heroTitle}>My grades</h1>
            <p style={s.heroSub}>Published assessment results · Read-only</p>
          </div>
        </div>

        <div style={s.content}>
          {error && (
            <div role="alert" style={s.errorBanner}>
              <p style={s.errorText}>{error}</p>
            </div>
          )}

          {/* Semester Tabs */}
          <div style={s.tabs}>
            {['1st', '2nd'].map(value => {
              const isActive = semester === value;
              return (
                <button 
                  key={value} 
                  className="uniform-btn"
                  style={{ 
                    ...s.tab, 
                    ...(isActive ? s.tabActive : {}) 
                  }} 
                  onClick={() => setSemester(value)}
                >
                  {value} Semester
                </button>
              );
            })}
          </div>

          {/* Overall Grade Card */}
          <div className="animate-fade-in" style={s.overallCard}>
            <p style={s.overallLabel}>CURRENT OVERALL GRADE</p>
            <div style={s.overallRow}>
              <p style={s.overallPct}>{overall !== null ? `${overall.toFixed(1)}%` : '—'}</p>
              <div style={s.overallRight}>
                <p style={s.overallPoints}>{formatPoints(earned)} / {formatPoints(total)} points</p>
                <p style={s.overallNote}>Published results only</p>
              </div>
            </div>
          </div>

          {/* Grades List */}
          <div className="animate-fade-in" style={s.tableCard}>
            <div style={s.tableHeader}>
              <span style={s.colHeader}>Assessment</span>
              <span style={s.colHeader}>Score</span>
            </div>
            
            {loading && (
              <div style={s.skeletonWrap}>
                {[0, 1, 2].map(i => (
                  <div key={i} style={s.skeletonRow}>
                    <div style={{ flex: 1 }}>
                      <div style={{ ...s.skeletonLine, width: '60%', marginBottom: 8 }} />
                      <div style={{ ...s.skeletonLine, width: '40%' }} />
                    </div>
                    <div style={{ ...s.skeletonLine, width: 50, height: 16 }} />
                  </div>
                ))}
              </div>
            )}

            {!loading && semesterRecords.length === 0 && (
              <p style={s.empty}>{error ? 'Grades could not be loaded.' : 'No grades published for this semester yet.'}</p>
            )}

            {semesterRecords.map((record, index) => (
              <div key={record.id} style={{ ...s.tableRow, borderTopWidth: index === 0 ? 0 : 1 }}>
                <div style={s.assessmentInfo}>
                  <span style={s.assessName}>{record.assessmentName}</span>
                  <span style={s.subjectName}>{record.subjectCode} · {record.subjectName}</span>
                </div>
                <span style={s.assessScore}>{formatPoints(record.score)} / {formatPoints(record.maxScore)}</span>
              </div>
            ))}
          </div>

          {/* Formula Card */}
          <div className="animate-fade-in" style={s.formulaCard}>
            <p style={s.formulaTitle}>How your grade is calculated</p>
            <p style={s.formulaText}>Total earned ÷ total possible × 100.</p>
            <p style={s.formulaText}>
              {overall !== null
                ? `${formatPoints(earned)} ÷ ${formatPoints(total)} × 100 = ${overall.toFixed(1)}%. No weighting.`
                : 'No published grades are available for this semester.'}
            </p>
          </div>

          <p style={s.footNote}>Grades appear here after faculty publish them.</p>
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

  /* TABS */
  tabs: { display: 'flex', gap: 8, marginBottom: 20, backgroundColor: '#e2e8f0', borderRadius: 12, padding: 4 },
  
  /* INACTIVE TAB */
  tab: { 
    flex: 1, 
    padding: '12px', 
    borderRadius: 8, 
    border: 'none', 
    fontSize: 13, 
    fontWeight: 600, 
    color: '#64748b', 
    backgroundColor: 'transparent', 
    cursor: 'pointer', 
    textAlign: 'center',
    outline: 'none', /* KILLS THE BLACK OUTLINE */
  },
  
  /* ACTIVE TAB (BLUE) */
  tabActive: { 
    backgroundColor: '#2563eb', /* BLUE BACKGROUND */
    color: '#ffffff', 
    fontWeight: 700, 
    boxShadow: '0 2px 8px rgba(37,99,235,0.28)',
    outline: 'none', 
  },

  /* OVERALL CARD */
  overallCard: { backgroundColor: '#fff', borderRadius: 18, padding: '24px', marginBottom: 16, boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  overallLabel: { fontSize: 11, fontWeight: 700, color: '#2563eb', letterSpacing: 0.8, margin: '0 0 12px' },
  overallRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' },
  overallPct: { fontSize: 48, fontWeight: 800, color: '#2563eb', margin: 0, lineHeight: 1, letterSpacing: -1.5 },
  overallRight: { textAlign: 'right' },
  overallPoints: { fontSize: 14, fontWeight: 700, color: '#0f1419', margin: '0 0 4px' },
  overallNote: { fontSize: 12, color: '#9ca3af', margin: 0 },

  /* TABLE */
  tableCard: { backgroundColor: '#fff', borderRadius: 18, padding: '0 24px', marginBottom: 16, boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  tableHeader: { display: 'flex', justifyContent: 'space-between', padding: '20px 0 12px', borderBottom: '1.5px solid #f1f5f9' },
  colHeader: { fontSize: 13, fontWeight: 700, color: '#374151' },
  tableRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, padding: '16px 0', borderTop: '1px solid #f1f5f9' },
  assessmentInfo: { display: 'flex', flexDirection: 'column', minWidth: 0, gap: 4 },
  assessName: { fontSize: 14, fontWeight: 600, color: '#0f1419' },
  subjectName: { fontSize: 12, color: '#9ca3af' },
  assessScore: { fontSize: 14, fontWeight: 700, color: '#0f1419', whiteSpace: 'nowrap' },

  /* FORMULA CARD */
  formulaCard: { backgroundColor: '#eff6ff', borderRadius: 16, padding: '20px', marginBottom: 16, border: '1px solid #dbeafe' },
  formulaTitle: { fontSize: 14, fontWeight: 700, color: '#2563eb', margin: '0 0 8px' },
  formulaText: { fontSize: 13, color: '#475569', margin: '0 0 4px', lineHeight: 1.5 },
  footNote: { fontSize: 12, color: '#9ca3af', lineHeight: 1.6, textAlign: 'center' },

  /* EMPTY & SKELETON */
  empty: { textAlign: 'center', fontSize: 13, color: '#9ca3af', padding: '32px 0', margin: 0 },
  skeletonWrap: { padding: '16px 0' },
  skeletonRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderTop: '1px solid #f1f5f9' },
  skeletonLine: { height: 12, borderRadius: 6, background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' },

  /* BANNERS */
  errorBanner: { display: 'flex', alignItems: 'flex-start', gap: 10, background: '#fef2f2', borderRadius: 12, padding: '14px 16px', marginBottom: 16, border: '1px solid #fecaca' },
  errorText: { fontSize: 13, lineHeight: 1.45, color: '#b91c1c', margin: 0, overflowWrap: 'anywhere' },
};