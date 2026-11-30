import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { getStudentExams } from '../../services/examService';

function formatDate(value) {
  return new Date(value).toLocaleString([], { dateStyle: 'full', timeStyle: 'short' });
}

export default function StudentExamDetails() {
  const navigate = useNavigate();
  const location = useLocation();
  const { examId } = useParams();
  const [exam, setExam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const backToSchedule = () => navigate('/student/exams', { state: location.state, replace: true });

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const exams = await getStudentExams();
        if (active) {
          setExam(exams.find(item => String(item.id) === examId) || null);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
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
  }, [examId]);

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={backToSchedule} aria-label="Back to exam schedule">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>Exam details</h1>
        </div>
        {error && <p role="alert" style={s.error}>{error}</p>}
        {loading ? (
          <div style={s.card}><p style={s.message}>Loading exam details...</p></div>
        ) : exam ? (
          <div style={s.card}>
            <span style={s.subjectTag}>{exam.subjectCode} · {exam.section}</span>
            <h2 style={s.cardTitle}>{exam.title}</h2>
            <div style={s.detailRow}>
              <span style={s.label}>Subject</span>
              <span style={s.value}>{exam.subjectName}</span>
            </div>
            <div style={s.detailRow}>
              <span style={s.label}>Date and time</span>
              <span style={s.value}>{formatDate(exam.startsAt)}</span>
            </div>
            <div style={s.detailRow}>
              <span style={s.label}>Room</span>
              <span style={s.value}>{exam.room}</span>
            </div>
            <div style={s.detailRow}>
              <span style={s.label}>Instructor</span>
              <span style={s.value}>{exam.facultyName}</span>
            </div>
            {exam.details && (
              <div style={s.details}>
                <p style={s.label}>Additional details</p>
                <p style={s.message}>{exam.details}</p>
              </div>
            )}
          </div>
        ) : (
          <div style={s.card}>
            <h2 style={s.cardTitle}>Exam record unavailable</h2>
            <p style={s.message}>This exam is no longer available or is not part of your current enrollment.</p>
            <button style={s.link} onClick={backToSchedule}>Back to exam schedule</button>
          </div>
        )}
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 20px 0' },
  header: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' },
  back: { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title: { fontSize: '20px', fontWeight: '700', color: '#0f1419', margin: 0 },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '18px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  subjectTag: { display: 'inline-block', backgroundColor: '#eff6ff', borderRadius: '20px', padding: '5px 9px', fontSize: '11px', fontWeight: '700', color: '#2563eb', marginBottom: '10px' },
  cardTitle: { fontSize: '17px', fontWeight: '700', color: '#0f1419', margin: '0 0 16px' },
  detailRow: { display: 'flex', flexDirection: 'column', gap: '4px', borderTop: '1px solid #f3f4f6', padding: '11px 0' },
  label: { fontSize: '11px', fontWeight: '700', color: '#6b7280' },
  value: { fontSize: '13px', lineHeight: '1.45', color: '#0f1419', overflowWrap: 'anywhere' },
  details: { borderTop: '1px solid #f3f4f6', paddingTop: '11px', whiteSpace: 'pre-wrap' },
  message: { fontSize: '13px', lineHeight: '1.5', color: '#6b7280', margin: '6px 0 14px' },
  link: { border: 'none', background: 'none', color: '#2563eb', fontWeight: '700', padding: 0, cursor: 'pointer' },
  error: { fontSize: '12px', lineHeight: '1.4', color: '#dc2626', backgroundColor: '#fef2f2', padding: '10px 12px', borderRadius: '10px', overflowWrap: 'anywhere', margin: '0 0 12px' },
};
