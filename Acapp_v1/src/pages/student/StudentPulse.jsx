import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';

const weekDays = [
  { day: 'Mon', count: 1, hrs: '1h' },
  { day: 'Tue', count: 1, hrs: '1h' },
  { day: 'Wed', count: 0, hrs: '0h' },
  { day: 'Thu', count: 4, hrs: '8h', highlight: true },
  { day: 'Fri', count: 1, hrs: '1h' },
  { day: 'Sat', count: 0, hrs: '0h' },
  { day: 'Sun', count: 0, hrs: '0h' },
];
const maxCount = 4;

const NEXT_DUE = [
  { title: 'Architecture brief', class: 'CS304', due: 'Thu, Nov 12 · 12:00 PM', est: '2h est.' },
  { title: 'Linked-list lab',    class: 'CS201', due: 'Thu, Nov 12 · 5:00 PM',  est: '3h est.' },
  { title: 'Reflection',         class: 'GE101', due: 'Thu, Nov 12 · 8:00 PM',  est: '1h est.' },
  { title: 'Design draft',       class: 'PC316', due: 'Thu, Nov 12 · 11:59 PM', est: '2h est.' },
];

export default function StudentPulse() {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(localStorage.getItem('name') || 'Student');
  const [planAccepted, setPlanAccepted] = useState(false);

  useEffect(() => {
    const fn = localStorage.getItem('firstName') || '';
    const ln = localStorage.getItem('lastName')  || '';
    const full = (fn + ' ' + ln).trim();
    if (full) setDisplayName(full);
  }, []);

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>Workload Pulse</h1>
        </div>
        <p style={s.subtitle}>Student · {displayName} · BSIT 1A</p>

        {/* Week label */}
        <div style={s.weekRow}>
          <span style={s.weekLabel}>My week · Nov 9–15, 2026</span>
          <button style={s.previewBtn}>Preview data</button>
        </div>

        {/* Bar chart */}
        <div style={s.card}>
          <p style={s.cardTitle}>Scheduled workload</p>
          <p style={s.cardSub}>7 assessments · 11h estimated effort · not a risk score</p>
          <div style={s.chart}>
            {weekDays.map(d => {
              const barH = d.count === 0 ? 4 : (d.count / maxCount) * 80;
              return (
                <div key={d.day} style={s.barCol}>
                  {d.count > 0 && <span style={{ ...s.barLabel, color: d.highlight ? '#2563eb' : '#6b7280' }}>{d.count}</span>}
                  <div style={{ ...s.bar, height: `${barH}px`, backgroundColor: d.highlight ? '#2563eb' : '#bfdbfe' }} />
                  <span style={s.barDay}>{d.day}</span>
                  <span style={s.barHrs}>{d.hrs}</span>
                </div>
              );
            })}
          </div>
          <p style={s.chartNote}><span style={{ color: '#2563eb', fontWeight: '600' }}>Thursday: crowded · Friday: lighter</span></p>
        </div>

        {/* Next due */}
        <div style={s.card}>
          <p style={s.cardTitle}>Next due · Thursday, Nov 12</p>
          <p style={s.cardSub}>Four deadlines across your enrolled courses.</p>
          {NEXT_DUE.map((item, i) => (
            <div key={i} style={{ ...s.dueRow, borderTopWidth: i === 0 ? 0 : 1 }}>
              <div style={{ flex: 1 }}>
                <p style={s.dueTitle}>{item.title}</p>
                <p style={s.dueMeta}>{item.class} · {item.due}</p>
              </div>
              <span style={s.dueEst}>{item.est}</span>
            </div>
          ))}
        </div>

        {/* Study plan */}
        <div style={s.card}>
          <p style={s.cardTitle}>Suggested study plan · today</p>
          <p style={s.cardSub}>8h in four blocks. Your due dates stay unchanged.</p>
          <p style={s.planBlocks}>10–12 CS304 · 13–16 CS201 · 16–17 GE101 · 18–20 PC316</p>
          {!planAccepted ? (
            <div style={s.planBtns}>
              <button style={s.acceptBtn} onClick={() => setPlanAccepted(true)}>Accept study plan</button>
              <button style={s.adjustBtn}>Adjust</button>
            </div>
          ) : (
            <div style={{ backgroundColor: '#f0fdf4', borderRadius: '10px', padding: '10px 14px', marginTop: '10px', textAlign: 'center' }}>
              <p style={{ fontSize: '13px', fontWeight: '700', color: '#16a34a', margin: 0 }}>✓ Study plan accepted</p>
            </div>
          )}
        </div>

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:       { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar:     { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' },
  backBtn:    { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title:      { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle:   { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },
  weekRow:    { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  weekLabel:  { fontSize: '13px', fontWeight: '700', color: '#2563eb' },
  previewBtn: { fontSize: '12px', color: '#6b7280', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '8px', padding: '5px 10px', cursor: 'pointer' },
  card:       { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle:  { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  cardSub:    { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },
  chart:      { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '100px', marginBottom: '8px' },
  barCol:     { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', flex: 1 },
  barLabel:   { fontSize: '12px', fontWeight: '700' },
  bar:        { width: '24px', borderRadius: '4px 4px 0 0' },
  barDay:     { fontSize: '11px', color: '#6b7280' },
  barHrs:     { fontSize: '10px', color: '#9ca3af' },
  chartNote:  { fontSize: '12px', color: '#6b7280', margin: 0 },
  dueRow:     { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderTop: '1px solid #f3f4f6', paddingTop: '8px', paddingBottom: '4px', gap: '8px' },
  dueTitle:   { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  dueMeta:    { fontSize: '11px', color: '#6b7280', margin: 0 },
  dueEst:     { fontSize: '12px', fontWeight: '700', color: '#2563eb', flexShrink: 0 },
  planBlocks: { fontSize: '13px', color: '#374151', margin: '0 0 12px', lineHeight: '1.5' },
  planBtns:   { display: 'flex', gap: '10px', marginTop: '4px' },
  acceptBtn:  { flex: 2, backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '50px', padding: '12px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
  adjustBtn:  { flex: 1, backgroundColor: '#fff', color: '#374151', border: '1.5px solid #e5e7eb', borderRadius: '50px', padding: '12px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
};
