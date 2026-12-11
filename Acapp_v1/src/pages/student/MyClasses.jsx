import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

function initialsOf(name) {
  return (name || '?')
    .split(' ')
    .map(w => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

// Deterministic accent per subject for visual variety
const ACCENTS = [
  'linear-gradient(135deg, #06b6d4, #2563eb)',
  'linear-gradient(135deg, #f97316, #dc2626)',
  'linear-gradient(135deg, #8b5cf6, #2563eb)',
  'linear-gradient(135deg, #10b981, #0891b2)',
];
function accentFor(code = '') {
  let h = 0;
  for (let i = 0; i < code.length; i++) h = (h * 31 + code.charCodeAt(i)) >>> 0;
  return ACCENTS[h % ACCENTS.length];
}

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
  const [search, setSearch] = useState('');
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
      if (mounted.current) setLoading(false);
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

  const filteredSubjects = useMemo(() => {
    if (!subjects) return [];
    const q = search.trim().toLowerCase();
    if (!q) return subjects;
    return subjects.filter(s =>
      `${s.code} ${s.name} ${s.section} ${s.facultyName}`.toLowerCase().includes(q),
    );
  }, [subjects, search]);

  const pendingRequestCount = joinRequests.filter(r => r.status === 'Pending').length;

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
      setFeedback(`Class request sent for ${request.subjectCode} · ${request.subjectName}. Waiting for ${request.facultyName} to approve.`);
    } catch (err) {
      setRequestError(err.message);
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
      <div style={s.page} className="student-workspace-page">
        {/* Hero */}
        <div style={s.heroHeader} className="student-workspace-hero">
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button style={s.backOnHero} onClick={navigateBack} aria-label="Back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={s.heroEyebrow}>
              {showJoinForm ? 'Join a class' : 'Your semester'}
            </p>
            <h1 style={s.heroTitle}>{showJoinForm ? 'Join a class' : 'My classes'}</h1>
            <p style={s.heroSub}>
              {showJoinForm
                ? 'Enter the class code your instructor gave you.'
                : <>
                    {subjects?.length ?? 0} enrolled
                    {pendingRequestCount > 0 && (
                      <>
                        <span style={s.heroDot} />
                        <span style={{ color: '#c2410c', fontWeight: 600 }}>
                          {pendingRequestCount} pending
                        </span>
                      </>
                    )}
                  </>}
            </p>
          </div>
        </div>

        <div style={{ padding: '0 20px' }}>
          {realtimeError && (
            <div role="status" style={s.warnBanner}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#b45309" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
              <p style={s.warnText}>
                Live updates unavailable: {realtimeError} Class data will continue to refresh automatically.
              </p>
            </div>
          )}

          {showJoinForm ? (
            <>
              {feedback && (
                <div role="status" style={s.successBanner}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><path d="M20 6L9 17l-5-5"/></svg>
                  <p style={s.successText}>{feedback}</p>
                </div>
              )}

              <div style={s.joinCard}>
                <div style={s.joinCardHeader}>
                  <div style={s.joinIconWrap}>
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></svg>
                  </div>
                  <div>
                    <p style={s.joinCardTitle}>Class join code</p>
                    <p style={s.joinCardSub}>8 characters · case-insensitive</p>
                  </div>
                </div>

                <form onSubmit={handleRequestJoin}>
                  <input
                    id="student-class-code"
                    style={s.codeInput}
                    type="text"
                    value={classCode}
                    onChange={event => {
                      setClassCode(event.target.value.toUpperCase());
                      setRequestError('');
                      setFeedback('');
                    }}
                    placeholder="AB3K7X9Q"
                    maxLength={8}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    required
                  />
                  {requestError && (
                    <div role="alert" style={s.errorBanner}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                      <p style={s.errorText}>{requestError}</p>
                    </div>
                  )}
                  <button
                    style={{
                      ...s.primaryBtn,
                      ...(!classCode.trim() || requesting ? s.primaryBtnDisabled : {}),
                    }}
                    type="submit"
                    disabled={requesting || !classCode.trim()}
                  >
                    {requesting ? 'Sending request…' : 'Request to join'}
                  </button>
                </form>
              </div>

              <button style={s.secondaryLink} onClick={toggleJoinForm}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
                Back to my classes
              </button>
            </>
          ) : (
            <>
              {/* Search */}
              {subjects && subjects.length > 0 && (
                <div style={s.searchWrap}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  <input
                    type="text"
                    placeholder="Search classes or instructors"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    style={s.searchInput}
                  />
                  {search && (
                    <button style={s.clearBtn} onClick={() => setSearch('')} aria-label="Clear search">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.5" strokeLinecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                    </button>
                  )}
                </div>
              )}

              {!loading && !error && subjects?.length > 0 && (
                <button
                  style={{ ...s.primaryBtn, ...s.joinAnotherBtn }}
                  onClick={() => {
                    setFeedback('');
                    setShowJoinForm(true);
                  }}
                >
                  + Join another class
                </button>
              )}

              {error && (
                <div role="alert" style={s.errorBanner}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  <p style={s.errorText}>{error}</p>
                </div>
              )}

              {/* Enrolled list */}
              {loading ? (
                <div style={s.list}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={s.skeletonRow}>
                      <div style={s.skeletonIcon} />
                      <div style={{ flex: 1 }}>
                        <div style={{ ...s.skeletonLine, width: '70%' }} />
                        <div style={{ ...s.skeletonLine, width: '50%', marginTop: 6 }} />
                      </div>
                    </div>
                  ))}
                </div>
              ) : !error && subjects?.length === 0 ? (
                <div style={s.emptyState}>
                  <div style={s.emptyIconWrap}>
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z"/>
                      <path d="M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z"/>
                    </svg>
                  </div>
                  <p style={s.emptyTitle}>No classes yet</p>
                  <p style={s.emptySub}>
                    Enter the class code provided by your instructor to request approval to join.
                  </p>
                  <button style={s.primaryBtn} onClick={() => setShowJoinForm(true)}>
                    Join a class
                  </button>
                </div>
              ) : (
                <>
                  <p style={s.sectionLabel}>Enrolled classes</p>
                  <div style={s.list}>
                    {filteredSubjects.length === 0 && (
                      <div style={s.emptySearch}>
                        <p style={s.emptyTitle}>No matches</p>
                        <p style={s.emptySub}>Try a different search term.</p>
                      </div>
                    )}
                    {filteredSubjects.map((subject, idx) => (
                      <button
                        key={subject.id}
                        style={{ ...s.row, animation: `fadeIn 0.35s ease ${idx * 0.04}s both` }}
                        onClick={() => navigate(`/student/class/${encodeURIComponent(subject.code)}`)}
                      >
                        <span style={{ ...s.rowAccent, background: accentFor(subject.code) }} />
                        <div style={{ ...s.icon, background: accentFor(subject.code) }}>
                          <span style={s.iconInitials}>{initialsOf(subject.code || subject.name)}</span>
                        </div>
                        <div style={s.info}>
                          <p style={s.code}>{subject.code} · {subject.name}</p>
                          <p style={s.sched}>{subject.section} · {subject.schedule} · {subject.room}</p>
                          <p style={s.sched}><span style={s.facultyPrefix}>Instructor · </span>{subject.facultyName}</p>
                        </div>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c7cdd4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                      </button>
                    ))}
                  </div>
                </>
              )}

              {/* Join requests */}
              {joinRequestsError && (
                <div role="alert" style={s.errorBanner}>
                  <p style={s.errorText}>{joinRequestsError}</p>
                </div>
              )}
              {joinRequests.length > 0 && (
                <>
                  <p style={s.sectionLabel}>Join requests</p>
                  <div style={s.list}>
                    {joinRequests.map(request => {
                      const pending = request.status === 'Pending';
                      return (
                        <div key={request.subjectId} style={s.requestCard}>
                          <div style={{ ...s.icon, background: pending ? '#fffbeb' : '#fef2f2' }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
                              stroke={pending ? '#b45309' : '#dc2626'}
                              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              {pending
                                ? <><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></>
                                : <><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></>}
                            </svg>
                          </div>
                          <div style={s.info}>
                            <p style={s.code}>{request.subjectCode} · {request.subjectName}</p>
                            <p style={s.sched}>{request.facultyName}</p>
                            <span style={{
                              ...s.requestStatus,
                              backgroundColor: pending ? '#fffbeb' : '#fef2f2',
                              color: pending ? '#b45309' : '#dc2626',
                            }}>
                              {pending ? '● Awaiting approval' : '● Request declined'}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </>
          )}

          <div style={{ height: 24 }} />
        </div>
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(6px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0%   { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </PhoneShell>
  );
}

/* ─────────── STYLES ─────────── */
const s = {
  page: {
    backgroundColor: '#f4fafd',
    minHeight: '100%',
    paddingBottom: 16,
  },

  /* HERO */
  heroHeader: {
    position: 'relative',
    padding: '22px 20px 26px',
    background: 'linear-gradient(135deg, #dff2f8 0%, #c7eaf3 55%, #b3e2ef 100%)',
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
    marginBottom: 18,
  },
  heroBlobA: {
    position: 'absolute',
    width: 180, height: 180,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(6,182,212,0.22) 0%, rgba(6,182,212,0) 70%)',
    top: -70, right: -50,
  },
  heroBlobB: {
    position: 'absolute',
    width: 140, height: 140,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(37,99,235,0.18) 0%, rgba(37,99,235,0) 70%)',
    bottom: -60, left: -30,
  },
  backOnHero: {
    width: 36, height: 36,
    borderRadius: 12,
    border: 'none',
    background: 'rgba(255,255,255,0.7)',
    backdropFilter: 'blur(6px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer',
    marginBottom: 12,
    position: 'relative', zIndex: 1,
    boxShadow: '0 2px 6px rgba(15,20,25,0.08)',
  },
  heroEyebrow: {
    fontSize: 11, fontWeight: 700, letterSpacing: 1.2,
    color: '#0891b2', textTransform: 'uppercase',
    margin: '0 0 4px',
  },
  heroTitle: {
    fontSize: 26, fontWeight: 800, color: '#0f1419',
    margin: '0 0 4px', letterSpacing: -0.5,
  },
  heroSub: {
    fontSize: 13, color: '#4b5563', margin: 0, fontWeight: 500,
    display: 'flex', alignItems: 'center',
  },
  heroDot: {
    width: 3, height: 3, borderRadius: '50%',
    background: '#9ca3af', display: 'inline-block',
    margin: '0 8px',
  },

  /* SEARCH */
  searchWrap: {
    display: 'flex', alignItems: 'center', gap: 10,
    background: '#fff',
    borderRadius: 14,
    padding: '12px 14px',
    marginBottom: 14,
    boxShadow: '0 2px 8px rgba(15,20,25,0.06), inset 0 0 0 1px rgba(15,20,25,0.04)',
  },
  searchInput: {
    border: 'none', outline: 'none',
    fontSize: 14, color: '#0f1419', flex: 1,
    background: 'transparent',
  },
  clearBtn: {
    border: 'none', background: '#f1f5f9',
    width: 22, height: 22, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer', padding: 0,
  },

  /* SECTION LABEL */
  sectionLabel: {
    fontSize: 11, fontWeight: 700, letterSpacing: 1,
    color: '#0891b2', textTransform: 'uppercase',
    margin: '6px 0 10px',
  },

  /* LIST */
  list: { display: 'flex', flexDirection: 'column', gap: 10 },

  /* SUBJECT ROW */
  row: {
    position: 'relative',
    width: '100%',
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: '14px 14px 14px 20px',
    display: 'flex', alignItems: 'center', gap: 12,
    boxShadow: '0 4px 16px rgba(15,20,25,0.06)',
    border: 'none', cursor: 'pointer',
    textAlign: 'left',
    overflow: 'hidden',
  },
  rowAccent: {
    position: 'absolute',
    left: 6, top: 12, bottom: 12,
    width: 4, borderRadius: 4,
  },
  icon: {
    width: 44, height: 44, borderRadius: 12,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
    boxShadow: '0 4px 10px rgba(15,20,25,0.10)',
  },
  iconInitials: {
    color: '#fff', fontWeight: 800, fontSize: 14, letterSpacing: -0.3,
  },
  info: { flex: 1, minWidth: 0 },
  code: {
    fontSize: 13.5, fontWeight: 700, color: '#0f1419',
    margin: '0 0 3px',
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  sched: {
    fontSize: 11.5, color: '#6b7280', margin: 0, lineHeight: 1.5,
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  facultyPrefix: { color: '#9ca3af', fontWeight: 600 },

  /* JOIN REQUEST CARD */
  requestCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: '14px 16px',
    display: 'flex', alignItems: 'center', gap: 12,
    boxShadow: '0 4px 16px rgba(15,20,25,0.06)',
  },
  requestStatus: {
    display: 'inline-block',
    marginTop: 6,
    fontSize: 10.5, fontWeight: 700,
    padding: '3px 9px', borderRadius: 20,
    letterSpacing: 0.2,
  },

  /* JOIN FORM */
  joinCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: '18px 16px',
    marginBottom: 12,
    boxShadow: '0 6px 22px rgba(15,20,25,0.08)',
  },
  joinCardHeader: {
    display: 'flex', alignItems: 'center', gap: 12,
    marginBottom: 14,
  },
  joinIconWrap: {
    width: 44, height: 44, borderRadius: 12,
    background: 'linear-gradient(135deg, #ecfeff, #e0f2fe)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  joinCardTitle: {
    fontSize: 13.5, fontWeight: 700, color: '#0f1419',
    margin: '0 0 2px',
  },
  joinCardSub: {
    fontSize: 11.5, color: '#9ca3af', margin: 0,
  },
  codeInput: {
    width: '100%',
    border: '1.5px solid #dbeafe',
    borderRadius: 12,
    padding: '14px 16px',
    fontSize: 20,
    fontWeight: 800,
    letterSpacing: 4,
    textAlign: 'center',
    color: '#0f1419',
    boxSizing: 'border-box',
    marginBottom: 12,
    background: '#f8fafc',
    outline: 'none',
    fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
  },

  /* BUTTONS */
  primaryBtn: {
    width: '100%', border: 'none',
    borderRadius: 10, padding: '12px',
    background: 'linear-gradient(135deg, #0891b2, #2563eb)',
    color: '#fff', fontSize: 12.5, fontWeight: 700,
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(37,99,235,0.24)',
    transition: 'opacity 0.15s ease',
  },
  primaryBtnDisabled: {
    background: '#cbd5e1',
    boxShadow: 'none',
    cursor: 'not-allowed',
  },
  joinAnotherBtn: {
    marginBottom: 16,
    padding: '13px 16px',
    fontSize: 14,
  },
  secondaryLink: {
    display: 'inline-flex', alignItems: 'center', gap: 4,
    border: 'none', background: 'none',
    color: '#2563eb', fontWeight: 700, fontSize: 12.5,
    cursor: 'pointer', padding: 0,
    marginTop: 4,
  },

  /* EMPTY */
  emptyState: {
    background: '#fff',
    borderRadius: 18,
    padding: '40px 24px',
    textAlign: 'center',
    boxShadow: '0 4px 18px rgba(15,20,25,0.06)',
  },
  emptyIconWrap: {
    width: 64, height: 64, borderRadius: '50%',
    background: 'linear-gradient(135deg, #ecfeff, #e0f2fe)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    margin: '0 auto 14px',
  },
  emptyTitle: {
    fontSize: 15, fontWeight: 700, color: '#0f1419',
    margin: '0 0 4px',
  },
  emptySub: {
    fontSize: 13, color: '#6b7280',
    margin: '0 0 14px', lineHeight: 1.5,
  },
  emptySearch: {
    background: '#fff',
    borderRadius: 16,
    padding: '24px 16px',
    textAlign: 'center',
    boxShadow: '0 4px 16px rgba(15,20,25,0.06)',
  },

  /* BANNERS */
  errorBanner: {
    display: 'flex', alignItems: 'flex-start', gap: 10,
    background: '#fef2f2',
    borderRadius: 12,
    padding: '12px 14px',
    marginBottom: 12,
    border: '1px solid #fecaca',
  },
  errorText: {
    fontSize: 12.5, lineHeight: 1.45,
    color: '#b91c1c', margin: 0, overflowWrap: 'anywhere',
  },
  successBanner: {
    display: 'flex', alignItems: 'flex-start', gap: 10,
    background: '#f0fdf4',
    borderRadius: 12,
    padding: '12px 14px',
    marginBottom: 12,
    border: '1px solid #bbf7d0',
  },
  successText: {
    fontSize: 12.5, lineHeight: 1.45,
    color: '#15803d', margin: 0, overflowWrap: 'anywhere',
  },
  warnBanner: {
    display: 'flex', alignItems: 'flex-start', gap: 10,
    background: '#fffbeb',
    borderRadius: 12,
    padding: '12px 14px',
    marginBottom: 12,
    border: '1px solid #fde68a',
  },
  warnText: {
    fontSize: 12.5, lineHeight: 1.45,
    color: '#92400e', margin: 0, overflowWrap: 'anywhere',
  },

  /* SKELETON */
  skeletonRow: {
    display: 'flex', alignItems: 'center', gap: 12,
    padding: '14px 16px',
    background: '#fff',
    borderRadius: 16,
    boxShadow: '0 4px 16px rgba(15,20,25,0.06)',
  },
  skeletonIcon: {
    width: 44, height: 44, borderRadius: 12,
    background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.4s infinite',
  },
  skeletonLine: {
    height: 10, borderRadius: 6,
    background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.4s infinite',
  },
};
