import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { getFacultySubjects } from '../../services/subjectService';
import { getScheduledDayIndexes, WEEK_DAYS } from '../../utils/classSchedule';
import './FacultySchedule.css';

const TODAY_INDEX = (new Date().getDay() + 6) % WEEK_DAYS.length;

export default function FacultySchedule() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState(null);
  const [error, setError] = useState('');
  const [selectedDayIndex, setSelectedDayIndex] = useState(TODAY_INDEX);

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const facultySubjects = await getFacultySubjects();
        if (active) {
          setSubjects(facultySubjects);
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

  const approvedSubjects = useMemo(
    () => (subjects || []).filter(subject => subject.status === 'Approved'),
    [subjects],
  );
  const selectedDay = WEEK_DAYS[selectedDayIndex];
  const daySubjects = approvedSubjects.filter(subject =>
    getScheduledDayIndexes(subject.schedule).has(selectedDayIndex)
  );
  const weeklySubjectCount = approvedSubjects.filter(subject =>
    getScheduledDayIndexes(subject.schedule).size > 0
  ).length;

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <main className="faculty-schedule-page">
        <header className="faculty-schedule-hero">
          <div className="faculty-schedule-heading">
            <p className="faculty-schedule-eyebrow">YOUR TEACHING WEEK</p>
            <h1>Class schedule</h1>
            <p>See your approved classes, organized by day.</p>
          </div>
          <div className="faculty-schedule-summary" aria-label={`${weeklySubjectCount} scheduled subjects this week`}>
            <strong>{weeklySubjectCount}</strong>
            <span>{weeklySubjectCount === 1 ? 'scheduled subject' : 'scheduled subjects'} this week</span>
          </div>
        </header>

        {error && <p className="faculty-schedule-error" role="alert">{error}</p>}
        {subjects === null && !error && (
          <p className="faculty-schedule-message" role="status">Loading your class schedule...</p>
        )}
        {subjects !== null && !error && approvedSubjects.length === 0 && (
          <div className="faculty-schedule-message">
            <h2>No approved classes yet</h2>
            <p>Once your subject proposals are approved, your class schedule will appear here.</p>
            <button type="button" onClick={() => navigate('/faculty/classes')}>Manage subjects</button>
          </div>
        )}
        {subjects !== null && !error && approvedSubjects.length > 0 && (
          <>
            <div className="faculty-schedule-day-picker" role="group" aria-label="Choose a day">
              {WEEK_DAYS.map((day, dayIndex) => (
                <button
                  key={day}
                  type="button"
                  className={`faculty-schedule-day${selectedDayIndex === dayIndex ? ' is-selected' : ''}`}
                  onClick={() => setSelectedDayIndex(dayIndex)}
                  aria-label={day}
                  aria-pressed={selectedDayIndex === dayIndex}
                >
                  <span>{day.slice(0, 3)}</span>
                  {dayIndex === TODAY_INDEX && <small>Today</small>}
                </button>
              ))}
            </div>

            <section className="faculty-schedule-day-section" aria-labelledby="faculty-schedule-day-title">
              <div className="faculty-schedule-day-heading">
                <div>
                  <p className="faculty-schedule-eyebrow">DAILY OVERVIEW</p>
                  <h2 id="faculty-schedule-day-title">{selectedDay}</h2>
                </div>
                <span className="faculty-schedule-day-count">
                  {daySubjects.length} {daySubjects.length === 1 ? 'class' : 'classes'}
                </span>
              </div>

              {daySubjects.length > 0 ? (
                <div className="faculty-schedule-list">
                  {daySubjects.map((subject, index) => (
                    <article
                      key={subject.id}
                      className={`faculty-schedule-card${index % 2 ? ' is-violet' : ''}`}
                    >
                      <div className="faculty-schedule-card-accent" aria-hidden="true" />
                      <div className="faculty-schedule-card-content">
                        <div className="faculty-schedule-course-heading">
                          <span className="faculty-schedule-course-code">{subject.code}</span>
                          <span className="faculty-schedule-section">{subject.section}</span>
                        </div>
                        <h3>{subject.name}</h3>
                        <p className="faculty-schedule-time">{subject.schedule}</p>
                        <div className="faculty-schedule-meta">
                          <span>{subject.room || 'Room not specified'}</span>
                          <span>{subject.studentCount ?? 0} students</span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="faculty-schedule-empty">
                  <span className="faculty-schedule-empty-icon" aria-hidden="true">☀</span>
                  <h3>No classes scheduled</h3>
                  <p>You have no approved subjects listed for {selectedDay}.</p>
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </PhoneShell>
  );
}
