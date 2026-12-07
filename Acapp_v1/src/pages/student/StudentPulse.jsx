import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';
import { getStudentAnnouncements } from '../../services/announcementService';
import { getStudentGrades } from '../../services/gradeService';
import { getStudentMaterials } from '../../services/materialService';
import { getStudentSubjects } from '../../services/subjectService';
import { getStudentExams } from '../../services/examService';
import { getStudentAssignments } from '../../services/assignmentService';
import { getGradeHealth, getWeightedPercentage } from '../../utils/gradeHealth';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function StudentPulse() {
  const navigate = useNavigate();
  const [records, setRecords] = useState({
    subjects: null,
    grades: null,
    announcements: null,
    materials: null,
    exams: null,
    assignments: null,
  });
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const results = await Promise.allSettled([
          getStudentSubjects(),
          getStudentGrades(),
          getStudentAnnouncements(),
          getStudentMaterials(),
          getStudentExams(),
          getStudentAssignments(),
        ]);
        if (!active) return;

        const nextRecords = {};
        const nextErrors = [];
        [
          ['subjects', 'Enrolled subjects'],
          ['grades', 'Published scores'],
          ['announcements', 'Announcements'],
          ['materials', 'Learning materials'],
          ['exams', 'Exam schedules'],
          ['assignments', 'Assignments'],
        ].forEach(([key, label], index) => {
          if (results[index].status === 'fulfilled') nextRecords[key] = results[index].value;
          else nextErrors.push(`${label} could not be loaded: ${results[index].reason?.message || String(results[index].reason)}`);
        });
        setRecords(current => ({ ...current, ...nextRecords }));
        setErrors(nextErrors);
      } finally {
        if (active) setLoading(false);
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

  const upcomingExams = records.exams?.filter(exam => new Date(exam.startsAt) >= new Date()) || [];
  const upcomingAssignments = records.assignments?.filter(assignment => new Date(assignment.dueAt) >= new Date()) || [];
  const overdueAssignments = records.assignments?.filter(assignment => !assignment.isSubmitted && new Date(assignment.dueAt) < new Date()) || [];
  const weekStart = new Date();
  weekStart.setHours(0, 0, 0, 0);
  weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
  const activityDays = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + index);
    const submissions = (records.assignments || []).filter(assignment => {
      const submittedAt = assignment.submissionUploadedAt;
      return assignment.isSubmitted && submittedAt && new Date(submittedAt).toDateString() === date.toDateString();
    }).length;
    const assessments = [...(records.assignments || []), ...(records.exams || [])].filter(assessment => {
      const scheduledAt = assessment.dueAt || assessment.startsAt;
      return scheduledAt && new Date(scheduledAt).toDateString() === date.toDateString();
    });
    const classes = new Set(assessments.map(assessment => assessment.subjectCode || assessment.subjectId)).size;
    return { date, day: date.toLocaleDateString([], { weekday: 'short' }), submissions, classes };
  });
  const busiestSubmissionDay = activityDays.reduce((busy, day) => day.submissions > busy.submissions ? day : busy, activityDays[0]);
  const busiestClassDay = activityDays.reduce((busy, day) => day.classes > busy.classes ? day : busy, activityDays[0]);
  const maxActivity = Math.max(...activityDays.flatMap(day => [day.submissions, day.classes]), 1);
  const gradeHealthBySubject = [...(records.grades || []).reduce((groups, grade) => {
    const key = `${grade.subjectId}:${grade.semester}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(grade);
    return groups;
  }, new Map()).entries()].map(([key, grades]) => {
    const percentage = getWeightedPercentage(grades);
    return { key, grades, percentage, status: getGradeHealth(percentage) };
  }).sort((left, right) => (left.status.key === 'priority' ? 0 : left.status.key === 'support' ? 1 : 2) - (right.status.key === 'priority' ? 0 : right.status.key === 'support' ? 1 : 2) || (left.percentage ?? 101) - (right.percentage ?? 101));
  const supportSubjects = gradeHealthBySubject.filter(group => group.status.key === 'priority' || group.status.key === 'support');
  const counts = [
    { label: 'Enrolled subjects', value: records.subjects?.length, color: '#2563eb' },
    { label: 'Published scores', value: records.grades?.length, color: '#16a34a' },
    { label: 'Shared materials', value: records.materials?.length, color: '#0891b2' },
    { label: 'Announcements', value: records.announcements?.length, color: '#ea580c' },
    { label: 'Upcoming exams', value: records.exams === null ? undefined : upcomingExams.length, color: '#7c3aed' },
    { label: 'Upcoming deadlines', value: records.assignments === null ? undefined : upcomingAssignments.length, color: '#db2777' },
  ];

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page} className="student-workspace-page">
        
        {/* Full-Width Hero */}
        <div className="student-pulse-hero student-workspace-hero" style={s.heroHeader}>
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button className="uniform-btn student-pulse-back" style={s.backOnHero} onClick={() => navigate(-1)} aria-label="Go back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p className="student-pulse-eyebrow" style={s.heroEyebrow}>Live Overview</p>
            <h1 className="student-pulse-title" style={s.heroTitle}>Academic Pulse</h1>
            <p className="student-pulse-subtitle" style={s.heroSub}>Live records for your enrolled subjects.</p>
          </div>
        </div>

        <div className="student-pulse-content" style={s.content}>
          {errors.map(error => (
            <div key={error} role="alert" style={s.errorBanner}>
              <p style={s.errorText}>{error}</p>
            </div>
          ))}

          <div className="animate-fade-in" style={{ ...s.card, borderLeft: `4px solid ${overdueAssignments.length ? '#dc2626' : '#16a34a'}` }}>
            <div style={s.cardHeaderRow}>
              <div style={{ ...s.cardIconBubble, background: overdueAssignments.length ? '#fef2f2' : '#f0fdf4' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={overdueAssignments.length ? '#dc2626' : '#16a34a'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8v4l3 2"/><circle cx="12" cy="12" r="10"/></svg>
              </div>
              <p style={s.cardTitle}>Needs your attention</p>
            </div>
            {loading && records.assignments === null ? <p style={s.empty}>Checking your assignment status...</p> : overdueAssignments.length ? (
              overdueAssignments.slice(0, 3).map((assignment, index) => (
                <button key={assignment.id} className="uniform-btn" style={{ ...s.rowItem, borderTopWidth: index === 0 ? 0 : 1 }} onClick={() => navigate('/student/deadlines')}>
                  <span style={s.rowInfo}><span style={s.rowTitle}>{assignment.title} · {assignment.subjectCode}</span><span style={{ ...s.rowMeta, color: '#b91c1c' }}>Overdue · {formatDate(assignment.dueAt)}</span></span>
                  <span style={{ ...s.actionPill, color: '#b91c1c', backgroundColor: '#fef2f2', borderColor: '#fecaca' }}>Submit</span>
                </button>
              ))
            ) : <p style={s.empty}>You’re up to date. No overdue assignments.</p>}
            <button className="uniform-btn" style={{ ...s.viewAllBtn, marginTop: 8 }} onClick={() => navigate('/student/pulse')}>View performance tracker</button>
          </div>

          <div className="animate-fade-in" style={{ ...s.card, borderLeft: `4px solid ${supportSubjects.length ? '#d97706' : '#16a34a'}` }}>
            <div style={s.cardHeaderRow}>
              <div style={{ ...s.cardIconBubble, background: supportSubjects.length ? '#fff7ed' : '#f0fdf4' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={supportSubjects.length ? '#d97706' : '#16a34a'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3 2.7 20h18.6L12 3Z"/><path d="M12 9v4m0 3h.01"/></svg>
              </div>
              <p style={s.cardTitle}>Performance tracker</p>
            </div>
            {loading && records.grades === null ? <p style={s.empty}>Loading published scores...</p> : gradeHealthBySubject.length === 0 ? (
              <p style={s.empty}>Your performance status will appear when faculty publish assessment scores.</p>
            ) : (
              <>
                <p style={s.activitySubtitle}>{supportSubjects.length ? `${supportSubjects.length} subject${supportSubjects.length === 1 ? '' : 's'} may need attention` : 'Your published scores are at or above the passing threshold.'} · Performance indicator based on points earned</p>
                {gradeHealthBySubject.slice(0, 5).map(group => {
                  const sample = group.grades[0];
                  return (
                    <div key={group.key} style={s.healthRow}>
                      <span style={s.rowInfo}><span style={s.rowTitle}>{sample.subjectCode} · {sample.subjectName}</span><span style={s.rowMeta}>{group.grades[0].semester} semester · {group.percentage.toFixed(1)}%</span></span>
                      <span style={{ ...s.healthPill, color: group.status.color, backgroundColor: group.status.background }}>{group.status.label}</span>
                    </div>
                  );
                })}
              </>
            )}
            <button className="uniform-btn" style={{ ...s.viewAllBtn, marginTop: 8 }} onClick={() => navigate('/student/grades')}>View submitted grades</button>
          </div>

          <div className="animate-fade-in" style={s.card}>
            <div style={s.cardHeaderRow}>
              <div style={{ ...s.cardIconBubble, background: '#eff6ff' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18M7 14l4-4 4 4 6-7" /></svg>
              </div>
              <p style={s.cardTitle}>Published performance scores</p>
            </div>
            {records.grades === null ? <p style={s.empty}>Loading scores...</p> : records.grades.length === 0 ? (
              <p style={s.empty}>Scores published by your teachers will appear here.</p>
            ) : [...records.grades].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)).slice(0, 10).map((score, index) => (
              <div key={`${score.id}-${score.updatedAt}`} style={{ ...s.healthRow, borderTopWidth: index === 0 ? 0 : 1 }}>
                <span style={s.rowInfo}><span style={s.rowTitle}>{score.assessmentName}</span><span style={s.rowMeta}>{score.subjectCode} · {score.subjectName} · {score.semester} semester</span></span>
                <strong style={{ ...s.rowTitle, whiteSpace: 'nowrap' }}>{score.score} / {score.maxScore}</strong>
              </div>
            ))}
          </div>

          <div className="animate-fade-in" style={s.card}>
            <div style={s.cardHeaderRow}>
              <div style={{ ...s.cardIconBubble, background: '#eff6ff' }}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18M7 14l4-4 4 4 6-7" /></svg>
              </div>
              <p style={s.cardTitle}>Submission and class activity</p>
            </div>
            <p style={s.activitySubtitle}>Your submissions and classes with assessments · {weekStart.toLocaleDateString([], { month: 'short', day: 'numeric' })}–{activityDays[6].date.toLocaleDateString([], { month: 'short', day: 'numeric' })}</p>
            <div role="img" aria-label={`Daily submissions and class assessments. Busiest submission day: ${busiestSubmissionDay.day}, ${busiestSubmissionDay.submissions}. Busiest class day: ${busiestClassDay.day}, ${busiestClassDay.classes} classes.`} style={s.activityChart}>
              {activityDays.map(day => {
                const submissionHeight = day.submissions ? Math.max(8, day.submissions / maxActivity * 76) : 4;
                const classHeight = day.classes ? Math.max(8, day.classes / maxActivity * 76) : 4;
                return (
                  <div key={day.date.toISOString()} style={s.activityColumn}>
                    <span style={s.activityCount}>{day.submissions}/{day.classes}</span>
                    <div style={s.activityBars}>
                      <span style={{ ...s.activityBar, height: submissionHeight, backgroundColor: day.submissions && day.submissions === busiestSubmissionDay.submissions ? '#e8871e' : '#79b4e8' }} />
                      <span style={{ ...s.activityBar, height: classHeight, backgroundColor: day.classes && day.classes === busiestClassDay.classes ? '#16896d' : '#8bd2bd' }} />
                    </div>
                    <span style={s.activityDay}>{day.day}</span>
                  </div>
                );
              })}
            </div>
            <div style={s.activitySummary}>
              <span style={{ ...s.activityPill, color: '#9a570d', background: '#fff4e5' }}>{busiestSubmissionDay.submissions ? `${busiestSubmissionDay.day} busiest for your submissions · ${busiestSubmissionDay.submissions}` : 'No submissions recorded this week'}</span>
              <span style={{ ...s.activityPill, color: '#0c7a68', background: '#e6f7f3' }}>{records.assignments === null || records.exams === null ? 'Loading class schedule...' : busiestClassDay.classes ? `${busiestClassDay.day} busiest for classes · ${busiestClassDay.classes}` : 'No class assessments this week'}</span>
            </div>
            <div style={s.activityLegend}><span><i style={{ ...s.legendDot, background: '#e8871e' }} /> Submissions</span><span><i style={{ ...s.legendDot, background: '#16896d' }} /> Classes with assessments</span></div>
          </div>

          {/* Stats Grid */}
          <div className="animate-fade-in student-pulse-stats" style={s.statsGrid}>
            {counts.map((item, idx) => (
              <div key={item.label} className="uniform-card student-pulse-stat-card" style={{ ...s.statCard, animationDelay: `${idx * 0.05}s` }}>
                <div className="student-pulse-stat-icon" style={{ ...s.statIconWrap, backgroundColor: `${item.color}15`, color: item.color }}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
                  </svg>
                </div>
                <div>
                  <p className="student-pulse-stat-value" style={{ ...s.statValue, color: item.value === undefined ? '#9ca3af' : item.color }}>
                    {item.value === undefined ? '—' : item.value}
                  </p>
                  <p className="student-pulse-stat-label" style={s.statLabel}>{item.label}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Enrolled Subjects Card */}
          <div className="animate-fade-in" style={s.card}>
            <div style={s.cardHeaderRow}>
              <div style={s.cardIconBubble}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>
              </div>
              <p style={s.cardTitle}>My enrolled subjects</p>
            </div>
            
            {loading && records.subjects === null && <p style={s.empty}>Loading subjects...</p>}
            {!loading && records.subjects === null && <p style={s.empty}>Subject records are unavailable.</p>}
            {records.subjects?.length === 0 && <p style={s.empty}>No approved subjects are currently assigned to your account.</p>}
            
            {records.subjects?.map((subject, index) => (
              <button
                key={subject.id}
                className="uniform-btn"
                style={{ ...s.rowItem, borderTopWidth: index === 0 ? 0 : 1 }}
                onClick={() => navigate(`/student/class/${encodeURIComponent(subject.code)}`)}
              >
                <span style={s.rowInfo}>
                  <span style={s.rowTitle}>{subject.code} · {subject.name}</span>
                  <span style={s.rowMeta}>{subject.section} · {subject.schedule} · {subject.room}</span>
                </span>
                <span style={s.actionPill}>Open</span>
              </button>
            ))}
          </div>

          {/* Upcoming Exams & Deadlines Card */}
          <div className="animate-fade-in" style={s.card}>
            <div style={s.cardHeaderRow}>
              <div style={s.cardIconBubble}>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
              </div>
              <p style={s.cardTitle}>Upcoming exams & deadlines</p>
              <button className="uniform-btn" style={s.viewAllBtn} onClick={() => navigate('/student/exams', { state: { returnTo: '/student/pulse' } })}>
                View All
              </button>
            </div>
            
            {records.exams === null || records.assignments === null ? (
              <p style={s.empty}>{loading ? 'Loading exam schedules and assignments...' : 'Some assessment records are unavailable.'}</p>
            ) : upcomingExams.length === 0 && upcomingAssignments.length === 0 ? (
              <p style={s.empty}>No upcoming exams or deadlines for your enrolled subjects.</p>
            ) : (
              <>
                {upcomingExams.slice(0, 3).map((exam, idx) => (
                  <button 
                    key={`exam-${exam.id}`} 
                    className="uniform-btn"
                    style={{ ...s.rowItem, borderTopWidth: idx === 0 ? 0 : 1 }} 
                    onClick={() => navigate(`/student/exams/${exam.id}`, { state: { returnTo: '/student/pulse' } })}
                  >
                    <span style={s.rowInfo}>
                      <span style={s.rowTitle}>{exam.title} · {exam.subjectCode}</span>
                      <span style={s.rowMeta}>{formatDate(exam.startsAt)} · Room {exam.room}</span>
                    </span>
                    <span style={{ ...s.actionPill, color: '#ea580c', backgroundColor: '#fff7ed', borderColor: '#fed7aa' }}>Exam</span>
                  </button>
                ))}
                {upcomingAssignments.slice(0, 3).map((assignment, idx) => (
                  <button 
                    key={`assignment-${assignment.id}`} 
                    className="uniform-btn"
                    style={{ ...s.rowItem, borderTopWidth: (upcomingExams.length === 0 && idx === 0) ? 0 : 1 }} 
                    onClick={() => navigate('/student/deadlines')}
                  >
                    <span style={s.rowInfo}>
                      <span style={s.rowTitle}>{assignment.title} · {assignment.subjectCode}</span>
                      <span style={s.rowMeta}>Due {formatDate(assignment.dueAt)} · {assignment.isSubmitted ? 'Submitted' : 'Not submitted'}</span>
                    </span>
                    <span style={{ ...s.actionPill, color: '#7c3aed', backgroundColor: '#f5f3ff', borderColor: '#ddd6fe' }}>Task</span>
                  </button>
                ))}
              </>
            )}
          </div>

        </div>
      </div>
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
  heroEyebrow: { fontSize: 11, fontWeight: 700, letterSpacing: 1.2, color: '#FFFFFF', textTransform: 'uppercase', margin: '0 0 4px' },
  heroTitle: { fontSize: 26, fontWeight: 800, color: '#FFFFFF', margin: '0 0 4px', letterSpacing: -0.5 },
  heroSub: { fontSize: 13, color: '#FFFFFF', margin: 0, fontWeight: 500 },

  /* STATS GRID */
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginBottom: 16 },
  statCard: { backgroundColor: '#fff', borderRadius: 16, padding: '20px', display: 'flex', alignItems: 'center', gap: 16, boxShadow: '0 4px 16px rgba(15,20,25,0.06)' },
  statIconWrap: { width: 42, height: 42, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  statValue: { fontSize: 24, fontWeight: 800, margin: '0 0 2px', lineHeight: 1 },
  statLabel: { fontSize: 12, color: '#6b7280', margin: 0, fontWeight: 500 },

  /* CARDS */
  card: { backgroundColor: '#fff', borderRadius: 18, padding: '20px', marginBottom: 16, boxShadow: '0 4px 18px rgba(15,20,25,0.06)' },
  cardHeaderRow: { display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 },
  cardIconBubble: { width: 32, height: 32, borderRadius: 10, background: 'linear-gradient(135deg, #ecfeff, #e0f2fe)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  cardTitle: { fontSize: 15, fontWeight: 700, color: '#172b45', margin: 0, flex: 1 },
  viewAllBtn: { background: 'none', border: '1px solid #dbeafe', borderRadius: 8, padding: '6px 12px', fontSize: 12, fontWeight: 700, color: '#2563eb', cursor: 'pointer' },
  activitySubtitle: { fontSize: 11, color: '#6b7280', margin: '-8px 0 14px' },
  activityChart: { display: 'flex', alignItems: 'stretch', justifyContent: 'space-between', gap: 4, height: 124, padding: '0 0 8px', borderBottom: '1px solid #e5e7eb' },
  healthRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, borderTop: '1px solid #f1f5f9', padding: '12px 0' },
  healthPill: { flexShrink: 0, maxWidth: '45%', textAlign: 'center', borderRadius: 999, padding: '5px 8px', fontSize: 10, fontWeight: 700 },
  activityColumn: { display: 'flex', flex: 1, minWidth: 0, flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', gap: 3 },
  activityCount: { minHeight: 14, fontSize: 9, fontWeight: 700, color: '#64748b' },
  activityBars: { display: 'flex', height: 82, width: '100%', alignItems: 'flex-end', justifyContent: 'center', gap: 2 },
  activityBar: { display: 'block', width: 'min(56px, 44%)', minHeight: 4, borderRadius: '5px 5px 0 0' },
  activityDay: { fontSize: 10, fontWeight: 700, color: '#334155' },
  activitySummary: { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  activityPill: { fontSize: 10, fontWeight: 700, borderRadius: 999, padding: '5px 9px' },
  activityLegend: { display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 10, fontSize: 10, color: '#64748b' },
  legendDot: { display: 'inline-block', width: 8, height: 8, borderRadius: 2, marginRight: 5 },

  /* ROW ITEMS */
  rowItem: { width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, borderTop: '1px solid #f1f5f9', padding: '14px 0', background: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none', textAlign: 'left', cursor: 'pointer' },
  rowInfo: { display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 },
  rowTitle: { fontSize: 14, fontWeight: 600, color: '#0f1419' },
  rowMeta: { fontSize: 12, color: '#6b7280' },
  actionPill: { flexShrink: 0, color: '#2563eb', backgroundColor: '#eff6ff', border: '1px solid #dbeafe', padding: '5px 12px', borderRadius: 20, fontSize: 11.5, fontWeight: 700 },
  
  /* EMPTY & BANNERS */
  empty: { fontSize: 13, color: '#9ca3af', textAlign: 'center', padding: '24px 0', margin: 0 },
  errorBanner: { display: 'flex', alignItems: 'flex-start', gap: 10, background: '#fef2f2', borderRadius: 12, padding: '14px 16px', marginBottom: 16, border: '1px solid #fecaca' },
  errorText: { fontSize: 13, lineHeight: 1.45, color: '#b91c1c', margin: 0, overflowWrap: 'anywhere' },
};
