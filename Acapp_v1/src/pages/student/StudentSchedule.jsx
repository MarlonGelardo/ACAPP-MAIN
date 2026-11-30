import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';
import { getStudentSubjects } from '../../services/subjectService';

const WEEK_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_INDEX_BY_NAME = new Map([
  ['monday', 0], ['mon', 0],
  ['tuesday', 1], ['tue', 1], ['tues', 1],
  ['wednesday', 2], ['wed', 2],
  ['thursday', 3], ['thu', 3], ['thur', 3], ['thurs', 3],
  ['friday', 4], ['fri', 4],
  ['saturday', 5], ['sat', 5],
  ['sunday', 6], ['sun', 6],
]);
const DAY_NAME_PATTERN = /\b(Monday|Mon|Tuesday|Tues|Tue|Wednesday|Wed|Thursday|Thurs|Thur|Thu|Friday|Fri|Saturday|Sat|Sunday|Sun)\b/gi;

function getScheduledDayIndexes(schedule = '') {
  const value = String(schedule);
  const matches = [...value.matchAll(DAY_NAME_PATTERN)];
  const scheduledDays = new Set();

  matches.forEach((match, index) => {
    const currentDay = DAY_INDEX_BY_NAME.get(match[0].toLowerCase());
    scheduledDays.add(currentDay);

    const nextMatch = matches[index + 1];
    if (!nextMatch) return;

    const gap = value.slice(match.index + match[0].length, nextMatch.index);
    if (!/^\s*(?:-|to)\s*$/i.test(gap)) return;

    const nextDay = DAY_INDEX_BY_NAME.get(nextMatch[0].toLowerCase());
    let day = currentDay;
    while (day !== nextDay) {
      day = (day + 1) % WEEK_DAYS.length;
      scheduledDays.add(day);
    }
  });

  return scheduledDays;
}

function StudentSchedule() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState(null);
  const [error, setError] = useState('');
  const [selectedDayIndex, setSelectedDayIndex] = useState(() => (new Date().getDay() + 6) % WEEK_DAYS.length);

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const enrolledSubjects = await getStudentSubjects();
        if (active) {
          setSubjects(enrolledSubjects);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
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

  const selectedDay = WEEK_DAYS[selectedDayIndex];
  const daySubjects = subjects?.filter(subject => getScheduledDayIndexes(subject.schedule).has(selectedDayIndex)) ?? [];

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)} aria-label="Go back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h1 style={s.title}>Class Schedule</h1>
        </div>
        <p style={s.subtitle}>Schedules for your currently enrolled subjects.</p>

        {error && <p role="alert" style={s.error}>{error}</p>}
        {subjects === null && !error && <p style={s.emptyText}>Loading your schedules...</p>}
        {subjects?.length === 0 && !error && <p style={s.emptyText}>No schedules are available because you are not enrolled in any approved subjects.</p>}
        {subjects?.length > 0 && (
          <>
            <div style={s.dayButtons} role="group" aria-label="Choose a day">
              {WEEK_DAYS.map((day, dayIndex) => (
                <button
                  key={day}
                  type="button"
                  style={{ ...s.dayButton, ...(selectedDayIndex === dayIndex ? s.selectedDayButton : {}) }}
                  onClick={() => setSelectedDayIndex(dayIndex)}
                  aria-label={day}
                  aria-pressed={selectedDayIndex === dayIndex}
                  title={day}
                >
                  {day.slice(0, 3)}
                </button>
              ))}
            </div>
            <section style={s.selectedDaySection} aria-labelledby="selected-schedule-day">
              <h2 id="selected-schedule-day" style={s.dayTitle}>{selectedDay}</h2>
              {daySubjects.length > 0 ? (
                <div style={s.dayClasses}>
                  {daySubjects.map(subject => (
                    <button
                      key={subject.id}
                      style={s.classCard}
                      onClick={() => navigate(`/student/class/${encodeURIComponent(subject.code)}`)}
                    >
                      <p style={s.classCode}>{subject.code} · {subject.section}</p>
                      <p style={s.className}>{subject.name}</p>
                      <p style={s.schedule}>{subject.schedule}</p>
                      <p style={s.room}>{subject.room} · {subject.facultyName}</p>
                    </button>
                  ))}
                </div>
              ) : (
                <p style={s.noClasses}>No subjects scheduled for {selectedDay}.</p>
              )}
            </section>
          </>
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
  dayButtons: { display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '5px', marginBottom: '12px' },
  dayButton: { backgroundColor: '#fff', border: '1px solid #cfe7ef', borderRadius: '10px', padding: '9px 2px', color: '#475569', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
  selectedDayButton: { backgroundColor: '#2563eb', borderColor: '#2563eb', color: '#fff' },
  selectedDaySection: { backgroundColor: '#f0f9fc', borderRadius: '14px', padding: '12px', border: '1px solid #cfe7ef' },
  dayTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 9px' },
  dayClasses: { display: 'flex', flexDirection: 'column', gap: '8px' },
  classCard: { width: '100%', backgroundColor: '#fff', border: 'none', borderRadius: '14px', padding: '14px 16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', textAlign: 'left', cursor: 'pointer' },
  classCode: { fontSize: '12px', fontWeight: '700', color: '#2563eb', margin: '0 0 4px' },
  className: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' },
  schedule: { fontSize: '13px', fontWeight: '600', color: '#374151', margin: '0 0 4px' },
  room: { fontSize: '12px', color: '#6b7280', margin: 0 },
  noClasses: { fontSize: '12px', color: '#6b7280', margin: 0, padding: '8px 2px' },
  emptyText: { backgroundColor: '#fff', borderRadius: '14px', padding: '24px 16px', textAlign: 'center', fontSize: '13px', color: '#6b7280' },
  error: { backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px', fontSize: '12px', lineHeight: '1.4', color: '#dc2626', overflowWrap: 'anywhere' },
};

export default StudentSchedule;
