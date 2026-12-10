import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { getStudentAnnouncements } from '../../services/announcementService';
import { getStudentGrades, getStudentSubjectGrades } from '../../services/gradeService';
import { getStudentMaterials } from '../../services/materialService';
import { getStudentSubjects } from '../../services/subjectService';
import { getStudentExams } from '../../services/examService';
import { getStudentAssignments } from '../../services/assignmentService';
import DashboardNotifications from '../../components/DashboardNotifications';
import { formatDisplayName } from '../../utils/displayName';
import './StudentDashboard.css';

function formatDate(value) {
  return new Date(value).toLocaleString([], {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });
}

export default function StudentDashboard() {
  const navigate = useNavigate();
  const firstName = localStorage.getItem('firstName') || '';
  const lastName = localStorage.getItem('lastName') || '';
  const displayName = formatDisplayName({ firstName, lastName, middleName: localStorage.getItem('middleName'), department: localStorage.getItem('department') }) || localStorage.getItem('name') || '';
  const userEmail = localStorage.getItem('email') || '';
  const userId = localStorage.getItem('username') || '';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const [subjects, setSubjects] = useState(null);
  const [grades, setGrades] = useState(null);
  const [subjectGrades, setSubjectGrades] = useState(null);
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
        getStudentSubjectGrades()
          .then(records => { if (active) setSubjectGrades(records); })
          .catch(() => { if (active) setSubjectGrades(null); });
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
  const upcomingExams = exams?.filter(exam => new Date(exam.startsAt) >= new Date()) || [];
  const upcomingAssignments = assignments?.filter(assignment => new Date(assignment.dueAt) >= new Date()) || [];
  const recordCount = records => records === null ? '—' : records.length;
  const academicTools = [
    {
      label: 'My Classes',
      value: recordCount(subjects),
      description: 'Approved schedules',
      accent: '#4f46e5',
      background: '#eef2ff',
      route: '/student/classes',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>,
    },
    {
      label: 'Announcements',
      value: recordCount(announcements),
      description: 'Updates shared',
      accent: '#059669',
      background: '#ecfdf5',
      route: '/student/announcements',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11v2a2 2 0 002 2h2l9 4V5l-9 4H5a2 2 0 00-2 2z"/><path d="M7 15l2 6h3l-2-5"/><path d="M18 9a4 4 0 010 6"/></svg>,
    },
    {
      label: 'Modules',
      value: recordCount(materials),
      description: 'Learning resources',
      accent: '#2563eb',
      background: '#eff6ff',
      route: '/student/learning-materials',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h8"/></svg>,
    },
    {
      label: 'Scores',
      value: recordCount(grades),
      description: 'Published performance scores',
      accent: '#0d9488',
      background: '#f0fdfa',
      route: '/student/pulse',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>,
    },
    {
      label: 'Grades',
      value: recordCount(subjectGrades),
      description: 'Submitted subject grades',
      accent: '#d97706',
      background: '#fffbeb',
      route: '/student/grades',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#d97706" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 6h13M8 12h13M8 18h13"/><path d="m3 6 1 1 2-2M3 12l1 1 2-2M3 18l1 1 2-2"/></svg>,
    },
    {
      label: 'Exams & Schoolworks',
      value: exams === null || assignments === null ? '—' : exams.length + assignments.length,
      description: 'Schedules and coursework',
      accent: '#7c3aed',
      background: '#f5f3ff',
      route: '/student/assessments',
      icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#7c3aed" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 15h3M8 18h8"/></svg>,
    },
  ];
  const notificationItems = [
    ...(localStorage.getItem('academicDetailsConfirmedYear') !== String(new Date().getUTCFullYear()) ? [{
      id: `academic-details-${new Date().getUTCFullYear()}`,
      kind: 'Information needed',
      title: 'Confirm your student information',
      description: 'Update your student status and year level for this year.',
      at: new Date().toISOString(),
      route: '/student/academic-details',
    }] : []),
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
      kind: 'Score',
      title: `Score published · ${grade.assessmentName}`,
      description: `${grade.subjectCode} · Published assessment score`,
      at: grade.updatedAt,
      route: '/student/pulse',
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
      <div className="student-page student-dashboard-page student-workspace-page animate-fade-in">
        <header className="student-dashboard-hero">
          <div className="student-dashboard-hero-top">
            <span className="student-dashboard-badge">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M22 10 12 5 2 10l10 5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/><path d="M22 10v6"/>
              </svg>
              Student workspace
            </span>
            <div className="student-dashboard-notification-wrap">
              <DashboardNotifications role="Student" items={notificationItems} />
            </div>
          </div>
          <div className="student-dashboard-hero-body">
            <div className="student-dashboard-hero-copy">
              <h1 className="student-dashboard-title">Dashboard</h1>
              <p className="student-dashboard-greeting">{greeting}, <strong>{displayName || 'Student'}</strong></p>
              <p className="student-dashboard-tagline">Stay up to date with your classes and coursework.</p>
            </div>
            <div className="student-dashboard-hero-actions">
              <span className="student-dashboard-date">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
              </span>
              <button className="uniform-btn student-dashboard-primary-action" onClick={() => navigate('/student/schedule')}>
                <span className="student-dashboard-action-icon" aria-hidden="true">+</span> View class schedule
              </button>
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
            <section className="student-dashboard-overview" aria-label="Academic tools">
              <div className="student-dashboard-overview-heading">
                <h2 className="student-dashboard-overview-title">Academic tools</h2>
              </div>
              <div className="student-dashboard-tool-grid">
                {academicTools.map(item => (
                  <button
                    key={item.label}
                    type="button"
                    className="student-dashboard-tool-card"
                    style={{ '--tool-accent': item.accent, '--tool-bg': item.background }}
                    onClick={() => navigate(item.route, item.route === '/student/assessments' ? { state: { returnTo: '/student' } } : undefined)}
                  >
                    <span className="student-dashboard-tool-top">
                      <span className="student-dashboard-tool-icon">{item.icon}</span>
                      <svg className="student-dashboard-tool-arrow" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M7 17 17 7M7 7h10v10" />
                      </svg>
                    </span>
                    <span className="student-dashboard-tool-content">
                      <span className="student-dashboard-tool-value">{item.value}</span>
                      <span className="student-dashboard-tool-label">{item.label}</span>
                      <span className="student-dashboard-tool-description">{item.description}</span>
                    </span>
                  </button>
                ))}
              </div>
            </section>

            <div className="student-dashboard-main">
              <div style={s.section} className="student-dashboard-section is-schedules">
              <div style={s.sectionRow} className="student-dashboard-section-heading">
                <span style={s.sectionTitle} className="student-dashboard-section-title">My class schedules</span>
                <button className="uniform-btn student-dashboard-view-all" style={s.viewAll} onClick={() => navigate('/student/schedule')}>View All</button>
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

              <div style={s.section} className="student-dashboard-section is-grades">
              <div style={s.sectionRow} className="student-dashboard-section-heading">
                <span style={s.sectionTitle} className="student-dashboard-section-title">Recent scores</span>
                <button className="uniform-btn student-dashboard-view-all" style={s.viewAll} onClick={() => navigate('/student/pulse')}>View All</button>
              </div>
              {grades === null ? (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>{loading ? 'Loading scores...' : 'Scores are unavailable.'}</p></div>
              ) : grades.length ? (
                <div style={s.card} className="student-dashboard-record-list">
                  <p style={s.empty}>{grades.length} published score{grades.length === 1 ? '' : 's'} in your performance tracker.</p>
                </div>
              ) : (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>No published scores yet.</p></div>
              )}
            </div>

              <div style={s.section} className="student-dashboard-section is-exams">
              <div style={s.sectionRow} className="student-dashboard-section-heading">
                <span style={s.sectionTitle} className="student-dashboard-section-title">Upcoming exams</span>
                <button className="uniform-btn student-dashboard-view-all" style={s.viewAll} onClick={() => navigate('/student/exams', { state: { returnTo: '/student' } })}>View All</button>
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

              <div style={s.section} className="student-dashboard-section is-announcements">
              <div style={s.sectionRow} className="student-dashboard-section-heading">
                <span style={s.sectionTitle} className="student-dashboard-section-title">Recent announcements</span>
                <button className="uniform-btn student-dashboard-view-all" style={s.viewAll} onClick={() => navigate('/student/announcements')}>View All</button>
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

              <div style={s.section} className="student-dashboard-section is-deadlines">
              <div style={s.sectionRow} className="student-dashboard-section-heading">
                <span style={s.sectionTitle} className="student-dashboard-section-title">Upcoming deadlines</span>
                <button className="uniform-btn student-dashboard-view-all" style={s.viewAll} onClick={() => navigate('/student/deadlines')}>View All</button>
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
                        <span style={s.recordMeta}>Due {formatDate(assignment.dueAt)} · {assignment.isSubmitted ? assignment.isLate ? 'Submitted late' : 'Submitted' : 'Not submitted'}</span>
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div style={s.card} className="student-dashboard-record-list"><p style={s.empty}>No upcoming deadlines for your enrolled subjects.</p></div>
              )}
            </div>

              <div style={s.section} className="student-dashboard-section is-materials">
              <div style={s.sectionRow} className="student-dashboard-section-heading">
                <span style={s.sectionTitle} className="student-dashboard-section-title">Recently shared materials</span>
                <button className="uniform-btn student-dashboard-view-all" style={s.viewAll} onClick={() => navigate('/student/learning-materials')}>View All</button>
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
