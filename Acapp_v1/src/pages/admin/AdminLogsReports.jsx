import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';

const AUDIT = [
  { system: 'System Database', action: 'AutoBackup success',                   time: '2 mins ago' },
  { system: 'User Management',  action: "Password reset 'J. Smith'",            time: '1 hour ago' },
  { system: 'Security Core',    action: 'Locked IP 192.168.1.100',              time: '4 hours ago' },
  { system: 'Roles Core',       action: 'Updated Faculty access permissions',   time: '1 day ago' },
];

const DATA_MODULES = ['System Audit Trail', 'User Activity Log', 'Login History', 'Role Changes'];
const TIME_FRAMES  = ['Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'Custom Range'];

function AdminLogsReports() {
  const navigate = useNavigate();
  const [dataModule, setDataModule] = useState('System Audit Trail');
  const [timeFrame, setTimeFrame]   = useState('Last 7 Days');
  const [format, setFormat]         = useState('CSV');
  const [downloading, setDownloading] = useState(false);
  const [downloaded,  setDownloaded]  = useState(false);

  function handleDownload() {
    setDownloading(true);
    setTimeout(() => { setDownloading(false); setDownloaded(true); setTimeout(() => setDownloaded(false), 2500); }, 1200);
  }

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <div style={s.topLeft}>
            <button style={s.backBtn} onClick={() => navigate(-1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <div>
              <p style={s.appLabel}>ACADEMIC CENTRALIZED APP</p>
              <h1 style={s.title}>Logs &amp; Reports</h1>
              <p style={s.subtitle}>Live Stream Audits &amp; Custom Exports</p>
            </div>
          </div>
          <div style={s.shieldIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
        </div>

        {/* Audit Stream */}
        <div style={s.card}>
          <p style={s.cardTitle}>Audit Stream</p>
          {AUDIT.map((a, i) => (
            <div key={i} style={{ ...s.auditRow, borderTopWidth: i === 0 ? 0 : 1 }}>
              <div style={s.auditInfo}>
                <p style={s.auditSystem}>{a.system}</p>
                <p style={s.auditAction}>{a.action}</p>
              </div>
              <span style={s.auditTime}>{a.time}</span>
            </div>
          ))}
        </div>

        {/* Custom Report Exporter */}
        <div style={s.card}>
          <p style={s.cardTitle}>Custom Report Exporter</p>

          <p style={s.fieldLabel}>DATA MODULE</p>
          <select style={s.select} value={dataModule} onChange={e => setDataModule(e.target.value)}>
            {DATA_MODULES.map(m => <option key={m}>{m}</option>)}
          </select>

          <p style={s.fieldLabel}>TIME FRAME</p>
          <select style={s.select} value={timeFrame} onChange={e => setTimeFrame(e.target.value)}>
            {TIME_FRAMES.map(t => <option key={t}>{t}</option>)}
          </select>

          <p style={s.fieldLabel}>EXPORT FORMAT</p>
          <div style={s.formatRow}>
            {['CSV', 'JSON', 'PDF'].map(f => (
              <button key={f} style={{ ...s.formatBtn, ...(format === f ? s.formatActive : {}) }} onClick={() => setFormat(f)}>{f}</button>
            ))}
          </div>

          <button style={{ ...s.downloadBtn, backgroundColor: downloaded ? '#16a34a' : '#2563eb' }} onClick={handleDownload} disabled={downloading}>
            {downloading ? 'Preparing...' : downloaded ? '✓ Downloaded' : 'Download Report'}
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
