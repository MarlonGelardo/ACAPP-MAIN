import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';

const upcoming = [
  { id: 1, title: 'ERP Worksheet #2', class: 'PC316', due: 'Due Sep 15, 2026' },
  { id: 2, title: 'Lab Report #3', class: 'CS201', due: 'Due Sep 18, 2026' },
];
const past = [
  { id: 3, title: 'ERP Worksheet #1', class: 'PC316', due: 'Sep 5, 2026' },
];

function Deadlines() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('Upcoming');
  const list = tab === 'Upcoming' ? upcoming : past;

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={() => navigate('/student')}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>Deadlines</h1>
        </div>
        <p style={s.sub}>Student · BSIT · Section 1A</p>

        <div style={s.tabs}>
          {['Upcoming', 'Past'].map((t) => (
            <button key={t} style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        {list.map((item) => (
          <div key={item.id} style={s.item}>
            <div style={s.itemIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </div>
            <div style={s.itemBody}>
              <p style={s.itemTitle}>{item.title}</p>
              <p style={s.itemMeta}>{item.class} · {item.due}</p>
            </div>
            <div style={s.linkIcon}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/>
                <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/>
              </svg>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        ))}
        {list.length > 0 && <p style={s.hint}>Submit in this app</p>}
        {list.length === 0 && <p style={s.empty}>No {tab.toLowerCase()} deadlines.</p>}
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
  sub: { fontSize: '13px', color: '#6b7280', marginBottom: '16px' },
  tabs: { display: 'flex', gap: '10px', marginBottom: '16px' },
  tab: { flex: 1, padding: '12px', borderRadius: '50px', border: '1.5px solid #d1d5db', fontSize: '14px', fontWeight: '600', color: '#374151', backgroundColor: '#fff', cursor: 'pointer' },
  tabActive: { backgroundColor: '#1d4ed8', color: '#fff', borderColor: '#1d4ed8' },
  item: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  itemIcon: { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  itemBody: { flex: 1 },
  itemTitle: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  itemMeta: { fontSize: '12px', color: '#6b7280', margin: 0 },
  linkIcon: { width: '34px', height: '34px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  hint: { textAlign: 'center', fontSize: '12px', color: '#9ca3af', marginTop: '4px' },
  empty: { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '40px 0' },
};

export default Deadlines;

