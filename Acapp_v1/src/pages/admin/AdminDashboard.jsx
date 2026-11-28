import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';

const enrollmentData = [
  { day: 'M', value: 20 },
  { day: 'T', value: 55 },
  { day: 'W', value: 35 },
  { day: 'T', value: 60 },
  { day: 'F', value: 45 },
  { day: 'S', value: 70 },
];
const maxVal = 70;

const activities = [
  { title: 'User Database Backup Success',        time: 'Today, 04:12 AM · System' },
  { title: 'Faculty access updated',              time: 'Yesterday, 06:45 PM · Admin' },
  { title: 'Failed Login Attempt Limit Exceeded', time: 'Yesterday, 02:11 PM · 192.168.1.45' },
];

const quickActions = [
  { label: '+ Add New User',  route: '/admin/users' },
  { label: 'Generate Report', route: '/admin/logs' },
  { label: 'Database Backup', route: '/admin/database' },
  { label: 'Config Security', route: '/admin/settings' },
];

const adminServices = [
  { label: 'User Management',      route: '/admin/users' },
  { label: 'Roles & Permissions',  route: '/admin/roles' },
  { label: 'Community Review',     route: '/admin/review' },
  { label: 'Administration Tools', route: '/admin/tools' },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(() => {
    const fn = localStorage.getItem('firstName') || '';
    const ln = localStorage.getItem('lastName')  || '';
    const full = (fn + ' ' + ln).trim();
    return full || localStorage.getItem('name') || '';
  });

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
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page}>

        {/* Header */}
        <div style={s.topBar}>
          <div>
            <p style={s.appName}>ACADEMIC CENTRALIZED APP</p>
            <h1 style={s.title}>Admin Overview</h1>
            <p style={s.subtitle}>System Status &amp; Quick Insights</p>
          </div>
          <div style={s.shieldIcon}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
        </div>

        {/* Stats row */}
        <div style={s.statsRow}>
          <div style={s.statBox}>
            <p style={s.statBoxLabel}>STUDENTS</p>
            <p style={s.statBoxValue}>12,450</p>
            <div style={s.statBar}><div style={{ ...s.statBarFill, width: '80%' }} /></div>
          </div>
          <div style={s.statBox}>
            <p style={s.statBoxLabel}>FACULTY</p>
            <p style={s.statBoxValue}>880</p>
            <div style={s.statBar}><div style={{ ...s.statBarFill, width: '55%' }} /></div>
          </div>
          <div style={s.statBox}>
            <p style={s.statBoxLabel}>SYSTEM HEALTH</p>
            <p style={s.statBoxValue}>98.4%</p>
            <p style={s.stableTag}>STABLE</p>
          </div>
        </div>

        {/* Weekly Enrollment Trends */}
        <div style={s.card}>
          <p style={s.cardTitle}>Weekly Enrollment Trends</p>
          <div style={s.chart}>
            {enrollmentData.map((d, i) => {
              const barH = Math.max(6, (d.value / maxVal) * 90);
              const isHighlight = [1, 3, 5].includes(i);
              return (
                <div key={i} style={s.barCol}>
                  <div style={{ ...s.bar, height: `${barH}px`, backgroundColor: isHighlight ? '#2563eb' : '#bfdbfe' }} />
                  <span style={s.barDay}>{d.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Activities */}
        <div style={s.card}>
          <p style={s.cardTitle}>Recent Activities</p>
          {activities.map((a, i) => (
            <div key={i} style={{ ...s.activityRow, paddingTop: i === 0 ? 0 : '10px', borderTopWidth: i === 0 ? 0 : 1 }}>
              <div style={s.dot} />
              <div>
                <p style={s.actTitle}>{a.title}</p>
                <p style={s.actTime}>{a.time}</p>
              </div>
            </div>
          ))}
        </div>

        {/* System Quick Actions */}
        <div style={s.card}>
          <p style={s.cardTitle}>System Quick Actions</p>
          <div style={s.actionGrid}>
            {quickActions.map((a, i) => (
              <button key={i} style={s.actionBtn} onClick={() => navigate(a.route)}>{a.label}</button>
            ))}
          </div>
        </div>

        {/* Administrative Services */}
        <div style={s.card}>
          <p style={s.cardTitle}>Administrative Services</p>
          <div style={s.actionGrid}>
            {adminServices.map((a, i) => (
              <button key={i} style={s.serviceBtn} onClick={() => navigate(a.route)}>{a.label}</button>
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
  appName:      { fontSize: '10px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.5px', margin: '0 0 2px' },
  title:        { fontSize: '24px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle:     { fontSize: '12px', color: '#6b7280', margin: '2px 0 0' },
  shieldIcon:   { backgroundColor: '#eff6ff', borderRadius: '50%', width: '52px', height: '52px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statsRow:     { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '14px' },
  statBox:      { backgroundColor: '#fff', borderRadius: '12px', padding: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statBoxLabel: { fontSize: '9px', fontWeight: '700', color: '#6b7280', letterSpacing: '0.4px', margin: '0 0 2px' },
  statBoxValue: { fontSize: '18px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' },
  stableTag:    { fontSize: '9px', fontWeight: '700', color: '#16a34a', margin: '2px 0 0' },
  statBar:      { height: '4px', backgroundColor: '#e5e7eb', borderRadius: '2px' },
  statBarFill:  { height: '4px', backgroundColor: '#2563eb', borderRadius: '2px' },
  card:         { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle:    { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 12px' },
  chart:        { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '100px' },
  barCol:       { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px', flex: 1 },
  bar:          { width: '32px', borderRadius: '4px 4px 0 0' },
  barDay:       { fontSize: '11px', color: '#6b7280' },
  activityRow:  { display: 'flex', gap: '10px', alignItems: 'flex-start', borderTop: '1px solid #f3f4f6', paddingBottom: '6px' },
  dot:          { width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2563eb', marginTop: '4px', flexShrink: 0 },
  actTitle:     { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  actTime:      { fontSize: '11px', color: '#9ca3af', margin: 0 },
  actionGrid:   { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' },
  actionBtn:    { backgroundColor: '#f3f4f6', border: 'none', borderRadius: '10px', padding: '12px 8px', fontSize: '12px', fontWeight: '600', color: '#2563eb', cursor: 'pointer', textAlign: 'left' },
  serviceBtn:   { backgroundColor: '#eff6ff', border: 'none', borderRadius: '10px', padding: '12px 8px', fontSize: '12px', fontWeight: '600', color: '#2563eb', cursor: 'pointer', textAlign: 'left' },
};
