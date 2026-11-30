import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { getStudentExams } from '../../services/examService';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });
}

export default function StudentExamSchedule() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo;
  const subjectId = location.state?.subjectId;
  const [tab, setTab] = useState('upcoming');
  const [exams, setExams] = useState([]);
  const [now, setNow] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const records = await getStudentExams();
        if (active) {
          setExams(records);
          setNow(Date.now());
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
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

  const visibleExams = useMemo(() => {
    return exams.filter(exam => {
      const matchesSubject = !subjectId || exam.subjectId === subjectId;
      const isUpcoming = new Date(exam.startsAt).getTime() >= now;
      return matchesSubject && (tab === 'upcoming' ? isUpcoming : !isUpcoming);
    });
  }, [exams, now, subjectId, tab]);

  function goBack() {
    navigate(returnTo === '/student' || returnTo === '/student/pulse' || /^\/student\/class\/[^/]+$/.test(returnTo || '') ? returnTo : '/student', { replace: true });
  }

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={goBack} aria-label="Go back">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>Exam Schedules</h1>
        </div>
        <p style={s.sub}>{subjectId ? 'Exam records for this enrolled subject.' : 'Exam records for your enrolled subjects.'}</p>
        {error && <p role="alert" style={s.error}>{error}</p>}

        <div style={s.tabs}>
          {['upcoming', 'past'].map(value => (
            <button
              key={value}
              style={{ ...s.tab, ...(tab === value ? s.activeTab : {}) }}
              onClick={() => setTab(value)}
              aria-pressed={tab === value}
            >
              {value === 'upcoming' ? 'Upcoming' : 'Past'}
            </button>
          ))}
        </div>

        {loading ? (
          <div style={s.emptyCard}><p style={s.emptyText}>Loading exam schedules...</p></div>
        ) : visibleExams.length ? (
          <>
            <div style={s.list}>
              {visibleExams.map(exam => (
                <button
                  key={exam.id}
                  style={s.examCard}
                  onClick={() => navigate(`/student/exams/${exam.id}`, { state: location.state })}
                >
                  <div style={s.examIcon}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0064d9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="14" y2="17"/>
                    </svg>
                  </div>
                  <span style={s.examInfo}>
                    <span style={s.examName}>{exam.title}</span>
                    <span style={s.examMeta}>{exam.subjectCode} · {exam.subjectName} · {exam.section}</span>
                    <span style={s.examMeta}>{formatDate(exam.startsAt)} · Room {exam.room}</span>
                  </span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0064d9" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              ))}
            </div>
            <p style={s.count}>{visibleExams.length} {tab} {visibleExams.length === 1 ? 'exam' : 'exams'}</p>
          </>
        ) : (
          <div style={s.emptyCard}>
            <p style={s.emptyTitle}>No {tab} exams</p>
            <p style={s.emptyText}>{error ? 'Exam schedules could not be loaded.' : 'Exam schedules published for your enrolled subjects will appear here.'}</p>
          </div>
        )}
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 20px 0', minHeight: '100%' },
  header: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  back: { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title: { fontSize: '20px', fontWeight: '700', color: '#0f1419', margin: 0 },
  sub: { fontSize: '13px', color: '#6b7280', margin: '0 0 16px' },
  tabs: { display: 'flex', gap: '12px', marginBottom: '12px' },
  tab: { flex: 1, padding: '12px', borderRadius: '12px', border: '1px solid #cbd5e1', backgroundColor: '#fff', color: '#475569', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
  activeTab: { backgroundColor: '#075fc9', borderColor: '#075fc9', color: '#fff', boxShadow: '0 2px 5px rgba(0,0,0,0.12)' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  examCard: { width: '100%', display: 'flex', alignItems: 'center', gap: '12px', padding: '12px', backgroundColor: '#fff', border: 'none', borderRadius: '14px', textAlign: 'left', cursor: 'pointer', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' },
  examIcon: { width: '44px', height: '44px', borderRadius: '11px', backgroundColor: '#e7f2ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  examInfo: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '3px' },
  examName: { fontSize: '14px', fontWeight: '700', color: '#1f2937' },
  examMeta: { fontSize: '12px', lineHeight: '1.4', color: '#475569' },
  count: { textAlign: 'center', fontSize: '12px', color: '#475569', margin: '12px 0 0' },
  emptyCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '24px 16px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  emptyTitle: { fontSize: '14px', fontWeight: '700', color: '#1f2937', margin: '0 0 4px' },
  emptyText: { fontSize: '12px', lineHeight: '1.5', color: '#64748b', margin: 0 },
  error: { fontSize: '12px', lineHeight: '1.4', color: '#dc2626', backgroundColor: '#fef2f2', padding: '10px 12px', borderRadius: '10px', overflowWrap: 'anywhere', margin: '0 0 12px' },
};
