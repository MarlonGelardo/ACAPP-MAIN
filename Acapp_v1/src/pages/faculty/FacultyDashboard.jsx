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
      route: '/faculty/classes',
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>,
    },
    {
      label: 'Announcements',
      value: announcements === null ? '—' : announcements.length,
      color: '#16a34a',
      route: '/faculty/announcements',
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71"/></svg>,
    },
  ];
  const dashboardShortcuts = [
    {
      label: 'Modules / Documents',
      value: materials === null ? '—' : materials.length,
      color: '#2563eb',
      route: '/faculty/materials',
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
    },
    {
      label: 'Grades',
      value: grades === null ? '—' : grades.length,
      color: '#16a34a',
      route: '/faculty/grades',
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/></svg>,
    },
    {
      label: 'Exams',
      value: exams === null ? '—' : exams.length,
      color: '#ea580c',
      route: '/faculty/exams',
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#ea580c" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
    },
    {
      label: 'Assignments',
      value: assignments === null ? '—' : assignments.length,
      color: '#2563eb',
      route: '/faculty/assignments',
      icon: <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h8"/></svg>,
    },
  ];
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
        <div style={s.topBar}>
          <div>
            <h1 style={s.title}>Dashboard</h1>
            <p style={s.greeting}>{greeting}, {displayName}</p>
          </div>
          <DashboardNotifications role="Faculty" items={notificationItems} />
        </div>

        <div style={s.search}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            style={s.searchInput}
            placeholder="Search subjects and announcements"
            value={search}
            onChange={event => setSearch(event.target.value)}
          />
          {search && <button style={s.clearSearch} onClick={() => setSearch('')} aria-label="Clear search">×</button>}
        </div>

        {(subjectsError || announcementsError || gradesError || materialsError || assessmentsError) && (
          <div role="alert" style={s.errorCard}>
            {subjectsError && <p style={s.errorText}>Could not load subjects: {subjectsError}</p>}
            {announcementsError && <p style={s.errorText}>Could not load announcements: {announcementsError}</p>}
            {gradesError && <p style={s.errorText}>Could not load grades: {gradesError}</p>}
            {materialsError && <p style={s.errorText}>Could not load modules and documents: {materialsError}</p>}
            {assessmentsError && <p style={s.errorText}>Could not load exams and assignments: {assessmentsError}</p>}
          </div>
        )}

        <div style={s.grid}>
          {statCards.map(card => (
            <button key={card.label} style={s.statCard} onClick={() => navigate(card.route)}>
              <div style={s.statIcon}>{card.icon}</div>
              <p style={s.statLabel}>{card.label}</p>
              <p style={{ ...s.statValue, color: card.color }}>{card.value}</p>
            </button>
          ))}
        </div>

        <div style={s.grid}>
          {dashboardShortcuts.map(card => (
            <button key={card.label} style={s.statCard} onClick={() => navigate(card.route)}>
              <div style={s.statIcon}>{card.icon}</div>
              <p style={s.statLabel}>{card.label}</p>
              <p style={{ ...s.statValue, color: card.color }}>{card.value}</p>
            </button>
          ))}
        </div>

        <div style={s.section}>
          <div style={s.sectionRow}>
            <span style={s.sectionTitle}>Approved subject schedules</span>
            <button style={s.viewAll} onClick={() => navigate('/faculty/classes')}>View All</button>
          </div>
          {loading && subjects === null ? <div style={s.card}><p style={s.empty}>Loading subjects...</p></div> : visibleSubjects.length ? (
            <div style={s.card}>
              {visibleSubjects.map((subject, index) => (
                <div key={subject.id} style={{ ...s.schedItem, borderTopWidth: index === 0 ? 0 : 1 }}>
                  <p style={s.schedCode}>{subject.code} · {subject.name}</p>
                  <p style={s.schedTime}>{subject.section} · {subject.schedule} · {subject.room}</p>
                </div>
              ))}
            </div>
          ) : (
            <div style={s.card}><p style={s.empty}>{subjectsError ? 'Subject schedules are unavailable.' : term ? 'No matching subject schedules.' : 'No approved subjects yet.'}</p></div>
          )}
        </div>

        <div style={s.section}>
          <div style={s.sectionRow}>
            <span style={s.sectionTitle}>Recent Announcements</span>
            <button style={s.viewAll} onClick={() => navigate('/faculty/announcements')}>View All</button>
          </div>
          {loading && announcements === null ? <div style={s.card}><p style={s.empty}>Loading announcements...</p></div> : visibleAnnouncements.length ? (
            <div style={s.card}>
              {visibleAnnouncements.slice(0, 3).map((announcement, index) => (
                <button
                  key={announcement.id}
                  style={{ ...s.announcementItem, borderTopWidth: index === 0 ? 0 : 1 }}
                  onClick={() => navigate('/faculty/announcements')}
                >
                  <div style={{ ...s.announcementDot, backgroundColor: announcement.tag === 'Important' ? '#dc2626' : '#2563eb' }} />
                  <div style={s.announcementInfo}>
                    <p style={s.annTitle}>{announcement.title}</p>
                    <p style={s.annMeta}>{announcement.subjectCode} · {announcement.section} · {formatDate(announcement.createdAt)}</p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div style={s.card}><p style={s.empty}>{announcementsError ? 'Announcements are unavailable.' : term ? 'No matching announcements.' : 'No announcements yet.'}</p></div>
          )}
        </div>

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0' },
  topBar: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' },
  title: { fontSize: '26px', fontWeight: '700', color: '#0f1419', margin: 0 },
  greeting: { fontSize: '13px', color: '#6b7280', marginTop: '2px' },
  search: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '12px 14px', marginBottom: '16px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput: { border: 'none', outline: 'none', fontSize: '14px', color: '#374151', flex: 1, background: 'transparent' },
  clearSearch: { border: 'none', background: 'none', color: '#6b7280', fontSize: '20px', cursor: 'pointer', lineHeight: 1 },
  errorCard: { backgroundColor: '#fef2f2', borderRadius: '12px', padding: '10px 12px', marginBottom: '12px' },
  errorText: { fontSize: '12px', lineHeight: '1.4', color: '#dc2626', margin: 0, overflowWrap: 'anywhere' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '16px' },
  statCard: { minHeight: '112px', boxSizing: 'border-box', backgroundColor: '#fff', borderRadius: '14px', padding: '14px', textAlign: 'left', border: 'none', cursor: 'pointer', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  statIcon: { marginBottom: '8px' },
  statLabel: { fontSize: '12px', color: '#6b7280', margin: '0 0 4px' },
  statValue: { fontSize: '28px', fontWeight: '700', margin: 0 },
  section: { marginBottom: '16px' },
  sectionRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419' },
  viewAll: { background: 'none', border: 'none', fontSize: '12px', color: '#2563eb', fontWeight: '600', cursor: 'pointer' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  schedItem: { borderTop: '1px solid #f3f4f6', paddingTop: '8px', paddingBottom: '8px' },
  schedCode: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 3px' },
  schedTime: { fontSize: '12px', color: '#6b7280', margin: 0 },
  announcementItem: { width: '100%', display: 'flex', alignItems: 'flex-start', gap: '10px', borderTop: '1px solid #f3f4f6', padding: '9px 0', background: 'none', borderLeft: 'none', borderRight: 'none', borderBottom: 'none', textAlign: 'left', cursor: 'pointer' },
  announcementDot: { width: '8px', height: '8px', borderRadius: '50%', marginTop: '5px', flexShrink: 0 },
  announcementInfo: { minWidth: 0 },
  annTitle: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 3px' },
  annMeta: { fontSize: '11px', color: '#6b7280', margin: 0 },
  empty: { fontSize: '13px', color: '#6b7280', margin: 0, textAlign: 'center', padding: '12px 0' },
};
