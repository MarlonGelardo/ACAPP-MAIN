import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';

const stats = [
  {
    label: 'My Classes', value: '4', color: '#2563eb', route: '/faculty/classes',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>,
  },
  {
    label: 'Announcements', value: '3', color: '#16a34a', route: '/faculty/inbox',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>,
  },
  {
    label: 'Pending Grades', value: '12', color: '#dc2626', route: '/faculty/grades',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>,
  },
  {
    label: 'Messages', value: '5', color: '#ea580c', route: '/faculty/inbox',
    icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg>,
  },
];

const schedule = [
  { code: 'CS304 - Systems Architecture', time: '09:00 AM - 11:00 AM | Room 402' },
  { code: 'PC316 - System Design', time: '01:00 PM - 03:00 PM | Room 505' },
  { code: 'CS201 - Data Structures', time: '03:30 PM - 05:00 PM | Lab 2' },
];

const quickActions = [
  { label: 'Messages', color: '#2563eb', bg: '#eff6ff', route: '/faculty/inbox', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg> },
  { label: 'Grades', color: '#16a34a', bg: '#f0fdf4', route: '/faculty/grades', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg> },
  { label: 'Modules', color: '#ea580c', bg: '#fff7ed', route: '/faculty', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> },
  { label: 'Class access', color: '#dc2626', bg: '#fef2f2', route: '/faculty/classes', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg> },
  { label: 'Classes', color: '#2563eb', bg: '#eff6ff', route: '/faculty/classes', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg> },
  { label: 'Files', color: '#16a34a', bg: '#f0fdf4', route: '/faculty', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg> },
  { label: 'Activities', color: '#ea580c', bg: '#fff7ed', route: '/faculty', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
  { label: 'Pulse', color: '#7c3aed', bg: '#f5f3ff', route: '/faculty/pulse', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> },
];

function FacultyDashboard() {
  const navigate = useNavigate();
  const name = localStorage.getItem('name') || 'Dr. Santos';
  const h = new Date().getHours();
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <div>
            <h1 style={s.title}>Dashboard</h1>
            <p style={s.greeting}>{greeting}, {name}</p>
          </div>
          <button style={s.bellBtn}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 01-3.46 0"/>
            </svg>
          </button>
        </div>

        {/* Search */}
        <div style={s.search}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Search classes, announcements, grades" style={s.searchInput} />
        </div>

        {/* Stats grid */}
        <div style={s.grid}>
          {stats.map((st) => (
            <button key={st.label} style={s.statCard} onClick={() => navigate(st.route)}>
              <div style={s.statIcon}>{st.icon}</div>
              <p style={s.statLabel}>{st.label}</p>
              <p style={{ ...s.statValue, color: st.color }}>{st.value}</p>
            </button>
          ))}
        </div>

        {/* Today's Schedule */}
        <div style={s.section}>
          <div style={s.sectionRow}>
            <span style={s.sectionTitle}>Today&apos;s Schedule</span>
            <button style={s.viewAll}>View All</button>
          </div>
          <div style={s.card}>
            {schedule.map((sc, i) => (
              <div key={i} style={{ ...s.schedItem, borderTopWidth: i === 0 ? 0 : 1 }}>
                <p style={s.schedCode}>{sc.code}</p>
                <p style={s.schedTime}>{sc.time}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Announcements */}
        <div style={s.section}>
          <div style={s.sectionRow}>
            <span style={s.sectionTitle}>Recent Announcements</span>
            <button style={s.viewAll} onClick={() => navigate('/faculty/inbox')}>View All</button>
          </div>
          <div style={{ ...s.card, borderLeft: '4px solid #f97316', backgroundColor: '#fff7ed' }}>
            <div style={s.annRow}>
              <p style={s.annTitle}>Class Suspension (Nov 15)</p>
              <span style={s.alertBadge}>ALERT</span>
            </div>
            <p style={s.annBody}>General assembly and faculty sync scheduled for university development.</p>
          </div>
        </div>

        {/* Faculty Quick Actions */}
        <div style={s.section}>
          <p style={s.sectionTitle}>Faculty Quick Actions</p>
          <div style={s.quickGrid}>
            {quickActions.map((a) => (
              <button key={a.label} style={{ ...s.quickBtn, backgroundColor: a.bg }} onClick={() => navigate(a.route)}>
                {a.icon}
                <span style={{ ...s.quickLabel, color: a.color }}>{a.label}</span>
              </button>
            ))}
          </div>
        </div>

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' },
  title: { fontSize: '24px', fontWeight: '700', color: '#0f1419', margin: 0 },
  greeting: { fontSize: '12px', color: '#6b7280', marginTop: '2px' },
  bellBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px' },
  search: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '11px 14px', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput: { border: 'none', outline: 'none', fontSize: '13px', color: '#9ca3af', flex: 1, background: 'transparent' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' },
  statCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', textAlign: 'left', border: 'none', cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statIcon: { marginBottom: '6px' },
  statLabel: { fontSize: '12px', color: '#6b7280', margin: '0 0 4px' },
  statValue: { fontSize: '26px', fontWeight: '700', margin: 0 },
  section: { marginBottom: '16px' },
  sectionRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419' },
  viewAll: { background: 'none', border: 'none', fontSize: '12px', color: '#2563eb', fontWeight: '600', cursor: 'pointer' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  schedItem: { borderTop: '1px solid #f3f4f6', paddingTop: '8px', paddingBottom: '8px' },
  schedCode: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  schedTime: { fontSize: '12px', color: '#6b7280', margin: 0 },
  annRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' },
  annTitle: { fontSize: '13px', fontWeight: '700', color: '#ea580c', margin: 0 },
  alertBadge: { backgroundColor: '#f97316', color: '#fff', fontSize: '10px', fontWeight: '700', padding: '3px 8px', borderRadius: '6px' },
  annBody: { fontSize: '12px', color: '#4b5563', margin: 0 },
  quickGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' },
  quickBtn: { border: 'none', cursor: 'pointer', borderRadius: '12px', padding: '10px 4px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' },
  quickLabel: { fontSize: '10px', fontWeight: '600' },
};

export default FacultyDashboard;
