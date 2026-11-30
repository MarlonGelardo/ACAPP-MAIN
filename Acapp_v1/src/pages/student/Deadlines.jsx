import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';

const UPCOMING = [
  { id: 1, title: 'ERP Worksheet #2', class: 'PC316', due: 'Due Sep 15, 2026',
    fullDue: 'Due September 15, 2026 · 11:59 PM',
    instructions: 'Map the procurement process of a sample ERP system. Identify actors, inputs and outputs, then draw a level-0 data flow diagram.\nSubmit one PDF named Lastname_ERP2.pdf.',
    file: 'ERP_Worksheet_2.pdf', fileSize: '320 KB',
    submitted: true, submittedFile: 'DelosReyes_ERP2.pdf', submittedSize: '1.2 MB', submittedDate: 'Sep 14, 2026, 8:42 PM' },
  { id: 2, title: 'Lab Report #3', class: 'CS201', due: 'Due Sep 18, 2026',
    fullDue: 'Due September 18, 2026 · 5:00 PM',
    instructions: 'Write a lab report on binary search tree implementation. Include source code and test results.',
    file: 'LabReport3_Template.pdf', fileSize: '210 KB',
    submitted: false },
];
const PAST = [
  { id: 3, title: 'ERP Worksheet #1', class: 'PC316', due: 'Sep 5, 2026',
    fullDue: 'Sep 5, 2026 · 11:59 PM',
    instructions: 'Completed.',
    file: null, submitted: true, submittedFile: 'DelosReyes_ERP1.pdf', submittedSize: '1.0 MB', submittedDate: 'Sep 4, 2026, 7:00 PM' },
];

export default function Deadlines() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('Upcoming');
  const [selected, setSelected] = useState(null);
  const [submitted, setSubmitted] = useState({});

  const list = tab === 'Upcoming' ? UPCOMING : PAST;

  if (selected) {
    const isDone = selected.submitted || submitted[selected.id];
    return (
      <PhoneShell nav={<BottomNav />}>
        <div style={s.page}>
          <div style={s.header}>
            <button style={s.back} onClick={() => setSelected(null)}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <h1 style={s.title}>Deadline details</h1>
          </div>
          <p style={s.sub}>Student · BSIT · Section 1A</p>

          <h2 style={s.deadlineTitle}>{selected.title}</h2>
          <p style={s.dueDate}>{selected.fullDue}</p>

          {/* Instructions */}
          <div style={s.card}>
            <p style={s.cardLabel}>Instructions</p>
            <p style={s.instructions}>{selected.instructions}</p>
          </div>

          {/* Attached file */}
          {selected.file && (
            <div style={s.fileCard}>
              <div style={s.fileIcon}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div style={{ flex: 1 }}>
                <p style={s.fileName}>{selected.file}</p>
                <p style={s.fileMeta}>Instructions · PDF · {selected.fileSize}</p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </div>
          )}

          {/* Upload button */}
          {!isDone && (
            <button style={s.uploadBtn} onClick={() => setSubmitted(p => ({ ...p, [selected.id]: true }))}>
              + Upload or replace attachment
            </button>
          )}
          <p style={s.uploadNote}>PDF only · Max 10 MB</p>

          {/* Submission status */}
          {isDone && (
            <div style={s.submittedCard}>
              <p style={s.submittedTitle}>Submitted · <span style={{ color: '#ea580c' }}>Awaiting grading</span></p>
              <p style={s.submittedMeta}>{selected.submittedFile || 'Submission.pdf'} · {selected.submittedSize || '1.2 MB'}</p>
              <p style={s.submittedMeta}>{selected.submittedDate || 'Just now'} · Awaiting grading</p>
            </div>
          )}

          {isDone && (
            <button style={s.resubmitBtn} onClick={() => {}}>Resubmit updated file</button>
          )}
          {!isDone && submitted[selected.id] === undefined && (
            <div style={s.submittedCard}>
              <p style={{ fontSize: '13px', color: '#6b7280', margin: 0 }}>Not yet submitted.</p>
            </div>
          )}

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
          {['Upcoming', 'Past'].map(t => (
            <button key={t} style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        {list.map(item => (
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
            <div style={s.linkIcon}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/>
                <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/>
              </svg>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        ))}
        {list.length === 0 && <p style={s.empty}>No {tab.toLowerCase()} deadlines.</p>}
        {list.length > 0 && <p style={s.hint}>Submit in this app</p>}
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:          { backgroundColor: '#dff2f8', padding: '20px 20px 0' },
  header:        { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  back:          { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title:         { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  sub:           { fontSize: '13px', color: '#6b7280', marginBottom: '16px' },
  tabs:          { display: 'flex', gap: '10px', marginBottom: '16px' },
  tab:           { flex: 1, padding: '12px', borderRadius: '50px', border: '1.5px solid #d1d5db', fontSize: '14px', fontWeight: '600', color: '#374151', backgroundColor: '#fff', cursor: 'pointer', textAlign: 'center' },
  tabActive:     { backgroundColor: '#1d4ed8', color: '#fff', borderColor: '#1d4ed8' },
  item:          { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left' },
  itemIcon:      { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  itemBody:      { flex: 1 },
  itemTitle:     { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  itemMeta:      { fontSize: '12px', color: '#6b7280', margin: 0 },
  linkIcon:      { width: '34px', height: '34px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  hint:          { textAlign: 'center', fontSize: '12px', color: '#9ca3af', marginTop: '4px' },
  empty:         { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '40px 0' },
  deadlineTitle: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' },
  dueDate:       { fontSize: '13px', fontWeight: '700', color: '#ea580c', margin: '0 0 16px' },
  card:          { backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', marginBottom: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardLabel:     { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' },
  instructions:  { fontSize: '13px', color: '#374151', lineHeight: '1.6', margin: 0, whiteSpace: 'pre-line' },
  fileCard:      { backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', marginBottom: '10px', display: 'flex', gap: '12px', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  fileIcon:      { width: '38px', height: '38px', borderRadius: '10px', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  fileName:      { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  fileMeta:      { fontSize: '11px', color: '#9ca3af', margin: 0 },
  uploadBtn:     { width: '100%', backgroundColor: '#fff', border: '1.5px solid #2563eb', borderRadius: '10px', padding: '13px', fontSize: '14px', fontWeight: '600', color: '#2563eb', cursor: 'pointer', marginBottom: '6px' },
  uploadNote:    { textAlign: 'center', fontSize: '11px', color: '#9ca3af', marginBottom: '10px' },
  submittedCard: { backgroundColor: '#f0fdf4', borderRadius: '12px', padding: '12px 14px', marginBottom: '10px' },
  submittedTitle:{ fontSize: '13px', fontWeight: '700', color: '#16a34a', margin: '0 0 4px' },
  submittedMeta: { fontSize: '11px', color: '#6b7280', margin: '0 0 2px' },
  resubmitBtn:   { width: '100%', backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '50px', padding: '15px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
};
