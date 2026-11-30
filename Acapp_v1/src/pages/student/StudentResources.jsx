import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';

const RESOURCE_CATEGORIES = [
  { label: 'Academic files',  sub: 'PC316 / Module 2 · Course materials',   route: '/student/learning-materials',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg> },
  { label: 'Class spaces',    sub: 'PC316 · In-app class materials',          route: '/student/class/PC316',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg> },
  { label: 'Exam schedules',  sub: 'PC316 / Midterm · Room 204',              route: '/student/schedule',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> },
  { label: 'Class schedules', sub: 'Section 1A / Weekly timetable',           route: '/student/schedule',
    icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#374151" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
];

export default function StudentResources() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const filtered = RESOURCE_CATEGORIES.filter(r =>
    r.label.toLowerCase().includes(search.toLowerCase()) || r.sub.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>Resources</h1>
        </div>
        <p style={s.subtitle}>Student · BSIT · Section 1A</p>

        <p style={s.searchLabel}>Search resources</p>
        <div style={s.search}>
          <input type="text" placeholder="Search files, links and schedules" style={s.searchInput} value={search} onChange={e => setSearch(e.target.value)} />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
        </div>

        <p style={s.sectionHeader}>ACADEMIC RESOURCES</p>

        <div style={s.list}>
          {filtered.map((r, i) => (
            <button key={i} style={s.card} onClick={() => navigate(r.route)}>
              <div style={s.cardIcon}>{r.icon}</div>
              <div style={s.cardInfo}>
                <p style={s.cardLabel}>{r.label}</p>
                <p style={s.cardSub}>{r.sub}</p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          ))}
          {filtered.length === 0 && <p style={s.empty}>No resources found.</p>}
        </div>

        <p style={s.hint}>Choose a resource to open its full list.</p>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:         { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar:       { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' },
  backBtn:      { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title:        { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle:     { fontSize: '12px', color: '#6b7280', margin: '0 0 16px' },
  searchLabel:  { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 8px' },
  search:       { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '12px 14px', marginBottom: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput:  { border: 'none', outline: 'none', fontSize: '14px', color: '#374151', flex: 1, background: 'transparent' },
  sectionHeader:{ fontSize: '11px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.6px', margin: '0 0 10px' },
  list:         { display: 'flex', flexDirection: 'column', gap: '8px' },
  card:         { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  cardIcon:     { width: '44px', height: '44px', borderRadius: '12px', backgroundColor: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardInfo:     { flex: 1 },
  cardLabel:    { fontSize: '14px', fontWeight: '600', color: '#0f1419', margin: '0 0 3px' },
  cardSub:      { fontSize: '12px', color: '#6b7280', margin: 0 },
  empty:        { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '24px 0' },
  hint:         { textAlign: 'center', fontSize: '12px', color: '#9ca3af', marginTop: '12px' },
};
