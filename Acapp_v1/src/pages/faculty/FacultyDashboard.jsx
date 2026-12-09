import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { createAnnouncement, getFacultyAnnouncements } from '../../services/announcementService';
import { getFacultyGrades, getFacultySubjectGrades } from '../../services/gradeService';
import { getFacultyMaterials } from '../../services/materialService';
import { getFacultySubjects } from '../../services/subjectService';
import { getFacultyExams } from '../../services/examService';
import { getFacultyAssignments } from '../../services/assignmentService';
import DashboardNotifications from '../../components/DashboardNotifications';
import { formatDisplayName } from '../../utils/displayName';
import './FacultyDashboard.css';

/* =====================================================
   Helpers
   ===================================================== */
function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};

const timeOf = (d) => d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const shortDay = (d) => d.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

function whenLabel(date) {
  const diff = Math.round((startOfDay(date) - startOfDay(new Date())) / 86400000);
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  return `In ${diff} days`;
}

function timeAgo(value) {
  const s = (Date.now() - new Date(value).getTime()) / 1000;
  if (!Number.isFinite(s)) return '';
  if (s < 60) return 'Just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(value).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

const KIND_COLORS = {
  Announcement: '#059669',
  Grade: '#0d9488',
  Exam: '#d97706',
  Assignment: '#7c3aed',
  Submission: '#2563eb',
  Subject: '#0d9488',
};

/* =====================================================
   Icons (Lucide-style, 24px stroke set — no extra dependency)
   ===================================================== */
const ICONS = {
  plus: <path d="M12 5v14M5 12h14" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  search: <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>,
  calendar: <><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18" /></>,
  clock: <><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></>,
  book: <><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>,
  cap: <><path d="M22 10 12 5 2 10l10 5z" /><path d="M6 12v5c3 2 9 2 12 0v-5" /><path d="M22 10v6" /></>,
  megaphone: <><path d="m3 11 18-5v12L3 14v-3z" /><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" /></>,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></>,
  fileOnly: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></>,
  clipboard: <><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" /></>,
  pencil: <><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" /></>,
  upload: <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12" />,
  send: <><path d="m22 2-7 20-4-9-9-4z" /><path d="M22 2 11 13" /></>,
  activity: <path d="M22 12h-4l-3 9L9 3l-3 9H2" />,
  refresh: <><path d="M21 12a9 9 0 1 1-3-6.7L21 8" /><path d="M21 3v5h-5" /></>,
  chevron: <path d="m6 9 6 6 6-6" />,
  arrowRight: <path d="M5 12h14M12 5l7 7-7 7" />,
  arrowUpRight: <path d="M7 17 17 7M7 7h10v10" />,
  alert: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></>,
  link: <><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></>,
  checkSquare: <><path d="M9 11l3 3L22 4" /><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" /></>,
  inbox: <><path d="M22 12h-6l-2 3h-4l-2-3H2" /><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" /></>,
};

function Icon({ name, size = 20, className = '', strokeWidth = 2 }) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {ICONS[name]}
    </svg>
  );
}

/* =====================================================
   Reusable pieces
   ===================================================== */

function CountUp({ value }) {
  return <>{value}</>;
}

/* Fades a section in the first time it scrolls into view. */
function Reveal({ className = '', children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={ref} className={`${className} faculty-dashboard-reveal${visible ? ' is-in' : ''}`}>
      {children}
    </section>
  );
}

function SectionHeading({ icon, tone = 'blue', title, count, action }) {
  return (
    <div className="faculty-dashboard-section-heading">
      <div className="faculty-dashboard-section-heading-main">
        <span className={`faculty-dashboard-section-icon is-${tone}`} aria-hidden="true">
          <Icon name={icon} />
        </span>
        <h2>{title}</h2>
        {count !== undefined && <span className={`faculty-dashboard-section-count is-${tone}`}>{count}</span>}
      </div>
      {action}
    </div>
  );
}

function EmptyState({ icon, tone = 'blue', title, desc, action }) {
  return (
    <div className="faculty-dashboard-empty-card">
      <div className={`faculty-dashboard-empty-icon is-${tone}`}>
        <Icon name={icon} size={24} />
      </div>
      <p className="faculty-dashboard-empty-title">{title}</p>
      <p className="faculty-dashboard-empty-desc">{desc}</p>
      {action}
    </div>
  );
}

