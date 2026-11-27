import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';

const announcements = [
  { id: 1, title: 'Class Suspension (No Class)', class: 'PC316', date: 'Sep 10, 2026', tag: 'Important' },
  { id: 2, title: 'Submit ERP Worksheet #2', class: 'CS201', date: 'Sep 12, 2026', tag: 'Reminder' },
  { id: 3, title: 'Midterm Exam Schedule Released', class: 'CS304', date: 'Sep 14, 2026', tag: 'Important' },
];

const FILTERS = ['All', 'Important', 'Reminders'];

function Announcements() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = announcements.filter((a) => {
    const matchFilter = filter === 'All' || (filter === 'Important' && a.tag === 'Important') || (filter === 'Reminders' && a.tag === 'Reminder');
    const matchSearch = a.title.toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={() => navigate('/student')}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>Announcements</h1>
        </div>
        <p style={s.sub}>Student · BSIT · Section 1A</p>

        <div style={s.searchBox}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Search announcements" value={search} onChange={(e) => setSearch(e.target.value)} style={s.searchInput}/>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
        </div>

        <div style={s.filterRow}>
          {FILTERS.map((f) => (
            <button key={f} style={{ ...s.filterBtn, ...(filter === f ? s.filterActive : {}) }} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>

        <div style={s.card}>
          {filtered.length === 0 && <p style={s.empty}>No announcements found.</p>}
          {filtered.map((a) => (
            <div key={a.id} style={s.item}>
              <div style={s.itemIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
              </div>
              <div style={s.itemBody}>
                <p style={s.itemTitle}>{a.title}</p>
                <p style={s.itemMeta}>{a.class} · {a.date}</p>
              </div>
              <span style={{ ...s.tag, backgroundColor: a.tag === 'Important' ? '#eff6ff' : '#f0fdf4', color: a.tag === 'Important' ? '#2563eb' : '#16a34a' }}>{a.tag}</span>
            </div>
          ))}
          {filtered.length > 0 && <p style={s.count}>{filtered.length} announcement{filtered.length !== 1 ? 's' : ''}</p>}
        </div>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '20px 20px 0' },
  header: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  back: { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  sub: { fontSize: '13px', color: '#6b7280', marginBottom: '14px' },
  searchBox: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '12px 14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput: { border: 'none', outline: 'none', fontSize: '14px', color: '#374151', flex: 1, background: 'transparent' },
  filterRow: { display: 'flex', gap: '8px', marginBottom: '14px' },
  filterBtn: { padding: '8px 18px', borderRadius: '50px', border: '1.5px solid #d1d5db', fontSize: '13px', fontWeight: '600', color: '#374151', backgroundColor: '#fff', cursor: 'pointer' },
  filterActive: { backgroundColor: '#2563eb', color: '#fff', borderColor: '#2563eb' },
  card: { backgroundColor: '#fff', borderRadius: '16px', padding: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  item: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '10px' },
  itemIcon: { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  itemBody: { flex: 1 },
  itemTitle: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  itemMeta: { fontSize: '12px', color: '#6b7280', margin: 0 },
  tag: { fontSize: '11px', fontWeight: '600', padding: '4px 10px', borderRadius: '20px', whiteSpace: 'nowrap' },
  count: { textAlign: 'center', fontSize: '12px', color: '#9ca3af', padding: '8px 0 4px' },
  empty: { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '24px 0' },
};

export default Announcements;

