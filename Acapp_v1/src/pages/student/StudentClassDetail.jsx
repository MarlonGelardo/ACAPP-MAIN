import { useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';

const CLASS_DATA = {
  PC316: { code: 'PC316', section: 'Section 1A', name: 'System Analysis and Design', instructor: 'Dr. Gabriel Santos', schedule: 'Mon / Thu · 1:00–3:00 PM · Room 204', units: '3 units · AY 2026–2027' },
  CS201: { code: 'CS201', section: 'Section 1A', name: 'Data Structures', instructor: 'Prof. Maria Cruz', schedule: 'Tue / Fri · 3:30–5:00 PM · Lab 2', units: '3 units · AY 2026–2027' },
  CS304: { code: 'CS304', section: 'Section 1A', name: 'Systems Architecture', instructor: 'Dr. Jose Reyes', schedule: 'Mon / Wed · 9:00–11:00 AM · R402', units: '3 units · AY 2026–2027' },
};

const NAV_CARDS = [
  { label: 'Class announcements', sub: 'Latest: Sep 10 class suspension', route: '/student/announcements',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg> },
  { label: 'Learning materials',   sub: 'Module 2 · Process analysis · 12 files', route: '/student/learning-materials',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg> },
  { label: 'Deadlines & submissions', sub: 'ERP Worksheet #2 · Due Sep 15', route: '/student/deadlines',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
  { label: 'My grades',            sub: 'Published assessments · Read-only', route: '/student/grades',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg> },
];

export default function StudentClassDetail() {
  const navigate = useNavigate();
  const { code } = useParams();
  const cls = CLASS_DATA[code] || CLASS_DATA['PC316'];

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={() => navigate(-1)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>{cls.code} · {cls.section}</h1>
        </div>
        <p style={s.sub}>Student · BSIT · Section 1A</p>

        {/* Class info card */}
        <div style={s.classCard}>
          <h2 style={s.className}>{cls.name}</h2>
          <p style={s.classMeta}>{cls.instructor}</p>
          <p style={s.classMeta}>{cls.schedule}</p>
          <p style={s.classMeta}>{cls.units}</p>
        </div>

        {/* Navigation cards */}
        {NAV_CARDS.map((item, i) => (
          <button key={i} style={s.navCard} onClick={() => navigate(item.route)}>
            <div style={s.navIcon}>{item.icon}</div>
            <div style={s.navInfo}>
              <p style={s.navLabel}>{item.label}</p>
              <p style={s.navSub}>{item.sub}</p>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        ))}

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:      { backgroundColor: '#dff2f8', padding: '20px 20px 0' },
  header:    { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  back:      { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title:     { fontSize: '20px', fontWeight: '700', color: '#0f1419', margin: 0 },
  sub:       { fontSize: '13px', color: '#6b7280', marginBottom: '14px' },
  classCard: { backgroundColor: '#fff', borderRadius: '16px', padding: '20px', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  className: { fontSize: '20px', fontWeight: '700', color: '#0f1419', margin: '0 0 12px' },
  classMeta: { fontSize: '13px', color: '#6b7280', margin: '0 0 3px' },
  navCard:   { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '16px', display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  navIcon:   { width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  navInfo:   { flex: 1 },
  navLabel:  { fontSize: '14px', fontWeight: '600', color: '#0f1419', margin: '0 0 3px' },
  navSub:    { fontSize: '12px', color: '#6b7280', margin: 0 },
};
