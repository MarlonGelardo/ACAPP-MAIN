import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';

const quickActions = [
  { label: 'Messages',    color: '#2563eb', bg: '#eff6ff', route: '/faculty/inbox',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg> },
  { label: 'Grades',      color: '#16a34a', bg: '#f0fdf4', route: '/faculty/grades',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg> },
  { label: 'Modules',     color: '#ea580c', bg: '#fff7ed', route: '/faculty/announcements',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> },
  { label: 'Class access', color: '#dc2626', bg: '#fef2f2', route: '/faculty/classes',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg> },
  { label: 'Classes',     color: '#2563eb', bg: '#eff6ff', route: '/faculty/classes',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg> },
  { label: 'Files',       color: '#16a34a', bg: '#f0fdf4', route: '/faculty/grades',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg> },
  { label: 'Activities',  color: '#ea580c', bg: '#fff7ed', route: '/faculty/announcements',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
  { label: 'Pulse',       color: '#7c3aed', bg: '#f5f3ff', route: '/faculty/pulse',
    icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> },
];

export default function FacultyDashboard() {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(() => {
    const fn = localStorage.getItem('firstName') || '';
    const ln = localStorage.getItem('lastName')  || '';
    const full = (fn + ' ' + ln).trim();
    return full || localStorage.getItem('name') || '';
  });
  const [showNotif, setShowNotif] = useState(false);
  const [search, setSearch] = useState('');
  const h = new Date().getHours();
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

  useEffect(() => {
    const email = localStorage.getItem('email');
    if (!email) return;
    fetch(`http://localhost:5286/api/Auto/users/me?email=${encodeURIComponent(email)}`)
      .then(r => r.ok ? r.json() : null)
      .then(user => {
        if (user && (user.firstName || user.lastName)) {
          const full = `${user.firstName} ${user.lastName}`.trim();
          localStorage.setItem('name', full);
          setDisplayName(full);
        }
      }).catch(() => {});
  }, []);

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>

        {/* Header */}
        <div style={s.topBar}>
          <div>
            <h1 style={s.title}>Dashboard</h1>
            <p style={s.greeting}>{greeting}, {displayName}</p>
          </div>
          <div style={{ position: 'relative' }}>
            <button style={s.bellBtn} onClick={() => setShowNotif(v => !v)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>
              </svg>
              <span style={s.bellDot} />
            </button>
            {showNotif && (
              <div style={s.notifDropdown}>
                <p style={s.notifTitle}>Notifications</p>
                {[
                  { text: 'Class Suspension posted',      time: '1h ago',    dot: '#f97316' },
                  { text: '12 grades pending submission', time: '3h ago',    dot: '#dc2626' },
                  { text: 'New student submission',       time: 'Yesterday', dot: '#2563eb' },
                ].map((n, i) => (
                  <div key={i} style={s.notifItem}>
                    <div style={{ ...s.notifDot, backgroundColor: n.dot }} />
                    <div>
                      <p style={s.notifText}>{n.text}</p>
                      <p style={s.notifTime}>{n.time}</p>
                    </div>
                  </div>
                ))}
                <button style={s.notifClose} onClick={() => setShowNotif(false)}>Dismiss all</button>
              </div>
            )}
          </div>
        </div>

        {/* Search */}
        <div style={s.search}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input style={s.searchInput} placeholder="Search classes, announcements, grades"
            value={search} onChange={e => setSearch(e.target.value)} />
          {search !== '' && (
            <button style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '2px' }} onClick={() => setSearch('')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          )}
        </div>

        {/* Stats 2×2 */}
        <div style={s.grid}>
          {[
            { label: 'My Classes',     value: '4',  color: '#2563eb', route: '/faculty/classes',
              icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg> },
            { label: 'Announcements',  value: '3',  color: '#16a34a', route: '/faculty/announcements',
              icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg> },
            { label: 'Pending Grades', value: '12', color: '#dc2626', route: '/faculty/grades',
              icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg> },
            { label: 'Messages',       value: '5',  color: '#ea580c', route: '/faculty/inbox',
              icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg> },
          ].map((st) => (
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
            <span style={s.sectionTitle}>Today's Schedule</span>
            <button style={s.viewAll} onClick={() => navigate('/faculty/classes')}>View All</button>
          </div>
          <div style={s.card}>
            {[
              { code: 'CS304 - Systems Architecture', time: '09:00 AM - 11:00 AM | Room 402' },
              { code: 'PC316 - System Design',        time: '01:00 PM - 03:00 PM | Room 505' },
              { code: 'CS201 - Data Structures',      time: '03:30 PM - 05:00 PM | Lab 2' },
            ].map((sc, i) => (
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
            <button style={s.viewAll} onClick={() => navigate('/faculty/announcements')}>View All</button>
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
  page:         { backgroundColor: '#dff2f8', padding: '16px 16px 0' },
  topBar:       { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' },
  title:        { fontSize: '26px', fontWeight: '700', color: '#0f1419', margin: 0 },
  greeting:     { fontSize: '13px', color: '#6b7280', marginTop: '2px' },
  bellBtn:      { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', position: 'relative' },
  bellDot:      { position: 'absolute', top: '4px', right: '4px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444', border: '1.5px solid #dff2f8' },
  notifDropdown:{ position: 'absolute', top: 'calc(100% + 6px)', right: 0, width: '230px', backgroundColor: '#fff', borderRadius: '14px', boxShadow: '0 8px 24px rgba(0,0,0,0.14)', zIndex: 20, overflow: 'hidden' },
  notifTitle:   { fontSize: '11px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', padding: '12px 14px 6px', margin: 0 },
  notifItem:    { display: 'flex', gap: '10px', alignItems: 'flex-start', padding: '8px 14px', borderTop: '1px solid #f3f4f6' },
  notifDot:     { width: '8px', height: '8px', borderRadius: '50%', marginTop: '4px', flexShrink: 0 },
  notifText:    { fontSize: '12px', color: '#0f1419', margin: '0 0 2px', lineHeight: '1.4' },
  notifTime:    { fontSize: '10px', color: '#9ca3af', margin: 0 },
  notifClose:   { width: '100%', background: 'none', border: 'none', borderTop: '1px solid #f3f4f6', padding: '10px 14px', fontSize: '12px', fontWeight: '600', color: '#2563eb', cursor: 'pointer', textAlign: 'center' },
  search:       { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '12px 14px', marginBottom: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput:  { border: 'none', outline: 'none', fontSize: '14px', color: '#9ca3af', flex: 1, background: 'transparent' },
  grid:         { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' },
  statCard:     { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', textAlign: 'left', border: 'none', cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statIcon:     { marginBottom: '8px' },
  statLabel:    { fontSize: '12px', color: '#6b7280', margin: '0 0 4px' },
  statValue:    { fontSize: '28px', fontWeight: '700', margin: 0 },
  section:      { marginBottom: '16px' },
  sectionRow:   { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419' },
  viewAll:      { background: 'none', border: 'none', fontSize: '12px', color: '#2563eb', fontWeight: '600', cursor: 'pointer' },
  card:         { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  schedItem:    { borderTop: '1px solid #f3f4f6', paddingTop: '8px', paddingBottom: '8px' },
  schedCode:    { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  schedTime:    { fontSize: '12px', color: '#6b7280', margin: 0 },
  annRow:       { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' },
  annTitle:     { fontSize: '13px', fontWeight: '700', color: '#ea580c', margin: 0 },
  alertBadge:   { backgroundColor: '#f97316', color: '#fff', fontSize: '10px', fontWeight: '700', padding: '3px 8px', borderRadius: '6px' },
  annBody:      { fontSize: '12px', color: '#4b5563', margin: 0 },
  quickGrid:    { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' },
  quickBtn:     { border: 'none', cursor: 'pointer', borderRadius: '12px', padding: '12px 4px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' },
  quickLabel:   { fontSize: '10px', fontWeight: '600', textAlign: 'center' },
};
