import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { getAllUsers } from '../../services/authService';

const capabilities = [
  { role: 'Admin',   desc: 'Admin: system accounts, approvals, and community membership review.' },
  { role: 'Faculty', desc: 'Faculty: classes, rosters, grades, schedules, materials, and announcements.' },
  { role: 'Student', desc: 'Student: own learning and membership requests.' },
];

const configs = [
  { role: 'Admin', label: 'System Admin', auth: 'Auth: High', authColor: '#dc2626', authBg: '#fef2f2' },
  { role: 'Faculty', label: 'Faculty Instructor', auth: 'Auth: Medium', authColor: '#ea580c', authBg: '#fff7ed' },
  { role: 'Student', label: 'University Student', auth: 'Auth: Low', authColor: '#6b7280', authBg: '#f3f4f6' },
];

function AdminRolesPermissions() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const syncUsers = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const accounts = await getAllUsers();
        if (active) {
          setUsers(accounts);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
        refreshing = false;
      }
    };

    syncUsers();
    const intervalId = window.setInterval(syncUsers, 30000);
    window.addEventListener('focus', syncUsers);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncUsers);
    };
  }, []);

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page} className="admin-page admin-roles-page">
        {/* Header */}
        <div style={s.topBar} className="admin-page-header">
          <div style={s.topLeft}>
            <button style={s.backBtn} onClick={() => navigate(-1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <div>
              <p style={s.appLabel}>ACADEMIC CENTRALIZED APP</p>
              <h1 style={s.title}>Roles &amp; Permissions</h1>
              <p style={s.subtitle}>Define roles and manage access</p>
            </div>
          </div>
          <div style={s.shieldIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
        </div>

        {/* Fixed Role Access Model */}
        <div className="admin-page-card" style={s.card}>
          <p style={s.cardTitle}>Fixed Role Access Model</p>
          <p style={s.sectionLabel}>THREE-ROLE ACCESS MODEL</p>
          <div style={s.infoBox}>
            <p style={s.infoText}>Admin, Faculty, and Student roles only. No custom role creation.</p>
          </div>
          <p style={s.sectionLabel}>ROLE CAPABILITIES</p>
          {capabilities.map((c, i) => (
            <div key={i} style={s.capBox}>
              <p style={s.capText}>{c.desc}</p>
            </div>
          ))}
        </div>

        {/* Active Configurations */}
        <div className="admin-page-card" style={s.card}>
          <p style={s.cardTitle}>Active Configurations</p>
          {error && <p role="alert" style={s.error}>{error}</p>}
          {configs.map((c, i) => (
            <div key={i} style={{ ...s.configRow, borderTopWidth: i === 0 ? 0 : 1 }}>
              <div style={s.configInfo}>
                <p style={s.configLabel}>{c.label}</p>
                <p style={s.configSub}>
                  {loading ? 'Loading account count...' : `Active accounts: ${users.filter(user => user.role === c.role && user.isActive).length.toLocaleString()}`}
                </p>
              </div>
              <span style={{ ...s.authBadge, color: c.authColor, backgroundColor: c.authBg }}>{c.auth}</span>
            </div>
          ))}
          <button style={s.checkBtn} onClick={() => navigate('/admin/profile')}>Check Admin Profile</button>
        </div>

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' },
  topLeft: { display: 'flex', gap: '8px', alignItems: 'flex-start' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px 4px 0 0', display: 'flex', alignItems: 'flex-start', marginTop: '14px' },
  appLabel: { fontSize: '10px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.4px', margin: '0 0 2px' },
  title: { fontSize: '20px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle: { fontSize: '11px', color: '#6b7280', margin: 0 },
  shieldIcon: { backgroundColor: '#eff6ff', borderRadius: '50%', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 12px' },
  sectionLabel: { fontSize: '10px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '10px 0 6px' },
  infoBox: { backgroundColor: '#f9fafb', borderRadius: '8px', padding: '10px 12px', marginBottom: '4px' },
  infoText: { fontSize: '12px', color: '#374151', margin: 0, lineHeight: '1.5' },
  capBox: { backgroundColor: '#f9fafb', borderRadius: '8px', padding: '10px 12px', marginBottom: '6px' },
  capText: { fontSize: '12px', color: '#374151', margin: 0, lineHeight: '1.5' },
  configRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', paddingBottom: '12px', borderTop: '1px solid #f3f4f6' },
  configInfo: {},
  configLabel: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  configSub: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  authBadge: { fontSize: '11px', fontWeight: '700', padding: '4px 10px', borderRadius: '20px', flexShrink: 0 },
  error: { fontSize: '12px', color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px' },
  checkBtn: { width: '100%', backgroundColor: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '10px', padding: '13px', fontSize: '14px', fontWeight: '700', color: '#0f1419', cursor: 'pointer', marginTop: '12px' },
};

export default AdminRolesPermissions;
