import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';

const upcoming = [
  { id: 1, title: 'ERP Worksheet #2', class: 'PC316', due: 'Due Sep 15, 2026', desc: 'Submit the completed ERP worksheet covering modules 3–5. File must be in PDF format, max 10MB.', status: 'Pending' },
  { id: 2, title: 'Lab Report #3', class: 'CS201', due: 'Due Sep 18, 2026', desc: 'Write a lab report on binary search tree implementation. Include source code and test results.', status: 'Pending' },
];
const past = [
  { id: 3, title: 'ERP Worksheet #1', class: 'PC316', due: 'Sep 5, 2026', desc: 'Completed and submitted. Grade: 95/100.', status: 'Submitted' },
];

export default function Deadlines() {
  const navigate = useNavigate();
  const [tab, setTab]         = useState('Upcoming');
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState({});

  const list = tab === 'Upcoming' ? upcoming : past;

  if (selected) {
    const isDone = submitted[selected.id] || selected.status === 'Submitted';
    return (
      <PhoneShell nav={<BottomNav />}>
        <div style={s.page}>
          <div style={s.header}>
            <button style={s.back} onClick={() => setSelected(null)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <h1 style={s.title}>Deadline detail</h1>
          </div>

          <div style={s.detailCard}>
            <p style={s.detailClass}>{selected.class} · {selected.due}</p>
            <h2 style={s.detailTitle}>{selected.title}</h2>
            <p style={s.detailBody}>{selected.desc}</p>
            <div style={{ ...s.statusBadge, backgroundColor: isDone ? '#f0fdf4' : '#eff6ff' }}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: isDone ? '#16a34a' : '#2563eb' }}>
                {isDone ? '✓ Submitted' : '⏳ Pending submission'}
              </span>
            </div>
          </div>

          {!isDone && (
            <button style={s.submitBtn} onClick={() => { setSubmitted(p => ({ ...p, [selected.id]: true })); }}>
              Submit assignment
            </button>
          )}
          {isDone && (
            <div style={s.successBox}>
              <p style={s.successText}>✅ Assignment submitted successfully.</p>
            </div>
          )}
          <button style={s.backBtn} onClick={() => setSelected(null)}>Back to deadlines</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={() => navigate(-1)}>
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
          <button key={item.id} style={s.item} onClick={() => setSelected(item)}>
            <div style={s.itemIcon}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </div>
            <div style={s.itemBody}>
              <p style={s.itemTitle}>{item.title}</p>
              <p style={s.itemMeta}>{item.class} · {item.due}</p>
            </div>
            <span style={{ ...s.statusPill, color: item.status === 'Submitted' || submitted[item.id] ? '#16a34a' : '#2563eb', backgroundColor: item.status === 'Submitted' || submitted[item.id] ? '#f0fdf4' : '#eff6ff' }}>
              {item.status === 'Submitted' || submitted[item.id] ? 'Submitted' : 'Pending'}
            </span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        ))}
        {list.length === 0 && <p style={s.empty}>No {tab.toLowerCase()} deadlines.</p>}
        <p style={s.hint}>Tap a deadline to view details and submit.</p>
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
  item: { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  itemIcon: { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  itemBody: { flex: 1 },
  itemTitle: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  itemMeta: { fontSize: '12px', color: '#6b7280', margin: 0 },
  statusPill: { fontSize: '11px', fontWeight: '600', padding: '3px 10px', borderRadius: '20px', flexShrink: 0 },
  hint: { textAlign: 'center', fontSize: '12px', color: '#9ca3af', marginTop: '4px' },
  empty: { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '40px 0' },
  detailCard: { backgroundColor: '#fff', borderRadius: '16px', padding: '20px', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  detailClass: { fontSize: '12px', color: '#9ca3af', margin: '0 0 6px' },
  detailTitle: { fontSize: '18px', fontWeight: '700', color: '#0f1419', margin: '0 0 10px', lineHeight: '1.3' },
  detailBody: { fontSize: '14px', color: '#374151', lineHeight: '1.6', margin: '0 0 14px' },
  statusBadge: { borderRadius: '10px', padding: '10px 14px' },
  submitBtn: { width: '100%', backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginBottom: '10px' },
  successBox: { backgroundColor: '#f0fdf4', borderRadius: '12px', padding: '14px', marginBottom: '10px', textAlign: 'center' },
  successText: { fontSize: '14px', color: '#16a34a', fontWeight: '600', margin: 0 },
  backBtn: { width: '100%', backgroundColor: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '12px', padding: '13px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
};
