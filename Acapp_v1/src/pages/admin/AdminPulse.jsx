import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';

const weekData = [
  { day: 'Mon', logins: 320, issues: 2 },
  { day: 'Tue', logins: 480, issues: 1 },
  { day: 'Wed', logins: 390, issues: 4 },
  { day: 'Thu', logins: 520, issues: 1, highlight: true },
  { day: 'Fri', logins: 410, issues: 0 },
  { day: 'Sat', logins: 180, issues: 0 },
  { day: 'Sun', logins: 90, issues: 0 },
];
const maxLogins = 520;

const alerts = [
  { type: 'warning', title: 'Failed Login Spike', desc: '14 failed attempts from 192.168.1.45 on Tuesday.', time: '2 days ago' },
  { type: 'info', title: 'Backup Completed', desc: 'Scheduled database backup ran successfully.', time: 'Today, 4:12 AM' },
  { type: 'ok', title: 'All Systems Stable', desc: 'No critical issues detected in the last 24 hours.', time: 'Today' },
];

const alertStyle = {
  warning: { bg: '#fff7ed', border: '#f97316', dot: '#ea580c' },
  info: { bg: '#eff6ff', border: '#3b82f6', dot: '#2563eb' },
  ok: { bg: '#f0fdf4', border: '#22c55e', dot: '#16a34a' },
};

function AdminPulse() {
  const navigate = useNavigate();

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h1 style={s.title}>System Pulse</h1>
        </div>
        <p style={s.subtitle}>Admin · System activity overview</p>

        {/* Summary stats */}
        <div style={s.statsRow}>
          <div style={s.statBox}>
            <p style={s.statLabel}>ACTIVE TODAY</p>
            <p style={s.statValue}>1,284</p>
            <p style={{ ...s.statSub, color: '#16a34a' }}>↑ 8% vs yesterday</p>
          </div>
          <div style={s.statBox}>
            <p style={s.statLabel}>ISSUES</p>
            <p style={{ ...s.statValue, color: '#ea580c' }}>8</p>
            <p style={{ ...s.statSub, color: '#ea580c' }}>This week</p>
          </div>
          <div style={s.statBox}>
            <p style={s.statLabel}>UPTIME</p>
            <p style={{ ...s.statValue, color: '#16a34a' }}>99.9%</p>
            <p style={{ ...s.statSub, color: '#16a34a' }}>STABLE</p>
          </div>
        </div>

        {/* Login activity chart */}
        <div style={s.card}>
          <p style={s.cardTitle}>Daily logins this week</p>
          <p style={s.cardSub}>Nov 9–15, 2026</p>
          <div style={s.chart}>
            {weekData.map((d, i) => {
              const barH = Math.max(4, (d.logins / maxLogins) * 80);
              return (
                <div key={i} style={s.barCol}>
                  <span style={{ ...s.barLabel, color: d.highlight ? '#2563eb' : '#9ca3af' }}>{d.logins}</span>
                  <div style={{ ...s.bar, height: `${barH}px`, backgroundColor: d.highlight ? '#2563eb' : '#bfdbfe' }} />
                  <span style={s.barDay}>{d.day}</span>
                </div>
              );
            })}
          </div>
          <p style={s.chartNote}><span style={{ color: '#2563eb', fontWeight: '600' }}>Thursday had the highest activity.</span></p>
        </div>

        {/* System alerts */}
        <div style={s.card}>
          <p style={s.cardTitle}>System alerts</p>
          <p style={s.cardSub}>Recent activity flags</p>
          {alerts.map((a, i) => {
            const style = alertStyle[a.type];
            return (
              <div key={i} style={{ ...s.alertRow, backgroundColor: style.bg, borderLeftColor: style.border, borderTopWidth: i === 0 ? 0 : 1 }}>
                <div style={{ ...s.alertDot, backgroundColor: style.dot }} />
                <div style={s.alertInfo}>
                  <p style={s.alertTitle}>{a.title}</p>
                  <p style={s.alertDesc}>{a.desc}</p>
                  <p style={s.alertTime}>{a.time}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Quick actions */}
        <div style={s.card}>
          <p style={s.cardTitle}>Quick actions</p>
          <div style={s.actionGrid}>
            {[
              { label: 'View full logs', route: '/admin/logs' },
              { label: 'Export report',  route: '/admin/logs' },
              { label: 'Config alerts',  route: '/admin/settings' },
              { label: 'User activity',  route: '/admin/users' },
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
