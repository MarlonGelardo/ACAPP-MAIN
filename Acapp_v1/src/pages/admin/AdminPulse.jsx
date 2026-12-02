import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { getAllUsers } from '../../services/authService';
import { getPendingSubjects } from '../../services/subjectService';

function AdminPulse() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [pendingSubjects, setPendingSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const syncPulse = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const [accounts, proposals] = await Promise.all([getAllUsers(), getPendingSubjects()]);
        if (active) {
          setUsers(accounts);
          setPendingSubjects(proposals);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
        refreshing = false;
      }
    };

    syncPulse();
    const intervalId = window.setInterval(syncPulse, 30000);
    window.addEventListener('focus', syncPulse);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncPulse);
    };
  }, []);

  const activeUsers = users.filter(user => user.isActive).length;
  const inactiveUsers = users.length - activeUsers;
  const roleCounts = ['Student', 'Faculty', 'Admin'].map(role => ({
    role,
    count: users.filter(user => user.role === role).length,
  }));
  const maxRoleCount = Math.max(...roleCounts.map(item => item.count), 1);
  const recentUsers = [...users]
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .slice(0, 5);

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page} className="admin-page admin-pulse-page">
        {/* Header */}
        <div style={s.topBar} className="admin-page-header">
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h1 style={s.title}>System Pulse</h1>
        </div>
        <p style={s.subtitle}>Admin · System activity overview</p>

        {/* Summary stats */}
        <div style={s.statsRow} className="admin-pulse-stats">
          <div className="admin-dashboard-stat-card" style={s.statBox}>
            <p style={s.statLabel}>ACTIVE ACCOUNTS</p>
            <p style={s.statValue}>{loading ? '—' : activeUsers.toLocaleString()}</p>
            <p style={{ ...s.statSub, color: '#16a34a' }}>Current user records</p>
          </div>
          <div className="admin-dashboard-stat-card" style={s.statBox}>
            <p style={s.statLabel}>PENDING SUBJECTS</p>
            <p style={{ ...s.statValue, color: '#ea580c' }}>{loading ? '—' : pendingSubjects.length.toLocaleString()}</p>
            <p style={{ ...s.statSub, color: '#ea580c' }}>Awaiting review</p>
          </div>
          <div className="admin-dashboard-stat-card" style={s.statBox}>
            <p style={s.statLabel}>INACTIVE</p>
            <p style={{ ...s.statValue, color: '#6b7280' }}>{loading ? '—' : inactiveUsers.toLocaleString()}</p>
            <p style={{ ...s.statSub, color: '#6b7280' }}>Disabled accounts</p>
          </div>
        </div>
        {error && <p role="alert" style={s.error}>{error}</p>}

        {/* Account distribution */}
        <div className="admin-page-card" style={s.card}>
          <p style={s.cardTitle}>Account distribution</p>
          <p style={s.cardSub}>Current account records by role</p>
          <div style={s.chart}>
            {roleCounts.map((item, i) => {
              const barH = Math.max(4, (item.count / maxRoleCount) * 80);
              return (
                <div key={item.role} style={s.barCol}>
                  <span style={{ ...s.barLabel, color: i === 0 ? '#2563eb' : '#9ca3af' }}>{loading ? '—' : item.count.toLocaleString()}</span>
                  <div style={{ ...s.bar, height: `${barH}px`, backgroundColor: i === 0 ? '#2563eb' : '#bfdbfe' }} />
                  <span style={s.barDay}>{item.role}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent registrations */}
        <div className="admin-page-card" style={s.card}>
          <p style={s.cardTitle}>Recent registrations</p>
          <p style={s.cardSub}>Latest user accounts created</p>
          {loading && <p style={s.empty}>Loading accounts...</p>}
          {!loading && recentUsers.length === 0 && <p style={s.empty}>No account records yet.</p>}
          {recentUsers.map((user, i) => {
            return (
              <div key={user.id} style={{ ...s.alertRow, backgroundColor: '#f9fafb', borderLeftColor: '#2563eb', borderTopWidth: i === 0 ? 0 : 1 }}>
                <div style={{ ...s.alertDot, backgroundColor: '#2563eb' }} />
                <div style={s.alertInfo}>
                  <p style={s.alertTitle}>{user.role} · {user.firstName} {user.lastName}</p>
                  <p style={s.alertDesc}>{user.email}</p>
                  <p style={s.alertTime}>{user.createdAt ? new Date(user.createdAt).toLocaleString() : 'Registration date unavailable'}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick actions */}
        <div className="admin-page-card" style={s.card}>
          <p style={s.cardTitle}>Quick actions</p>
          <div style={s.actionGrid}>
            {[
              { label: 'User reports',   route: '/admin/logs' },
              { label: 'Export report',  route: '/admin/logs' },
              { label: 'Config alerts',  route: '/admin/settings' },
              { label: 'User activity',  route: '/admin/activity' },
            ].map((a, i) => (
              <button key={i} style={s.actionBtn} onClick={() => navigate(a.route)}>{a.label}</button>
            ))}
          </div>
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
  statsRow: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '14px' },
  statBox: { backgroundColor: '#fff', borderRadius: '12px', padding: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statLabel: { fontSize: '9px', fontWeight: '700', color: '#6b7280', letterSpacing: '0.4px', margin: '0 0 4px' },
  statValue: { fontSize: '18px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  statSub: { fontSize: '9px', fontWeight: '600', margin: 0 },
  error: { fontSize: '12px', color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px' },
  empty: { fontSize: '12px', color: '#6b7280', margin: '8px 0' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  cardSub: { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },
  chart: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '100px', marginBottom: '8px' },
  barCol: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', flex: 1 },
  barLabel: { fontSize: '9px', fontWeight: '600' },
  bar: { width: '24px', borderRadius: '4px 4px 0 0' },
  barDay: { fontSize: '11px', color: '#6b7280' },
  chartNote: { fontSize: '12px', color: '#6b7280', margin: 0 },
  alertRow: { borderLeft: '3px solid', padding: '10px 10px 10px 12px', borderRadius: '6px', marginBottom: '8px', borderTop: '1px solid #f3f4f6', display: 'flex', gap: '10px', alignItems: 'flex-start' },
  alertDot: { width: '8px', height: '8px', borderRadius: '50%', marginTop: '4px', flexShrink: 0 },
  alertInfo: { flex: 1 },
  alertTitle: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  alertDesc: { fontSize: '12px', color: '#4b5563', margin: '0 0 2px' },
  alertTime: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  actionGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' },
  actionBtn: { backgroundColor: '#eff6ff', border: 'none', borderRadius: '10px', padding: '12px 8px', fontSize: '12px', fontWeight: '600', color: '#2563eb', cursor: 'pointer', textAlign: 'left' },
};

export default AdminPulse;
