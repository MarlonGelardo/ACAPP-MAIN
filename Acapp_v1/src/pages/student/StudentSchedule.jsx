import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

const SCHEDULE = {
  Mon: [
    { time: '1:00 PM – 3:00 PM', code: 'PC316', name: 'System Analysis and Design', room: 'Room 505', color: '#eff6ff', accent: '#2563eb' },
    { time: '3:30 PM – 5:00 PM', code: 'CS201', name: 'Data Structures & Algorithms', room: 'Lab 2', color: '#f0fdf4', accent: '#16a34a' },
  ],
  Tue: [
    { time: '9:00 AM – 11:00 AM', code: 'CS304', name: 'Systems Architecture', room: 'Room 402', color: '#fff7ed', accent: '#ea580c' },
  ],
  Wed: [
    { time: '1:00 PM – 3:00 PM', code: 'PC316', name: 'System Analysis and Design', room: 'Room 505', color: '#eff6ff', accent: '#2563eb' },
    { time: '3:30 PM – 5:00 PM', code: 'CS201', name: 'Data Structures & Algorithms', room: 'Lab 2', color: '#f0fdf4', accent: '#16a34a' },
  ],
  Thu: [
    { time: '9:00 AM – 11:00 AM', code: 'CS304', name: 'Systems Architecture', room: 'Room 402', color: '#fff7ed', accent: '#ea580c' },
  ],
  Fri: [
    { time: '1:00 PM – 4:00 PM', code: 'IT102', name: 'Web Development Basics', room: 'Lab 3', color: '#fdf2f8', accent: '#db2777' },
  ],
};

function StudentSchedule() {
  const navigate = useNavigate();
  const todayIdx = new Date().getDay(); // 0=Sun
  const defaultDay = todayIdx >= 1 && todayIdx <= 5 ? DAYS[todayIdx - 1] : 'Mon';
  const [day, setDay] = useState(defaultDay);

  const classes = SCHEDULE[day] || [];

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
          <h1 style={s.title}>Class Schedule</h1>
        </div>
        <p style={s.subtitle}>1st Semester · AY 2026–2027</p>

        {/* Day tabs */}
        <div style={s.dayRow}>
          {DAYS.map((d) => (
            <button key={d} style={{ ...s.dayBtn, ...(day === d ? s.dayBtnActive : {}) }} onClick={() => setDay(d)}>
              {d}
            </button>
          ))}
        </div>

        {/* Classes for selected day */}
        {classes.length === 0 ? (
          <div style={s.emptyCard}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#d1d5db" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
            </svg>
            <p style={s.emptyText}>No classes on {day}</p>
          </div>
        ) : (
          <div style={s.list}>
            {classes.map((c, i) => (
              <div key={i} style={{ ...s.classCard, backgroundColor: c.color, borderLeft: `4px solid ${c.accent}` }}>
                <div style={s.timeRow}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={c.accent} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
                  </svg>
                  <span style={{ ...s.time, color: c.accent }}>{c.time}</span>
                </div>
                <p style={s.classCode}>{c.code}</p>
                <p style={s.className}>{c.name}</p>
                <div style={s.roomRow}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 0118 0z"/><circle cx="12" cy="10" r="3"/>
                  </svg>
                  <span style={s.room}>{c.room}</span>
                </div>
              </div>
            ))}
          </div>
        )}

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
  dayRow: { display: 'flex', gap: '6px', marginBottom: '14px' },
  dayBtn: { flex: 1, padding: '10px 4px', borderRadius: '12px', border: '1px solid #e5e7eb', fontSize: '12px', fontWeight: '600', color: '#6b7280', backgroundColor: '#fff', cursor: 'pointer', textAlign: 'center' },
  dayBtnActive: { backgroundColor: '#2563eb', color: '#fff', border: '1px solid #2563eb' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  classCard: { borderRadius: '14px', padding: '14px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  timeRow: { display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '6px' },
  time: { fontSize: '12px', fontWeight: '600' },
  classCode: { fontSize: '12px', fontWeight: '700', color: '#2563eb', margin: '0 0 2px' },
  className: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' },
  roomRow: { display: 'flex', alignItems: 'center', gap: '4px' },
  room: { fontSize: '12px', color: '#6b7280' },
  emptyCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '40px 20px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' },
  emptyText: { fontSize: '14px', color: '#9ca3af', margin: 0 },
};

export default StudentSchedule;
