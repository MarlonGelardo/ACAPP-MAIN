import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';

const quickActions = [
  { label: 'Messages', color: '#2563eb', bg: '#eff6ff', route: '/student/inbox', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg> },
  { label: 'Grades', color: '#16a34a', bg: '#f0fdf4', route: '/student/grades', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg> },
  { label: 'Deadlines', color: '#ea580c', bg: '#fff7ed', route: '/student/deadlines', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
  { label: 'Classes', color: '#7c3aed', bg: '#f5f3ff', route: '/student/classes', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg> },
  { label: 'Schedule', color: '#0891b2', bg: '#ecfeff', route: '/student/schedule', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg> },
  { label: 'Resources', color: '#db2777', bg: '#fdf2f8', route: '/student/resources', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#db2777" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> },
  { label: 'Orgs', color: '#16a34a', bg: '#f0fdf4', route: '/student/orgs', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg> },
  { label: 'Pulse', color: '#dc2626', bg: '#fef2f2', route: '/student/pulse', icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> },
];

const stats = [
  { label: 'My Classes', value: '4', color: '#2563eb', route: '/student/classes', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg> },
  { label: 'Announcements', value: '3', color: '#16a34a', route: '/student/announcements', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg> },
  { label: 'Deadlines', value: '5', color: '#dc2626', route: '/student/deadlines', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
  { label: 'Messages', value: '2', color: '#ea580c', route: '/student/inbox', icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/></svg> },
];

function StudentDashboard() {
  const navigate = useNavigate();
  const name     = localStorage.getItem('name') || 'Student';
  const subRole  = localStorage.getItem('subRole') || 'none';
  const h = new Date().getHours();
  const greeting = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';

  const [search, setSearch]     = useState('');
  const [showNotif, setShowNotif] = useState(false);

  const isClass = subRole === 'class' || subRole === 'dual';
  const isOrg   = subRole === 'org'   || subRole === 'dual';
  const isDual  = subRole === 'dual';

  const leadershipLabel =
    isDual  ? 'Dual leadership roles: Class President & Organization President' :
    isClass ? 'Leadership roles: Class President' :
    isOrg   ? 'Leadership roles: Organization President' : null;

  const profileLabel =
    isDual  ? 'Student- DUAL LEADERSHIP ROLES' :
    isClass ? 'Student- PRESIDENT' :
    isOrg   ? 'Student- PRESIDENT' : null;

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>

        {/* ── Top bar ── */}
        <div style={s.topBar}>
          <div>
            <h1 style={s.title}>Dashboard</h1>
            <p style={s.greeting}>{greeting}, {name}</p>
          </div>
          <div style={{ position: 'relative' }}>
            <button style={s.bellBtn} onClick={() => setShowNotif(v => !v)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 01-3.46 0"/>
              </svg>
              {/* unread dot */}
              <span style={s.bellDot} />
            </button>
            {showNotif && (
              <div style={s.notifDropdown}>
                <p style={s.notifTitle}>Notifications</p>
                {[
                  { text: 'Class Suspension on Nov 15', time: '2h ago', dot: '#f97316' },
                  { text: 'ERP Worksheet #2 is due soon', time: '5h ago', dot: '#2563eb' },
                  { text: 'Midterm schedule released', time: 'Yesterday', dot: '#2563eb' },
                ].map((n, i) => (
                  <div key={i} style={s.notifItem}>
                    <div style={{ ...s.notifDot, backgroundColor: n.dot }} />
                    <div>
                      <p style={s.notifText}>{n.text}</p>
                      <p style={s.notifTime}>{n.time}</p>
                    </div>
                  </div>
                ))}
                <button style={s.notifClose} onClick={() => setShowNotif(false)}>Dismiss all</button>
              </div>
            )}
          </div>
        </div>

        {/* ── Leadership profile card (only when has leadership role) ── */}
        {leadershipLabel && (
          <div style={s.profileCard}>
            <div style={s.profileAvatar}>
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <div>
              <p style={s.profileLabel}>{profileLabel}</p>
              <p style={s.profileSub}>BSIT · Section 1A</p>
              <p style={s.profileSub}>ID 2026-0148</p>
              <p style={s.profileSub}>luigie.delosreyes@academic.edu</p>
            </div>
          </div>
        )}

        {/* ── Search ── */}
        <div style={s.search}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="text"
            placeholder="Search classes, announcements, grades"
            style={s.searchInput}
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          {search !== '' && (
            <button style={s.searchClear} onClick={() => setSearch('')}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          )}
        </div>

        {/* Search results */}
        {search.trim() !== '' && (
          <div style={{ marginBottom: '14px' }}>
            {quickActions
              .filter(a => a.label.toLowerCase().includes(search.toLowerCase()))
              .map((a, i) => (
                <button key={i} style={s.searchResult} onClick={() => { navigate(a.route); setSearch(''); }}>
                  <span style={{ ...s.searchResultDot, backgroundColor: a.bg }}>
                    {a.icon}
                  </span>
                  <span style={{ fontSize: '13px', color: '#0f1419', fontWeight: '500' }}>{a.label}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              ))
            }
            {quickActions.filter(a => a.label.toLowerCase().includes(search.toLowerCase())).length === 0 && (
              <p style={{ fontSize: '13px', color: '#9ca3af', textAlign: 'center', padding: '10px 0' }}>No results for "{search}"</p>
            )}
          </div>
        )}

        {/* ── MY STUDENT SERVICES section header ── */}
        {leadershipLabel && <p style={s.svcHeader}>MY STUDENT SERVICES</p>}

        {/* ── Stats grid ── */}
        <div style={s.grid}>
          {stats.map((st) => (
            <button key={st.label} style={s.statCard} onClick={() => navigate(st.route)}>
              <div style={s.statIcon}>{st.icon}</div>
              <p style={s.statLabel}>{st.label}</p>
              <p style={{ ...s.statValue, color: st.color }}>{st.value}</p>
            </button>
          ))}
        </div>

        {/* ── Today's Schedule (standard view only) ── */}
        {!leadershipLabel && (
          <div style={s.section}>
            <div style={s.sectionRow}>
              <span style={s.sectionTitle}>Today&apos;s Schedule</span>
              <button style={s.viewAll} onClick={() => navigate('/student/schedule')}>View All</button>
            </div>
            <div style={s.card}>
              {[
                { code: 'CS304 - Systems Architecture', time: '09:00 AM - 11:00 AM | Room 402' },
                { code: 'PC316 - System Design',        time: '01:00 PM - 03:00 PM | Room 505' },
                { code: 'CS201 - Data Structures',      time: '03:30 PM - 05:00 PM | Lab 2' },
              ].map((sc, i) => (
                <div key={i} style={{ ...s.schedItem, borderTopWidth: i === 0 ? 0 : 1 }}>
                  <p style={s.schedCode}>{sc.code}</p>
                  <p style={s.schedTime}>{sc.time}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Recent Announcements (standard view only) ── */}
        {!leadershipLabel && (
          <div style={s.section}>
            <div style={s.sectionRow}>
              <span style={s.sectionTitle}>Recent Announcements</span>
              <button style={s.viewAll} onClick={() => navigate('/student/announcements')}>View All</button>
            </div>
            <div style={{ ...s.card, borderLeft: '4px solid #f97316', backgroundColor: '#fff7ed' }}>
              <div style={s.annRow}>
                <p style={s.annTitle}>Class Suspension (Nov 15)</p>
                <span style={s.alertBadge}>ALERT</span>
              </div>
              <p style={s.annBody}>General assembly and faculty sync scheduled for university development.</p>
            </div>
          </div>
        )}

        {/* ── Leadership banner ── */}
        {leadershipLabel && (
          <div style={s.leaderBanner}>
            <p style={s.leaderBannerText}>{leadershipLabel}</p>
          </div>
        )}

        {/* ── Class Management card ── */}
        {isClass && (
          <div style={s.leaderCard}>
            <div style={s.leaderIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <div>
              <p style={s.leaderCardTitle}>Class Management</p>
              <p style={s.leaderCardSub}>Class President · Section 1A</p>
              <button style={s.leaderLink} onClick={() => navigate('/student/classes')}>View class tasks →</button>
            </div>
          </div>
        )}

        {/* ── Organization Management card ── */}
        {isOrg && (
          <div style={s.leaderCard}>
            <div style={s.leaderIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
              </svg>
            </div>
            <div>
              <p style={s.leaderCardTitle}>Organization Management</p>
              <p style={s.leaderCardSub}>Organization President</p>
              <button style={s.leaderLink} onClick={() => navigate('/student/orgs')}>Manage org tasks →</button>
            </div>
          </div>
        )}

        {/* ── Organization Discovery ── */}
        {leadershipLabel && (
          <div style={s.section}>
            <p style={s.svcHeader}>ORGANIZATION DISCOVERY</p>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 10px' }}>Students can apply; Admin reviews membership requests.</p>
            <div style={s.discoverCard}>
              <div style={s.discoverIcon}>
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/>
                </svg>
              </div>
              <div style={{ flex: 1 }}>
                <p style={s.leaderCardTitle}>Discover organizations</p>
                <p style={s.leaderCardSub}>Find your community</p>
                <button style={s.leaderLink} onClick={() => navigate('/student/orgs')}>Browse &amp; apply as member →</button>
              </div>
              <button style={s.openBtn} onClick={() => navigate('/student/orgs')}>Open</button>
            </div>
          </div>
        )}

        {/* ── Quick actions (standard only) ── */}
        {!leadershipLabel && (
          <div style={s.section}>
            <p style={s.sectionTitle}>Student Quick Actions</p>
            <div style={s.quickGrid}>
              {quickActions.map((a) => (
                <button key={a.label} style={{ ...s.quickBtn, backgroundColor: a.bg }} onClick={() => navigate(a.route)}>
                  {a.icon}
                  <span style={{ ...s.quickLabel, color: a.color }}>{a.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' },
  title: { fontSize: '24px', fontWeight: '700', color: '#0f1419', margin: 0 },
  greeting: { fontSize: '12px', color: '#6b7280', marginTop: '2px' },
  bellBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', position: 'relative' },
  bellDot: { position: 'absolute', top: '4px', right: '4px', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444', border: '1.5px solid #dff2f8' },
  notifDropdown: { position: 'absolute', top: 'calc(100% + 6px)', right: 0, width: '240px', backgroundColor: '#fff', borderRadius: '14px', boxShadow: '0 8px 24px rgba(0,0,0,0.14)', zIndex: 20, overflow: 'hidden' },
  notifTitle: { fontSize: '12px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', padding: '12px 14px 6px', margin: 0 },
  notifItem: { display: 'flex', gap: '10px', alignItems: 'flex-start', padding: '8px 14px', borderTop: '1px solid #f3f4f6' },
  notifDot: { width: '8px', height: '8px', borderRadius: '50%', marginTop: '4px', flexShrink: 0 },
  notifText: { fontSize: '12px', color: '#0f1419', margin: '0 0 2px', lineHeight: '1.4' },
  notifTime: { fontSize: '10px', color: '#9ca3af', margin: 0 },
  notifClose: { width: '100%', background: 'none', border: 'none', borderTop: '1px solid #f3f4f6', padding: '10px 14px', fontSize: '12px', fontWeight: '600', color: '#2563eb', cursor: 'pointer', textAlign: 'center' },
  searchClear: { background: 'none', border: 'none', cursor: 'pointer', padding: '2px', display: 'flex', alignItems: 'center' },
  searchResult: { width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', backgroundColor: '#fff', borderRadius: '10px', border: 'none', cursor: 'pointer', textAlign: 'left', marginBottom: '4px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' },
  searchResultDot: { width: '32px', height: '32px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  profileCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '14px', display: 'flex', gap: '12px', alignItems: 'flex-start', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  profileAvatar: { width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  profileLabel: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  profileSub: { fontSize: '11px', color: '#6b7280', margin: '1px 0 0' },
  svcHeader: { fontSize: '11px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.6px', margin: '0 0 10px' },
  search: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '11px 14px', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput: { border: 'none', outline: 'none', fontSize: '13px', color: '#9ca3af', flex: 1, background: 'transparent' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px', marginBottom: '16px' },
  statCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '10px', textAlign: 'left', border: 'none', cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statIcon: { marginBottom: '4px' },
  statLabel: { fontSize: '11px', color: '#6b7280', margin: '0 0 2px' },
  statValue: { fontSize: '11px', color: '#6b7280', margin: 0 },
  section: { marginBottom: '14px' },
  sectionRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419' },
  viewAll: { background: 'none', border: 'none', fontSize: '12px', color: '#2563eb', fontWeight: '600', cursor: 'pointer' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  schedItem: { borderTop: '1px solid #f3f4f6', paddingTop: '8px', paddingBottom: '8px' },
  schedCode: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  schedTime: { fontSize: '12px', color: '#6b7280', margin: 0 },
  annRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' },
  annTitle: { fontSize: '13px', fontWeight: '700', color: '#ea580c', margin: 0 },
  alertBadge: { backgroundColor: '#f97316', color: '#fff', fontSize: '10px', fontWeight: '700', padding: '3px 8px', borderRadius: '6px' },
  annBody: { fontSize: '12px', color: '#4b5563', margin: 0 },
  leaderBanner: { backgroundColor: '#eff6ff', borderRadius: '10px', padding: '10px 14px', marginBottom: '12px' },
  leaderBannerText: { fontSize: '12px', fontWeight: '700', color: '#2563eb', margin: 0 },
  leaderCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '10px', display: 'flex', gap: '12px', alignItems: 'flex-start', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  leaderIcon: { width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  leaderCardTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  leaderCardSub: { fontSize: '12px', color: '#6b7280', margin: '0 0 4px' },
  leaderLink: { background: 'none', border: 'none', fontSize: '12px', fontWeight: '700', color: '#2563eb', cursor: 'pointer', padding: 0 },
  discoverCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', display: 'flex', gap: '12px', alignItems: 'flex-start', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  discoverIcon: { width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  openBtn: { backgroundColor: '#fff', border: '1.5px solid #e5e7eb', borderRadius: '20px', padding: '6px 16px', fontSize: '13px', fontWeight: '600', color: '#0f1419', cursor: 'pointer', flexShrink: 0, alignSelf: 'center' },
  quickGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' },
  quickBtn: { border: 'none', cursor: 'pointer', borderRadius: '12px', padding: '10px 4px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px' },
  quickLabel: { fontSize: '10px', fontWeight: '600' },
};

export default StudentDashboard;

