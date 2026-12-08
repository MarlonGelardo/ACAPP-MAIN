import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';
import { getStudentSubjects } from '../../services/subjectService';
import { getScheduledDayIndexes, getRoomForDay, getScheduleForDay, WEEK_DAYS } from '../../utils/classSchedule';
import '../faculty/FacultySchedule.css';

const TODAY_INDEX = (new Date().getDay() + 6) % WEEK_DAYS.length;

const ICONS = {
  clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  book: <><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  chevron: <path d="m6 9 6 6 6-6" />,
  arrowRight: <path d="M5 12h14M12 5l7 7-7 7" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  refresh: <><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></>,
  alert: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></>,
  cap: <><path d="M22 10 12 5 2 10l10 5z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /><path d="M22 10v6" /></>,
};

function Icon({ name, size = 16, className = '', strokeWidth = 2 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

export default function StudentSchedule() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState(null);
  const [error, setError] = useState('');
  const [selectedDayIndex, setSelectedDayIndex] = useState(TODAY_INDEX);
  const [expandedId, setExpandedId] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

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
  }, [retryCount]);

  const dayCounts = useMemo(
    () => WEEK_DAYS.map((_, dayIndex) =>
      (subjects || []).filter(subject => getScheduledDayIndexes(subject.schedule).has(dayIndex)).length,
    ),
    [subjects],
  );
  const maxDayCount = Math.max(1, ...dayCounts);
  const totalSessions = dayCounts.reduce((sum, count) => sum + count, 0);
  const busiestIndex = dayCounts.indexOf(Math.max(...dayCounts));
  const weeklySubjectCount = (subjects || []).filter(
    subject => getScheduledDayIndexes(subject.schedule).size > 0,
  ).length;
  const selectedDay = WEEK_DAYS[selectedDayIndex];
  const daySubjects = (subjects || []).filter(subject =>
    getScheduledDayIndexes(subject.schedule).has(selectedDayIndex),
  );
  const nextClassDay = useMemo(() => {
    for (let step = 1; step <= WEEK_DAYS.length; step += 1) {
      const index = (selectedDayIndex + step) % WEEK_DAYS.length;
      if (dayCounts[index] > 0) return index;
    }
    return null;
  }, [dayCounts, selectedDayIndex]);
  const selectedDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - TODAY_INDEX + selectedDayIndex);
    return date.toLocaleDateString([], { month: 'long', day: 'numeric' });
  }, [selectedDayIndex]);
  const hasData = subjects !== null && !error;

  const pickDay = index => {
    setSelectedDayIndex(index);
    setExpandedId(null);
  };

  const onPickerKeyDown = event => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    const nextIndex = (selectedDayIndex + direction + WEEK_DAYS.length) % WEEK_DAYS.length;
    pickDay(nextIndex);
    const buttons = event.currentTarget.querySelectorAll('button');
    if (buttons[nextIndex]) buttons[nextIndex].focus();
  };

  return (
    <PhoneShell nav={<BottomNav />}>
      <main className="faculty-schedule-page student-workspace-page">
        <header className="faculty-schedule-hero student-workspace-hero">
          <div className="faculty-schedule-hero-bg" aria-hidden="true">
            <span className="faculty-schedule-paper" />
            <span className="faculty-schedule-blob" />
            <svg className="faculty-schedule-planner" viewBox="0 0 200 130" fill="none">
              <rect pathLength="1" x="6" y="10" width="188" height="114" rx="12" style={{ '--d': '0ms' }} />
              <path pathLength="1" d="M6 40h188" style={{ '--d': '200ms' }} />
              {[53, 100, 147].map((x, index) => (
                <path key={x} pathLength="1" d={`M${x} 40v84`} style={{ '--d': `${300 + index * 100}ms` }} />
              ))}
              <path pathLength="1" d="M6 82h188" style={{ '--d': '600ms' }} />
              <path pathLength="1" d="M30 14V4M170 14V4" style={{ '--d': '700ms' }} />
            </svg>
            <Icon name="cap" size={44} strokeWidth={1.6} className="faculty-schedule-float is-cap" />
            <Icon name="clock" size={34} strokeWidth={1.6} className="faculty-schedule-float is-clock" />
            <Icon name="book" size={36} strokeWidth={1.6} className="faculty-schedule-float is-book" />
          </div>

          <div className="faculty-schedule-heading">
            <p className="faculty-schedule-eyebrow"><Icon name="calendar" size={14} /> YOUR CLASS WEEK</p>
            <h1>Class schedule</h1>
            <p>See your classes, organized by day.</p>
          </div>

          <div className="faculty-schedule-stats">
            <div className="faculty-schedule-summary" aria-label={`${weeklySubjectCount} scheduled subjects this week`}>
              <strong>{weeklySubjectCount}</strong>
              <span>{weeklySubjectCount === 1 ? 'scheduled subject' : 'scheduled subjects'} this week</span>
            </div>
            {hasData && totalSessions > 0 && (
              <div className="faculty-schedule-summary is-gold">
                <strong>{WEEK_DAYS[busiestIndex].slice(0, 3)}</strong>
                <span>busiest day · {dayCounts[busiestIndex]} {dayCounts[busiestIndex] === 1 ? 'class' : 'classes'}</span>
              </div>
            )}
          </div>
        </header>

        {error && (
          <div className="faculty-schedule-error" role="alert">
            <span className="faculty-schedule-error-icon"><Icon name="alert" size={18} /></span>
            <p>{error}</p>
            <button type="button" onClick={() => setRetryCount(count => count + 1)}>
              <Icon name="refresh" size={14} strokeWidth={2.5} /> Try again
            </button>
          </div>
        )}

        {subjects === null && !error && (
          <div className="faculty-schedule-loading" role="status">
            <span className="faculty-schedule-sr">Loading your class schedule...</span>
            <div className="faculty-schedule-skeleton-days">
              {WEEK_DAYS.map(day => <span key={day} className="faculty-schedule-skeleton" />)}
            </div>
            <div className="faculty-schedule-skeleton-card" />
            <div className="faculty-schedule-skeleton-card" />
          </div>
        )}

        {hasData && subjects.length === 0 && (
          <div className="faculty-schedule-message">
            <span className="faculty-schedule-message-icon"><Icon name="book" size={26} /></span>
            <h2>No classes assigned yet</h2>
            <p>Once you are enrolled in a subject, your class schedule will appear here.</p>
            <button type="button" onClick={() => navigate('/student/classes')}>
              Browse classes <Icon name="arrowRight" size={15} strokeWidth={2.5} />
            </button>
          </div>
        )}

        {hasData && subjects.length > 0 && (
          <>
            <div className="faculty-schedule-day-picker" role="group" aria-label="Choose a day" onKeyDown={onPickerKeyDown}>
              {WEEK_DAYS.map((day, dayIndex) => {
                const selected = selectedDayIndex === dayIndex;
                const count = dayCounts[dayIndex];
                return (
                  <button
                    key={day}
                    type="button"
                    className={`faculty-schedule-day${selected ? ' is-selected' : ''}${dayIndex === TODAY_INDEX ? ' is-today' : ''}${count === 0 ? ' is-empty' : ''}`}
                    style={{ '--i': dayIndex, '--load': `${count === 0 ? 4 : 10 + (count / maxDayCount) * 90}%` }}
                    onClick={() => pickDay(dayIndex)}
                    aria-label={`${day}, ${count} ${count === 1 ? 'class' : 'classes'}${dayIndex === TODAY_INDEX ? ', today' : ''}`}
                    aria-pressed={selected}
                  >
                    <span className="faculty-schedule-day-name">{day.slice(0, 3)}</span>
                    <span className="faculty-schedule-day-count">{count}</span>
                    <span className="faculty-schedule-day-load" aria-hidden="true"><span /></span>
                    {dayIndex === TODAY_INDEX && <small>Today</small>}
                  </button>
                );
              })}
            </div>

            <section className="faculty-schedule-day-section" aria-labelledby="student-schedule-day-title">
              <div className="faculty-schedule-day-heading">
                <div>
                  <p className="faculty-schedule-eyebrow is-muted">DAILY OVERVIEW · {selectedDate.toUpperCase()}</p>
                  <h2 id="student-schedule-day-title" key={selectedDayIndex}>
                    {selectedDay}
                    {selectedDayIndex === TODAY_INDEX && <span className="faculty-schedule-today-tag">Today</span>}
                  </h2>
                </div>
                <span className="faculty-schedule-day-pill" key={`c-${selectedDayIndex}`}>
                  {daySubjects.length} {daySubjects.length === 1 ? 'class' : 'classes'}
                </span>
              </div>

              {daySubjects.length > 0 ? (
                <div className="faculty-schedule-list" key={selectedDayIndex}>
                  {daySubjects.map((subject, index) => {
                    const open = expandedId === subject.id;
                    const meetsOn = [...getScheduledDayIndexes(subject.schedule)].sort((a, b) => a - b);
                    return (
                      <article
                        key={subject.id}
                        className={`faculty-schedule-card${index % 2 ? ' is-violet' : ''}${open ? ' is-open' : ''}`}
                        style={{ '--delay': `${index * 70}ms` }}
                      >
                        <div className="faculty-schedule-card-accent" aria-hidden="true" />
                        <div className="faculty-schedule-card-body">
                          <button
                            type="button"
                            className="faculty-schedule-card-main"
                            aria-expanded={open}
                            onClick={() => setExpandedId(open ? null : subject.id)}
                          >
                            <span className="faculty-schedule-card-content">
                              <span className="faculty-schedule-course-heading">
                                <span className="faculty-schedule-course-code">{subject.code}</span>
                                <span className="faculty-schedule-section">{subject.section}</span>
                              </span>
                              <h3>{subject.name}</h3>
                              <span className="faculty-schedule-time"><Icon name="clock" size={14} /> {getScheduleForDay(subject.schedule, selectedDayIndex)}</span>
                              <span className="faculty-schedule-meta">
                                <span><Icon name="pin" size={13} /> {getRoomForDay(subject.room, subject.schedule, selectedDayIndex) || 'Room not specified'}</span>
                                <span><Icon name="users" size={13} /> {subject.facultyName || 'Faculty not listed'}</span>
                              </span>
                            </span>
                            <Icon name="chevron" size={18} strokeWidth={2.5} className="faculty-schedule-chevron" />
                          </button>

                          <div className="faculty-schedule-expand">
                            <div className="faculty-schedule-expand-inner">
                              <p className="faculty-schedule-expand-label">Meets on</p>
                              <div className="faculty-schedule-meet-days">
                                {meetsOn.map(index => (
                                  <button
                                    key={index}
                                    type="button"
                                    className={`faculty-schedule-meet-chip${index === selectedDayIndex ? ' is-current' : ''}`}
                                    onClick={() => pickDay(index)}
                                  >
                                    {WEEK_DAYS[index].slice(0, 3)}
                                  </button>
                                ))}
                              </div>
                              <button type="button" className="faculty-schedule-link" onClick={() => navigate(`/student/class/${encodeURIComponent(subject.code)}`)}>
                                Open class <Icon name="arrowRight" size={14} strokeWidth={2.5} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              ) : (
                <div className="faculty-schedule-empty" key={`e-${selectedDayIndex}`}>
                  <span className="faculty-schedule-empty-icon" aria-hidden="true"><Icon name="sun" size={22} /></span>
                  <h3>No classes scheduled</h3>
                  <p>You have no subjects listed for {selectedDay}.</p>
                  {nextClassDay !== null && (
                    <button type="button" className="faculty-schedule-link is-solid" onClick={() => pickDay(nextClassDay)}>
                      Jump to {WEEK_DAYS[nextClassDay]} <Icon name="arrowRight" size={14} strokeWidth={2.5} />
                    </button>
                  )}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </PhoneShell>
  );
}
