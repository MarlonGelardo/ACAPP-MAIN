import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { getStudentAnnouncements } from '../../services/announcementService';
import { getStudentGrades } from '../../services/gradeService';
import { getStudentMaterials } from '../../services/materialService';
import { getStudentSubjects } from '../../services/subjectService';
import { getStudentExams } from '../../services/examService';
import { getStudentAssignments } from '../../services/assignmentService';
import DashboardNotifications from '../../components/DashboardNotifications';
import './StudentDashboard.css';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const firstName = localStorage.getItem('firstName') || '';
  const lastName = localStorage.getItem('lastName') || '';
  const displayName = `${firstName} ${lastName}`.trim() || localStorage.getItem('name') || '';
  const userEmail = localStorage.getItem('email') || '';
  const userId = localStorage.getItem('username') || '';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const [subjects, setSubjects] = useState(null);
  const [grades, setGrades] = useState(null);
  const [announcements, setAnnouncements] = useState(null);
  const [materials, setMaterials] = useState(null);
  const [exams, setExams] = useState(null);
  const [assignments, setAssignments] = useState(null);
  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    localStorage.removeItem('subRole');
  }, []);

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

        const nextErrors = [];
        if (results[0].status === 'fulfilled') setSubjects(results[0].value);
        else nextErrors.push(`Classes could not be loaded: ${results[0].reason?.message || String(results[0].reason)}`);
        if (results[1].status === 'fulfilled') setGrades(results[1].value);
        else nextErrors.push(`Grades could not be loaded: ${results[1].reason?.message || String(results[1].reason)}`);
        if (results[2].status === 'fulfilled') setAnnouncements(results[2].value);
        else nextErrors.push(`Announcements could not be loaded: ${results[2].reason?.message || String(results[2].reason)}`);
        if (results[3].status === 'fulfilled') setMaterials(results[3].value);
        else nextErrors.push(`Learning materials could not be loaded: ${results[3].reason?.message || String(results[3].reason)}`);
        if (results[4].status === 'fulfilled') setExams(results[4].value);
        else nextErrors.push(`Exams could not be loaded: ${results[4].reason?.message || String(results[4].reason)}`);
        if (results[5].status === 'fulfilled') setAssignments(results[5].value);
        else nextErrors.push(`Assignments could not be loaded: ${results[5].reason?.message || String(results[5].reason)}`);
        setErrors(nextErrors);
        setLoading(false);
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

  const enrolled = subjects !== null && subjects.length > 0;
  const sections = subjects ? [...new Set(subjects.map(subject => subject.section))].join(', ') : '';
  const hasError = prefix => errors.some(error => error.startsWith(prefix));
  const upcomingExams = exams?.filter(exam => new Date(exam.startsAt) >= new Date()) || [];
  const upcomingAssignments = assignments?.filter(assignment => new Date(assignment.dueAt) >= new Date()) || [];
  const recordSubtitle = (records, errorPrefix, label) => {
    if (records === null) return hasError(errorPrefix) ? 'Unavailable' : 'Loading…';
    return `${records.length} ${label}`;
  };
  const services = [
    {
      label: 'My classes',
      sub: recordSubtitle(subjects, 'Classes could not be loaded', 'enrolled'),
      bg: '#eff6ff',
      route: '/student/classes',
      icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>,
    },
    {
      label: 'My grades',
      sub: recordSubtitle(grades, 'Grades could not be loaded', 'published'),
      bg: '#f0fdf4',
      route: '/student/grades',
      icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>,
    },
    {
      label: 'Class schedule',
      sub: recordSubtitle(subjects, 'Classes could not be loaded', 'schedules'),
      bg: '#ecfeff',
      route: '/student/schedule',
      icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    },
    {
      label: 'Assignments',
      sub: recordSubtitle(assignments, 'Assignments could not be loaded', 'assignments'),
      bg: '#fff7ed',
      route: '/student/deadlines',
      icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    },
    {
      label: 'Submissions',
      sub: assignments === null
        ? (hasError('Assignments could not be loaded') ? 'Unavailable' : 'Loading…')
        : `${assignments.filter(assignment => assignment.isSubmitted).length} submitted`,
      bg: '#f5f3ff',
      route: '/student/deadlines',
      icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>,
    },
    {
      label: 'Academic files',
      sub: recordSubtitle(materials, 'Learning materials could not be loaded', 'shared files'),
      bg: '#f0fdf4',
      route: '/student/learning-materials',
      icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/></svg>,
    },
    {
      label: 'Exam schedule',
      sub: exams === null
        ? (hasError('Exams could not be loaded') ? 'Unavailable' : 'Loading…')
        : `${upcomingExams.length} upcoming`,
      bg: '#fff7ed',
      route: '/student/exams',
      icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    },
    {
      label: 'Announcements',
      sub: recordSubtitle(announcements, 'Announcements could not be loaded', 'updates'),
      bg: '#eff6ff',
      route: '/student/announcements',
      icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>,
    },
  ];
  const notificationItems = [
    ...(announcements || []).map(announcement => ({
      id: `announcement-${announcement.id}-${announcement.createdAt}`,
      kind: 'Announcement',
      title: announcement.title,
      description: `${announcement.subjectCode} · ${announcement.section}`,
      at: announcement.createdAt,
      route: '/student/announcements',
      state: { subjectId: announcement.subjectId, returnTo: '/student' },
    })),
    ...(grades || []).map(grade => ({
      id: `grade-${grade.id}-${grade.updatedAt}`,
      kind: 'Grade',
      title: `Grade updated · ${grade.assessmentName}`,
      description: `${grade.subjectCode} · ${grade.score} / ${grade.maxScore}`,
      at: grade.updatedAt,
      route: '/student/grades',
      state: { subjectId: grade.subjectId },
    })),
    ...(exams || []).map(exam => ({
      id: `exam-${exam.id}-${exam.createdAt || exam.startsAt}`,
      kind: 'Exam',
      title: `Exam scheduled · ${exam.title}`,
      description: `${exam.subjectCode} · ${formatDate(exam.startsAt)} · Room ${exam.room}`,
      at: exam.createdAt || exam.startsAt,
      route: `/student/exams/${exam.id}`,
      state: { returnTo: '/student' },
    })),
    ...(assignments || []).map(assignment => ({
      id: `assignment-${assignment.id}-${assignment.createdAt}`,
      kind: 'Assignment',
      title: `Assignment posted · ${assignment.title}`,
      description: `${assignment.subjectCode} · Due ${formatDate(assignment.dueAt)}`,
      at: assignment.createdAt,
      route: '/student/deadlines',
      state: { subjectId: assignment.subjectId, returnTo: '/student' },
    })),
  ];

  return (
    <PhoneShell nav={<BottomNav />}>
      <div className="student-page student-dashboard-page animate-fade-in">
        <header className="student-dashboard-hero">
          <div className="student-dashboard-hero-copy">
            <p className="student-dashboard-eyebrow">YOUR STUDENT WORKSPACE</p>
            <h1 className="student-dashboard-title">Dashboard</h1>
            <p className="student-dashboard-greeting">{greeting}, {displayName || 'Student'}</p>
          </div>
          <div className="student-dashboard-hero-actions">
            <span className="student-dashboard-date">
              {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>
            <button className="uniform-btn student-dashboard-primary-action" onClick={() => navigate('/student/schedule')}>
              View class schedule <span aria-hidden="true">→</span>
            </button>
            <div className="student-dashboard-notification-wrap">
              <DashboardNotifications role="Student" items={notificationItems} />
            </div>
          </div>
        </header>

        <div style={s.idCard} className="student-dashboard-profile-card">
          <div style={s.idAvatar} className="student-dashboard-profile-avatar">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
            </svg>
          </div>
          <div style={s.idInfo}>
            {displayName && <p style={s.idName}>{displayName}</p>}
            <p style={s.idRole}>Student</p>
            {userId && <p style={s.idDetail}>ID {userId}</p>}
            {userEmail && <p style={s.idDetail}>{userEmail}</p>}
            {sections && <p style={s.idDetail}>Sections {sections}</p>}
          </div>
        </div>

        {errors.length > 0 && (
          <div role="alert" style={s.errorCard}>
            {errors.map(error => <p key={error} style={s.errorText}>{error}</p>)}
          </div>
        )}

        {subjects === null && loading ? (
          <div style={s.pendingCard}><p style={s.pendingText}>Loading your current academic records...</p></div>
        ) : !enrolled && !errors.some(error => error.startsWith('Classes could not be loaded')) ? (
          <div style={s.pendingCard}>
            <div style={s.pendingIcon}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            </div>
            <div>
              <p style={s.pendingTitle}>No subjects assigned yet</p>
              <p style={s.pendingText}>Ask your instructor for the class code to request a place. Your instructor must approve before class materials and records appear.</p>
              <button className="uniform-btn" style={s.pendingButton} onClick={() => navigate('/student/classes')}>Join a class</button>
            </div>
          </div>
        ) : null}

        {enrolled && (
          <>
            <p className="student-dashboard-section-kicker" style={s.svcHeader}>YOUR ACADEMIC TOOLS</p>
            <div style={s.serviceGrid} className="student-dashboard-service-grid">
              {services.map(item => (
                <button key={item.label} style={s.svcCard} className="student-dashboard-service-card" onClick={() => navigate(item.route, item.route === '/student/exams' ? { state: { returnTo: '/student' } } : undefined)}>
                  <div style={{ ...s.svcIconWrap, backgroundColor: item.bg }}>{item.icon}</div>
                  <p style={s.svcLabel}>{item.label}</p>
                  <p style={s.svcSub}>{item.sub}</p>
                </button>
              ))}
            </div>

            <div style={s.section} className="student-dashboard-section">
              <div style={s.sectionRow} className="student-dashboard-section-heading">
                <span style={s.sectionTitle} className="student-dashboard-section-title">My class schedules</span>
                <button className="uniform-btn" style={s.viewAll} onClick={() => navigate('/student/schedule')}>View All</button>
              </div>
              <div style={s.scheduleRecords} className="student-dashboard-record-list">
                {subjects.map((subject, index) => (
                  <div key={subject.id} style={{ ...s.recordCard, borderTopWidth: index === 0 ? 0 : 1 }}>
                    <p style={s.recordTitle}>{subject.code} · {subject.name}</p>
                    <p style={s.recordMeta}>{subject.section} · {subject.schedule} · {subject.room}</p>
                  </div>
                ))}
              </div>
            </div>

            <div style={s.section} className="student-dashboard-section">
              <div style={s.sectionRow} className="student-dashboard-section-heading">
                <span style={s.sectionTitle} className="student-dashboard-section-title">Recent grades</span>
                <button className="uniform-btn" style={s.viewAll} onClick={() => navigate('/student/grades')}>View All</button>
              </div>
              {grades === null ? (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>{loading ? 'Loading grades...' : 'Grades are unavailable.'}</p></div>
              ) : grades.length ? (
                <div style={s.card} className="student-dashboard-record-list">
                  {grades.slice(0, 3).map((grade, index) => (
                    <div key={grade.id} style={{ ...s.recordCard, borderTopWidth: index === 0 ? 0 : 1 }}>
                      <p style={s.recordTitle}>{grade.subjectCode} · {grade.assessmentName}</p>
                      <p style={s.recordMeta}>{grade.score} / {grade.maxScore} · {grade.semester} · Updated {formatDate(grade.updatedAt)}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>No published grades yet.</p></div>
              )}
            </div>

            <div style={s.section} className="student-dashboard-section">
              <div style={s.sectionRow} className="student-dashboard-section-heading">
                <span style={s.sectionTitle} className="student-dashboard-section-title">Upcoming exams</span>
                <button className="uniform-btn" style={s.viewAll} onClick={() => navigate('/student/exams', { state: { returnTo: '/student' } })}>View All</button>
              </div>
              {exams === null ? (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>{loading ? 'Loading exam schedules...' : 'Exam schedules are unavailable.'}</p></div>
              ) : upcomingExams.length ? (
                <div style={s.card} className="student-dashboard-record-list">
                  {upcomingExams.slice(0, 3).map((exam, index) => (
                    <button
                      key={exam.id}
                      className="uniform-btn"
                      style={{ ...s.announcementItem, borderTopWidth: index === 0 ? 0 : 1 }}
                      onClick={() => navigate(`/student/exams/${exam.id}`, { state: { returnTo: '/student' } })}
                    >
                      <span style={s.announcementInfo}>
                        <span style={s.announcementTitle}>{exam.title} · {exam.subjectCode}</span>
                        <span style={s.recordMeta}>{formatDate(exam.startsAt)} · {exam.room}</span>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>No upcoming exams for your enrolled subjects.</p></div>
              )}
            </div>

            <div style={s.section} className="student-dashboard-section">
              <div style={s.sectionRow} className="student-dashboard-section-heading">
                <span style={s.sectionTitle} className="student-dashboard-section-title">Recent announcements</span>
                <button className="uniform-btn" style={s.viewAll} onClick={() => navigate('/student/announcements')}>View All</button>
              </div>
              {announcements === null ? (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>{loading ? 'Loading announcements...' : 'Announcements are unavailable.'}</p></div>
              ) : announcements.length ? (
                <div style={s.card} className="student-dashboard-record-list">
                  {announcements.slice(0, 3).map((announcement, index) => (
                    <button
                      key={announcement.id}
                      className="uniform-btn"
                      style={{ ...s.announcementItem, borderTopWidth: index === 0 ? 0 : 1 }}
                      onClick={() => navigate('/student/announcements')}
                    >
                      <span style={{ ...s.announcementDot, backgroundColor: announcement.tag === 'Important' ? '#dc2626' : '#2563eb' }} />
                      <span style={s.announcementInfo}>
                        <span style={s.announcementTitle}>{announcement.title}</span>
                        <span style={s.recordMeta}>{announcement.subjectCode} · {announcement.section} · {formatDate(announcement.createdAt)}</span>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>No announcements yet.</p></div>
              )}
            </div>

            <div style={s.section} className="student-dashboard-section">
              <div style={s.sectionRow} className="student-dashboard-section-heading">
                <span style={s.sectionTitle} className="student-dashboard-section-title">Upcoming deadlines</span>
                <button className="uniform-btn" style={s.viewAll} onClick={() => navigate('/student/deadlines')}>View All</button>
              </div>
              {assignments === null ? (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>{loading ? 'Loading assignments...' : 'Assignments are unavailable.'}</p></div>
              ) : upcomingAssignments.length ? (
                <div style={s.card} className="student-dashboard-record-list">
                  {upcomingAssignments.slice(0, 3).map((assignment, index) => (
                    <button
                      key={assignment.id}
                      className="uniform-btn"
                      style={{ ...s.announcementItem, borderTopWidth: index === 0 ? 0 : 1 }}
                      onClick={() => navigate('/student/deadlines')}
                    >
                      <span style={s.announcementInfo}>
                        <span style={s.announcementTitle}>{assignment.title} · {assignment.subjectCode}</span>
                        <span style={s.recordMeta}>Due {formatDate(assignment.dueAt)} · {assignment.isSubmitted ? 'Submitted' : 'Not submitted'}</span>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>No upcoming deadlines for your enrolled subjects.</p></div>
              )}
            </div>

            <div style={s.section} className="student-dashboard-section">
              <div style={s.sectionRow} className="student-dashboard-section-heading">
                <span style={s.sectionTitle} className="student-dashboard-section-title">Recently shared materials</span>
                <button className="uniform-btn" style={s.viewAll} onClick={() => navigate('/student/learning-materials')}>View All</button>
              </div>
              {materials === null ? (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>{loading ? 'Loading materials...' : 'Learning materials are unavailable.'}</p></div>
              ) : materials.length ? (
                <div style={s.card} className="student-dashboard-record-list">
                  {materials.slice(0, 3).map((material, index) => (
                    <div key={material.id} style={{ ...s.recordCard, borderTopWidth: index === 0 ? 0 : 1 }}>
                      <p style={s.recordTitle}>{material.title}</p>
                      <p style={s.recordMeta}>{material.subjectCode} · {material.fileName} · Shared {formatDate(material.uploadedAt)}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>{errors.some(error => error.startsWith('Learning materials could not be loaded')) ? 'Learning materials are unavailable.' : 'No materials have been shared yet.'}</p></div>
              )}
            </div>

          </>
        )}
      </div>
    </PhoneShell>
  );
}

const s = {
  idCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', marginBottom: '14px', display: 'flex', gap: '14px', alignItems: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  idAvatar: { width: '52px', height: '52px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  idInfo: { flex: 1, minWidth: 0 },
  idName: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 3px' },
  idRole: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 3px' },
  idDetail: { fontSize: '12px', color: '#6b7280', margin: '1px 0 0', overflowWrap: 'anywhere' },
  pendingCard: { backgroundColor: '#fff7ed', border: '1.5px solid #fed7aa', borderRadius: '14px', padding: '14px 16px', marginBottom: '16px', display: 'flex', gap: '12px', alignItems: 'flex-start' },
  pendingIcon: { flexShrink: 0, marginTop: '2px' },
  pendingTitle: { fontSize: '14px', fontWeight: '700', color: '#ea580c', margin: '0 0 4px' },
  pendingText: { fontSize: '12px', color: '#92400e', margin: 0, lineHeight: '1.5' },
  pendingButton: { backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '20px', padding: '8px 14px', fontSize: '11px', fontWeight: '700', cursor: 'pointer', marginTop: '10px' },
  errorCard: { backgroundColor: '#fef2f2', borderRadius: '12px', padding: '10px 12px', marginBottom: '12px' },
  errorText: { fontSize: '12px', lineHeight: '1.4', color: '#dc2626', margin: '0 0 4px', overflowWrap: 'anywhere' },
  svcHeader: { fontSize: '11px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.6px', margin: '0 0 10px' },
  serviceGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '14px' },
  svcCard: { minWidth: 0, backgroundColor: '#fff', borderRadius: '14px', padding: '12px 8px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px', border: 'none', cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  svcIconWrap: { width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  svcLabel: { fontSize: '11px', fontWeight: '600', color: '#0f1419', margin: 0, textAlign: 'center', lineHeight: '1.3' },
  svcSub: { fontSize: '10px', color: '#9ca3af', margin: 0, textAlign: 'center' },
  section: { marginBottom: '16px' },
  sectionRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: 0 },
  viewAll: { background: 'none', border: 'none', fontSize: '12px', color: '#2563eb', fontWeight: '600', cursor: 'pointer' },
  scheduleRecords: { backgroundColor: '#fff', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  recordCard: { backgroundColor: '#fff', borderTop: '1px solid #f3f4f6', padding: '12px 14px' },
  recordTitle: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 4px' },
  recordMeta: { display: 'block', fontSize: '11px', color: '#6b7280', margin: 0, lineHeight: '1.5' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '8px 14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  announcementItem: { width: '100%', display: 'flex', alignItems: 'flex-start', gap: '10px', borderTop: '1px solid #f3f4f6', padding: '10px 0', background: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none', textAlign: 'left', cursor: 'pointer' },
  announcementDot: { width: '8px', height: '8px', borderRadius: '50%', marginTop: '5px', flexShrink: 0 },
  announcementInfo: { display: 'flex', flexDirection: 'column', gap: '3px', minWidth: 0 },
  announcementTitle: { fontSize: '13px', fontWeight: '700', color: '#0f1419' },
  empty: { fontSize: '13px', color: '#6b7280', margin: 0, textAlign: 'center', padding: '16px 0' },
};