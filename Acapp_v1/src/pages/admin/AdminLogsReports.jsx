import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { getAllUsers } from '../../services/authService';

const TIME_FRAMES = ['Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'All Records'];

function AdminLogsReports() {
  const navigate = useNavigate();
  const [timeFrame, setTimeFrame]   = useState('Last 7 Days');
  const [format, setFormat]         = useState('CSV');
  const [downloading, setDownloading] = useState(false);
  const [downloaded,  setDownloaded]  = useState(false);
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

  const recentUsers = [...users]
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .slice(0, 5);

  function handleDownload() {
    setDownloading(true);
    const cutoff = timeFrame === 'All Records'
      ? null
      : Date.now() - Number.parseInt(timeFrame, 10) * 24 * 60 * 60 * 1000;
    const rows = users
      .filter(user => !cutoff || new Date(user.createdAt).getTime() >= cutoff)
      .map(user => ({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      }));
    const contents = format === 'JSON'
      ? JSON.stringify(rows, null, 2)
      : [
          ['id', 'firstName', 'lastName', 'username', 'email', 'role', 'isActive', 'createdAt'],
          ...rows.map(user => Object.values(user)),
        ].map(row => row.map(value => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const mimeType = format === 'JSON' ? 'application/json' : 'text/csv';
    const extension = format.toLowerCase();
    const downloadUrl = URL.createObjectURL(new Blob([contents], { type: mimeType }));
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `user-directory-${new Date().toISOString().slice(0, 10)}.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    setDownloading(false);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2500);
  }

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page} className="admin-page admin-logs-page">
        {/* Header */}
        <div style={s.topBar} className="admin-page-header">
          <div style={s.topLeft}>
            <button style={s.backBtn} onClick={() => navigate(-1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <div>
              <p style={s.appLabel}>ACADEMIC CENTRALIZED APP</p>
              <h1 style={s.title}>User Reports</h1>
              <p style={s.subtitle}>Live account directory &amp; exports</p>
            </div>
          </div>
          <div style={s.shieldIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
        </div>

        {error && <p role="alert" style={s.error}>{error}</p>}

        {/* Recent account registrations */}
        <div className="admin-page-card" style={s.card}>
          <p style={s.cardTitle}>Recent account registrations</p>
          {loading && <p style={s.empty}>Loading accounts...</p>}
          {!loading && recentUsers.length === 0 && <p style={s.empty}>No account records yet.</p>}
          {recentUsers.map((user, i) => (
            <div key={i} style={{ ...s.auditRow, borderTopWidth: i === 0 ? 0 : 1 }}>
              <div style={s.auditInfo}>
                <p style={s.auditSystem}>{user.role} · {user.firstName} {user.lastName}</p>
                <p style={s.auditAction}>{user.email}</p>
              </div>
              <span style={s.auditTime}>{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</span>
            </div>
          ))}
        </div>

        {/* Custom Report Exporter */}
        <div className="admin-page-card" style={s.card}>
          <p style={s.cardTitle}>User directory export</p>
          <p style={s.reportCount}>{loading ? 'Loading records...' : `${users.length.toLocaleString()} account records · timeframe applies to export`}</p>

          <p style={s.fieldLabel}>TIME FRAME</p>
          <select style={s.select} value={timeFrame} onChange={e => setTimeFrame(e.target.value)}>
            {TIME_FRAMES.map(t => <option key={t}>{t}</option>)}
          </select>

          <p style={s.fieldLabel}>EXPORT FORMAT</p>
          <div style={s.formatRow}>
            {['CSV', 'JSON'].map(f => (
              <button key={f} style={{ ...s.formatBtn, ...(format === f ? s.formatActive : {}) }} onClick={() => setFormat(f)}>{f}</button>
            ))}
          </div>

          <button
            style={{ ...s.downloadBtn, backgroundColor: downloaded ? '#16a34a' : '#2563eb', opacity: loading || error || downloading ? 0.7 : 1 }}
            onClick={handleDownload}
            disabled={loading || Boolean(error) || downloading}
          >
            {downloading ? 'Preparing...' : downloaded ? '✓ Downloaded' : `Download ${format}`}
          </button>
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
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px 4px 0 0', marginTop: '14px', display: 'flex' },
  appLabel: { fontSize: '10px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.4px', margin: '0 0 2px' },
  title: { fontSize: '20px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle: { fontSize: '11px', color: '#6b7280', margin: 0 },
  shieldIcon: { backgroundColor: '#eff6ff', borderRadius: '50%', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 12px' },
  error: { fontSize: '12px', color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px' },
  empty: { fontSize: '12px', color: '#6b7280', margin: '8px 0' },
  reportCount: { fontSize: '12px', color: '#6b7280', margin: '-6px 0 12px' },
  auditRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', paddingTop: '10px', paddingBottom: '10px', borderTop: '1px solid #f3f4f6', gap: '8px' },
  auditInfo: { flex: 1 },
  auditSystem: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  auditAction: { fontSize: '12px', color: '#6b7280', margin: 0 },
  auditTime: { fontSize: '11px', color: '#9ca3af', flexShrink: 0 },
  fieldLabel: { fontSize: '10px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '12px 0 6px' },
  select: { width: '100%', padding: '12px 14px', fontSize: '13px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', cursor: 'pointer' },
  formatRow: { display: 'flex', gap: '8px' },
  formatBtn: { flex: 1, padding: '11px', border: '1.5px solid #e5e7eb', borderRadius: '10px', fontSize: '13px', fontWeight: '700', color: '#374151', backgroundColor: '#fff', cursor: 'pointer' },
  formatActive: { backgroundColor: '#2563eb', color: '#fff', border: '1.5px solid #2563eb' },
  downloadBtn: { width: '100%', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginTop: '14px' },
};

export default AdminLogsReports;
