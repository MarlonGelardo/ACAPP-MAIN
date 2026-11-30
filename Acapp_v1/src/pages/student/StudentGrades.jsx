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
      <div style={s.page}>
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)} aria-label="Back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h1 style={s.title}>My grades</h1>
        </div>
        <p style={s.subtitle}>Published assessment results · Read-only</p>
        {error && <p role="alert" style={s.error}>{error}</p>}

        <div style={s.tabs}>
          {['1st', '2nd'].map(value => (
            <button key={value} style={{ ...s.tab, ...(semester === value ? s.tabActive : {}) }} onClick={() => setSemester(value)}>
              {value} Semester
            </button>
          ))}
        </div>

        <div style={s.overallCard}>
          <p style={s.overallLabel}>CURRENT OVERALL GRADE</p>
          <div style={s.overallRow}>
            <p style={s.overallPct}>{overall !== null ? `${overall.toFixed(1)}%` : '—'}</p>
            <div style={s.overallRight}>
              <p style={s.overallPoints}>{formatPoints(earned)} / {formatPoints(total)} points</p>
              <p style={s.overallNote}>Published results only</p>
            </div>
          </div>
        </div>

        <div style={s.tableCard}>
          <div style={s.tableHeader}>
            <span style={s.colHeader}>Assessment</span>
            <span style={s.colHeader}>Score</span>
          </div>
          {loading && <p style={s.empty}>Loading grades...</p>}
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

        <div style={s.formulaCard}>
          <p style={s.formulaTitle}>How your grade is calculated</p>
          <p style={s.formulaText}>Total earned ÷ total possible × 100.</p>
          <p style={s.formulaText}>
            {overall !== null
              ? `${formatPoints(earned)} ÷ ${formatPoints(total)} × 100 = ${overall.toFixed(1)}%. No weighting.`
              : 'No published grades are available for this semester.'}
          </p>
        </div>

        <p style={s.footNote}>Grades appear here after faculty publish them.</p>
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
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  tabs: { display: 'flex', gap: '0', marginBottom: '14px', backgroundColor: '#e5e7eb', borderRadius: '10px', padding: '3px' },
  tab: { flex: 1, padding: '10px', borderRadius: '8px', border: 'none', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: 'transparent', cursor: 'pointer', textAlign: 'center' },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', fontWeight: '700' },
  overallCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '16px 18px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  overallLabel: { fontSize: '11px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.5px', margin: '0 0 8px' },
  overallRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' },
  overallPct: { fontSize: '42px', fontWeight: '700', color: '#2563eb', margin: 0, lineHeight: 1 },
  overallRight: { textAlign: 'right' },
  overallPoints: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  overallNote: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  tableCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '0 16px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  tableHeader: { display: 'flex', justifyContent: 'space-between', padding: '14px 0 10px', borderBottom: '1.5px solid #f3f4f6' },
  colHeader: { fontSize: '13px', fontWeight: '700', color: '#0f1419' },
  tableRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', padding: '14px 0', borderTop: '1px solid #f3f4f6' },
  assessmentInfo: { display: 'flex', flexDirection: 'column', minWidth: 0, gap: '3px' },
  assessName: { fontSize: '14px', color: '#374151' },
  subjectName: { fontSize: '11px', color: '#9ca3af' },
  assessScore: { fontSize: '14px', fontWeight: '700', color: '#0f1419', whiteSpace: 'nowrap' },
  formulaCard: { backgroundColor: '#eff6ff', borderRadius: '14px', padding: '14px 16px', marginBottom: '12px' },
  formulaTitle: { fontSize: '13px', fontWeight: '700', color: '#2563eb', margin: '0 0 6px' },
  formulaText: { fontSize: '12px', color: '#374151', margin: '0 0 2px', lineHeight: '1.5' },
  footNote: { fontSize: '11px', color: '#9ca3af', lineHeight: '1.6' },
  empty: { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '24px 0' },
  error: { backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', lineHeight: '1.4', color: '#dc2626', overflowWrap: 'anywhere' },
};
