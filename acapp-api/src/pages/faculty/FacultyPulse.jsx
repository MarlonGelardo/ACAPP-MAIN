import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';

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

function FacultyPulse() {
  const navigate = useNavigate();

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate('/faculty')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h1 style={s.title}>Workload Pulse</h1>
        </div>
        <p style={s.subtitle}>Faculty · Dr. Gabriel Santos · Assigned cohort</p>

        {/* Week label */}
        <div style={s.weekRow}>
          <span style={s.weekLabel}>BSIT 1A · Nov 9–15, 2026</span>
          <button style={s.previewBtn}>Preview data</button>
        </div>

        {/* Bar chart card */}
        <div style={s.card}>
          <p style={s.cardTitle}>Scheduled workload</p>
          <p style={s.cardSub}>7 assessments · 11h estimated effort · not a risk score</p>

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

          <p style={s.chartNote}><span style={{ color: '#2563eb', fontWeight: '600' }}>Thursday: crowded · Friday: lighter</span></p>
        </div>

        {/* Plan a new assessment */}
        <div style={s.card}>
          <p style={s.cardTitle}>Plan a new assessment</p>
          <p style={s.assessCode}>CS304 · Case analysis · BSIT 1A</p>
          <p style={s.assessSub}>2h estimated effort · Draft, not published</p>
        </div>

        {/* Choose a less-crowded date */}
        <div style={s.card}>
          <p style={s.cardTitle}>Choose a less-crowded date</p>
          <p style={s.cardSub}>Current load → load with this draft</p>
          <div style={s.dateGrid}>
            <div style={s.dateCard}>
              <p style={s.dateLabel}>Thu 12 · Crowded</p>
              <p style={s.dateSub}>4 → 5 assessments</p>
              <p style={s.dateSub}>8h → 10h estimated</p>
              <div style={s.radioRow}>
                <div style={s.radioEmpty} />
                <span style={s.dateSub}>5:00 PM</span>
              </div>
            </div>
            <div style={{ ...s.dateCard, ...s.dateCardSelected }}>
              <p style={{ ...s.dateLabel, color: '#2563eb' }}>Fri 13 · Lighter</p>
              <p style={s.dateSub}>1 → 2 assessments</p>
              <p style={s.dateSub}>1h → 3h estimated</p>
              <div style={s.radioRow}>
                <div style={s.radioFilled} />
                <span style={{ ...s.dateSub, color: '#2563eb' }}>Selected · 5:00 PM</span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer note */}
        <p style={s.footnote}>Aggregate workload only; no individual grades shown.</p>
        <p style={s.footnote}>Apply sets this draft&apos;s date only. Nothing is rescheduled.</p>

        {/* CTA */}
        <button style={s.applyBtn}>Apply Friday, Nov 13 to draft</button>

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
  previewBtn: { fontSize: '12px', color: '#6b7280', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '8px', padding: '5px 10px', cursor: 'pointer' },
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
  assessCode: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  assessSub: { fontSize: '12px', color: '#6b7280', margin: 0 },
  dateGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  dateCard: { backgroundColor: '#f9fafb', borderRadius: '10px', padding: '10px', border: '1px solid #e5e7eb' },
  dateCardSelected: { border: '2px solid #2563eb', backgroundColor: '#eff6ff' },
  dateLabel: { fontSize: '12px', fontWeight: '700', color: '#0f1419', margin: '0 0 4px' },
  dateSub: { fontSize: '11px', color: '#6b7280', margin: '0 0 2px' },
  radioRow: { display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' },
  radioEmpty: { width: '14px', height: '14px', borderRadius: '50%', border: '2px solid #d1d5db' },
  radioFilled: { width: '14px', height: '14px', borderRadius: '50%', border: '2px solid #2563eb', backgroundColor: '#2563eb' },
  footnote: { fontSize: '11px', color: '#9ca3af', margin: '0 0 4px' },
  applyBtn: { width: '100%', backgroundColor: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginTop: '12px' },
};

export default FacultyPulse;
