import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';

const RESOURCES = [
  { title: 'Systems Architecture — Lecture Notes Week 5', class: 'CS304', type: 'PDF', size: '2.4 MB', date: 'Nov 10', icon: 'pdf' },
  { title: 'ERP Module Reference Guide', class: 'PC316', type: 'PDF', size: '5.1 MB', date: 'Nov 08', icon: 'pdf' },
  { title: 'Data Structures Lab Manual', class: 'CS201', type: 'DOCX', size: '1.8 MB', date: 'Nov 05', icon: 'doc' },
  { title: 'UML Diagram Templates', class: 'PC316', type: 'ZIP', size: '3.2 MB', date: 'Nov 02', icon: 'zip' },
  { title: 'Web Dev Starter Project', class: 'IT102', type: 'ZIP', size: '12.4 MB', date: 'Oct 30', icon: 'zip' },
];

const iconColor = { pdf: '#dc2626', doc: '#2563eb', zip: '#ea580c' };
const iconBg = { pdf: '#fef2f2', doc: '#eff6ff', zip: '#fff7ed' };
const CLASSES = ['All', 'PC316', 'CS304', 'CS201', 'IT102'];

export default function StudentResources() {
  const navigate = useNavigate();
  const [classFilter, setClassFilter] = useState('All');
  const [search, setSearch]           = useState('');
  const [downloaded, setDownloaded]   = useState({});

  const filtered = RESOURCES.filter((r) => {
    const matchClass  = classFilter === 'All' || r.class === classFilter;
    const matchSearch = r.title.toLowerCase().includes(search.toLowerCase());
    return matchClass && matchSearch;
  });

  function handleDownload(title) {
    setDownloaded(prev => ({ ...prev, [title]: true }));
    setTimeout(() => setDownloaded(prev => ({ ...prev, [title]: false })), 2500);
  }

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h1 style={s.title}>Resources</h1>
        </div>
        <p style={s.subtitle}>Shared by your instructors</p>

        {/* Search */}
        <div style={s.search}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Search files..." style={s.searchInput} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>

        {/* Class filter */}
        <div style={s.tabs}>
          {CLASSES.map((c) => (
            <button key={c} style={{ ...s.tab, ...(classFilter === c ? s.tabActive : {}) }} onClick={() => setClassFilter(c)}>{c}</button>
          ))}
        </div>

        {/* File list */}
        <div style={s.list}>
          {filtered.map((r, i) => (
            <div key={i} style={s.card}>
              <div style={{ ...s.fileIcon, backgroundColor: iconBg[r.icon] }}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={iconColor[r.icon]} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/>
                </svg>
              </div>
              <div style={s.fileInfo}>
                <p style={s.fileName}>{r.title}</p>
                <p style={s.fileMeta}>{r.class} · {r.type} · {r.size} · {r.date}</p>
              </div>
              <button style={s.downloadBtn} onClick={() => handleDownload(r.title)}>
                {downloaded[r.title] ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12"/>
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                  </svg>
                )}
              </button>
            </div>
          ))}
          {filtered.length === 0 && <p style={s.empty}>No files found.</p>}
        </div>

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
  search: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '11px 14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput: { border: 'none', outline: 'none', fontSize: '13px', color: '#374151', flex: 1, background: 'transparent' },
  tabs: { display: 'flex', gap: '6px', marginBottom: '14px', overflowX: 'auto' },
  tab: { padding: '7px 14px', borderRadius: '20px', border: '1px solid #e5e7eb', fontSize: '12px', fontWeight: '500', color: '#6b7280', backgroundColor: '#fff', cursor: 'pointer', flexShrink: 0 },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', border: '1px solid #2563eb' },
  list: { display: 'flex', flexDirection: 'column', gap: '8px' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  fileIcon: { width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  fileInfo: { flex: 1, minWidth: 0 },
  fileName: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 3px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  fileMeta: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  downloadBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '6px', flexShrink: 0 },
  empty: { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '24px 0' },
};

