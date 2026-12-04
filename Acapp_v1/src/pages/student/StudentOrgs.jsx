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
      <div style={s.page} className="student-workspace-page">

        {/* Toast */}
        {toast !== '' && (
          <div style={s.toast}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
            <p style={s.toastText}>{toast}</p>
          </div>
        )}

        {/* Full-Width Hero */}
        <div style={s.heroHeader} className="student-workspace-hero">
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button className="uniform-btn" style={s.backOnHero} onClick={() => navigate(-1)} aria-label="Go back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={s.heroEyebrow}>Student Life</p>
            <h1 style={s.heroTitle}>Organizations</h1>
            <p style={s.heroSub}>Student · BSIT · Section 1A</p>
          </div>
        </div>

        <div style={s.content}>
          
          {/* Filter Tabs */}
          <div style={s.tabs}>
            {['My Orgs', 'Discover'].map((t) => (
              <button 
                key={t} 
                className="uniform-btn"
                style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} 
                onClick={() => setTab(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {/* My Orgs Tab */}
          {tab === 'My Orgs' && (
            <div className="animate-fade-in" style={s.list}>
              {myOrgs.map((o, i) => (
                <div key={i} className="uniform-card" style={{ ...s.card, borderLeft: `4px solid ${o.accent}`, backgroundColor: o.color }}>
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

          {/* Discover Tab */}
          {tab === 'Discover' && (
            <div className="animate-fade-in" style={s.list}>
              {discover.map((o, i) => {
                const alreadyJoined = myOrgs.some(m => m.name === o.name);
                return (
                  <div key={i} className="uniform-card" style={{ ...s.card, borderLeft: `4px solid ${o.accent}`, backgroundColor: o.color }}>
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
                          className="uniform-btn"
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

        </div>
      </div>
    </PhoneShell>
  );
}

/* ─────────── STYLES ─────────── */
const s = {
  page: { backgroundColor: '#f4fafd', minHeight: '100vh', paddingBottom: 24 },
  content: { padding: '0 32px', width: '100%', boxSizing: 'border-box' },

  /* HERO */
  heroHeader: { position: 'relative', padding: '32px', background: 'linear-gradient(135deg, #dff2f8 0%, #c7eaf3 55%, #b3e2ef 100%)', borderBottomLeftRadius: 26, borderBottomRightRadius: 26, overflow: 'hidden', marginBottom: 24 },
  heroBlobA: { position: 'absolute', width: 250, height: 250, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.22) 0%, rgba(6,182,212,0) 70%)', top: -70, right: -50 },
  heroBlobB: { position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,0.18) 0%, rgba(37,99,235,0) 70%)', bottom: -60, left: -30 },
  backOnHero: { width: 36, height: 36, borderRadius: 12, border: 'none', background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginBottom: 16, position: 'relative', zIndex: 1, boxShadow: '0 2px 6px rgba(15,20,25,0.08)' },
  heroEyebrow: { fontSize: 11, fontWeight: 700, letterSpacing: 1.2, color: '#0891b2', textTransform: 'uppercase', margin: '0 0 4px' },
  heroTitle: { fontSize: 26, fontWeight: 800, color: '#0f1419', margin: '0 0 4px', letterSpacing: -0.5 },
  heroSub: { fontSize: 13, color: '#4b5563', margin: 0, fontWeight: 500 },

  /* TABS */
  tabs: { display: 'flex', gap: 8, marginBottom: 20, backgroundColor: '#e2e8f0', borderRadius: 12, padding: 4 },
  tab: { flex: 1, padding: '12px', borderRadius: 8, border: 'none', fontSize: 13, fontWeight: 600, color: '#64748b', backgroundColor: 'transparent', cursor: 'pointer', textAlign: 'center' },
  tabActive: { backgroundColor: '#fff', color: '#2563eb', fontWeight: 700, boxShadow: '0 2px 8px rgba(15,20,25,0.08)' },

  /* LIST & CARDS */
  list: { display: 'flex', flexDirection: 'column', gap: 12 },
  card: { borderRadius: 16, padding: '20px', boxShadow: '0 4px 16px rgba(15,20,25,0.06)', borderLeft: '4px solid transparent' },
  orgRow: { display: 'flex', gap: 16, alignItems: 'center' },
  orgIcon: { width: 48, height: 48, borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, boxShadow: '0 4px 10px rgba(15,20,25,0.1)' },
  orgInfo: { flex: 1, minWidth: 0 },
  orgName: { fontSize: 15, fontWeight: 700, color: '#0f1419', margin: '0 0 2px' },
  orgFull: { fontSize: 12, color: '#6b7280', margin: '0 0 8px' },
  orgMeta: { display: 'flex', gap: 10, alignItems: 'center' },
  roleBadge: { fontSize: 11, fontWeight: 700, padding: '3px 10px', borderRadius: 20, textTransform: 'capitalize' },
  membersText: { fontSize: 12, color: '#64748b', fontWeight: 500 },
  joinBtn: { background: 'none', border: '1.5px solid', borderRadius: 20, padding: '8px 18px', fontSize: 13, fontWeight: 700, cursor: 'pointer', flexShrink: 0, backgroundColor: '#fff' },
  discoverHint: { textAlign: 'center', fontSize: 13, color: '#9ca3af', marginTop: 8 },

  /* TOAST */
  toast: { position: 'fixed', top: 24, left: '50%', transform: 'translateX(-50%)', backgroundColor: '#0f1419', borderRadius: 30, padding: '10px 20px', zIndex: 999, display: 'flex', alignItems: 'center', gap: 8, boxShadow: '0 8px 24px rgba(15,20,25,0.25)', animation: 'pageFadeIn 0.3s ease-out both' },
  toastText: { fontSize: 13, color: '#fff', fontWeight: 600, margin: 0 },
};