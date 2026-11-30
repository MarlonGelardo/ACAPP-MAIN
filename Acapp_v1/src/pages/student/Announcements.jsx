import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { getStudentAnnouncements } from '../../services/announcementService';

const FILTERS = ['All', 'General', 'Important'];

export default function Announcements() {
  const navigate = useNavigate();
  const location = useLocation();
  const { subjectId, subjectCode, returnTo } = location.state || {};
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const data = await getStudentAnnouncements();
        if (active) {
          setAnnouncements(data);
          setError('');
          setSelected(current => current && !data.some(item => item.id === current.id) ? null : current);
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
        refreshing = false;
      }
    };

    refresh();
    const intervalId = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  const scopedAnnouncements = subjectId
    ? announcements.filter(announcement => announcement.subjectId === subjectId)
    : announcements;
  const filtered = scopedAnnouncements.filter(a => {
    const matchFilter = filter === 'All' || a.tag.toLowerCase() === filter.toLowerCase();
    return matchFilter && `${a.title} ${a.subjectCode} ${a.content}`.toLowerCase().includes(search.toLowerCase());
  });

  const formatDate = value => new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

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
          <p style={s.sub}>{selected.subjectCode} · {selected.section}</p>

          <div style={s.detailCard}>
            <p style={s.detailCategory}>{selected.tag === 'Important' ? 'IMPORTANT' : 'GENERAL'} · {selected.subjectCode} · {selected.section}</p>
            <h2 style={s.detailTitle}>{selected.title}</h2>
            <p style={s.detailAuthor}>{selected.facultyName}</p>
            <p style={s.detailDate}>{formatDate(selected.createdAt)}</p>
            <p style={s.detailBody}>{selected.content}</p>
          </div>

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
          <button style={s.back} onClick={() => returnTo ? navigate(returnTo) : navigate(-1)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>Announcements</h1>
        </div>
        <p style={s.sub}>{subjectCode ? `Updates for ${subjectCode}` : 'Updates for your enrolled subjects'}</p>
        {error && <p role="alert" style={s.error}>{error}</p>}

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
          {loading && <p style={s.empty}>Loading announcements...</p>}
          {!loading && filtered.length === 0 && <p style={s.empty}>{error ? 'Announcements could not be loaded.' : 'No announcements yet.'}</p>}
          {filtered.map(a => (
            <button key={a.id} style={s.item} onClick={() => setSelected(a)}>
              <div style={s.itemIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>
              </div>
              <div style={s.itemBody}>
                <p style={s.itemTitle}>{a.title}</p>
                <p style={s.itemMeta}>{a.subjectCode} · {a.section} · {formatDate(a.createdAt)}</p>
              </div>
              <span style={{ ...s.tag, backgroundColor: a.tag === 'Important' ? '#fef2f2' : '#eff6ff', color: a.tag === 'Important' ? '#dc2626' : '#2563eb' }}>{a.tag}</span>
            </button>
          ))}
          {!loading && filtered.length > 0 && <p style={s.count}>{filtered.length} announcement{filtered.length !== 1 ? 's' : ''}</p>}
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
  error:      { backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', lineHeight: '1.4', color: '#dc2626', overflowWrap: 'anywhere' },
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
