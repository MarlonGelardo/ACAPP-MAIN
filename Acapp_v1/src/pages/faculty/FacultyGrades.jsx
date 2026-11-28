import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';

const CLASSES = ['All', 'PC316', 'CS304', 'CS201'];

const GRADES = [
  { name: 'Juan dela Cruz', id: '2026-0101', class: 'PC316', grade: '', status: 'Pending' },
  { name: 'Maria Santos', id: '2026-0102', class: 'PC316', grade: '92', status: 'Submitted' },
  { name: 'Carlo Reyes', id: '2026-0103', class: 'CS304', grade: '', status: 'Pending' },
  { name: 'Ana Lim', id: '2026-0104', class: 'CS304', grade: '88', status: 'Submitted' },
  { name: 'Mark Villanueva', id: '2026-0105', class: 'CS201', grade: '', status: 'Pending' },
  { name: 'Rose Garcia', id: '2026-0106', class: 'CS201', grade: '95', status: 'Submitted' },
];

function FacultyGrades() {
  const navigate = useNavigate();
  const [classFilter, setClassFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = GRADES.filter((g) => {
    const matchClass = classFilter === 'All' || g.class === classFilter;
    const matchSearch = g.name.toLowerCase().includes(search.toLowerCase()) || g.id.includes(search);
    return matchClass && matchSearch;
  });

  const pending = GRADES.filter(g => g.status === 'Pending').length;

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h1 style={s.title}>Grades</h1>
        </div>
        <p style={s.subtitle}>{pending} pending grade{pending !== 1 ? 's' : ''} to submit</p>

        {/* Search */}
        <div style={s.search}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="text"
            placeholder="Search student name or ID..."
            style={s.searchInput}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Class filter tabs */}
        <div style={s.tabs}>
          {CLASSES.map((c) => (
            <button
              key={c}
              style={{ ...s.tab, ...(classFilter === c ? s.tabActive : {}) }}
              onClick={() => setClassFilter(c)}
            >
              {c}
            </button>
          ))}
        </div>

        {/* Grade list */}
        <div style={s.list}>
          {filtered.map((g, i) => (
            <div key={i} style={s.card}>
              <div style={s.cardLeft}>
                <div style={s.avatar}>
                  <span style={s.avatarText}>{g.name.split(' ').map(n => n[0]).join('').slice(0,2)}</span>
                </div>
                <div style={s.info}>
                  <p style={s.studentName}>{g.name}</p>
                  <p style={s.studentMeta}>{g.id} · {g.class}</p>
                </div>
              </div>
              <div style={s.gradeRight}>
                {g.status === 'Submitted' ? (
                  <span style={s.gradeValue}>{g.grade}</span>
                ) : (
                  <span style={s.pendingBadge}>Pending</span>
                )}
              </div>
            </div>
          ))}
          {filtered.length === 0 && <p style={s.empty}>No students found.</p>}
        </div>

        <button style={s.submitBtn}>Submit all pending grades</button>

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
  subtitle: { fontSize: '12px', color: '#dc2626', margin: '0 0 14px', fontWeight: '500' },
  search: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '11px 14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput: { border: 'none', outline: 'none', fontSize: '13px', color: '#374151', flex: 1, background: 'transparent' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '14px', overflowX: 'auto' },
  tab: { padding: '7px 16px', borderRadius: '20px', border: '1px solid #e5e7eb', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: '#fff', cursor: 'pointer', flexShrink: 0 },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', border: '1px solid #2563eb' },
  list: { display: 'flex', flexDirection: 'column', gap: '8px' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '12px 14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardLeft: { display: 'flex', gap: '10px', alignItems: 'center' },
  avatar: { width: '38px', height: '38px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText: { fontSize: '13px', fontWeight: '700', color: '#2563eb' },
  info: {},
  studentName: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  studentMeta: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  gradeRight: { display: 'flex', alignItems: 'center' },
  gradeValue: { fontSize: '18px', fontWeight: '700', color: '#16a34a' },
  pendingBadge: { fontSize: '11px', fontWeight: '600', color: '#dc2626', backgroundColor: '#fef2f2', padding: '4px 10px', borderRadius: '20px' },
  empty: { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '24px 0' },
  submitBtn: { width: '100%', backgroundColor: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginTop: '12px' },
};

export default FacultyGrades;
