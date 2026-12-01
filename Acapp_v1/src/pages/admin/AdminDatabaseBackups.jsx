import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { useConfirm } from '../../components/useConfirm';

const BACKUPS = [
  { name: 'Weekly_Complete_Backup.sql', size: '235 MB', date: 'Sep 15, 2026', type: 'Scheduled' },
  { name: 'Pre_Update_Draft_Backup.sql', size: '112 MB', date: 'Sep 12, 2026', type: 'Manual' },
  { name: 'System_AutoBackup_cs.sql',   size: '94 MB',  date: 'Sep 11, 2026', type: 'Scheduled' },
];

const typeBg    = { Scheduled: '#eff6ff', Manual: '#f3f4f6' };
const typeColor = { Scheduled: '#2563eb', Manual: '#6b7280' };

function AdminDatabaseBackups() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [cmdToast, setCmdToast] = useState('');

  async function runCmd(label) {
    if (label === 'Restore\nDatabase') {
      const confirmed = await confirm({
        title: 'Restore database?',
        message: 'Existing transactional data will be overwritten. Do you want to continue?',
        confirmLabel: 'Restore database',
        confirmVariant: 'danger',
      });
      if (!confirmed) return;
    }
    const messages = {
      'Create\nBackup':    '✅ Backup created successfully.',
      'Manage\nStorage':   '📁 Storage manager opened.',
      'Restore\nDatabase': '⚠️ Restore initiated. This may take a few minutes.',
    };
    setCmdToast(messages[label] || 'Command executed.');
    setTimeout(() => setCmdToast(''), 3000);
  }

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page} className="admin-page admin-database-page">
        {cmdToast !== '' && (
          <div style={s.toast}><p style={s.toastText}>{cmdToast}</p></div>
        )}
        {/* Header */}
        <div style={s.topBar} className="admin-page-header">
          <div style={s.topLeft}>
            <button style={s.backBtn} onClick={() => navigate(-1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <div>
              <p style={s.appLabel}>ACADEMIC CENTRALIZED APP</p>
              <h1 style={s.title}>Database &amp; Backups</h1>
              <p style={s.subtitle}>Secure Restores &amp; System Backups</p>
            </div>
          </div>
          <div style={s.shieldIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
        </div>

        {/* Quick Commands */}
        <div className="admin-page-card" style={s.card}>
          <p style={s.cardTitle}>Quick Commands</p>
          <div style={s.cmdGrid}>
            {[
              { label: 'Create\nBackup', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg> },
              { label: 'Manage\nStorage', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg> },
              { label: 'Restore\nDatabase', icon: <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg> },
            ].map((cmd, i) => (
              <button key={i} style={s.cmdBtn} onClick={() => runCmd(cmd.label)}>
                {cmd.icon}
                <span style={s.cmdLabel}>{cmd.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Stored Backups */}
        <div className="admin-page-card" style={s.card}>
          <p style={s.cardTitle}>Stored Database Images</p>
          {BACKUPS.map((b, i) => (
            <div key={i} style={{ ...s.backupRow, borderTopWidth: i === 0 ? 0 : 1 }}>
              <div style={s.dbIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M21 12c0 1.66-4 3-9 3s-9-1.34-9-3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/>
                </svg>
              </div>
              <div style={s.backupInfo}>
                <p style={s.backupName}>{b.name}</p>
                <p style={s.backupMeta}>Size: {b.size} · Date: {b.date}</p>
              </div>
              <span style={{ ...s.typeBadge, color: typeColor[b.type], backgroundColor: typeBg[b.type] }}>{b.type}</span>
            </div>
          ))}
        </div>

        {/* Disaster Recovery Note */}
        <div className="admin-page-warning" style={s.warningCard}>
          <div style={s.warnRow}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
              <line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>
            </svg>
            <p style={s.warnTitle}>Disaster Recovery Note</p>
          </div>
          <p style={s.warnText}>Restoring any backup will overwrite existing transactional tables immediately. Ensure you perform a manual configuration dump first.</p>
        </div>

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%', position: 'relative' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' },
  topLeft: { display: 'flex', gap: '8px', alignItems: 'flex-start' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px 4px 0 0', marginTop: '14px', display: 'flex' },
  appLabel: { fontSize: '10px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.4px', margin: '0 0 2px' },
  title: { fontSize: '20px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle: { fontSize: '11px', color: '#6b7280', margin: 0 },
  shieldIcon: { backgroundColor: '#eff6ff', borderRadius: '50%', width: '48px', height: '48px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 12px' },
  cmdGrid: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '8px' },
  cmdBtn: { backgroundColor: '#f9fafb', border: '1px solid #e5e7eb', borderRadius: '12px', padding: '14px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', cursor: 'pointer' },
  cmdLabel: { fontSize: '11px', fontWeight: '600', color: '#2563eb', textAlign: 'center', whiteSpace: 'pre-line' },
  backupRow: { display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '12px', paddingBottom: '12px', borderTop: '1px solid #f3f4f6' },
  dbIcon: { flexShrink: 0 },
  backupInfo: { flex: 1, minWidth: 0 },
  backupName: { fontSize: '12px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  backupMeta: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  typeBadge: { fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '20px', flexShrink: 0 },
  warningCard: { backgroundColor: '#fff7ed', border: '1.5px solid #fed7aa', borderRadius: '14px', padding: '14px', marginBottom: '12px' },
  warnRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' },
  warnTitle: { fontSize: '14px', fontWeight: '700', color: '#ea580c', margin: 0 },
  warnText: { fontSize: '12px', color: '#92400e', margin: 0, lineHeight: '1.5' },
  toast: { position: 'absolute', top: '12px', left: '16px', right: '16px', backgroundColor: '#1e3a8a', borderRadius: '10px', padding: '12px 16px', zIndex: 99 },
  toastText: { fontSize: '13px', color: '#fff', fontWeight: '600', margin: 0, textAlign: 'center' },
};

export default AdminDatabaseBackups;
