import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';

function Toggle({ on, onToggle }) {
  return (
    <button onClick={onToggle} style={{ ...tog.wrap, backgroundColor: on ? '#2563eb' : '#d1d5db' }}>
      <div style={{ ...tog.thumb, transform: on ? 'translateX(20px)' : 'translateX(2px)' }} />
    </button>
  );
}
const tog = {
  wrap: { width: '44px', height: '24px', borderRadius: '12px', border: 'none', cursor: 'pointer', position: 'relative', flexShrink: 0, transition: 'background 0.2s' },
  thumb: { position: 'absolute', top: '2px', width: '20px', height: '20px', borderRadius: '50%', backgroundColor: '#fff', transition: 'transform 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.2)' },
};

function AdminSettings() {
  const navigate = useNavigate();
  const [institution, setInstitution] = useState('State Academic University');
  const [contactEmail, setContactEmail] = useState('admin@academic.edu');
  const [domainUrl, setDomainUrl] = useState('https://portal.academic.edu');
  const [mfa, setMfa] = useState(true);
  const [maintenance, setMaintenance] = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);
  const [lockout, setLockout] = useState('5 Attempts (Temporary Lockout)');
  const [saved, setSaved] = useState(false);

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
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
              <h1 style={s.title}>Settings &amp; Config</h1>
              <p style={s.subtitle}>App-wide Parameters &amp; General Info</p>
            </div>
          </div>
          <div style={s.shieldIcon}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
        </div>

        {/* General Settings */}
        <div style={s.card}>
          <p style={s.cardTitle}>General Settings</p>
          {[
            { label: 'INSTITUTION NAME', val: institution, set: setInstitution, placeholder: 'e.g. State Academic University' },
            { label: 'CONTACT EMAIL',    val: contactEmail, set: setContactEmail, placeholder: 'e.g. admin@academic.edu' },
            { label: 'SYSTEM DOMAIN URL', val: domainUrl,  set: setDomainUrl,   placeholder: 'e.g. https://portal.academic.edu' },
          ].map((f, i) => (
            <div key={i} style={s.field}>
              <p style={s.fieldLabel}>{f.label}</p>
              <input style={s.input} value={f.val} placeholder={f.placeholder} onChange={e => f.set(e.target.value)} />
            </div>
          ))}
          <button style={{ ...s.saveBtn, backgroundColor: saved ? '#16a34a' : '#2563eb' }} onClick={handleSave}>
            {saved ? '✓ Saved' : 'Save Changes'}
          </button>
        </div>

        {/* Security Configuration */}
        <div style={s.card}>
          <p style={s.cardTitle}>Security Configuration</p>

          {[
            { label: 'Enforce Multi-Factor Auth (MFA)', sub: 'Require MFA for all Admin and Faculty profiles', val: mfa, set: setMfa },
            { label: 'Maintenance Window', sub: 'Put database & app portal into offline status', val: maintenance, set: setMaintenance },
            { label: 'Database Automatic Backups', sub: 'Back up database systems automatically every 24 hours', val: autoBackup, set: setAutoBackup },
          ].map((item, i) => (
            <div key={i} style={{ ...s.toggleRow, borderTopWidth: i === 0 ? 0 : 1 }}>
              <div style={s.toggleInfo}>
                <p style={s.toggleLabel}>{item.label}</p>
                <p style={s.toggleSub}>{item.sub}</p>
              </div>
              <Toggle on={item.val} onToggle={() => item.set(v => !v)} />
            </div>
          ))}

          <p style={s.fieldLabel}>MAX LOGIN ATTEMPTS LOCKOUT</p>
          <select style={s.select} value={lockout} onChange={e => setLockout(e.target.value)}>
            <option>3 Attempts (Temporary Lockout)</option>
            <option>5 Attempts (Temporary Lockout)</option>
            <option>10 Attempts (Temporary Lockout)</option>
            <option>Unlimited</option>
          </select>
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
  cardTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 14px' },
  field: { marginBottom: '10px' },
  fieldLabel: { fontSize: '10px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '8px 0 6px' },
  input: { width: '100%', padding: '12px 14px', fontSize: '13px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box' },
  saveBtn: { width: '100%', color: '#fff', border: 'none', borderRadius: '10px', padding: '13px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginTop: '8px', transition: 'background 0.3s' },
  toggleRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', paddingBottom: '12px', borderTop: '1px solid #f3f4f6', gap: '12px' },
  toggleInfo: { flex: 1 },
  toggleLabel: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  toggleSub: { fontSize: '11px', color: '#6b7280', margin: 0, lineHeight: '1.4' },
  select: { width: '100%', padding: '12px 14px', fontSize: '13px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', cursor: 'pointer' },
};

export default AdminSettings;
