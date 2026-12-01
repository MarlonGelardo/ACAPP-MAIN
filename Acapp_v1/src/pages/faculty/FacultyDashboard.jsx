import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { getFacultyAnnouncements } from '../../services/announcementService';
import { getFacultyGrades } from '../../services/gradeService';
import { getFacultyMaterials } from '../../services/materialService';
import { getFacultySubjects } from '../../services/subjectService';
import { getFacultyExams } from '../../services/examService';
import { getFacultyAssignments } from '../../services/assignmentService';
import DashboardNotifications from '../../components/DashboardNotifications';
import './FacultyDashboard.css';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function FacultyDashboard() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState(null);
  const [announcements, setAnnouncements] = useState(null);
  const [grades, setGrades] = useState(null);
  const [materials, setMaterials] = useState(null);
  const [exams, setExams] = useState(null);
  const [assignments, setAssignments] = useState(null);
  const [subjectsError, setSubjectsError] = useState('');
  const [announcementsError, setAnnouncementsError] = useState('');
  const [gradesError, setGradesError] = useState('');
  const [materialsError, setMaterialsError] = useState('');
  const [assessmentsError, setAssessmentsError] = useState('');
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const firstName = localStorage.getItem('firstName') || '';
  const lastName = localStorage.getItem('lastName') || '';
  const displayName = `${firstName} ${lastName}`.trim() || localStorage.getItem('name') || 'Faculty';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const approvedSubjects = useMemo(
    () => (subjects || []).filter(subject => subject.status === 'Approved'),
    [subjects],
  );
  const term = search.trim().toLowerCase();
  const visibleSubjects = useMemo(() => approvedSubjects.filter(subject =>
    `${subject.code} ${subject.name} ${subject.section} ${subject.schedule} ${subject.room}`.toLowerCase().includes(term)
  ), [approvedSubjects, term]);
  const visibleAnnouncements = useMemo(() => (announcements || []).filter(announcement =>
    `${announcement.title} ${announcement.content} ${announcement.subjectCode} ${announcement.section}`.toLowerCase().includes(term)
  ), [announcements, term]);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      const [subjectResult, announcementResult, gradeResult, materialResult, examResult, assignmentResult] = await Promise.allSettled([
        getFacultySubjects(),
        getFacultyAnnouncements(),
        getFacultyGrades(),
        getFacultyMaterials(),
        getFacultyExams(),
        getFacultyAssignments(),
      ]);
      if (!active) return;

      if (subjectResult.status === 'fulfilled') {
        setSubjects(subjectResult.value);
        setSubjectsError('');
      } else {
        setSubjectsError(subjectResult.reason.message);
      }

      if (announcementResult.status === 'fulfilled') {
        setAnnouncements(announcementResult.value);
        setAnnouncementsError('');
      } else {
        setAnnouncementsError(announcementResult.reason.message);
      }

      if (gradeResult.status === 'fulfilled') {
        setGrades(gradeResult.value);
        setGradesError('');
      } else {
        setGradesError(gradeResult.reason.message);
      }

      if (materialResult.status === 'fulfilled') {
        setMaterials(materialResult.value);
        setMaterialsError('');
      } else {
        setMaterialsError(materialResult.reason.message);
      }

      if (examResult.status === 'fulfilled') setExams(examResult.value);
      if (assignmentResult.status === 'fulfilled') setAssignments(assignmentResult.value);
      const assessmentErrors = [];
      if (examResult.status === 'rejected') assessmentErrors.push(`exams: ${examResult.reason.message}`);
      if (assignmentResult.status === 'rejected') assessmentErrors.push(`assignments: ${assignmentResult.reason.message}`);
      setAssessmentsError(assessmentErrors.join('; '));

      setLoading(false);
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

  const statCards = [
    {
      label: 'My Classes',
      value: subjects === null ? '—' : approvedSubjects.length,
      color: '#2563eb',
      bg: '#eaf2ff',
      description: 'Approved subject schedules',
      route: '/faculty/classes',
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>,
    },
    {
      label: 'Announcements',
      value: announcements === null ? '—' : announcements.length,
      color: '#16a34a',
      bg: '#eaf8ef',
      description: 'Updates shared with your classes',
      route: '/faculty/announcements',
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>,
    },
  ];
  const dashboardShortcuts = [
    {
      label: 'Modules / Documents',
      value: materials === null ? '—' : materials.length,
      color: '#2563eb',
      bg: '#eaf2ff',
      description: 'Learning resources available',
      route: '/faculty/materials',
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
    },
    {
      label: 'Grades',
      value: grades === null ? '—' : grades.length,
      color: '#16a34a',
      bg: '#eaf8ef',
      description: 'Grade records in your workspace',
      route: '/faculty/grades',
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>,
    },
    {
      label: 'Exams',
      value: exams === null ? '—' : exams.length,
      color: '#ea580c',
      bg: '#fff2e8',
      description: 'Scheduled assessments',
      route: '/faculty/exams',
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    },
    {
      label: 'Assignments',
      value: assignments === null ? '—' : assignments.length,
      color: '#2563eb',
      bg: '#eaf2ff',
      description: 'Coursework posted for students',
      route: '/faculty/assignments',
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h8"/></svg>,
    },
  ];
  const overviewCards = [...statCards, ...dashboardShortcuts];
  const notificationItems = [
    ...(announcements || []).map(announcement => ({
      id: `announcement-${announcement.id}-${announcement.createdAt}`,
      kind: 'Announcement',
      title: `Announcement posted · ${announcement.title}`,
      description: `${announcement.subjectCode} · ${announcement.section}`,
      at: announcement.createdAt,
      route: '/faculty/announcements',
    })),
    ...(grades || []).map(grade => ({
      id: `grade-${grade.id}-${grade.updatedAt}`,
      kind: 'Grade',
      title: `Grade record updated · ${grade.assessmentName}`,
      description: `${grade.subjectCode} · ${grade.studentName || grade.studentUsername || ''}`,
      at: grade.updatedAt,
      route: '/faculty/grades',
    })),
    ...(exams || []).map(exam => ({
      id: `exam-${exam.id}-${exam.createdAt || exam.startsAt}`,
      kind: 'Exam',
      title: `Exam scheduled · ${exam.title}`,
      description: `${exam.subjectCode} · ${formatDate(exam.startsAt)} · Room ${exam.room}`,
      at: exam.createdAt || exam.startsAt,
      route: '/faculty/exams',
    })),
    ...(assignments || []).flatMap(assignment => [
      {
        id: `assignment-${assignment.id}-${assignment.createdAt}`,
        kind: 'Assignment',
        title: `Assignment posted · ${assignment.title}`,
        description: `${assignment.subjectCode} · Due ${formatDate(assignment.dueAt)}`,
        at: assignment.createdAt,
        route: '/faculty/assignments',
      },
      ...(assignment.latestSubmissionAt ? [{
        id: `submission-${assignment.id}-${assignment.latestSubmissionAt}`,
        kind: 'Submission',
        title: `New submission · ${assignment.title}`,
        description: `${assignment.latestSubmissionStudentName || 'A student'} submitted work for ${assignment.subjectCode}.`,
        at: assignment.latestSubmissionAt,
        route: '/faculty/assignments',
      }] : []),
    ]),
  ];

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>
        <div className="faculty-dashboard-hero">
          <div className="faculty-dashboard-hero-copy">
            <p className="faculty-dashboard-eyebrow">YOUR FACULTY WORKSPACE</p>
            <h1 className="faculty-dashboard-title">Dashboard</h1>
            <p className="faculty-dashboard-greeting">{greeting}, {displayName}</p>
          </div>
          <div className="faculty-dashboard-hero-actions">
            <span className="faculty-dashboard-date">
              {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
            </span>
            <button className="faculty-dashboard-primary-action" onClick={() => navigate('/faculty/announcements')}>
              <span aria-hidden="true">+</span> Post an announcement
            </button>
            <div className="faculty-dashboard-notification-wrap">
              <DashboardNotifications role="Faculty" items={notificationItems} />
            </div>
          </div>
        </div>

        <div className="faculty-dashboard-search">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            className="faculty-dashboard-search-input"
            aria-label="Search subjects and announcements"
            placeholder="Search subjects and announcements"
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
          {search && <button className="faculty-dashboard-search-clear" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
        </div>

        {(subjectsError || announcementsError || gradesError || materialsError || assessmentsError) && (
          <div className="faculty-dashboard-error-card" role="alert">
            <span className="faculty-dashboard-error-icon" aria-hidden="true">!</span>
            <div className="faculty-dashboard-error-content">
              <p className="faculty-dashboard-error-title">Some dashboard information is unavailable</p>
              <div className="faculty-dashboard-error-list">
                {subjectsError && <p>Could not load subjects: {subjectsError}</p>}
                {announcementsError && <p>Could not load announcements: {announcementsError}</p>}
                {gradesError && <p>Could not load grades: {gradesError}</p>}
                {materialsError && <p>Could not load modules and documents: {materialsError}</p>}
                {assessmentsError && <p>Could not load exams and assignments: {assessmentsError}</p>}
              </div>
            </div>
          </div>
        )}

        <section className="faculty-dashboard-overview" aria-label="Faculty overview">
          <div className="faculty-dashboard-overview-heading">
            <div>
              <p className="faculty-dashboard-eyebrow faculty-dashboard-eyebrow-dark">YOUR OVERVIEW</p>
              <h2>Teaching at a glance</h2>
            </div>
            <span>Live workspace snapshot</span>
          </div>
          <div className="faculty-dashboard-stat-grid">
            {overviewCards.map(card => (
              <button key={card.label} className="faculty-dashboard-stat-card" style={{ '--stat-accent': card.color }} onClick={() => navigate(card.route)}>
                <div className="faculty-dashboard-stat-icon" style={{ backgroundColor: card.bg }}>{card.icon}</div>
                <span className="faculty-dashboard-stat-arrow" aria-hidden="true">↗</span>
                <p className="faculty-dashboard-stat-label">{card.label}</p>
                <div className="faculty-dashboard-stat-summary">
                  <p className="faculty-dashboard-stat-value" style={{ color: card.color }}>{card.value}</p>
                  <p className="faculty-dashboard-stat-description">{card.description}</p>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="faculty-dashboard-section" aria-labelledby="faculty-schedule-heading">
          <div className="faculty-dashboard-section-heading">
            <div className="faculty-dashboard-section-heading-main">
              <span className="faculty-dashboard-section-icon is-blue" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>
                </svg>
              </span>
              <div>
                <p className="faculty-dashboard-section-kicker">YOUR CLASSROOM</p>
                <h2 id="faculty-schedule-heading">Approved subject schedules</h2>
              </div>
              {subjects !== null && !subjectsError && (
                <span className="faculty-dashboard-section-count">{visibleSubjects.length}</span>
              )}
            </div>
            <button className="faculty-dashboard-view-all" onClick={() => navigate('/faculty/schedule')}>
              Full schedule <span aria-hidden="true">→</span>
            </button>
          </div>
          {loading && subjects === null ? (
            <div className="faculty-dashboard-loading-state" role="status">
              <span className="faculty-dashboard-spinner" aria-hidden="true" />
              Loading your class schedules...
            </div>
          ) : visibleSubjects.length ? (
            <div className="faculty-dashboard-record-list">
              {visibleSubjects.map((subject, index) => (
                <div key={subject.id} className="faculty-dashboard-schedule-item">
                  <div className={`faculty-dashboard-course-mark${index % 2 ? ' is-violet' : ''}`} aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M4 19.5A2.5 2.5 0 016.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"/>
                    </svg>
                  </div>
                  <div className="faculty-dashboard-schedule-details">
                    <div className="faculty-dashboard-course-heading">
                      <span className="faculty-dashboard-course-code">{subject.code}</span>
                      <span className="faculty-dashboard-course-section">{subject.section}</span>
                    </div>
                    <p className="faculty-dashboard-course-name">{subject.name}</p>
                    <div className="faculty-dashboard-schedule-meta">
                      <span>{subject.schedule}</span>
                      <span className="faculty-dashboard-meta-divider" aria-hidden="true" />
                      <span>{subject.room}</span>
                    </div>
                  </div>
                  <span className="faculty-dashboard-row-arrow" aria-hidden="true">→</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="faculty-dashboard-empty-card">
              <div className="faculty-dashboard-empty-icon is-blue" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>
                </svg>
              </div>
              <p className="faculty-dashboard-empty-title">
                {subjectsError ? 'Schedules are unavailable' : term ? 'No matching schedules' : 'Your classes will show up here'}
              </p>
              <p className="faculty-dashboard-empty-description">
                {subjectsError ? 'We could not load your approved subject schedules right now.' : term ? 'Try another search term or clear your search.' : 'Approved subjects bring your class details and meeting times together in one place.'}
              </p>
              {!subjectsError && !term && (
                <button className="faculty-dashboard-empty-action" onClick={() => navigate('/faculty/classes')}>
                  Explore my classes
                </button>
              )}
            </div>
          )}
        </section>

        <section className="faculty-dashboard-section" aria-labelledby="faculty-announcements-heading">
          <div className="faculty-dashboard-section-heading">
            <div className="faculty-dashboard-section-heading-main">
              <span className="faculty-dashboard-section-icon is-green" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a4 4 0 01-4 4H7l-4 3V7a4 4 0 014-4h10a4 4 0 014 4z"/>
                </svg>
              </span>
              <div>
                <p className="faculty-dashboard-section-kicker">STAY IN THE LOOP</p>
                <h2 id="faculty-announcements-heading">Recent announcements</h2>
              </div>
              {announcements !== null && !announcementsError && (
                <span className="faculty-dashboard-section-count is-green">{visibleAnnouncements.length}</span>
              )}
            </div>
            <button className="faculty-dashboard-view-all" onClick={() => navigate('/faculty/announcements')}>
              All updates <span aria-hidden="true">→</span>
            </button>
          </div>
          {loading && announcements === null ? (
            <div className="faculty-dashboard-loading-state" role="status">
              <span className="faculty-dashboard-spinner is-green" aria-hidden="true" />
              Loading announcements...
            </div>
          ) : visibleAnnouncements.length ? (
            <div className="faculty-dashboard-record-list">
              {visibleAnnouncements.slice(0, 3).map(announcement => (
                <button
                  key={announcement.id}
                  className="faculty-dashboard-announcement-item"
                  onClick={() => navigate('/faculty/announcements')}
                >
                  <span className={`faculty-dashboard-announcement-mark${announcement.tag === 'Important' ? ' is-important' : ''}`} aria-hidden="true">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 8v4m0 4h.01"/><circle cx="12" cy="12" r="10"/>
                    </svg>
                  </span>
                  <span className="faculty-dashboard-announcement-copy">
                    <span className="faculty-dashboard-announcement-title-row">
                      <span className="faculty-dashboard-announcement-title">{announcement.title}</span>
                      {announcement.tag === 'Important' && <span className="faculty-dashboard-important-tag">Important</span>}
                    </span>
                    <span className="faculty-dashboard-announcement-meta">
                      <span>{announcement.subjectCode} · {announcement.section}</span>
                      <time dateTime={announcement.createdAt}>{formatDate(announcement.createdAt)}</time>
                    </span>
                  </span>
                  <span className="faculty-dashboard-row-arrow" aria-hidden="true">→</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="faculty-dashboard-empty-card">
              <div className="faculty-dashboard-empty-icon is-green" aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15a4 4 0 01-4 4H7l-4 3V7a4 4 0 014-4h10a4 4 0 014 4z"/>
                </svg>
              </div>
              <p className="faculty-dashboard-empty-title">
                {announcementsError ? 'Announcements are unavailable' : term ? 'No matching announcements' : 'Your next update starts here'}
              </p>
              <p className="faculty-dashboard-empty-description">
                {announcementsError ? 'We could not load announcements right now.' : term ? 'Try another search term or clear your search.' : 'Share a reminder, celebration, or important detail with your students.'}
              </p>
              {!announcementsError && !term && (
                <button className="faculty-dashboard-empty-action is-green" onClick={() => navigate('/faculty/announcements')}>
                  Create an announcement <span aria-hidden="true">→</span>
                </button>
              )}
            </div>
          )}
        </section>

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0' },
};
