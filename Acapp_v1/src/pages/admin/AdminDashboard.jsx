import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { getAllUsers, getMyProfile } from '../../services/authService';
import { getPendingSubjects } from '../../services/subjectService';

const quickActions = [
  { label: '+ Add New User',  route: '/admin/users' },
  { label: 'Generate Report', route: '/admin/logs' },
  { label: 'Database Backup', route: '/admin/database' },
  { label: 'Config Security', route: '/admin/settings' },
];

const adminServices = [
  { label: 'User Management',      route: '/admin/users' },
  { label: 'Subject Approvals',    route: '/admin/subjects' },
  { label: 'Roles & Permissions',  route: '/admin/roles' },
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
  const [users, setUsers] = useState([]);
  const [pendingSubjects, setPendingSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const syncOverview = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const [accounts, proposals, profile] = await Promise.all([
          getAllUsers(),
          getPendingSubjects(),
          getMyProfile(),
        ]);
        if (!active) return;
        setUsers(accounts);
        setPendingSubjects(proposals);
        const fullName = `${profile.firstName} ${profile.lastName}`.trim();
        setDisplayName(fullName);
        localStorage.setItem('firstName', profile.firstName);
        localStorage.setItem('lastName', profile.lastName);
        localStorage.setItem('name', fullName);
        localStorage.setItem('email', profile.email);
        localStorage.setItem('username', profile.username);
        setDataError('');
      } catch (error) {
        if (active) setDataError(error.message);
      } finally {
        if (active) setLoading(false);
        refreshing = false;
      }
    };

    syncOverview();
    const intervalId = window.setInterval(syncOverview, 30000);
    window.addEventListener('focus', syncOverview);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncOverview);
    };
  }, []);

  const studentCount = users.filter(user => user.role === 'Student').length;
  const facultyCount = users.filter(user => user.role === 'Faculty').length;
  const maxRoleCount = Math.max(studentCount, facultyCount, users.filter(user => user.role === 'Admin').length, 1);
  const recentUsers = [...users]
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .slice(0, 3);

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page} className="admin-page admin-dashboard-page">

        {/* Header */}
        <div style={s.topBar} className="admin-dashboard-hero">
          <div>
            <p className="admin-dashboard-eyebrow" style={s.appName}>ADMINISTRATOR WORKSPACE</p>
            <h1 className="admin-dashboard-title" style={s.title}>Admin Overview</h1>
            <p className="admin-dashboard-subtitle" style={s.subtitle}>System status and quick insights{displayName ? ` · ${displayName}` : ''}</p>
          </div>
          <div className="admin-dashboard-hero-mark" style={s.shieldIcon}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
            </svg>
          </div>
        </div>

        {/* Stats row */}
        <div style={s.statsRow} className="admin-dashboard-stats">
          <div className="admin-dashboard-stat-card is-students" style={s.statBox}>
            <p style={s.statBoxLabel}>STUDENTS</p>
            <p style={s.statBoxValue}>{loading ? '—' : studentCount.toLocaleString()}</p>
            <div style={s.statBar}><div style={{ ...s.statBarFill, width: `${(studentCount / maxRoleCount) * 100}%` }} /></div>
          </div>
          <div className="admin-dashboard-stat-card is-faculty" style={s.statBox}>
            <p style={s.statBoxLabel}>FACULTY</p>
            <p style={s.statBoxValue}>{loading ? '—' : facultyCount.toLocaleString()}</p>
            <div style={s.statBar}><div style={{ ...s.statBarFill, width: `${(facultyCount / maxRoleCount) * 100}%` }} /></div>
          </div>
          <div className="admin-dashboard-stat-card is-pending" style={s.statBox}>
            <p style={s.statBoxLabel}>PENDING SUBJECTS</p>
            <p style={s.statBoxValue}>{loading ? '—' : pendingSubjects.length.toLocaleString()}</p>
            <p style={s.stableTag}>AWAITING REVIEW</p>
          </div>
        </div>

        {dataError && <p role="alert" style={s.error}>{dataError}</p>}

        {/* System Quick Actions */}
        <section className="admin-dashboard-quick">
          <p className="admin-dashboard-section-title">System Quick Actions</p>
          <div style={s.actionGrid} className="admin-dashboard-quick-actions">
            {quickActions.map((a, i) => (
              <button key={i} className="admin-dashboard-quick-action" style={s.actionBtn} onClick={() => navigate(a.route)}>{a.label}</button>
            ))}
          </div>
        </section>

        <div className="admin-dashboard-main">
          <div className="admin-dashboard-column">
            {/* Account distribution */}
            <div className="admin-page-card" style={s.card}>
              <p style={s.cardTitle}>Account distribution</p>
              <div style={s.chart}>
                {[
                  { label: 'Students', count: studentCount },
                  { label: 'Faculty', count: facultyCount },
                  { label: 'Admins', count: users.filter(user => user.role === 'Admin').length },
                ].map((item, i) => {
                  const barH = Math.max(6, (item.count / maxRoleCount) * 74);
                  return (
                    <div key={item.label} style={s.barCol}>
                      <span style={s.barCount}>{loading ? '—' : item.count.toLocaleString()}</span>
                      <div style={{ ...s.bar, height: `${barH}px`, backgroundColor: i === 0 ? '#2563eb' : '#bfdbfe' }} />
                      <span style={s.barDay}>{item.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="admin-dashboard-column">
            {/* Recent registrations */}
            <div className="admin-page-card" style={s.card}>
              <p style={s.cardTitle}>Recent registrations</p>
              {loading && <p style={s.empty}>Loading accounts...</p>}
              {!loading && recentUsers.length === 0 && <p style={s.empty}>No account records yet.</p>}
              {recentUsers.map((user, i) => (
                <div key={i} style={{ ...s.activityRow, paddingTop: i === 0 ? 0 : '10px', borderTopWidth: i === 0 ? 0 : 1 }}>
                  <div style={s.dot} />
                  <div>
                    <p style={s.actTitle}>{user.role} · {user.firstName} {user.lastName}</p>
                    <p style={s.actTime}>
                      {user.createdAt ? new Date(user.createdAt).toLocaleString() : 'Registration date unavailable'}
                    </p>
                  </div>
                </div>
              ))}
              <button style={s.activityLink} onClick={() => navigate('/admin/activity')}>
                View user activity
              </button>
            </div>

            {/* Administrative Services */}
            <div className="admin-page-card" style={s.card}>
              <p style={s.cardTitle}>Administrative Services</p>
              <div style={s.actionGrid}>
                {adminServices.map((a, i) => (
                  <button key={i} className="admin-dashboard-service-action" style={s.serviceBtn} onClick={() => navigate(a.route)}>{a.label}</button>
                ))}
              </div>
            </div>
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
  error:        { fontSize: '12px', color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px', margin: '0 0 12px' },
  empty:        { fontSize: '12px', color: '#6b7280', margin: '8px 0' },
  statBar:      { height: '4px', backgroundColor: '#e5e7eb', borderRadius: '2px' },
  statBarFill:  { height: '4px', backgroundColor: '#2563eb', borderRadius: '2px' },
  card:         { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle:    { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 12px' },
  chart:        { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '100px' },
  barCol:       { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', flex: 1 },
  bar:          { width: '32px', borderRadius: '4px 4px 0 0' },
  barDay:       { fontSize: '11px', color: '#6b7280' },
  barCount:     { fontSize: '10px', color: '#6b7280' },
  activityRow:  { display: 'flex', gap: '10px', alignItems: 'flex-start', borderTop: '1px solid #f3f4f6', paddingBottom: '6px' },
  dot:          { width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2563eb', marginTop: '4px', flexShrink: 0 },
  actTitle:     { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  actTime:      { fontSize: '11px', color: '#9ca3af', margin: 0 },
  activityLink: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%', marginTop: '8px', padding: '10px 0 0', border: 'none', borderTop: '1px solid #f3f4f6', background: 'none', color: '#2563eb', fontSize: '12px', fontWeight: '700', textAlign: 'left', cursor: 'pointer' },
  actionGrid:   { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' },
  actionBtn:    { backgroundColor: '#f3f4f6', border: 'none', borderRadius: '10px', padding: '12px 8px', fontSize: '12px', fontWeight: '600', color: '#2563eb', cursor: 'pointer', textAlign: 'left' },
  serviceBtn:   { backgroundColor: '#eff6ff', border: 'none', borderRadius: '10px', padding: '12px 8px', fontSize: '12px', fontWeight: '600', color: '#2563eb', cursor: 'pointer', textAlign: 'left' },
};
