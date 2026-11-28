import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';

const weekDays = [
  { day: 'Mon', count: 2, hrs: '2h' },
  { day: 'Tue', count: 1, hrs: '1h' },
  { day: 'Wed', count: 0, hrs: '0h' },
  { day: 'Thu', count: 4, hrs: '5h', highlight: true },
  { day: 'Fri', count: 1, hrs: '1h' },
  { day: 'Sat', count: 0, hrs: '0h' },
  { day: 'Sun', count: 0, hrs: '0h' },
];
const maxCount = 4;

const upcomingItems = [
  { title: 'ERP Worksheet #2', subject: 'PC316', due: 'Thu Nov 14 · 11:59 PM', effort: '2h estimated' },
  { title: 'Lab Report #3', subject: 'CS201', due: 'Thu Nov 14 · 5:00 PM', effort: '1h estimated' },
  { title: 'Systems Quiz 2', subject: 'CS304', due: 'Fri Nov 15 · 9:00 AM', effort: '2h estimated' },
];

function StudentPulse() {
  const navigate = useNavigate();
  const name = localStorage.getItem('name') || 'Student';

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
          <h1 style={s.title}>Workload Pulse</h1>
        </div>
        <p style={s.subtitle}>Student · {name} · BSIT 1A</p>

        {/* Week label */}
        <div style={s.weekRow}>
          <span style={s.weekLabel}>Nov 9–15, 2026</span>
          <span style={s.weekSub}>This week</span>
        </div>

        {/* Bar chart card */}
        <div style={s.card}>
          <p style={s.cardTitle}>Weekly workload</p>
          <p style={s.cardSub}>8 assessments · 11h estimated this week</p>

          <div style={s.chart}>
            {weekDays.map((d) => {
              const barH = d.count === 0 ? 4 : (d.count / maxCount) * 80;
              return (
                <div key={d.day} style={s.barCol}>
                  {d.count > 0 && (
                    <span style={{ ...s.barLabel, color: d.highlight ? '#2563eb' : '#6b7280' }}>{d.count}</span>
                  )}
                  <div style={{ ...s.bar, height: `${barH}px`, backgroundColor: d.highlight ? '#2563eb' : '#bfdbfe' }} />
                  <span style={s.barDay}>{d.day}</span>
                  <span style={s.barHrs}>{d.hrs}</span>
                </div>
              );
            })}
          </div>
          <p style={s.chartNote}><span style={{ color: '#2563eb', fontWeight: '600' }}>Thursday is your heaviest day this week.</span></p>
        </div>

        {/* Upcoming deadlines */}
        <div style={s.card}>
          <p style={s.cardTitle}>Coming up</p>
          <p style={s.cardSub}>Sorted by due date</p>
          {upcomingItems.map((item, i) => (
            <div key={i} style={{ ...s.deadlineRow, borderTopWidth: i === 0 ? 0 : 1 }}>
              <div style={s.deadlineIcon}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
                </svg>
              </div>
              <div style={s.deadlineInfo}>
                <p style={s.deadlineTitle}>{item.title}</p>
                <p style={s.deadlineMeta}>{item.subject} · {item.due}</p>
                <p style={s.deadlineEffort}>{item.effort}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Study plan tip */}
        <div style={s.tipCard}>
          <div style={s.tipIcon}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
          </div>
          <div>
            <p style={s.tipTitle}>Study tip</p>
            <p style={s.tipBody}>Thursday looks crowded. Consider starting your ERP worksheet on Tuesday to spread the load.</p>
          </div>
        </div>

        <button style={s.planBtn} onClick={() => navigate('/student/deadlines')}>View all deadlines</button>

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
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },
  weekRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  weekLabel: { fontSize: '13px', fontWeight: '700', color: '#2563eb' },
  weekSub: { fontSize: '12px', color: '#6b7280' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  cardSub: { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },
  chart: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '100px', marginBottom: '8px' },
  barCol: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', flex: 1 },
  barLabel: { fontSize: '12px', fontWeight: '700' },
  bar: { width: '24px', borderRadius: '4px 4px 0 0' },
  barDay: { fontSize: '11px', color: '#6b7280' },
  barHrs: { fontSize: '10px', color: '#9ca3af' },
  chartNote: { fontSize: '12px', color: '#6b7280', margin: 0 },
  deadlineRow: { display: 'flex', gap: '12px', alignItems: 'flex-start', borderTop: '1px solid #f3f4f6', paddingTop: '10px', paddingBottom: '4px' },
  deadlineIcon: { backgroundColor: '#eff6ff', borderRadius: '8px', padding: '8px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  deadlineInfo: { flex: 1 },
  deadlineTitle: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  deadlineMeta: { fontSize: '11px', color: '#6b7280', margin: '0 0 2px' },
  deadlineEffort: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  tipCard: { backgroundColor: '#f5f3ff', borderRadius: '14px', padding: '14px', marginBottom: '12px', display: 'flex', gap: '12px', alignItems: 'flex-start' },
  tipIcon: { flexShrink: 0, marginTop: '2px' },
  tipTitle: { fontSize: '13px', fontWeight: '700', color: '#7c3aed', margin: '0 0 4px' },
  tipBody: { fontSize: '12px', color: '#4b5563', margin: 0, lineHeight: '1.5' },
  planBtn: { width: '100%', backgroundColor: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
};

export default StudentPulse;
