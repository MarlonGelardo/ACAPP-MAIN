import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';
import { getStudentSubjects } from '../../services/subjectService';
import { getScheduledDayIndexes, WEEK_DAYS } from '../../utils/classSchedule';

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
        
        {/* Full-Width Hero */}
        <div style={s.heroHeader}>
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button className="uniform-btn" style={s.backOnHero} onClick={() => navigate(-1)} aria-label="Go back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={s.heroEyebrow}>Academic Calendar</p>
            <h1 style={s.heroTitle}>Class Schedule</h1>
            <p style={s.heroSub}>Schedules for your currently enrolled subjects.</p>
          </div>
        </div>

        <div className="schedule-content" style={s.content}>
          {error && (
            <div role="alert" style={s.errorBanner}>
              <p style={s.errorText}>{error}</p>
            </div>
          )}

          {subjects === null && !error && (
            <div style={s.skeletonCard}>
              <div style={{ ...s.skeletonLine, width: '40%', height: 20, marginBottom: 16 }} />
              <div style={{ ...s.skeletonLine, width: '100%', height: 60 }} />
            </div>
          )}

          {subjects?.length === 0 && !error && (
            <div className="animate-fade-in" style={s.emptyCard}>
              <p style={s.emptyTitle}>No schedules available</p>
              <p style={s.emptySub}>You are not enrolled in any approved subjects.</p>
            </div>
          )}

          {subjects?.length > 0 && (
            <div className="animate-fade-in">
              {/* Day Tabs */}
              <div style={s.dayButtons} role="group" aria-label="Choose a day">
                {WEEK_DAYS.map((day, dayIndex) => (
                  <button
                    key={day}
                    type="button"
                    className="uniform-btn"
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

              {/* Classes for Selected Day */}
              <section style={s.selectedDaySection} aria-labelledby="selected-schedule-day">
                <h2 id="selected-schedule-day" style={s.dayTitle}>{selectedDay}</h2>
                
                {daySubjects.length > 0 ? (
                  <div style={s.dayClasses}>
                    {daySubjects.map((subject, idx) => (
                      <button
                        key={subject.id}
                        className="uniform-btn uniform-card"
                        style={{ ...s.classCard, animationDelay: `${idx * 0.05}s` }}
                        onClick={() => navigate(`/student/class/${encodeURIComponent(subject.code)}`)}
                      >
                        <div style={s.classHeader}>
                          <span style={s.classCode}>{subject.code} · {subject.section}</span>
                          <span style={s.classRoom}>{subject.room}</span>
                        </div>
                        <h3 style={s.className}>{subject.name}</h3>
                        <div style={s.classMetaRow}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                          <span style={s.classSchedule}>{subject.schedule}</span>
                        </div>
                        <div style={s.classMetaRow}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                          <span style={s.classFaculty}>{subject.facultyName}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div style={s.noClassesWrap}>
                    <p style={s.noClasses}>No subjects scheduled for {selectedDay}.</p>
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </div>

      {/* THIS FORCES THE BLACK BOX TO GO AWAY AND FIXES THE SQUISHED TEXT */}
      <style>{`
        /* Fixes the text being pushed to the left */
        .schedule-content {
          padding: 0 32px !important;
          margin: 0 auto !important;
          max-width: 100% !important;
        }

        /* Kills the black outline on buttons */
        .schedule-content button {
          outline: none !important;
          box-shadow: none !important;
          -webkit-tap-highlight-color: transparent !important;
        }

        /* Keeps the blue box for keyboard accessibility only */
        .schedule-content button:focus-visible {
          outline: 2px solid #2563eb !important;
          outline-offset: 2px !important;
        }
      `}</style>
    </PhoneShell>
  );
}

/* ─────────── STYLES ─────────── */
const s = {
  page: { backgroundColor: '#f4fafd', minHeight: '100vh', paddingBottom: 24 },
  content: { padding: '0 32px', width: '100%', boxSizing: 'border-box' },

  /* HERO */
  heroHeader: { position: 'relative', padding: '32px', background: 'linear-gradient(135deg, #dff2f8 0%, #c7eaf3 55%, #b3e2ef 100%)', borderBottomLeftRadius: 26, borderBottomRightRadius: 26, overflow: 'hidden', marginBottom: 24 },
  heroBlobA: { position: 'absolute', width: 250, height: 250, borderRadius: '50%', background: 'radial-gradient(circle, rgba(6,182,212,0.22) 0%, rgba(6,182,212,0) 70%)', top: -70, right: -50 },
  heroBlobB: { position: 'absolute', width: 200, height: 200, borderRadius: '50%', background: 'radial-gradient(circle, rgba(37,99,235,0.18) 0%, rgba(37,99,235,0) 70%)', bottom: -60, left: -30 },
  backOnHero: { width: 36, height: 36, borderRadius: 12, border: 'none', background: 'rgba(255,255,255,0.7)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', marginBottom: 16, position: 'relative', zIndex: 1, boxShadow: '0 2px 6px rgba(15,20,25,0.08)' },
  heroEyebrow: { fontSize: 11, fontWeight: 700, letterSpacing: 1.2, color: '#0891b2', textTransform: 'uppercase', margin: '0 0 4px' },
  heroTitle: { fontSize: 26, fontWeight: 800, color: '#0f1419', margin: '0 0 4px', letterSpacing: -0.5 },
  heroSub: { fontSize: 13, color: '#4b5563', margin: 0, fontWeight: 500 },

  /* DAY TABS */
  dayButtons: { display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 6, marginBottom: 20 },
  dayButton: { backgroundColor: '#fff', border: '1.5px solid #dbeafe', borderRadius: 12, padding: '12px 0', color: '#475569', fontSize: 13, fontWeight: 700, cursor: 'pointer', textAlign: 'center', outline: 'none' },
  selectedDayButton: { backgroundColor: '#2563eb', borderColor: '#2563eb', color: '#fff', boxShadow: '0 4px 12px rgba(37,99,235,0.28)', outline: 'none' },

  /* CONTENT SECTION */
  selectedDaySection: { backgroundColor: '#fff', borderRadius: 18, padding: '24px', boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  dayTitle: { fontSize: 20, fontWeight: 800, color: '#0f1419', margin: '0 0 20px', letterSpacing: -0.3 },
  dayClasses: { display: 'flex', flexDirection: 'column', gap: 12 },
  
  /* CLASS CARDS */
  classCard: { width: '100%', backgroundColor: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 14, padding: '16px 20px', textAlign: 'left', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 6, outline: 'none' },
  classHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  classCode: { fontSize: 12, fontWeight: 700, color: '#2563eb', letterSpacing: 0.5 },
  classRoom: { fontSize: 12, fontWeight: 700, color: '#ea580c', backgroundColor: '#fff7ed', padding: '2px 8px', borderRadius: 20 },
  className: { fontSize: 16, fontWeight: 700, color: '#0f1419', margin: '0 0 4px' },
  classMetaRow: { display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 },
  classSchedule: { fontSize: 13, fontWeight: 600, color: '#475569' },
  classFaculty: { fontSize: 13, color: '#64748b' },

  /* EMPTY & SKELETON */
  noClassesWrap: { padding: '32px 0', textAlign: 'center' },
  noClasses: { fontSize: 14, color: '#9ca3af', margin: 0, fontWeight: 500 },
  emptyCard: { backgroundColor: '#fff', borderRadius: 18, padding: '48px 24px', textAlign: 'center', boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  emptyTitle: { fontSize: 16, fontWeight: 700, color: '#0f1419', margin: '0 0 4px' },
  emptySub: { fontSize: 14, color: '#6b7280', margin: 0, lineHeight: 1.5 },
  
  skeletonCard: { backgroundColor: '#fff', borderRadius: 18, padding: '24px', boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  skeletonLine: { height: 12, borderRadius: 6, background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' },

  /* BANNERS */
  errorBanner: { display: 'flex', alignItems: 'flex-start', gap: 10, background: '#fef2f2', borderRadius: 12, padding: '14px 16px', marginBottom: 16, border: '1px solid #fecaca' },
  errorText: { fontSize: 13, lineHeight: 1.45, color: '#b91c1c', margin: 0, overflowWrap: 'anywhere' },
};

export default StudentSchedule;