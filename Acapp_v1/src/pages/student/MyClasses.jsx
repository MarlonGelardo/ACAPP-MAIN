import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';

const CLASSES = [
  { code: 'PC316', section: 'SECTION 1A', name: 'System Analysis and Design',
    instructor: 'Dr. Gabriel Santos', room: 'Room 204', schedule: 'Mon / Thu · 1:00–3:00 PM',
    units: 3, featured: true },
  { code: 'CS201', name: 'Data Structures',
    schedule: 'Tue / Fri · 3:30–5:00 PM · Lab 2', featured: false },
  { code: 'CS304', name: 'Systems Architecture',
    schedule: 'Mon / Wed · 9:00–11:00 AM · R402', featured: false },
];

export default function MyClasses() {
  const navigate = useNavigate();
  const [showJoin, setShowJoin] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [joinDone, setJoinDone] = useState(false);

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={() => navigate(-1)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>My classes</h1>
        </div>
        <p style={s.sub}>Student · BSIT · Section 1A</p>
        <p style={s.sem}>1st semester · AY 2026–2027</p>

        {/* Featured class */}
        {CLASSES.filter(c => c.featured).map(c => (
          <button key={c.code} style={s.featured} onClick={() => navigate('/student/class/PC316')}>
            <p style={s.featCode}>{c.code} · {c.section}</p>
            <h2 style={s.featName}>{c.name}</h2>
            <p style={s.featDetail}>{c.instructor} · {c.room}</p>
            <p style={s.featDetail}>{c.schedule}</p>
          </button>
        ))}

        {/* Other classes */}
        {CLASSES.filter(c => !c.featured).map(c => (
          <button key={c.code} style={s.row} onClick={() => navigate(`/student/class/${c.code}`)}>
            <div style={s.icon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>
            </div>
            <div style={s.info}>
              <p style={s.code}>{c.code} · {c.name}</p>
              <p style={s.sched}>{c.schedule}</p>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        ))}

        {/* Join class */}
        {!showJoin && !joinDone && (
          <button style={s.joinBtn} onClick={() => setShowJoin(true)}>+ Join a class</button>
        )}
        {showJoin && !joinDone && (
          <div style={s.joinCard}>
            <p style={s.joinTitle}>Enter class code</p>
            <input style={s.joinInput} placeholder="e.g. PC316-2026" value={joinCode} onChange={e => setJoinCode(e.target.value)} />
            <div style={s.joinBtnRow}>
              <button style={s.joinConfirm} onClick={() => { if (joinCode.trim()) setJoinDone(true); }}>Join</button>
              <button style={s.joinCancel} onClick={() => { setShowJoin(false); setJoinCode(''); }}>Cancel</button>
            </div>
          </div>
        )}
        {joinDone && <div style={s.joinSuccess}><p style={{ fontSize: '13px', fontWeight: '700', color: '#16a34a', margin: '0 0 2px' }}>✅ Joined!</p><p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>Enrolled with code: {joinCode}</p></div>}
        <p style={s.hint}>Use the class code shared by your instructor.</p>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:        { backgroundColor: '#dff2f8', padding: '20px 20px 0' },
  header:      { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  back:        { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title:       { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  sub:         { fontSize: '13px', color: '#6b7280', marginBottom: '4px' },
  sem:         { fontSize: '13px', fontWeight: '700', color: '#2563eb', marginBottom: '16px' },
  featured:    { width: '100%', backgroundColor: '#fff', borderRadius: '16px', padding: '20px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  featCode:    { fontSize: '12px', fontWeight: '700', color: '#2563eb', marginBottom: '8px' },
  featName:    { fontSize: '20px', fontWeight: '700', color: '#0f1419', marginBottom: '12px' },
  featDetail:  { fontSize: '13px', color: '#6b7280', marginBottom: '2px' },
  row:         { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  icon:        { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  info:        { flex: 1 },
  code:        { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  sched:       { fontSize: '12px', color: '#6b7280', margin: 0 },
  joinBtn:     { width: '100%', padding: '16px', backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '50px', fontSize: '16px', fontWeight: '700', cursor: 'pointer', marginTop: '20px' },
  joinCard:    { backgroundColor: '#fff', borderRadius: '14px', padding: '16px', marginTop: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  joinTitle:   { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 10px' },
  joinInput:   { width: '100%', padding: '12px 14px', fontSize: '14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', boxSizing: 'border-box', marginBottom: '10px' },
  joinBtnRow:  { display: 'flex', gap: '8px' },
  joinConfirm: { flex: 1, backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
  joinCancel:  { flex: 1, backgroundColor: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  joinSuccess: { backgroundColor: '#f0fdf4', borderRadius: '14px', padding: '14px', marginTop: '12px' },
  hint:        { textAlign: 'center', fontSize: '12px', color: '#6b7280', marginTop: '10px' },
};
