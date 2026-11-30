import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { createChatHubConnection } from '../../services/chatService';
import {
  getStudentJoinRequests,
  getStudentSubjects,
  requestSubjectJoinByCode,
} from '../../services/subjectService';
import { useConfirm } from '../../components/useConfirm';
import { confirmDiscardChanges } from '../../utils/confirmations';

export default function MyClasses() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [subjects, setSubjects] = useState(null);
  const [joinRequests, setJoinRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [joinRequestsError, setJoinRequestsError] = useState('');
  const [realtimeError, setRealtimeError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [classCode, setClassCode] = useState('');
  const [requestError, setRequestError] = useState('');
  const [requesting, setRequesting] = useState(false);
  const mounted = useRef(false);
  const refreshInFlight = useRef(false);

  const refreshData = useCallback(async () => {
    if (refreshInFlight.current) return;
    refreshInFlight.current = true;
    try {
      const [enrolledResult, requestsResult] = await Promise.allSettled([
        getStudentSubjects(),
        getStudentJoinRequests(),
      ]);
      if (!mounted.current) return;

      if (enrolledResult.status === 'fulfilled') {
        setSubjects(enrolledResult.value);
        setError('');
      } else {
        setError(enrolledResult.reason.message);
      }

      if (requestsResult.status === 'fulfilled') {
        setJoinRequests(requestsResult.value);
        setJoinRequestsError('');
      } else {
        setJoinRequestsError(requestsResult.reason.message);
      }
    } finally {
      refreshInFlight.current = false;
      if (mounted.current) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    mounted.current = true;
    refreshData();
    const intervalId = window.setInterval(refreshData, 15000);
    window.addEventListener('focus', refreshData);
    return () => {
      mounted.current = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refreshData);
    };
  }, [refreshData]);

  useEffect(() => {
    let active = true;
    let retryTimer;
    const connection = createChatHubConnection();
    const onEnrollmentUpdated = () => refreshData();
    const start = async () => {
      try {
        await connection.start();
        if (active) setRealtimeError('');
      } catch (connectionError) {
        if (active) {
          setRealtimeError(connectionError.message);
          retryTimer = window.setTimeout(start, 5000);
        }
      }
    };

    connection.on('subject.enrollment.updated', onEnrollmentUpdated);
    connection.onreconnecting(() => {
      if (active) setRealtimeError('Connection interrupted. Reconnecting…');
    });
    connection.onreconnected(() => {
      if (active) {
        setRealtimeError('');
        refreshData();
      }
    });
    start();
    return () => {
      active = false;
      window.clearTimeout(retryTimer);
      connection.off('subject.enrollment.updated', onEnrollmentUpdated);
      connection.stop();
    };
  }, [refreshData]);

  async function handleRequestJoin(event) {
    event.preventDefault();
    setRequestError('');
    setFeedback('');
    const code = classCode.trim().toUpperCase();
    if (!code) {
      setRequestError('Enter the class join code provided by your instructor.');
      return;
    }

    setRequesting(true);
    try {
      const request = await requestSubjectJoinByCode(code);
      setJoinRequests(current => [
        request,
        ...current.filter(item => item.subjectId !== request.subjectId),
      ]);
      setClassCode('');
      setFeedback(`Request sent for ${request.subjectCode} · ${request.subjectName}. Waiting for ${request.facultyName} to approve.`);
    } catch (error) {
      setRequestError(error.message);
    } finally {
      setRequesting(false);
    }
  }

  async function toggleJoinForm() {
    if (showJoinForm) {
      if (!await confirmDiscardChanges(classCode.trim() !== '', confirm)) return;
      setClassCode('');
      setRequestError('');
      setShowJoinForm(false);
    } else {
      setFeedback('');
      setShowJoinForm(true);
    }
  }

  async function navigateBack() {
    if (!await confirmDiscardChanges(showJoinForm && classCode.trim() !== '', confirm)) return;
    navigate(-1);
  }

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={navigateBack} aria-label="Back">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>My classes</h1>
          <button style={s.browseButton} onClick={toggleJoinForm}>
            {showJoinForm ? 'My classes' : 'Join a class'}
          </button>
        </div>
        <p style={s.sub}>
          {showJoinForm ? 'Enter the class code provided by your instructor.' : 'Classes currently approved for your account.'}
        </p>
        {realtimeError && (
          <p role="status" style={s.liveNotice}>
            Live updates unavailable: {realtimeError} Class data will continue to refresh automatically.
          </p>
        )}

        {showJoinForm ? (
          <>
            <p style={s.sem}>Join with a class code</p>
            {feedback && <p role="status" style={s.feedback}>{feedback}</p>}
            <form style={s.codeForm} onSubmit={handleRequestJoin}>
              <label htmlFor="student-class-code" style={s.codeLabel}>Class join code</label>
              <div style={s.codeControls}>
                <input
                  id="student-class-code"
                  style={s.codeInput}
                  type="text"
                  value={classCode}
                  onChange={event => {
                    setClassCode(event.target.value);
                    setRequestError('');
                    setFeedback('');
                  }}
                  placeholder="e.g. AB3K7X9Q"
                  maxLength={8}
                  autoComplete="off"
                  autoCapitalize="characters"
                  spellCheck={false}
                  required
                />
                <button style={s.requestButton} type="submit" disabled={requesting}>
                  {requesting ? 'Sending…' : 'Request to join'}
                </button>
              </div>
            </form>
            {requestError && <p role="alert" style={s.error}>{requestError}</p>}
          </>
        ) : (
          <>
            <p style={s.sem}>Current approved enrollments</p>
            {error && <p role="alert" style={s.error}>{error}</p>}
            {loading && <p style={s.empty}>Loading your enrolled classes...</p>}
            {!loading && !error && subjects?.length === 0 && (
              <div style={s.emptyCard}>
                <p style={s.emptyTitle}>No classes yet</p>
                <p style={s.emptyText}>Enter the class code provided by your instructor to request approval to join.</p>
                <button style={s.requestButton} onClick={() => setShowJoinForm(true)}>Join a class</button>
              </div>
            )}
            {subjects?.map(subject => (
              <button key={subject.id} style={s.row} onClick={() => navigate(`/student/class/${encodeURIComponent(subject.code)}`)}>
                <div style={s.icon}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/><path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/></svg>
                </div>
                <div style={s.info}>
                  <p style={s.code}>{subject.code} · {subject.name}</p>
                  <p style={s.sched}>{subject.section} · {subject.schedule} · {subject.room}</p>
                  <p style={s.sched}>{subject.facultyName}</p>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            ))}
          </>
        )}
        {joinRequestsError && <p role="alert" style={s.error}>{joinRequestsError}</p>}
        {joinRequests.length > 0 && (
          <>
            <p style={s.sem}>Join requests</p>
            {joinRequests.map(request => (
              <div key={request.subjectId} style={s.row}>
                <div style={s.info}>
                  <p style={s.code}>{request.subjectCode} · {request.subjectName}</p>
                  <p style={s.sched}>{request.facultyName}</p>
                  <p style={request.status === 'Pending' ? s.statusPending : s.statusRejected}>
                    {request.status === 'Pending' ? 'Awaiting instructor approval' : 'Request declined'}
                  </p>
                </div>
              </div>
            ))}
          </>
        )}
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '20px 20px 0' },
  header: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  back: { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  browseButton: { backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '20px', padding: '8px 12px', fontSize: '11px', fontWeight: '700', cursor: 'pointer', marginLeft: 'auto', flexShrink: 0 },
  sub: { fontSize: '13px', color: '#6b7280', marginBottom: '4px' },
  sem: { fontSize: '13px', fontWeight: '700', color: '#2563eb', marginBottom: '16px' },
  codeForm: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  codeLabel: { display: 'block', fontSize: '12px', fontWeight: '600', color: '#374151', marginBottom: '7px' },
  codeControls: { display: 'flex', alignItems: 'center', gap: '8px' },
  codeInput: { flex: 1, minWidth: 0, border: '1px solid #d1d5db', borderRadius: '10px', padding: '10px 12px', fontSize: '14px', color: '#0f1419', boxSizing: 'border-box' },
  row: { width: '100%', backgroundColor: '#fff', borderRadius: '14px', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left', boxSizing: 'border-box' },
  icon: { width: '40px', height: '40px', borderRadius: '10px', backgroundColor: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  info: { flex: 1, minWidth: 0 },
  code: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 2px' },
  sched: { fontSize: '12px', color: '#6b7280', margin: 0 },
  empty: { textAlign: 'center', fontSize: '13px', color: '#6b7280', padding: '24px 12px', backgroundColor: '#fff', borderRadius: '14px' },
  emptyCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '20px 16px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  emptyTitle: { margin: '0 0 6px', fontSize: '15px', fontWeight: '700', color: '#0f1419' },
  emptyText: { margin: '0 0 14px', fontSize: '12px', lineHeight: '1.5', color: '#6b7280' },
  requestButton: { backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '20px', padding: '8px 12px', fontSize: '11px', fontWeight: '700', cursor: 'pointer', flexShrink: 0 },
  statusPending: { margin: '5px 0 0', fontSize: '11px', fontWeight: '600', color: '#b45309' },
  statusRejected: { margin: '5px 0 0', fontSize: '11px', fontWeight: '600', color: '#dc2626' },
  statusApproved: { margin: '5px 0 0', fontSize: '11px', fontWeight: '600', color: '#15803d' },
  feedback: { color: '#15803d', backgroundColor: '#f0fdf4', padding: '10px 12px', borderRadius: '10px', fontSize: '12px' },
  liveNotice: { color: '#92400e', backgroundColor: '#fffbeb', padding: '10px 12px', borderRadius: '10px', fontSize: '12px' },
  error: { color: '#dc2626', backgroundColor: '#fef2f2', padding: '10px 12px', borderRadius: '10px', fontSize: '12px', overflowWrap: 'anywhere' },
};
