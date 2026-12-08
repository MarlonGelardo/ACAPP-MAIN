import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { getFacultySubjects } from '../../services/subjectService';
import { getScheduledDayIndexes, getRoomForDay, getScheduleForDay, WEEK_DAYS } from '../../utils/classSchedule';
import './FacultySchedule.css';

const TODAY_INDEX = (new Date().getDay() + 6) % WEEK_DAYS.length;

/* =====================================================
   Small reusable pieces
   ===================================================== */
const ICONS = {
  clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  pin: <><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" /></>,
  book: <><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>,
  cap: <><path d="M22 10 12 5 2 10l10 5z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /><path d="M22 10v6" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  chevron: <path d="m6 9 6 6 6-6" />,
  arrowRight: <path d="M5 12h14M12 5l7 7-7 7" />,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></>,
  refresh: <><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></>,
  alert: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></>,
  pencil: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>,
};

function Icon({ name, size = 16, className = '', strokeWidth = 2 }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {ICONS[name]}
    </svg>
  );
}

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function useCountUp(target, duration = 800) {
  const [display, setDisplay] = useState(0);
  const fromRef = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion()) {
      fromRef.current = target;
      setDisplay(target);
      return undefined;
    }
    const from = fromRef.current;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const value = Math.round(from + (target - from) * (1 - Math.pow(1 - t, 3)));
      fromRef.current = value;
      setDisplay(value);
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, duration]);

  return display;
}

function CountUp({ value }) {
  return <>{useCountUp(value)}</>;
}

/* =====================================================
   Page
   ===================================================== */
