import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import logo from '../../assets/logo.png';

const SERVICES = [
  { label: 'My classes',     sub: '6 enrolled',      bg: '#eff6ff', route: '/student/classes',
    icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg> },
  { label: 'My grades',      sub: 'Read-only',        bg: '#f0fdf4', route: '/student/grades',
    icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg> },
  { label: 'Class schedule', sub: 'View official',    bg: '#ecfeff', route: '/student/schedule',
    icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
  { label: 'Deadlines',      sub: '3 upcoming',       bg: '#fff7ed', route: '/student/deadlines',
    icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
  { label: 'Submissions',    sub: 'My coursework',    bg: '#f5f3ff', route: '/student/deadlines',
    icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg> },
  { label: 'Academic files', sub: 'View & download',  bg: '#f0fdf4', route: '/student/resources',
    icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg> },
  { label: 'Class spaces',   sub: 'My class spaces',  bg: '#fdf2f8', route: '/student/classes',
    icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#db2777" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg> },
  { label: 'Exam schedule',  sub: 'View official',    bg: '#fff7ed', route: '/student/schedule',
    icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
  { label: 'Announcements',  sub: 'Class updates',    bg: '#eff6ff', route: '/student/announcements',
    icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg> },
];

export default function StudentDashboard() {
  const navigate = useNavigate();

  const [subRole,     setSubRole]     = useState(localStorage.getItem('subRole')   || 'none');
  const [displayName, setDisplayName] = useState(() => {
    const fn = localStorage.getItem('firstName') || '';
    const ln = localStorage.getItem('lastName')  || '';
    return (fn + ' ' + ln).trim() || localStorage.getItem('name') || '';
  });
  const [userEmail,   setUserEmail]   = useState(localStorage.getItem('email')    || '');
  const [userId,      setUserId]      = useState(localStorage.getItem('username') || '');
  // enrolled = has been assigned a section by Admin (username not empty = registered properly)
  const [enrolled,    setEnrolled]    = useState(!!localStorage.getItem('username'));

  useEffect(() => {
    const email = localStorage.getItem('email');
    if (!email) return;
    fetch(`http://localhost:5286/api/Auto/users/me?email=${encodeURIComponent(email)}`)
      .then(r => r.ok ? r.json() : null)
      .then(user => {
        if (!user) return;
        if (user.firstName || user.lastName) {
          const full = `${user.firstName} ${user.lastName}`.trim();
          localStorage.setItem('firstName', user.firstName || '');
          localStorage.setItem('lastName',  user.lastName  || '');
          localStorage.setItem('name', full);
          setDisplayName(full);
        }
        if (user.email)    { localStorage.setItem('email',    user.email);    setUserEmail(user.email); }
        if (user.username) { localStorage.setItem('username', user.username); setUserId(user.username); setEnrolled(true); }
        if (user.subRole)  { localStorage.setItem('subRole',  user.subRole);  setSubRole(user.subRole); }
      }).catch(() => {});
  }, []);

  const isClass      = subRole === 'class' || subRole === 'dual';
  const isOrg        = subRole === 'org'   || subRole === 'dual';
  const hasLeadership = isClass || isOrg;

  const leadershipLabel =
    subRole === 'dual'  ? 'Dual leadership roles: Class President & Organization President' :
    subRole === 'class' ? 'Leadership roles: Class President' :
    subRole === 'org'   ? 'Leadership roles: Organization President' : null;

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>

        {/* ── Header ── */}
        <div style={s.topBar}>
          <div style={s.logoRow}>
            <img src={logo} alt="ACAPP" style={s.logo} />
            <p style={s.appName}>ACADEMIC{'\n'}CENTRALIZED APP</p>
          </div>
          <button style={s.bellBtn}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>
            </svg>
          </button>
        </div>
        <p style={s.subtitle}>Student · Your personal academic access</p>

        {/* ── Student identity card ── always shown ── */}
        <div style={s.idCard}>
          <div style={s.idAvatar}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
            </svg>
          </div>
          <div style={s.idInfo}>
            <p style={s.idRole}>
              {hasLeadership
                ? subRole === 'dual' ? 'Student · Class & Org President'
                : subRole === 'class' ? 'Student · Class President'
                : 'Student · Org President'
                : 'Student'}
            </p>
            {enrolled ? (
              <>
                <p style={s.idDetail}>BSIT · Section 1A</p>
                <p style={s.idDetail}>ID {userId}</p>
                <p style={s.idDetail}>{userEmail}</p>
              </>
            ) : (
              <>
                <p style={s.idDetail}>{userEmail}</p>
                <p style={s.idPending}>Pending section assignment</p>
              </>
            )}
          </div>
        </div>

        {/* ── Not-yet-enrolled notice ── */}
        {!enrolled && (
          <div style={s.pendingCard}>
            <div style={s.pendingIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
            <div>
              <p style={s.pendingTitle}>Awaiting enrollment</p>
              <p style={s.pendingText}>Your account is registered but you have not been assigned to a section yet. An administrator will enroll you. Check back soon.</p>
            </div>
          </div>
        )}

        {/* ── MY STUDENT SERVICES — only when enrolled ── */}
        {enrolled && (
          <>
            <p style={s.svcHeader}>MY STUDENT SERVICES</p>
            <div style={s.serviceGrid}>
              {SERVICES.map((item) => (
                <button key={item.label} style={s.svcCard} onClick={() => navigate(item.route)}>
                  <div style={{ ...s.svcIconWrap, backgroundColor: item.bg }}>
                    {item.icon}
                  </div>
                  <p style={s.svcLabel}>{item.label}</p>
                  <p style={s.svcSub}>{item.sub}</p>
                </button>
              ))}
            </div>
          </>
        )}

        {/* ── Leadership banner ── */}
        {enrolled && leadershipLabel && (
          <div style={s.leaderBanner}>
            <p style={s.leaderBannerText}>{leadershipLabel}</p>
          </div>
        )}

        {/* ── Class Management card ── */}
        {enrolled && isClass && (
          <button style={s.mgmtCard} onClick={() => navigate('/student/classes')}>
            <div style={s.mgmtIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <p style={s.mgmtTitle}>Class Management</p>
              <p style={s.mgmtSub}>Class President · Section 1A</p>
              <p style={s.mgmtLink}>View class tasks →</p>
            </div>
          </button>
        )}

        {/* ── Org Management card ── */}
        {enrolled && isOrg && (
          <button style={s.mgmtCard} onClick={() => navigate('/student/orgs')}>
            <div style={s.mgmtIcon}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <div style={{ flex: 1 }}>
              <p style={s.mgmtTitle}>{isClass ? 'My Organization' : 'Organization Management'}</p>
              <p style={s.mgmtSub}>{isClass ? 'Organization Member' : 'Organization President'}</p>
              <p style={s.mgmtLink}>{isClass ? 'Visit Organization' : 'Manage org tasks →'}</p>
            </div>
          </button>
        )}

        {/* ── Org Discovery ── */}
        {enrolled && hasLeadership && (
          <div style={s.discoverSection}>
            <p style={s.svcHeader}>ORGANIZATION DISCOVERY</p>
            <p style={s.discoverSub}>Students can apply; Admin reviews membership requests.</p>
            <div style={s.discoverCard}>
              <div style={s.discoverIcon}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
              </div>
              <div style={{ flex: 1 }}>
                <p style={s.mgmtTitle}>Discover organizations</p>
                <p style={s.mgmtSub}>Find your community</p>
                <button style={s.discoverLink} onClick={() => navigate('/student/orgs')}>Browse &amp; apply as member →</button>
              </div>
              <button style={s.openBtn} onClick={() => navigate('/student/orgs')}>Open</button>
            </div>
          </div>
        )}

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:            { backgroundColor: '#dff2f8', padding: '16px 16px 0' },
  topBar:          { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' },
  logoRow:         { display: 'flex', alignItems: 'center', gap: '12px' },
  logo:            { width: '54px', height: '54px', borderRadius: '50%', objectFit: 'contain' },
  appName:         { fontSize: '15px', fontWeight: '800', color: '#2563eb', lineHeight: '1.3', whiteSpace: 'pre-line', letterSpacing: '0.3px' },
  bellBtn:         { background: 'none', border: 'none', cursor: 'pointer', padding: '4px' },
  subtitle:        { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },

  /* identity card */
  idCard:          { backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', marginBottom: '14px', display: 'flex', gap: '14px', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  idAvatar:        { width: '52px', height: '52px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  idInfo:          { flex: 1 },
  idRole:          { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 3px' },
  idDetail:        { fontSize: '12px', color: '#6b7280', margin: '1px 0 0' },
  idPending:       { fontSize: '11px', color: '#ea580c', fontWeight: '600', margin: '4px 0 0' },

  /* pending enrollment notice */
  pendingCard:     { backgroundColor: '#fff7ed', border: '1.5px solid #fed7aa', borderRadius: '14px', padding: '14px 16px', marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' },
  pendingIcon:     { flexShrink: 0, marginTop: '2px' },
  pendingTitle:    { fontSize: '14px', fontWeight: '700', color: '#ea580c', margin: '0 0 4px' },
  pendingText:     { fontSize: '12px', color: '#92400e', margin: 0, lineHeight: '1.5' },

  /* services */
  svcHeader:       { fontSize: '11px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.6px', margin: '0 0 10px' },
  serviceGrid:     { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '14px' },
  svcCard:         { backgroundColor: '#fff', borderRadius: '14px', padding: '12px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', border: 'none', cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  svcIconWrap:     { width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  svcLabel:        { fontSize: '11px', fontWeight: '600', color: '#0f1419', margin: 0, textAlign: 'center', lineHeight: '1.3' },
  svcSub:          { fontSize: '10px', color: '#9ca3af', margin: 0, textAlign: 'center' },

  /* leadership */
  leaderBanner:    { backgroundColor: '#eff6ff', borderRadius: '10px', padding: '10px 14px', marginBottom: '10px' },
  leaderBannerText:{ fontSize: '12px', fontWeight: '700', color: '#2563eb', margin: 0 },
  mgmtCard:        { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', marginBottom: '10px', display: 'flex', gap: '14px', alignItems: 'center', border: 'none', cursor: 'pointer', textAlign: 'left', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  mgmtIcon:        { width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  mgmtTitle:       { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  mgmtSub:         { fontSize: '12px', color: '#6b7280', margin: '0 0 4px' },
  mgmtLink:        { fontSize: '12px', fontWeight: '700', color: '#2563eb', margin: 0 },

  /* org discovery */
  discoverSection: { marginBottom: '10px' },
  discoverSub:     { fontSize: '12px', color: '#6b7280', margin: '0 0 10px' },
  discoverCard:    { backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', display: 'flex', gap: '14px', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  discoverIcon:    { width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  discoverLink:    { background: 'none', border: 'none', fontSize: '12px', fontWeight: '700', color: '#2563eb', cursor: 'pointer', padding: 0 },
  openBtn:         { backgroundColor: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '20px', padding: '7px 18px', fontSize: '13px', fontWeight: '600', color: '#0f1419', cursor: 'pointer', flexShrink: 0 },
};
