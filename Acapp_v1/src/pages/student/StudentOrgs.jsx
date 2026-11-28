import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';

const MY_ORGS_INIT = [
  { name: 'FSTLP', full: 'Future Software & Technology Leaders Program', role: 'Member', members: 42, color: '#eff6ff', accent: '#2563eb' },
];

const DISCOVER_INIT = [
  { name: 'CCS Society',        full: 'College of Computing Science Society', members: 120, open: true,  color: '#f0fdf4', accent: '#16a34a' },
  { name: 'IEEE Student Branch', full: 'IEEE BSIT Student Branch',            members: 65,  open: true,  color: '#fff7ed', accent: '#ea580c' },
  { name: 'Robotics Club',       full: 'ACAPP Robotics & Innovation Club',    members: 38,  open: false, color: '#fdf2f8', accent: '#db2777' },
];

export default function StudentOrgs() {
  const navigate = useNavigate();
  const [tab, setTab]           = useState('My Orgs');
  const [myOrgs, setMyOrgs]     = useState(MY_ORGS_INIT);
  const [discover, setDiscover] = useState(DISCOVER_INIT);
  const [toast, setToast]       = useState('');

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  function handleJoin(org) {
    setMyOrgs(prev => [...prev, { ...org, role: 'Pending' }]);
    setDiscover(prev => prev.map(o => o.name === org.name ? { ...o, open: false } : o));
    showToast(`Application submitted to ${org.name}! Pending Admin review.`);
    setTab('My Orgs');
  }

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={{ ...s.page, position: 'relative' }}>

        {/* Toast */}
        {toast !== '' && <div style={s.toast}><p style={s.toastText}>{toast}</p></div>}

        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h1 style={s.title}>Organizations</h1>
        </div>
        <p style={s.subtitle}>Student · BSIT · Section 1A</p>

        {/* Tabs */}
        <div style={s.tabs}>
          {['My Orgs', 'Discover'].map((t) => (
            <button key={t} style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        {/* My Orgs */}
        {tab === 'My Orgs' && (
          <div style={s.list}>
            {myOrgs.map((o, i) => (
              <div key={i} style={{ ...s.card, backgroundColor: o.color, borderLeft: `4px solid ${o.accent}` }}>
                <div style={s.orgRow}>
                  <div style={{ ...s.orgIcon, backgroundColor: o.accent }}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                      <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
                    </svg>
                  </div>
                  <div style={s.orgInfo}>
                    <p style={s.orgName}>{o.name}</p>
                    <p style={s.orgFull}>{o.full}</p>
                    <div style={s.orgMeta}>
                      <span style={{ ...s.roleBadge, color: o.role === 'Pending' ? '#ea580c' : o.accent, backgroundColor: '#fff' }}>{o.role}</span>
                      <span style={s.membersText}>{o.members} members</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
            <p style={s.discoverHint}>Looking for more? Check the Discover tab.</p>
          </div>
        )}

        {/* Discover */}
        {tab === 'Discover' && (
          <div style={s.list}>
            {discover.map((o, i) => {
              const alreadyJoined = myOrgs.some(m => m.name === o.name);
              return (
                <div key={i} style={{ ...s.card, borderLeft: `4px solid ${o.accent}`, backgroundColor: o.color }}>
                  <div style={s.orgRow}>
                    <div style={{ ...s.orgIcon, backgroundColor: o.accent }}>
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/>
                      </svg>
                    </div>
                    <div style={s.orgInfo}>
                      <p style={s.orgName}>{o.name}</p>
                      <p style={s.orgFull}>{o.full}</p>
                      <div style={s.orgMeta}>
                        <span style={{ ...s.roleBadge, color: alreadyJoined ? '#ea580c' : o.open ? '#16a34a' : '#6b7280', backgroundColor: '#fff' }}>
                          {alreadyJoined ? 'Applied' : o.open ? 'Open' : 'Closed'}
                        </span>
                        <span style={s.membersText}>{o.members} members</span>
                      </div>
                    </div>
                    {o.open && !alreadyJoined && (
                      <button
                        style={{ ...s.joinBtn, borderColor: o.accent, color: o.accent }}
                        onClick={() => handleJoin(o)}
                      >
                        Join
                      </button>
                    )}
                    {alreadyJoined && (
                      <span style={{ ...s.joinBtn, borderColor: '#16a34a', color: '#16a34a', cursor: 'default' }}>✓</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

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
  tabs: { display: 'flex', gap: '0', marginBottom: '14px', backgroundColor: '#e5e7eb', borderRadius: '10px', padding: '3px' },
  tab: { flex: 1, padding: '9px', borderRadius: '8px', border: 'none', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: 'transparent', cursor: 'pointer' },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', fontWeight: '700' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  card: { borderRadius: '14px', padding: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  orgRow: { display: 'flex', gap: '12px', alignItems: 'center' },
  orgIcon: { width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  orgInfo: { flex: 1 },
  orgName: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  orgFull: { fontSize: '11px', color: '#6b7280', margin: '0 0 6px' },
  orgMeta: { display: 'flex', gap: '8px', alignItems: 'center' },
  roleBadge: { fontSize: '11px', fontWeight: '700', padding: '2px 8px', borderRadius: '20px' },
  membersText: { fontSize: '11px', color: '#9ca3af' },
  joinBtn: { background: 'none', border: '1.5px solid', borderRadius: '20px', padding: '6px 14px', fontSize: '12px', fontWeight: '700', cursor: 'pointer', flexShrink: 0 },
  discoverHint: { textAlign: 'center', fontSize: '12px', color: '#9ca3af', marginTop: '4px' },
  toast: { position: 'absolute', top: '12px', left: '16px', right: '16px', backgroundColor: '#1e3a8a', borderRadius: '10px', padding: '12px 16px', zIndex: 99 },
  toastText: { fontSize: '13px', color: '#fff', fontWeight: '600', margin: 0, textAlign: 'center' },
};
