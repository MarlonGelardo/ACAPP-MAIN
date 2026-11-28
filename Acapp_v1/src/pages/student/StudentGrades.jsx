import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';

const SUBJECTS = {
  '1st': [
    { code: 'PC316', name: 'System Analysis and Design',    grade: '1.25', units: 3, status: 'Passed' },
    { code: 'CS304', name: 'Systems Architecture',           grade: '1.50', units: 3, status: 'Passed' },
    { code: 'CS201', name: 'Data Structures & Algorithms',  grade: '1.75', units: 3, status: 'Passed' },
    { code: 'IT102', name: 'Web Development Basics',        grade: '2.00', units: 3, status: 'Passed' },
    { code: 'GE001', name: 'Ethics',                         grade: 'INC',  units: 3, status: 'Incomplete' },
  ],
  '2nd': [
    { code: 'CS401', name: 'Software Engineering',           grade: '—', units: 3, status: 'Ongoing' },
    { code: 'IT301', name: 'Network Administration',         grade: '—', units: 3, status: 'Ongoing' },
    { code: 'CS402', name: 'Operating Systems',              grade: '—', units: 3, status: 'Ongoing' },
    { code: 'GE002', name: 'Filipino 2',                     grade: '—', units: 3, status: 'Ongoing' },
  ],
};

const gradeColor = (g) => {
  if (g === 'INC') return '#ea580c';
  if (g === '—')   return '#9ca3af';
  const n = parseFloat(g);
  if (n <= 1.5) return '#16a34a';
  if (n <= 2.0) return '#2563eb';
  return '#6b7280';
};

function StudentGrades() {
  const navigate = useNavigate();
  const [sem, setSem] = useState('1st');

  const subjects = SUBJECTS[sem] || [];
  const passed = subjects.filter(s => s.status === 'Passed');
  const gwa = passed.length
    ? (passed.reduce((sum, s) => sum + parseFloat(s.grade) * s.units, 0) /
       passed.reduce((sum, s) => sum + s.units, 0)).toFixed(2)
    : sem === '2nd' ? 'In progress' : '—';

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h1 style={s.title}>My Grades</h1>
        </div>
        <p style={s.subtitle}>Student · BSIT · Section 1A</p>

        {/* Sem selector */}
        <div style={s.tabs}>
          {['1st', '2nd'].map((t) => (
            <button key={t} style={{ ...s.tab, ...(sem === t ? s.tabActive : {}) }} onClick={() => setSem(t)}>
              {t} Semester
            </button>
          ))}
        </div>

        {/* GWA summary */}
        <div style={s.gwaCard}>
          <div style={s.gwaLeft}>
            <p style={s.gwaLabel}>General Weighted Average</p>
            <p style={s.gwaValue}>{gwa}</p>
          </div>
          <div style={s.gwaSep} />
          <div style={s.gwaRight}>
            <p style={s.gwaLabel}>Units Earned</p>
            <p style={s.gwaValue}>{passed.reduce((sum, s) => sum + s.units, 0)}</p>
          </div>
        </div>

        {/* Grade list */}
        <div style={s.list}>
          {subjects.map((sub, i) => (
            <div key={i} style={s.card}>
              <div style={s.cardLeft}>
                <div style={s.iconBox}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/>
                  </svg>
                </div>
                <div>
                  <p style={s.subCode}>{sub.code}</p>
                  <p style={s.subName}>{sub.name}</p>
                  <p style={s.subUnits}>{sub.units} units</p>
                </div>
              </div>
              <div style={s.gradeBox}>
                <p style={{ ...s.gradeNum, color: gradeColor(sub.grade) }}>{sub.grade}</p>
                <p style={{ ...s.gradeStatus, color: sub.status === 'Passed' ? '#16a34a' : sub.status === 'Ongoing' ? '#2563eb' : '#ea580c' }}>{sub.status}</p>
              </div>
            </div>
          ))}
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
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '14px' },
  tab: { flex: 1, padding: '10px', borderRadius: '20px', border: '1px solid #e5e7eb', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: '#fff', cursor: 'pointer', textAlign: 'center' },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', border: '1px solid #2563eb' },
  gwaCard: { backgroundColor: '#1e3a8a', borderRadius: '14px', padding: '16px 20px', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '16px' },
  gwaLeft: { flex: 1 },
  gwaRight: { flex: 1, textAlign: 'right' },
  gwaSep: { width: '1px', height: '36px', backgroundColor: 'rgba(255,255,255,0.3)' },
  gwaLabel: { fontSize: '11px', color: 'rgba(255,255,255,0.7)', margin: '0 0 4px' },
  gwaValue: { fontSize: '24px', fontWeight: '700', color: '#fff', margin: 0 },
  list: { display: 'flex', flexDirection: 'column', gap: '8px' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardLeft: { display: 'flex', gap: '10px', alignItems: 'center', flex: 1 },
  iconBox: { backgroundColor: '#eff6ff', borderRadius: '8px', padding: '8px', flexShrink: 0 },
  subCode: { fontSize: '11px', fontWeight: '700', color: '#2563eb', margin: '0 0 2px' },
  subName: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  subUnits: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  gradeBox: { textAlign: 'right', flexShrink: 0 },
  gradeNum: { fontSize: '20px', fontWeight: '700', margin: '0 0 2px' },
  gradeStatus: { fontSize: '10px', fontWeight: '600', margin: 0 },
};

export default StudentGrades;