/* Modal on desktop, bottom sheet on mobile. Esc / backdrop / X close it. */
function Overlay({ open, onClose, title, subtitle, icon, tone = 'blue', children, footer }) {
  const titleId = useId();
  const panelRef = useRef(null);
  const lastFocus = useRef(null);
  const [mounted, setMounted] = useState(open);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    if (open) {
      lastFocus.current = document.activeElement;
      let inner;
      const outer = requestAnimationFrame(() => {
        setMounted(true);
        inner = requestAnimationFrame(() => setShown(true));
      });
      return () => {
        cancelAnimationFrame(outer);
        cancelAnimationFrame(inner);
      };
    }
    const closeFrame = requestAnimationFrame(() => setShown(false));
    const timer = setTimeout(() => {
      setMounted(false);
      if (lastFocus.current && lastFocus.current.focus) lastFocus.current.focus();
    }, 320);
    return () => {
      cancelAnimationFrame(closeFrame);
      clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  useEffect(() => {
    if (!shown) return undefined;
    const panel = panelRef.current;
    if (panel) panel.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key !== 'Tab' || !panel) return;
      const items = panel.querySelectorAll('button:not([disabled]), input, select, textarea, a[href]');
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === panel)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [shown, onClose]);

  if (!mounted) return null;

  return createPortal(
    <div className={`faculty-dashboard-layer${shown ? ' is-open' : ''}`}>
      <div className="faculty-dashboard-backdrop" onClick={onClose} />
      <div
        ref={panelRef}
        className={`faculty-dashboard-sheet is-${tone}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <header className="faculty-dashboard-sheet-header">
          <span className={`faculty-dashboard-sheet-icon is-${tone}`}><Icon name={icon} size={22} /></span>
          <div className="faculty-dashboard-sheet-titles">
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="faculty-dashboard-sheet-close" onClick={onClose} aria-label="Close">
            <Icon name="x" size={18} strokeWidth={2.5} />
          </button>
        </header>
        <div className="faculty-dashboard-sheet-body">{children}</div>
        {footer && <footer className="faculty-dashboard-sheet-footer">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}

function InsightCard({ icon, tone, label, value, hint, onClick }) {
  return (
    <button
      type="button"
      className={`faculty-dashboard-insight is-${tone}`}
      onClick={onClick}
    >
      <span className="faculty-dashboard-insight-top">
        <span className="faculty-dashboard-insight-icon"><Icon name={icon} size={20} /></span>
        <Icon name="arrowUpRight" size={18} className="faculty-dashboard-insight-arrow" />
      </span>
      <span className="faculty-dashboard-insight-value"><CountUp value={value} /></span>
      <span className="faculty-dashboard-insight-label">{label}</span>
      <span className="faculty-dashboard-insight-hint">{hint}</span>
    </button>
  );
}

function DeadlineRow({ item, index }) {
  return (
    <li className={`faculty-dashboard-row is-${item.type.toLowerCase()}`} style={{ '--item-delay': `${index * 55}ms` }}>
      <span className="faculty-dashboard-date-tile">
        <span className="faculty-dashboard-date-month">{item.date.toLocaleDateString([], { month: 'short' })}</span>
        <span className="faculty-dashboard-date-day">{item.date.getDate()}</span>
      </span>
      <span className="faculty-dashboard-item-details">
        <span className="faculty-dashboard-item-name">{item.title}</span>
        <span className="faculty-dashboard-item-meta">
          <span>{item.code}</span><span className="divider" /><span>{item.meta}</span>
        </span>
      </span>
      <span className="faculty-dashboard-row-side">
        <span className="faculty-dashboard-type-chip">{item.type}</span>
        <span className="faculty-dashboard-when">{whenLabel(item.date)}</span>
      </span>
    </li>
  );
}

function initials(name) {
  return (name || 'S')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');
}

/* =====================================================
   Page
   ===================================================== */
export default function FacultyDashboard() {
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState(null);
  const [announcements, setAnnouncements] = useState(null);
  const [grades, setGrades] = useState(null);
  const [subjectGrades, setSubjectGrades] = useState(null);
  const [materials, setMaterials] = useState(null);
  const [exams, setExams] = useState(null);
  const [assignments, setAssignments] = useState(null);
  const [subjectsError, setSubjectsError] = useState('');
  const [announcementsError, setAnnouncementsError] = useState('');
  const [gradesError, setGradesError] = useState('');
  const [materialsError, setMaterialsError] = useState('');
  const [assessmentsError, setAssessmentsError] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [search, setSearch] = useState('');
  const [annFilter, setAnnFilter] = useState('all');
  const [openSubject, setOpenSubject] = useState(null);
  const [openAnnouncement, setOpenAnnouncement] = useState(null);
  const [selectedDay, setSelectedDay] = useState(null);

  /* overlay state: which panel + whether it is open (kept separate so content survives the exit animation) */
  const [activePanel, setActivePanel] = useState('due');
  const [panelOpen, setPanelOpen] = useState(false);
  const [draft, setDraft] = useState({ subjectId: '', title: '', message: '', important: false });
  const [announcementPostError, setAnnouncementPostError] = useState('');
  const [announcementPostFeedback, setAnnouncementPostFeedback] = useState('');
  const [postingAnnouncement, setPostingAnnouncement] = useState(false);

  const mountedRef = useRef(true);
  const busyRef = useRef(false);

  const firstName = localStorage.getItem('firstName') || '';
  const lastName = localStorage.getItem('lastName') || '';
  const displayName = formatDisplayName({ firstName, lastName, middleName: localStorage.getItem('middleName'), department: localStorage.getItem('department') }) || localStorage.getItem('name') || 'Faculty';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const tagline =
    hour < 12
      ? 'Wishing you an inspiring morning with your students.'
      : hour < 17
        ? 'Keep the momentum going — your classes are counting on you.'
        : 'Wrapping up the day? Review today’s submissions.';

  const approvedSubjects = useMemo(
    () => (subjects || []).filter((subject) => subject.status === 'Approved'),
    [subjects],
  );
  const term = search.trim().toLowerCase();
  const visibleSubjects = useMemo(
    () =>
      approvedSubjects.filter((subject) =>
        `${subject.code} ${subject.name} ${subject.section} ${subject.schedule} ${subject.room}`
          .toLowerCase()
          .includes(term),
      ),
    [approvedSubjects, term],
  );
  const searchedAnnouncements = useMemo(
    () =>
      (announcements || []).filter((announcement) =>
        `${announcement.title} ${announcement.content} ${announcement.subjectCode} ${announcement.section}`
          .toLowerCase()
          .includes(term),
      ),
    [announcements, term],
  );
  const importantCount = searchedAnnouncements.filter((a) => a.tag === 'Important').length;
  const visibleAnnouncements = useMemo(
    () => (annFilter === 'important' ? searchedAnnouncements.filter((a) => a.tag === 'Important') : searchedAnnouncements),
    [searchedAnnouncements, annFilter],
  );

  /* ---------- data loading (unchanged behaviour) ---------- */
  const refresh = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setRefreshing(true);
    try {
      const [subjectResult, announcementResult, gradeResult, subjectGradeResult, materialResult, examResult, assignmentResult] =
        await Promise.allSettled([
          getFacultySubjects(),
          getFacultyAnnouncements(),
          getFacultyGrades(),
          getFacultySubjectGrades(),
          getFacultyMaterials(),
          getFacultyExams(),
          getFacultyAssignments(),
        ]);
      if (!mountedRef.current) return;

      if (subjectResult.status === 'fulfilled') {
        setSubjects(subjectResult.value);
        setSubjectsError('');
      } else setSubjectsError(subjectResult.reason.message);

      if (announcementResult.status === 'fulfilled') {
        setAnnouncements(announcementResult.value);
        setAnnouncementsError('');
      } else setAnnouncementsError(announcementResult.reason.message);

      if (gradeResult.status === 'fulfilled') {
        setGrades(gradeResult.value);
        setGradesError('');
      } else setGradesError(gradeResult.reason.message);

      if (subjectGradeResult.status === 'fulfilled') setSubjectGrades(subjectGradeResult.value);

      if (materialResult.status === 'fulfilled') {
        setMaterials(materialResult.value);
        setMaterialsError('');
      } else setMaterialsError(materialResult.reason.message);

      if (examResult.status === 'fulfilled') setExams(examResult.value);
      if (assignmentResult.status === 'fulfilled') setAssignments(assignmentResult.value);

      const assessmentErrors = [];
      if (examResult.status === 'rejected') assessmentErrors.push(`exams: ${examResult.reason.message}`);
      if (assignmentResult.status === 'rejected') assessmentErrors.push(`assignments: ${assignmentResult.reason.message}`);
      setAssessmentsError(assessmentErrors.join('; '));

      setLastUpdated(new Date());
      setLoading(false);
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

  /* ---------- cards ---------- */
  const overviewCards = [
    { label: 'My Classes', value: subjects === null ? '—' : approvedSubjects.length, color: '#4f46e5', bg: '#eef2ff', description: 'Approved schedules', route: '/faculty/classes', icon: 'book' },
    { label: 'Announcements', value: announcements === null ? '—' : announcements.length, color: '#059669', bg: '#ecfdf5', description: 'Updates shared', route: '/faculty/announcements', icon: 'megaphone' },
    { label: 'Modules', value: materials === null ? '—' : materials.length, color: '#2563eb', bg: '#eff6ff', description: 'Learning resources', route: '/faculty/materials', icon: 'fileOnly' },
    { label: 'Assessment scores', value: grades === null ? '—' : grades.length, color: '#0d9488', bg: '#f0fdfa', description: 'Published and draft scores', route: '/faculty/assessment-scores', icon: 'checkSquare' },
    { label: 'Subject grades', value: subjectGrades === null ? '—' : subjectGrades.length, color: '#4f46e5', bg: '#eef2ff', description: 'Submitted final grades', route: '/faculty/subject-grades', icon: 'checkSquare' },
    { label: 'Exams & Schoolworks', value: exams === null || assignments === null ? '—' : exams.length + assignments.length, color: '#d97706', bg: '#fffbeb', description: 'Scheduled exams and posted schoolworks', route: '/faculty/assessments', icon: 'calendar' },
  ];

  const notificationItems = useMemo(() => [
    ...(subjects || []).flatMap((subject) => {
      if (!['Approved', 'Rejected'].includes(subject.status) || !subject.reviewedAt) return [];
      return [{
        id: `subject-review-${subject.id}-${subject.reviewedAt}`,
        kind: 'Subject',
        title: `Subject ${subject.status.toLowerCase()} · ${subject.code}`,
        description: subject.status === 'Approved'
          ? `${subject.name} is approved and ready for your class.`
          : subject.reviewNote || `${subject.name} was not approved. Review the class request.`,
        at: subject.reviewedAt,
        route: '/faculty/classes',
        state: { subjectId: subject.id },
      }];
    }),
    ...(assignments || []).flatMap((assignment) => assignment.latestSubmissionAt ? [{
      id: `sub-${assignment.id}`,
      kind: 'Submission',
      title: `New submission · ${assignment.title}`,
      description: `${assignment.latestSubmissionStudentName || 'Student'} submitted work.`,
      at: assignment.latestSubmissionAt,
      route: '/faculty/assignments',
    }] : []),
  ], [assignments, subjects]);

  /* ---------- upcoming academic activity ---------- */
  const upcoming = useMemo(() => {
    const today = startOfDay(new Date());
    const rows = [
      ...(exams || []).map((e) => {
        const date = new Date(e.startsAt);
        return { id: `e-${e.id}`, type: 'Exam', title: e.title, code: e.subjectCode, date, meta: `${timeOf(date)} · Room ${e.room}`, route: '/faculty/exams' };
      }),
      ...(assignments || []).map((a) => {
        const date = new Date(a.dueAt);
        return { id: `a-${a.id}`, type: 'Assignment', title: a.title, code: a.subjectCode, date, meta: `Due ${timeOf(date)}`, route: '/faculty/assignments' };
      }),
    ];
    return rows
      .filter((r) => !Number.isNaN(r.date.getTime()) && r.date >= today)
      .sort((a, b) => a.date - b.date);
  }, [exams, assignments]);

  const weekDays = useMemo(() => {
    const today = startOfDay(new Date());
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(today);
      date.setDate(today.getDate() + i);
      const items = upcoming.filter((r) => r.date.toDateString() === date.toDateString());
      return { date, items, count: items.length };
    });
  }, [upcoming]);

  const weekTotal = weekDays.reduce((sum, d) => sum + d.count, 0);
  const weekMax = Math.max(1, ...weekDays.map((d) => d.count));
  const upcomingShown = selectedDay === null ? upcoming.slice(0, 4) : weekDays[selectedDay].items;

  const dueList = useMemo(() => {
    const weekEnd = startOfDay(new Date());
    weekEnd.setDate(weekEnd.getDate() + 7);
    return upcoming.filter((item) => item.type === 'Assignment' && item.date < weekEnd);
  }, [upcoming]);
  const examList = useMemo(() => upcoming.filter((item) => item.type === 'Exam'), [upcoming]);
  const submissionList = useMemo(() => {
    const weekAgo = (lastUpdated?.getTime() ?? 0) - 7 * 86400000;
    return (assignments || [])
      .filter((assignment) => assignment.latestSubmissionAt && new Date(assignment.latestSubmissionAt).getTime() >= weekAgo)
      .sort((first, second) => new Date(second.latestSubmissionAt) - new Date(first.latestSubmissionAt));
  }, [assignments, lastUpdated]);

  const activity = useMemo(
    () => notificationItems
      .filter((item) => item.at && !Number.isNaN(new Date(item.at).getTime()))
      .sort((first, second) => new Date(second.at) - new Date(first.at))
      .slice(0, 5),
    [notificationItems],
  );

  const quickActions = [
    { label: 'Exams & Schoolworks', route: '/faculty/assessments', color: '#7c3aed', bg: '#f1ecff', icon: 'calendar' },
    { label: 'Upload module', route: '/faculty/materials', color: '#2563eb', bg: '#e1ecff', icon: 'upload' },
    { label: 'Enter assessment scores', route: '/faculty/assessment-scores', color: '#0d9488', bg: '#d9f5f0', icon: 'pencil' },
    { label: 'Submit subject grades', route: '/faculty/subject-grades', color: '#4f46e5', bg: '#eef2ff', icon: 'checkSquare' },
  ];

  /* ---------- overlay handlers ---------- */
  const openPanel = (key) => {
    if (key === 'announce') {
      setDraft({ subjectId: '', title: '', message: '', important: false });
      setAnnouncementPostError('');
      setAnnouncementPostFeedback('');
    }
    setActivePanel(key);
    setPanelOpen(true);
  };
  const closePanel = useCallback(() => setPanelOpen(false), []);

  const submitDraft = async (e) => {
    e.preventDefault();
    setPostingAnnouncement(true);
    setAnnouncementPostError('');
    try {
      const created = await createAnnouncement({
        title: draft.title.trim(),
        content: draft.message.trim(),
        tag: draft.important ? 'Important' : 'General',
        subjectId: draft.subjectId ? Number(draft.subjectId) : null,
        allClasses: !draft.subjectId,
      });
      const createdAnnouncements = Array.isArray(created) ? created : [created];
      setAnnouncements(current => [...createdAnnouncements, ...(current || [])]);
      setDraft({ subjectId: '', title: '', message: '', important: false });
      setPanelOpen(false);
      setAnnouncementPostFeedback('Announcement posted successfully.');
    } catch (error) {
      setAnnouncementPostError(error.message || 'Could not post the announcement.');
    } finally {
      setPostingAnnouncement(false);
    }
  };

  const goTo = (route) => {
    setPanelOpen(false);
    navigate(route);
  };

  const updatedLabel = lastUpdated ? timeOf(lastUpdated) : 'Connecting';
  const nextDue = dueList[0];
  const nextExam = examList[0];
  const latestSubmission = submissionList[0];

  const panelConfig = {
    due: {
      title: 'Due this week',
      subtitle: 'Assignments and activities with deadlines in the next 7 days',
      icon: 'file', tone: 'violet', route: '/faculty/assignments', cta: 'Open assignments',
    },
    exams: {
      title: 'Exams ahead',
      subtitle: 'Scheduled examinations and their dates',
      icon: 'calendar', tone: 'amber', route: '/faculty/exams', cta: 'Open exams',
    },
    submissions: {
      title: 'New submissions',
      subtitle: 'Student work received in the last 7 days',
      icon: 'inbox', tone: 'blue', route: '/faculty/assignments', cta: 'Review submissions',
    },
    announce: {
      title: 'New announcement',
      subtitle: 'Draft an update for your students',
      icon: 'megaphone', tone: 'green', route: null, cta: null,
    },
  }[activePanel];

  const draftReady = draft.title.trim().length > 0;

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div className="faculty-dashboard-page">
        <div className="faculty-dashboard-shell">
          {/* ================= HERO ================= */}
          <header className="faculty-dashboard-hero">
            <div className="faculty-dashboard-hero-bg" aria-hidden="true">
              <span className="faculty-dashboard-paper" />
              <span className="faculty-dashboard-blob is-a" />
              <span className="faculty-dashboard-blob is-b" />

              <svg className="faculty-dashboard-campus" viewBox="0 0 240 152" fill="none">
                <path pathLength="1" d="M20 54 120 8l100 46z" style={{ '--d': '0ms' }} />
                <circle pathLength="1" cx="120" cy="36" r="8" style={{ '--d': '250ms' }} />
                <path pathLength="1" d="M28 64h184" style={{ '--d': '200ms' }} />
                {[44, 80, 116, 152, 188].map((x, i) => (
                  <path key={x} className="is-column" pathLength="1" d={`M${x} 74v48`} style={{ '--d': `${320 + i * 90}ms` }} />
                ))}
                <path pathLength="1" d="M28 130h184" style={{ '--d': '800ms' }} />
                <path pathLength="1" d="M16 141h208" style={{ '--d': '900ms' }} />
                <path pathLength="1" d="M6 152h228" style={{ '--d': '1000ms' }} />
              </svg>

              <Icon name="cap" size={46} strokeWidth={1.6} className="faculty-dashboard-float is-cap" />
              <Icon name="pencil" size={34} strokeWidth={1.6} className="faculty-dashboard-float is-pencil" />
              <span className="faculty-dashboard-float is-grade">A+</span>
            </div>

            <div className="faculty-dashboard-hero-inner">
              <div className="faculty-dashboard-hero-top">
                <span className="faculty-dashboard-badge">
                  <Icon name="cap" size={15} /> Faculty workspace
                </span>
                <div className="faculty-dashboard-notification-wrap">
                  <DashboardNotifications role="Faculty" items={notificationItems} />
                </div>
              </div>

              <div className="faculty-dashboard-hero-body">
                <div className="faculty-dashboard-hero-copy">
                  <h1 className="faculty-dashboard-title">Dashboard</h1>
                  <p className="faculty-dashboard-greeting">
                    {greeting}, <strong>{displayName}</strong>
                  </p>
                  <p className="faculty-dashboard-tagline">{tagline}</p>
                </div>

                <div className="faculty-dashboard-hero-side">
                  <span className="faculty-dashboard-date">
                    <Icon name="calendar" size={15} />
                    {new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
                  </span>
                  <button type="button" className="faculty-dashboard-primary-action" onClick={() => openPanel('announce')}>
                    <span className="faculty-dashboard-plus" aria-hidden="true"><Icon name="plus" size={18} strokeWidth={2.6} /></span>
                    New announcement
                  </button>
                </div>
              </div>
            </div>
          </header>

          {/* ================= SEARCH ================= */}
          <div className="faculty-dashboard-search">
            <Icon name="search" size={18} strokeWidth={2.5} />
            <input
              className="faculty-dashboard-search-input"
              placeholder="Search subjects, codes, or announcements..."
              aria-label="Search subjects and announcements"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button type="button" className="faculty-dashboard-search-clear" onClick={() => setSearch('')} aria-label="Clear search">
                <Icon name="x" size={14} strokeWidth={2.8} />
              </button>
            )}
          </div>
          {term && subjects !== null && announcements !== null && (
            <p className="faculty-dashboard-search-hint" role="status">
              {visibleSubjects.length} {visibleSubjects.length === 1 ? 'schedule' : 'schedules'} · {searchedAnnouncements.length}{' '}
              {searchedAnnouncements.length === 1 ? 'announcement' : 'announcements'} match “{search.trim()}”
            </p>
          )}

          {/* ================= ERRORS ================= */}
          {(subjectsError || announcementsError || gradesError || materialsError || assessmentsError) && (
            <div className="faculty-dashboard-error-card" role="alert">
              <span className="faculty-dashboard-error-icon" aria-hidden="true"><Icon name="alert" size={16} /></span>
              <div>
                <p className="faculty-dashboard-error-title">Some information is unavailable</p>
                <div className="faculty-dashboard-error-list">
                  {subjectsError && <p>Subjects: {subjectsError}</p>}
                  {announcementsError && <p>Announcements: {announcementsError}</p>}
                  {gradesError && <p>Grades: {gradesError}</p>}
                  {materialsError && <p>Modules: {materialsError}</p>}
                  {assessmentsError && <p>Exams/Assignments: {assessmentsError}</p>}
                </div>
              </div>
            </div>
          )}
          {announcementPostFeedback && <div className="faculty-dashboard-success-card" role="status">{announcementPostFeedback}</div>}

          {/* ================= THIS WEEK AT A GLANCE ================= */}
          <section className="faculty-dashboard-glance" aria-label="This week at a glance">
            <InsightCard
              tone="violet" icon="file" label="Due this week"
              value={assignments === null ? '—' : dueList.length}
              hint={nextDue ? `Next: ${nextDue.title}` : 'Nothing due'}
              onClick={() => openPanel('due')}
            />
            <InsightCard
              tone="amber" icon="calendar" label="Exams ahead"
              value={exams === null ? '—' : examList.length}
              hint={nextExam ? `Next: ${shortDay(nextExam.date)}` : 'None scheduled'}
              onClick={() => openPanel('exams')}
            />
            <InsightCard
              tone="blue" icon="inbox" label="New submissions"
              value={assignments === null ? '—' : submissionList.length}
              hint={latestSubmission ? `${latestSubmission.latestSubmissionStudentName || 'Student'} · ${timeAgo(latestSubmission.latestSubmissionAt)}` : 'No new work'}
              onClick={() => openPanel('submissions')}
            />
          </section>

          {/* ================= QUICK ACTIONS ================= */}
          <section className="faculty-dashboard-quick" aria-label="Quick actions">
            <h2 className="faculty-dashboard-block-title">Quick actions</h2>
            <div className="faculty-dashboard-quick-row">
              {quickActions.map((action, i) => (
                <button
                  type="button"
                  key={action.label}
                  className="faculty-dashboard-quick-card"
                  style={{ '--q-color': action.color, '--q-bg': action.bg, '--q-delay': `${560 + i * 70}ms` }}
                  onClick={() => navigate(action.route)}
                >
                  <span className="faculty-dashboard-quick-icon"><Icon name={action.icon} size={18} /></span>
                  <span className="faculty-dashboard-quick-label">{action.label}</span>
                </button>
              ))}
            </div>
          </section>

          {/* ================= TEACHING OVERVIEW ================= */}
          <section className="faculty-dashboard-overview">
            <div className="faculty-dashboard-overview-heading">
              <h2 className="faculty-dashboard-block-title">Teaching overview</h2>
              <button
                type="button"
                className={`faculty-dashboard-live-pill${refreshing ? ' is-refreshing' : ''}`}
                onClick={refresh}
                aria-label={`Refresh data. Last updated ${updatedLabel}`}
              >
                <span className="pulse-dot" aria-hidden="true" />
                <span>{refreshing ? 'Updating' : `Live · ${updatedLabel}`}</span>
                <Icon name="refresh" size={13} strokeWidth={2.6} className="faculty-dashboard-refresh-icon" />
              </button>
            </div>

            <div className="faculty-dashboard-stat-grid">
              {overviewCards.map((card) => (
                <button
                  type="button"
                  key={card.label}
                  className="faculty-dashboard-stat-card"
                  style={{ '--stat-accent': card.color, '--stat-bg': card.bg }}
                  onClick={() => navigate(card.route)}
                >
                  <div className="faculty-dashboard-stat-top">
                    <div className="faculty-dashboard-stat-icon"><Icon name={card.icon} size={20} /></div>
                    <Icon name="arrowUpRight" size={17} className="faculty-dashboard-stat-arrow" />
                  </div>
                  <div className="faculty-dashboard-stat-content">
                    <p className="faculty-dashboard-stat-value"><CountUp value={card.value} /></p>
                    <p className="faculty-dashboard-stat-label">{card.label}</p>
                    <p className="faculty-dashboard-stat-description">{card.description}</p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* ================= MAIN GRID ================= */}
          <div className="faculty-dashboard-main">
            <div className="faculty-dashboard-col is-left">
              {/* SCHEDULES */}
              <Reveal className="faculty-dashboard-section is-schedules">
                <SectionHeading
                  icon="calendar" tone="blue" title="Approved schedules"
                  count={subjects !== null && !subjectsError ? visibleSubjects.length : undefined}
                  action={(
                    <button type="button" className="faculty-dashboard-view-all" onClick={() => navigate('/faculty/schedule')}>
                      View all <Icon name="arrowRight" size={14} strokeWidth={2.5} />
                    </button>
                  )}
                />

                {loading && subjects === null ? (
                  <div className="faculty-dashboard-skeleton-list">
                    {[1, 2].map((i) => <div key={i} className="faculty-dashboard-skeleton-item" />)}
                  </div>
                ) : visibleSubjects.length ? (
                  <div className="faculty-dashboard-record-list">
                    {visibleSubjects.map((subject, index) => {
                      const open = openSubject === subject.id;
                      return (
                        <div key={subject.id} className={`faculty-dashboard-item${open ? ' is-open' : ''}`} style={{ '--item-delay': `${index * 60}ms` }}>
                          <button type="button" className="faculty-dashboard-list-item" aria-expanded={open} onClick={() => setOpenSubject(open ? null : subject.id)}>
                            <div className={`faculty-dashboard-course-mark ${index % 2 ? 'is-violet' : ''}`}><Icon name="book" size={20} /></div>
                            <div className="faculty-dashboard-item-details">
                              <div className="faculty-dashboard-item-heading">
                                <span className="faculty-dashboard-item-code">{subject.code}</span>
                                <span className="faculty-dashboard-item-section">{subject.section}</span>
                              </div>
                              <p className="faculty-dashboard-item-name">{subject.name}</p>
                              <div className="faculty-dashboard-item-meta">
                                <span>{subject.schedule}</span>
                                <span className="divider" />
                                <span>{subject.room}</span>
                              </div>
                            </div>
                            <Icon name="chevron" size={18} strokeWidth={2.5} className="faculty-dashboard-chevron" />
                          </button>
                          <div className="faculty-dashboard-expand">
                            <div className="faculty-dashboard-expand-inner">
                              <dl className="faculty-dashboard-detail-grid">
                                <div><dt>Section</dt><dd>{subject.section}</dd></div>
                                <div><dt>Room</dt><dd>{subject.room}</dd></div>
                                <div className="is-wide"><dt>Schedule</dt><dd>{subject.schedule}</dd></div>
                              </dl>
                              <button type="button" className="faculty-dashboard-inline-action" onClick={() => navigate('/faculty/schedule')}>
                                Open schedule <Icon name="arrowRight" size={14} strokeWidth={2.5} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState
                    icon="calendar" tone="blue"
                    title={subjectsError ? 'Schedules unavailable' : term ? 'No matching schedules' : 'No approved classes yet'}
                    desc={subjectsError ? 'We could not load schedules.' : term ? 'Try a different search term.' : 'Once subjects are approved, they will appear here.'}
                  />
                )}
              </Reveal>

              {/* ANNOUNCEMENTS */}
              <Reveal className="faculty-dashboard-section is-announcements">
                <SectionHeading
                  icon="megaphone" tone="green" title="Recent announcements"
                  count={announcements !== null && !announcementsError ? visibleAnnouncements.length : undefined}
                  action={(
                    <button type="button" className="faculty-dashboard-view-all" onClick={() => navigate('/faculty/announcements')}>
                      View all <Icon name="arrowRight" size={14} strokeWidth={2.5} />
                    </button>
                  )}
                />

                {announcements !== null && !announcementsError && announcements.length > 0 && (
                  <div className="faculty-dashboard-chips" role="tablist" aria-label="Filter announcements">
                    <button type="button" role="tab" aria-selected={annFilter === 'all'} className={`faculty-dashboard-chip${annFilter === 'all' ? ' is-active' : ''}`} onClick={() => setAnnFilter('all')}>
                      All <span>{searchedAnnouncements.length}</span>
                    </button>
                    <button type="button" role="tab" aria-selected={annFilter === 'important'} className={`faculty-dashboard-chip is-important${annFilter === 'important' ? ' is-active' : ''}`} onClick={() => setAnnFilter('important')}>
                      Important <span>{importantCount}</span>
                    </button>
                  </div>
                )}

                {loading && announcements === null ? (
                  <div className="faculty-dashboard-skeleton-list">
                    {[1, 2].map((i) => <div key={i} className="faculty-dashboard-skeleton-item" />)}
                  </div>
                ) : visibleAnnouncements.length ? (
                  <div className="faculty-dashboard-record-list">
                    {visibleAnnouncements.slice(0, 3).map((a, index) => {
                      const open = openAnnouncement === a.id;
                      const important = a.tag === 'Important';
                      return (
                        <div key={a.id} className={`faculty-dashboard-item${open ? ' is-open' : ''}${important ? ' is-important' : ''}`} style={{ '--item-delay': `${index * 60}ms` }}>
                          <button type="button" className="faculty-dashboard-list-item" aria-expanded={open} onClick={() => setOpenAnnouncement(open ? null : a.id)}>
                            <span className={`faculty-dashboard-announcement-mark ${important ? 'is-important' : ''}`}><Icon name="megaphone" size={19} /></span>
                            <span className="faculty-dashboard-item-details">
                              <span className="faculty-dashboard-item-heading">
                                <span className="faculty-dashboard-item-name">{a.title}</span>
                                {important && <span className="faculty-dashboard-important-tag">Important</span>}
                              </span>
                              <span className="faculty-dashboard-item-meta">
                                <span>{a.subjectCode} · {a.section}</span>
                                <span className="divider" />
                                <time dateTime={a.createdAt}>{formatDate(a.createdAt)}</time>
                              </span>
                            </span>
                            <Icon name="chevron" size={18} strokeWidth={2.5} className="faculty-dashboard-chevron" />
                          </button>
                          <div className="faculty-dashboard-expand">
                            <div className="faculty-dashboard-expand-inner">
                              {a.content && <p className="faculty-dashboard-announcement-body">{a.content}</p>}
                              <button type="button" className="faculty-dashboard-inline-action" onClick={() => navigate('/faculty/announcements')}>
                                Open announcements <Icon name="arrowRight" size={14} strokeWidth={2.5} />
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <EmptyState
                    icon="megaphone" tone="green"
                    title={announcementsError ? 'Announcements unavailable' : term ? 'No matching announcements' : annFilter === 'important' ? 'No important announcements' : 'No announcements yet'}
                    desc={announcementsError ? 'We could not load announcements.' : term ? 'Try a different search term.' : annFilter === 'important' ? 'Switch to All to see every update.' : 'Share an update with your students to get started.'}
                    action={!announcementsError && !term && annFilter === 'all' ? (
                      <button type="button" className="faculty-dashboard-empty-action" onClick={() => openPanel('announce')}>Create announcement</button>
                    ) : null}
                  />
                )}
              </Reveal>
            </div>

            <div className="faculty-dashboard-col is-right">
              {/* NEXT 7 DAYS */}
              <Reveal className="faculty-dashboard-section is-planner">
                <SectionHeading
                  icon="clock" tone="amber" title="Upcoming academic activities"
                  count={exams !== null && assignments !== null ? weekTotal : undefined}
                  action={selectedDay !== null ? (
                    <button type="button" className="faculty-dashboard-view-all" onClick={() => setSelectedDay(null)}>Show all</button>
                  ) : null}
                />

                <div className="faculty-dashboard-week" role="group" aria-label="Deadlines for the next 7 days">
                  {weekDays.map((day, i) => {
                    const active = selectedDay === i;
                    return (
                      <button
                        type="button"
                        key={day.date.toISOString()}
                        aria-pressed={active}
                        className={`faculty-dashboard-day${active ? ' is-active' : ''}${i === 0 ? ' is-today' : ''}${day.count === 0 ? ' is-empty' : ''}`}
                        style={{ '--i': i, '--bar-h': `${day.count === 0 ? 4 : 10 + (day.count / weekMax) * 56}px` }}
                        onClick={() => setSelectedDay(active ? null : i)}
                      >
                        <span className="faculty-dashboard-day-count">{day.count}</span>
                        <span className="faculty-dashboard-day-bar" />
                        <span className="faculty-dashboard-day-name">{i === 0 ? 'Today' : day.date.toLocaleDateString([], { weekday: 'short' })}</span>
                        <span className="faculty-dashboard-day-num">{day.date.getDate()}</span>
                      </button>
                    );
                  })}
                </div>

                {(exams === null || assignments === null) && loading ? (
                  <div className="faculty-dashboard-skeleton-list">
                    {[1, 2].map((i) => <div key={i} className="faculty-dashboard-skeleton-item" />)}
                  </div>
                ) : upcomingShown.length ? (
                  <ul className="faculty-dashboard-list" key={selectedDay === null ? 'all' : selectedDay}>
                    {upcomingShown.map((item, index) => (
                      <DeadlineRow key={item.id} item={item} index={index} />
                    ))}
                  </ul>
                ) : (
                  <EmptyState
                    icon="clock" tone="amber"
                    title={selectedDay !== null ? 'Nothing due this day' : 'All clear ahead'}
                    desc={selectedDay !== null ? 'Pick another day to see its exams and deadlines.' : 'Exams and assignment deadlines will show up here.'}
                  />
                )}
              </Reveal>

              {/* RECENT ACTIVITY */}
              <Reveal className="faculty-dashboard-section is-activity">
                <SectionHeading icon="activity" tone="violet" title="Recent student activity" />
                {activity.length ? (
                  <ol className="faculty-dashboard-feed">
                    {activity.map((item, index) => (
                      <li key={item.id} style={{ '--item-delay': `${index * 70}ms`, '--kind': KIND_COLORS[item.kind] || '#2563eb' }}>
                        <button type="button" className="faculty-dashboard-feed-item" onClick={() => navigate(item.route)}>
                          <span className="faculty-dashboard-feed-dot" aria-hidden="true" />
                          <span className="faculty-dashboard-feed-body">
                            <span className="faculty-dashboard-feed-title">{item.title}</span>
                            <span className="faculty-dashboard-feed-desc">{item.description}</span>
                          </span>
                          <span className="faculty-dashboard-feed-time">{timeAgo(item.at)}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <EmptyState icon="activity" tone="violet" title="No activity yet" desc="Grades, submissions and posts will appear here as they happen." />
                )}
              </Reveal>
            </div>
          </div>

          <div className="faculty-dashboard-footer-space" />
        </div>
      </div>

      {/* ================= OVERLAYS ================= */}
      <Overlay
        open={panelOpen}
        onClose={closePanel}
        title={panelConfig.title}
        subtitle={panelConfig.subtitle}
        icon={panelConfig.icon}
        tone={panelConfig.tone}
        footer={
          activePanel === 'announce' ? (
            <>
              <button type="button" className="faculty-dashboard-btn is-ghost" onClick={closePanel}>Cancel</button>
              <button type="submit" form="faculty-announcement-form" className="faculty-dashboard-btn is-primary" disabled={!draftReady || postingAnnouncement}>
                {postingAnnouncement ? 'Posting…' : 'Post announcement'} <Icon name="send" size={15} strokeWidth={2.4} />
              </button>
            </>
          ) : (
            <button type="button" className="faculty-dashboard-btn is-primary is-block" onClick={() => goTo(panelConfig.route)}>
              {panelConfig.cta} <Icon name="arrowRight" size={15} strokeWidth={2.4} />
            </button>
          )
        }
      >
        {activePanel === 'due' && (
          dueList.length ? (
            <ul className="faculty-dashboard-list">
              {dueList.map((item, i) => <DeadlineRow key={item.id} item={item} index={i} />)}
            </ul>
          ) : (
            <EmptyState icon="file" tone="violet" title="Nothing due this week" desc="Assignment deadlines in the next 7 days will be listed here." />
          )
        )}

        {activePanel === 'exams' && (
          examList.length ? (
            <ul className="faculty-dashboard-list">
              {examList.map((item, i) => <DeadlineRow key={item.id} item={item} index={i} />)}
            </ul>
          ) : (
            <EmptyState icon="calendar" tone="amber" title="No exams scheduled" desc="Upcoming examinations and their dates will be listed here." />
          )
        )}

        {activePanel === 'submissions' && (
          submissionList.length ? (
            <ul className="faculty-dashboard-list">
              {submissionList.map((a, i) => (
                <li key={a.id} className="faculty-dashboard-row is-submission" style={{ '--item-delay': `${i * 55}ms` }}>
                  <span className="faculty-dashboard-avatar">{initials(a.latestSubmissionStudentName)}</span>
                  <span className="faculty-dashboard-item-details">
                    <span className="faculty-dashboard-item-name">{a.latestSubmissionStudentName || 'Student'}</span>
                    <span className="faculty-dashboard-item-meta">
                      <span>{a.title}</span><span className="divider" /><span>{a.subjectCode}</span>
                    </span>
                  </span>
                  <span className="faculty-dashboard-row-side">
                    <span className="faculty-dashboard-type-chip">Submitted</span>
                    <span className="faculty-dashboard-when">{timeAgo(a.latestSubmissionAt)}</span>
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState icon="inbox" tone="blue" title="No new submissions" desc="Student work from the last 7 days will appear here." />
          )
        )}

        {activePanel === 'announce' && (
          <form id="faculty-announcement-form" className="faculty-dashboard-form" onSubmit={submitDraft}>
            {announcementPostError && <p role="alert" className="faculty-dashboard-error-title">{announcementPostError}</p>}
            <label className="faculty-dashboard-field">
              <span>Class</span>
              <select value={draft.subjectId} onChange={(e) => setDraft({ ...draft, subjectId: e.target.value })}>
                <option value="">All my classes</option>
                {approvedSubjects.map((s) => (
                  <option key={s.id} value={String(s.id)}>{s.code} · {s.section} — {s.name}</option>
                ))}
              </select>
            </label>

            <label className="faculty-dashboard-field">
              <span>Title</span>
              <input
                type="text" maxLength={80} placeholder="e.g. Midterm reminder"
                value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              />
            </label>

            <label className="faculty-dashboard-field">
              <span>Message <em>{draft.message.length}/500</em></span>
              <textarea
                rows={4} maxLength={500} placeholder="Write your update for students…"
                value={draft.message} onChange={(e) => setDraft({ ...draft, message: e.target.value })}
              />
            </label>

            <button
              type="button" role="switch" aria-checked={draft.important}
              className={`faculty-dashboard-switch${draft.important ? ' is-on' : ''}`}
              onClick={() => setDraft({ ...draft, important: !draft.important })}
            >
              <span className="faculty-dashboard-switch-track"><span className="faculty-dashboard-switch-thumb" /></span>
              <span className="faculty-dashboard-switch-text">
                <strong>Mark as important</strong>
                <small>Highlights this announcement for students</small>
              </span>
            </button>
          </form>
        )}
      </Overlay>
    </PhoneShell>
  );
}
