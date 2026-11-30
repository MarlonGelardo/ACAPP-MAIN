import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { getMyProfile } from '../../services/authService';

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

export default function FacultyPulse() {
  const navigate = useNavigate();
  const [displayName,   setDisplayName]   = useState(() => {
    const fn = localStorage.getItem('firstName') || '';
    const ln = localStorage.getItem('lastName')  || '';
    const full = (fn + ' ' + ln).trim();
    return full || localStorage.getItem('name') || '';
  });
  const [selectedDate,  setSelectedDate]  = useState('fri');
  const [applied,       setApplied]       = useState(false);
  const [showPreview,   setShowPreview]   = useState(false);
  const [profileError, setProfileError] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const syncProfile = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const account = await getMyProfile();
        if (!active) return;
        const fullName = `${account.firstName} ${account.lastName}`.trim();
        localStorage.setItem('name', fullName);
        setDisplayName(fullName);
        setProfileError('');
      } catch (error) {
        if (active) setProfileError(error.message);
      } finally {
        refreshing = false;
      }
    };

    syncProfile();
    const intervalId = window.setInterval(syncProfile, 30000);
    window.addEventListener('focus', syncProfile);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncProfile);
    };
  }, []);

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
          <h1 style={s.title}>Workload Pulse</h1>
        </div>
        <p style={s.subtitle}>Faculty · {displayName} · Assigned cohort</p>
        {profileError && <p role="alert" style={s.error}>{profileError}</p>}

        {/* Week label */}
        <div style={s.weekRow}>
          <span style={s.weekLabel}>BSIT 1A · Nov 9–15, 2026</span>
          <button style={s.previewBtn} onClick={() => setShowPreview(v => !v)}>
            {showPreview ? 'Hide data' : 'Preview data'}
          </button>
        </div>

        {showPreview && (
          <div style={{ ...s.card, backgroundColor: '#eff6ff', marginBottom: '12px' }}>
            <p style={{ fontSize: '12px', color: '#2563eb', margin: 0, lineHeight: '1.5' }}>
              Cohort: BSIT 1A · 42 students · 7 active assessments this week · Avg estimated effort: 1.6h/day
            </p>
          </div>
        )}

        {/* Bar chart card */}
        <div style={s.card}>
          <p style={s.cardTitle}>Scheduled workload</p>
          <p style={s.cardSub}>7 assessments · 11h estimated effort · not a risk score</p>
          <div style={s.chart}>
            {weekDays.map((d) => {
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
            <button style={{ ...s.dateCard, ...(selectedDate === 'thu' ? s.dateCardSelected : {}) }} onClick={() => setSelectedDate('thu')}>
              <p style={{ ...s.dateLabel, color: selectedDate === 'thu' ? '#2563eb' : '#0f1419' }}>Thu 12 · Crowded</p>
              <p style={s.dateSub}>4 → 5 assessments</p>
              <p style={s.dateSub}>8h → 10h estimated</p>
              <div style={s.radioRow}>
                <div style={{ ...s.radio, ...(selectedDate === 'thu' ? s.radioFilled : s.radioEmpty) }} />
                <span style={{ ...s.dateSub, color: selectedDate === 'thu' ? '#2563eb' : '#6b7280' }}>5:00 PM</span>
              </div>
            </button>
            <button style={{ ...s.dateCard, ...(selectedDate === 'fri' ? s.dateCardSelected : {}) }} onClick={() => setSelectedDate('fri')}>
              <p style={{ ...s.dateLabel, color: selectedDate === 'fri' ? '#2563eb' : '#0f1419' }}>Fri 13 · Lighter</p>
              <p style={s.dateSub}>1 → 2 assessments</p>
              <p style={s.dateSub}>1h → 3h estimated</p>
              <div style={s.radioRow}>
                <div style={{ ...s.radio, ...(selectedDate === 'fri' ? s.radioFilled : s.radioEmpty) }} />
                <span style={{ ...s.dateSub, color: selectedDate === 'fri' ? '#2563eb' : '#6b7280' }}>
                  {selectedDate === 'fri' ? 'Selected · ' : ''}5:00 PM
                </span>
              </div>
            </button>
          </div>
        </div>

        <p style={s.footnote}>Aggregate workload only; no individual grades shown.</p>
        <p style={s.footnote}>Apply sets this draft's date only. Nothing is rescheduled.</p>

        {applied ? (
          <div style={s.appliedBox}>
            <p style={{ fontSize: '14px', fontWeight: '700', color: '#16a34a', margin: '0 0 4px' }}>✓ Draft date applied</p>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>
              {selectedDate === 'fri' ? 'Friday, Nov 13' : 'Thursday, Nov 12'} set for CS304 Case analysis draft.
            </p>
          </div>
        ) : (
          <button style={s.applyBtn} onClick={() => setApplied(true)}>
            Apply {selectedDate === 'fri' ? 'Friday, Nov 13' : 'Thursday, Nov 12'} to draft
          </button>
        )}

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:             { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar:           { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' },
  backBtn:          { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title:            { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle:         { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },
  error:            { fontSize: '12px', color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px' },
  weekRow:          { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' },
  weekLabel:        { fontSize: '13px', fontWeight: '700', color: '#2563eb' },
  previewBtn:       { fontSize: '12px', color: '#6b7280', backgroundColor: '#f3f4f6', border: 'none', borderRadius: '8px', padding: '5px 10px', cursor: 'pointer' },
  card:             { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle:        { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  cardSub:          { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },
  chart:            { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '100px', marginBottom: '8px' },
  barCol:           { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '3px', flex: 1 },
  barLabel:         { fontSize: '12px', fontWeight: '700' },
  bar:              { width: '24px', borderRadius: '4px 4px 0 0' },
  barDay:           { fontSize: '11px', color: '#6b7280' },
  barHrs:           { fontSize: '10px', color: '#9ca3af' },
  chartNote:        { fontSize: '12px', color: '#6b7280', margin: 0 },
  assessCode:       { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  assessSub:        { fontSize: '12px', color: '#6b7280', margin: 0 },
  dateGrid:         { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' },
  dateCard:         { backgroundColor: '#f9fafb', borderRadius: '10px', padding: '10px', border: '1px solid #e5e7eb', cursor: 'pointer', textAlign: 'left' },
  dateCardSelected: { border: '2px solid #2563eb', backgroundColor: '#eff6ff' },
  dateLabel:        { fontSize: '12px', fontWeight: '700', margin: '0 0 4px' },
  dateSub:          { fontSize: '11px', color: '#6b7280', margin: '0 0 2px' },
  radioRow:         { display: 'flex', alignItems: 'center', gap: '6px', marginTop: '6px' },
  radio:            { width: '14px', height: '14px', borderRadius: '50%', flexShrink: 0 },
  radioEmpty:       { border: '2px solid #d1d5db', backgroundColor: 'transparent' },
  radioFilled:      { border: '2px solid #2563eb', backgroundColor: '#2563eb' },
  footnote:         { fontSize: '11px', color: '#9ca3af', margin: '0 0 4px' },
  applyBtn:         { width: '100%', backgroundColor: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginTop: '12px' },
  appliedBox:       { backgroundColor: '#f0fdf4', borderRadius: '12px', padding: '14px', marginTop: '12px', textAlign: 'center' },
};