export default function FacultySchedule() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState(null);
  const [error, setError] = useState('');
  const [selectedDayIndex, setSelectedDayIndex] = useState(TODAY_INDEX);
  const [expandedId, setExpandedId] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const mountedRef = useRef(true);
  const busyRef = useRef(false);

  const refresh = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setRefreshing(true);
    try {
      const facultySubjects = await getFacultySubjects();
      if (mountedRef.current) {
        setSubjects(facultySubjects);
        setError('');
      }
    } catch (requestError) {
      if (mountedRef.current) setError(requestError.message);
    } finally {
      busyRef.current = false;
      if (mountedRef.current) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    refresh();
    const intervalId = window.setInterval(refresh, 30000);
    window.addEventListener('focus', refresh);
    return () => {
      mountedRef.current = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refresh);
    };
  }, [refresh]);

  const approvedSubjects = useMemo(
    () => (subjects || []).filter((subject) => subject.status === 'Approved'),
    [subjects],
  );
  const selectedDay = WEEK_DAYS[selectedDayIndex];
  const daySubjects = approvedSubjects.filter((subject) =>
    getScheduledDayIndexes(subject.schedule).has(selectedDayIndex),
  );
  const weeklySubjectCount = approvedSubjects.filter(
    (subject) => getScheduledDayIndexes(subject.schedule).size > 0,
  ).length;

  const dayCounts = useMemo(
    () => WEEK_DAYS.map((_, i) => approvedSubjects.filter((s) => getScheduledDayIndexes(s.schedule).has(i)).length),
    [approvedSubjects],
  );
  const maxDayCount = Math.max(1, ...dayCounts);
  const totalSessions = dayCounts.reduce((sum, n) => sum + n, 0);
  const busiestIndex = dayCounts.indexOf(Math.max(...dayCounts));
  const nextClassDay = useMemo(() => {
    for (let step = 1; step <= WEEK_DAYS.length; step += 1) {
      const idx = (selectedDayIndex + step) % WEEK_DAYS.length;
      if (dayCounts[idx] > 0) return idx;
    }
    return null;
  }, [dayCounts, selectedDayIndex]);

  /* calendar date of the selected weekday in the current week */
  const selectedDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() - TODAY_INDEX + selectedDayIndex);
    return d.toLocaleDateString([], { month: 'long', day: 'numeric' });
  }, [selectedDayIndex]);

  const pickDay = (index) => {
    setSelectedDayIndex(index);
    setExpandedId(null);
  };

  const onPickerKeyDown = (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const dir = e.key === 'ArrowRight' ? 1 : -1;
    const next = (selectedDayIndex + dir + WEEK_DAYS.length) % WEEK_DAYS.length;
    pickDay(next);
    const buttons = e.currentTarget.querySelectorAll('button');
    if (buttons[next]) buttons[next].focus();
  };

  const hasData = subjects !== null && !error;

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <main className="faculty-schedule-page">
        {/* ================= HERO ================= */}
        <header className="faculty-schedule-hero">
          <div className="faculty-schedule-hero-bg" aria-hidden="true">
            <span className="faculty-schedule-paper" />
            <span className="faculty-schedule-blob" />
            <svg className="faculty-schedule-planner" viewBox="0 0 200 130" fill="none">
              <rect pathLength="1" x="6" y="10" width="188" height="114" rx="12" style={{ '--d': '0ms' }} />
              <path pathLength="1" d="M6 40h188" style={{ '--d': '200ms' }} />
              {[53, 100, 147].map((x, i) => (
                <path key={x} pathLength="1" d={`M${x} 40v84`} style={{ '--d': `${300 + i * 100}ms` }} />
              ))}
              <path pathLength="1" d="M6 82h188" style={{ '--d': '600ms' }} />
              <path pathLength="1" d="M30 14V4M170 14V4" style={{ '--d': '700ms' }} />
            </svg>
            <Icon name="cap" size={44} strokeWidth={1.6} className="faculty-schedule-float is-cap" />
            <Icon name="clock" size={34} strokeWidth={1.6} className="faculty-schedule-float is-clock" />
            <Icon name="book" size={36} strokeWidth={1.6} className="faculty-schedule-float is-book" />
          </div>

          <div className="faculty-schedule-heading">
            <p className="faculty-schedule-eyebrow"><Icon name="calendar" size={14} /> YOUR TEACHING WEEK</p>
            <h1>Class schedule</h1>
            <p>See your approved classes, organized by day.</p>
          </div>

          <div className="faculty-schedule-stats">
            <div className="faculty-schedule-summary" aria-label={`${weeklySubjectCount} scheduled subjects this week`}>
              <strong><CountUp value={weeklySubjectCount} /></strong>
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

        {/* ================= STATES ================= */}
        {error && (
          <div className="faculty-schedule-error" role="alert">
            <span className="faculty-schedule-error-icon"><Icon name="alert" size={18} /></span>
            <p>{error}</p>
            <button type="button" onClick={refresh} disabled={refreshing}>
              <Icon name="refresh" size={14} strokeWidth={2.5} className={refreshing ? 'is-spinning' : ''} /> Try again
            </button>
          </div>
        )}

        {subjects === null && !error && (
          <div className="faculty-schedule-loading" role="status">
            <span className="faculty-schedule-sr">Loading your class schedule...</span>
            <div className="faculty-schedule-skeleton-days">
              {WEEK_DAYS.map((day) => <span key={day} className="faculty-schedule-skeleton" />)}
            </div>
            <div className="faculty-schedule-skeleton-card" />
            <div className="faculty-schedule-skeleton-card" />
          </div>
        )}

        {hasData && approvedSubjects.length === 0 && (
          <div className="faculty-schedule-message">
            <span className="faculty-schedule-message-icon"><Icon name="book" size={26} /></span>
            <h2>No approved classes yet</h2>
            <p>Once your subject proposals are approved, your class schedule will appear here.</p>
            <button type="button" onClick={() => navigate('/faculty/classes')}>
              Manage subjects <Icon name="arrowRight" size={15} strokeWidth={2.5} />
            </button>
          </div>
        )}

        {/* ================= SCHEDULE ================= */}
        {hasData && approvedSubjects.length > 0 && (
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

            <section className="faculty-schedule-day-section" aria-labelledby="faculty-schedule-day-title">
              <div className="faculty-schedule-day-heading">
                <div>
                  <p className="faculty-schedule-eyebrow is-muted">DAILY OVERVIEW · {selectedDate.toUpperCase()}</p>
                  <h2 id="faculty-schedule-day-title" key={selectedDayIndex}>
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
                                <span><Icon name="users" size={13} /> {subject.studentCount ?? 0} students</span>
                              </span>
                            </span>
                            <Icon name="chevron" size={18} strokeWidth={2.5} className="faculty-schedule-chevron" />
                          </button>

                          <div className="faculty-schedule-expand">
                            <div className="faculty-schedule-expand-inner">
                              <p className="faculty-schedule-expand-label">Meets on</p>
                              <div className="faculty-schedule-meet-days">
                                {meetsOn.map((i) => (
                                  <button
                                    key={i}
                                    type="button"
                                    className={`faculty-schedule-meet-chip${i === selectedDayIndex ? ' is-current' : ''}`}
                                    onClick={() => pickDay(i)}
                                  >
                                    {WEEK_DAYS[i].slice(0, 3)}
                                  </button>
                                ))}
                              </div>
                              <button type="button" className="faculty-schedule-link" onClick={() => navigate('/faculty/classes')}>
                                Manage subject <Icon name="arrowRight" size={14} strokeWidth={2.5} />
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
                  <p>You have no approved subjects listed for {selectedDay}.</p>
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
