import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';

const ALL_CLASSES = [
  { code: 'PC316 - System Analysis and Design',  days: 'MW · 1:00 PM - 3:00 PM',   room: 'Room 505', status: 'Active' },
  { code: 'CS304 - Systems Architecture',         days: 'TTh · 9:00 AM - 11:00 AM', room: 'Room 402', status: 'Active' },
  { code: 'CS201 - Data Structures & Algorithms', days: 'MW · 3:30 PM - 5:00 PM',   room: 'Lab 2',    status: 'Ongoing' },
  { code: 'IT102 - Web Development Basics',       days: 'F · 1:00 PM - 4:00 PM',    room: 'Lab 3',    status: 'Ended' },
];

const TABS = ['All', 'Current', 'Ongoing', 'Past'];
const statusStyle = {
  Active:  { color: '#16a34a', bg: '#f0fdf4' },
  Ongoing: { color: '#2563eb', bg: '#eff6ff' },
  Ended:   { color: '#6b7280', bg: '#f3f4f6' },
};

export default function FacultyClasses() {
  const navigate  = useNavigate();
  const [tab, setTab]       = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = ALL_CLASSES.filter(c => {
    const matchSearch = c.code.toLowerCase().includes(search.toLowerCase());
    if (tab === 'All')     return matchSearch;
    if (tab === 'Current') return matchSearch && c.status === 'Active';
    if (tab === 'Ongoing') return matchSearch && c.status === 'Ongoing';
    if (tab === 'Past')    return matchSearch && c.status === 'Ended';
    return matchSearch;
  });

  if (selected) {
    const sc = statusStyle[selected.status] || statusStyle.Ended;
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={() => setSelected(null)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>Class details</h1>
          </div>
          <div style={s.detailCard}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
              <p style={s.detailCode}>{selected.code.split(' - ')[0]}</p>
              <span style={{ ...s.badge, color: sc.color, backgroundColor: sc.bg }}>{selected.status}</span>
            </div>
            <p style={{ fontSize: '16px', fontWeight: '700', color: '#0f1419', margin: '0 0 14px' }}>{selected.code.split(' - ')[1]}</p>
            {[
              { label: 'Schedule', value: selected.days },
              { label: 'Room',     value: selected.room },
              { label: 'Students', value: '38 enrolled' },
              { label: 'Section',  value: 'Section 1A' },
            ].map((r, i) => (
              <div key={i} style={{ display: 'flex', justifyContent: 'space-between', paddingTop: '10px', paddingBottom: '10px', borderTop: '1px solid #f3f4f6' }}>
                <span style={{ fontSize: '13px', color: '#6b7280' }}>{r.label}</span>
                <span style={{ fontSize: '13px', fontWeight: '600', color: '#0f1419' }}>{r.value}</span>
              </div>
            ))}
          </div>
          <div style={s.actionRow}>
            <button style={s.actionBtn} onClick={() => navigate('/faculty/grades')}>Grade entry</button>
            <button style={s.actionBtn} onClick={() => navigate('/faculty/announcements')}>Announcements</button>
          </div>
          <button style={s.backFullBtn} onClick={() => setSelected(null)}>Back to classes</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>My Classes</h1>
        </div>
        <p style={s.subtitle}>Your enrolled courses, schedules, and status at a glance.</p>

        <div style={s.search}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input style={s.searchInput} placeholder="Search classes..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div style={s.tabs}>
          {TABS.map(t => (
            <button key={t} style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        <div style={s.list}>
          {filtered.map((c, i) => {
            const sc = statusStyle[c.status] || statusStyle.Ended;
            return (
              <button key={i} style={s.card} onClick={() => setSelected(c)}>
                <div style={s.cardLeft}>
                  <div style={s.iconBox}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>
                    </svg>
                  </div>
                  <div style={s.cardInfo}>
                    <p style={s.cardCode}>{c.code}</p>
                    <p style={s.cardTime}>{c.days}</p>
                    <p style={s.cardRoom}>{c.room}</p>
                  </div>
                </div>
                <span style={{ ...s.badge, color: sc.color, backgroundColor: sc.bg }}>{c.status}</span>
              </button>
            );
          })}
          {filtered.length === 0 && <p style={s.empty}>No classes found.</p>}
        </div>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:        { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar:      { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' },
  backBtn:     { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title:       { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle:    { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  search:      { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '11px 14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput: { border: 'none', outline: 'none', fontSize: '13px', color: '#374151', flex: 1, background: 'transparent' },
  tabs:        { display: 'flex', gap: '8px', marginBottom: '14px' },
  tab:         { padding: '7px 16px', borderRadius: '20px', border: '1px solid #e5e7eb', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: '#fff', cursor: 'pointer' },
  tabActive:   { backgroundColor: '#2563eb', color: '#fff', border: '1px solid #2563eb' },
  list:        { display: 'flex', flexDirection: 'column', gap: '10px' },
  card:        { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%' },
  cardLeft:    { display: 'flex', gap: '12px', alignItems: 'flex-start', flex: 1 },
  iconBox:     { backgroundColor: '#eff6ff', borderRadius: '10px', padding: '8px', flexShrink: 0 },
  cardInfo:    { flex: 1 },
  cardCode:    { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 3px' },
  cardTime:    { fontSize: '12px', color: '#6b7280', margin: '0 0 2px' },
  cardRoom:    { fontSize: '12px', color: '#6b7280', margin: 0 },
  badge:       { fontSize: '11px', fontWeight: '600', padding: '4px 10px', borderRadius: '20px', flexShrink: 0 },
  empty:       { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '24px 0' },
  detailCard:  { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  detailCode:  { fontSize: '12px', fontWeight: '700', color: '#2563eb', margin: 0 },
  actionRow:   { display: 'flex', gap: '10px', marginBottom: '10px' },
  actionBtn:   { flex: 1, backgroundColor: '#eff6ff', color: '#2563eb', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  backFullBtn: { width: '100%', backgroundColor: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '12px', padding: '13px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
};
