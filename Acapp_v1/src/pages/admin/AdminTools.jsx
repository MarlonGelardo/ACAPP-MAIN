import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';

const TOOLS = [
  { label: 'User Management',        sub: 'Manage accounts, identity and account status.',       route: '/admin/users' },
  { label: 'Roles & Permissions',    sub: 'Admin, Faculty and Student access only.',              route: '/admin/roles' },
  { label: 'Settings & Security',    sub: 'Configure app settings and security policies.',        route: '/admin/settings' },
  { label: 'Database & Backups',     sub: 'Manage backup files and restore records.',             route: '/admin/database' },
  { label: 'Logs & Reports',         sub: 'Review audit records and export reports.',             route: '/admin/logs' },
  { label: 'Community Review',       sub: 'Make final Student membership decisions.',             route: '/admin/review' },
  { label: 'Community Announcements',sub: 'Review organization posts and publication.',           route: '/admin/announcements' },
  { label: 'Community Events',       sub: 'Review member events, audience and RSVP.',            route: '/admin/events' },
];

function AdminTools() {
  const navigate = useNavigate();

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>Administration Tools</h1>
        </div>
        <p style={s.subtitle}>Admin · System and community administration</p>

        {/* Tool list */}
        <div style={s.card}>
          {TOOLS.map((t, i) => (
            <button key={i} style={{ ...s.toolRow, borderTopWidth: i === 0 ? 0 : 1 }} onClick={() => navigate(t.route)}>
              <div style={s.toolInfo}>
                <p style={s.toolLabel}>{t.label}</p>
                <p style={s.toolSub}>{t.sub}</p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          ))}
        </div>

        <button style={s.returnBtn} onClick={() => navigate(-1)}>Return to Admin Overview</button>

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex' },
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '0 14px', marginBottom: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  toolRow: { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 0', borderTop: '1px solid #f3f4f6', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', gap: '8px' },
  toolInfo: { flex: 1 },
  toolLabel: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  toolSub: { fontSize: '12px', color: '#6b7280', margin: 0 },
  returnBtn: { width: '100%', backgroundColor: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '700', color: '#2563eb', cursor: 'pointer' },
};

export default AdminTools;
