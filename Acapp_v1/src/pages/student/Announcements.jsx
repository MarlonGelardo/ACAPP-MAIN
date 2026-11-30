import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';

const ANNOUNCEMENTS = [
  { id: 1, title: 'Class Suspension (No Class)', class: 'PC316', date: 'Sep 10, 2026', tag: 'Important',
    detailTitle: 'PC316 class suspension',
    category: 'CLASS ADVISORY',
    author: 'Dr. Gabriel Santos',
    fullDate: 'September 10, 2026 · 8:15 AM',
    body: "Today's PC316 System Analysis and Design class is suspended due to severe weather and the campus safety advisory. Do not travel to campus for this session.\n\nReview Module 2 and continue ERP Worksheet #2 independently. The worksheet deadline remains September 15, 2026 at 11:59 PM.\n\nA make-up session will be announced in ACAPP. Stay safe and monitor class updates.",
    attachments: [
      { name: 'Campus safety advisory.pdf', meta: 'PDF · 248 KB · Download attachment' },
      { name: 'PC316 · System Analysis and Design', meta: 'Related class · View class details', isClass: true },
    ],
  },
  { id: 2, title: 'Submit ERP Worksheet #2', class: 'CS201', date: 'Sep 12, 2026', tag: 'Reminder',
    detailTitle: 'ERP Worksheet #2 Reminder',
    category: 'REMINDER',
    author: 'Dr. Gabriel Santos',
    fullDate: 'September 12, 2026 · 9:00 AM',
    body: 'ERP Worksheet #2 is due September 15. Submit via the app under Deadlines. Late submissions will not be accepted.',
    attachments: [],
  },
  { id: 3, title: 'Midterm Exam Schedule Released', class: 'CS304', date: 'Sep 14, 2026', tag: 'Important',
    detailTitle: 'Midterm Exam Schedule',
    category: 'CLASS ADVISORY',
    author: 'Dr. Jose Reyes',
    fullDate: 'September 14, 2026 · 10:00 AM',
    body: 'Midterm exams are scheduled September 20–24. Check your class schedule for exact times and rooms. Bring your student ID and any required materials.',
    attachments: [],
  },
];

const FILTERS = ['All', 'Important', 'Reminders'];

export default function Announcements() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);

  const filtered = ANNOUNCEMENTS.filter(a => {
    const matchFilter = filter === 'All' || (filter === 'Important' && a.tag === 'Important') || (filter === 'Reminders' && a.tag === 'Reminder');
    return matchFilter && a.title.toLowerCase().includes(search.toLowerCase());
  });

  /* ── Announcement detail ── */
  if (selected) {
    return (
      <PhoneShell nav={<BottomNav />}>
        <div style={s.page}>
          <div style={s.header}>
            <button style={s.back} onClick={() => setSelected(null)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <h1 style={s.title}>Announcement details</h1>
          </div>
          <p style={s.sub}>Student · BSIT · Section 1A</p>

          <div style={s.detailCard}>
            <p style={s.detailCategory}>{selected.category}</p>
            <h2 style={s.detailTitle}>{selected.detailTitle}</h2>
            <p style={s.detailAuthor}>{selected.author}</p>
            <p style={s.detailDate}>{selected.fullDate}</p>
            <p style={s.detailBody}>{selected.body}</p>
          </div>

          {selected.attachments.map((att, i) => (
            <button key={i} style={s.attCard} onClick={() => att.isClass ? navigate('/student/class/PC316') : {}}>
              <div style={s.attIcon}>
                {att.isClass
                  ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>
                  : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                }
              </div>
              <div style={{ flex: 1 }}>
                <p style={s.attName}>{att.name}</p>
                <p style={s.attMeta}>{att.meta}</p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          ))}

          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── List view ── */
  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={() => navigate(-1)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>Announcements</h1>
        </div>
        <p style={s.sub}>Student · BSIT · Section 1A</p>

        <div style={s.searchBox}>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Search announcements" value={search} onChange={e => setSearch(e.target.value)} style={s.searchInput}/>
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
        </div>

        <div style={s.filterRow}>
          {FILTERS.map(f => (
            <button key={f} style={{ ...s.filterBtn, ...(filter === f ? s.filterActive : {}) }} onClick={() => setFilter(f)}>{f}</button>
          ))}
        </div>

        <div style={s.listCard}>
          {filtered.length === 0 && <p style={s.empty}>No announcements found.</p>}
          {filtered.map(a => (
            <button key={a.id} style={s.item} onClick={() => setSelected(a)}>
              <div style={s.itemIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
              </div>
              <div style={s.itemBody}>
                <p style={s.itemTitle}>{a.title}</p>
                <p style={s.itemMeta}>{a.class} · {a.date}</p>
              </div>
              <span style={{ ...s.tag, backgroundColor: a.tag === 'Important' ? '#eff6ff' : '#f0fdf4', color: a.tag === 'Important' ? '#2563eb' : '#16a34a' }}>{a.tag}</span>
            </button>
          ))}
          {filtered.length > 0 && <p style={s.count}>{filtered.length} announcement{filtered.length !== 1 ? 's' : ''}</p>}
        </div>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:       { backgroundColor: '#dff2f8', padding: '20px 20px 0' },
  header:     { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  back:       { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title:      { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  sub:        { fontSize: '13px', color: '#6b7280', marginBottom: '14px' },
  searchBox:  { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '12px 14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput:{ border: 'none', outline: 'none', fontSize: '14px', color: '#374151', flex: 1, background: 'transparent' },
  filterRow:  { display: 'flex', gap: '8px', marginBottom: '14px' },
  filterBtn:  { padding: '8px 18px', borderRadius: '50px', border: '1.5px solid #d1d5db', fontSize: '13px', fontWeight: '600', color: '#374151', backgroundColor: '#fff', cursor: 'pointer' },
  filterActive:{ backgroundColor: '#2563eb', color: '#fff', borderColor: '#2563eb' },
  listCard:   { backgroundColor: '#fff', borderRadius: '16px', padding: '8px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  item:       { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', borderRadius: '10px', width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' },
  itemIcon:   { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#fff7ed', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  itemBody:   { flex: 1 },
  itemTitle:  { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  itemMeta:   { fontSize: '12px', color: '#6b7280', margin: 0 },
  tag:        { fontSize: '11px', fontWeight: '600', padding: '4px 10px', borderRadius: '20px', whiteSpace: 'nowrap' },
  count:      { textAlign: 'center', fontSize: '12px', color: '#9ca3af', padding: '8px 0 4px' },
  empty:      { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '24px 0' },
  detailCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '16px', marginBottom: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  detailCategory: { fontSize: '11px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.5px', margin: '0 0 6px' },
  detailTitle:{ fontSize: '20px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px', lineHeight: '1.3' },
  detailAuthor:{ fontSize: '13px', color: '#374151', margin: '0 0 2px' },
  detailDate: { fontSize: '12px', color: '#9ca3af', margin: '0 0 12px' },
  detailBody: { fontSize: '14px', color: '#374151', lineHeight: '1.7', margin: 0, whiteSpace: 'pre-line' },
  attCard:    { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', marginBottom: '10px', display: 'flex', gap: '12px', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  attIcon:    { width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  attName:    { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  attMeta:    { fontSize: '11px', color: '#9ca3af', margin: 0 },
};
