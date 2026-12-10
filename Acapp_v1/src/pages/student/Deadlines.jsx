import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import DocumentPreviewModal from '../../components/DocumentPreviewModal';
import PhoneShell from '../../components/PhoneShell';
import { useConfirm } from '../../components/useConfirm';
import {
  downloadMySubmission,
  getAssignmentAttachmentPreview,
  getMySubmissionPreview,
  getStudentAssignments,
  submitAssignment,
} from '../../services/assignmentService';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILES = '.pdf,.doc,.docx,.ppt,.pptx';

const FILTERS = [
  { key: 'All', label: 'All' },
  { key: 'Pending', label: 'Pending' },
  { key: 'Submitted', label: 'Submitted' },
  { key: 'Past due', label: 'Past due' },
];

function formatDate(value) {
  return new Date(value).toLocaleString([], {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
    hour: 'numeric', minute: '2-digit',
  });
}

function relativeTime(value) {
  const diff = (new Date(value).getTime() - Date.now()) / 60000;
  const abs = Math.abs(diff);
  const label = (n, u) => `${n}${u}`;
  let out;
  if (abs < 60) out = label(Math.round(abs), 'm');
  else if (abs < 1440) out = label(Math.round(abs / 60), 'h');
  else if (abs < 10080) out = label(Math.round(abs / 1440), 'd');
  else out = new Date(value).toLocaleDateString([], { month: 'short', day: 'numeric' });
  return diff >= 0 ? `in ${out}` : `${out} ago`;
}

export default function Deadlines() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const location = useLocation();
  const subjectId = location.state?.subjectId;
  const returnTo = location.state?.returnTo;
  const [assignments, setAssignments] = useState([]);
  const [files, setFiles] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const [previewFile, setPreviewFile] = useState(null);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const refresh = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const records = await getStudentAssignments();
        if (active) {
          setAssignments(records);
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

  const scoped = useMemo(
    () => assignments.filter(a => !subjectId || a.subjectId === subjectId),
    [assignments, subjectId],
  );

  const classify = (a) => {
    const pastDue = new Date(a.dueAt) < new Date();
    if (a.isSubmitted) return 'Submitted';
    if (pastDue) return 'Past due';
    return 'Pending';
  };

  const counts = useMemo(() => {
    const c = { All: scoped.length, Pending: 0, Submitted: 0, 'Past due': 0 };
    scoped.forEach(a => { c[classify(a)] += 1; });
    return c;
  }, [scoped]);

  const visibleAssignments = useMemo(() => {
    const q = search.toLowerCase();
    return scoped.filter(a => {
      const matchFilter = filter === 'All' || classify(a) === filter;
      const matchSearch =
        !q ||
        `${a.title} ${a.subjectCode} ${a.section} ${a.facultyName}`
          .toLowerCase()
          .includes(q);
      return matchFilter && matchSearch;
    });
  }, [scoped, filter, search]);

  async function handleSubmit(event, assignment) {
    event.preventDefault();
    const file = files[assignment.id];
    if (!file) {
      setError('Choose a file before submitting.');
      return;
    }
    const isLateSubmission = new Date(assignment.dueAt).getTime() <= Date.now();
    const confirmed = await confirm({
      title: assignment.isSubmitted
        ? isLateSubmission ? 'Replace with late submission?' : 'Replace submission?'
        : isLateSubmission ? 'Submit late assignment?' : 'Submit assignment?',
      message: assignment.isSubmitted
        ? isLateSubmission
          ? `Replace your existing submission for "${assignment.title}"? This upload will be marked late.`
          : `Replace your existing submission for "${assignment.title}"?`
        : isLateSubmission
          ? `The deadline has passed. You can still submit "${assignment.title}", but this upload will be marked late.`
          : `Submit your file for "${assignment.title}"?`,
      confirmLabel: assignment.isSubmitted
        ? isLateSubmission ? 'Replace with late submission' : 'Replace submission'
        : isLateSubmission ? 'Submit late work' : 'Submit assignment',
      ...(assignment.isSubmitted ? { confirmVariant: 'danger' } : {}),
    });
    if (!confirmed) return;

    setBusyId(assignment.id);
    setError('');
    setFeedback('');
    try {
      const formData = new FormData();
      formData.append('file', file);
      const result = await submitAssignment(assignment.id, formData);
      setAssignments(current =>
        current.map(item =>
          item.id === assignment.id
            ? {
                ...item,
                isSubmitted: true,
                submissionFileName: result.fileName,
                submissionUploadedAt: result.uploadedAt,
                isLate: result.isLate,
              }
            : item,
        ),
      );
      setFiles(current => {
        const next = { ...current };
        delete next[assignment.id];
        return next;
      });
      setFeedback(result.isLate
        ? `Your late submission for "${assignment.title}" was uploaded and marked late.`
        : `Your submission for "${assignment.title}" was uploaded.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDownload(action, assignment) {
    setBusyId(assignment.id);
    setError('');
    try {
      await action(assignment);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handlePreview(action, assignment, fileName) {
    setBusyId(assignment.id);
    setError('');
    try {
      const blob = await action(assignment);
      setPreviewFile({ fileName, blob });
    } catch (requestError) {
      setError('Could not preview ' + fileName + ': ' + requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  const statusStyle = (assignment) => {
    const pastDue = new Date(assignment.dueAt) < new Date();
    const submissionIsLate = assignment.isLate || (
      assignment.submissionUploadedAt
      && new Date(assignment.submissionUploadedAt).getTime() >= new Date(assignment.dueAt).getTime()
    );
    if (assignment.isSubmitted) {
      return { label: submissionIsLate ? 'Submitted late' : 'Submitted', tone: submissionIsLate ? 'danger' : 'success' };
    }
    if (pastDue) return { label: 'Late submission accepted', tone: 'warning' };
    return { label: 'Not submitted', tone: 'warning' };
  };

  const toneColors = {
    success: { bg: '#dcfce7', fg: '#15803d' },
    danger: { bg: '#fee2e2', fg: '#b91c1c' },
    warning: { bg: '#ffedd5', fg: '#c2410c' },
  };

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page} className="student-workspace-page">
        {/* Hero */}
        <div style={s.heroHeader} className="student-workspace-hero">
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button
            style={s.backOnHero}
            onClick={() => navigate(returnTo || '/student')}
            aria-label="Go back"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <div style={{ position: 'relative', zIndex: 1 }}>
            <p style={s.heroEyebrow}>
              {subjectId ? 'This subject' : 'Your subjects'}
            </p>
            <h1 style={s.heroTitle}>Deadlines</h1>
            <p style={s.heroSub}>
              {counts.All} assignment{counts.All !== 1 ? 's' : ''}
              {counts.Pending > 0 && (
                <>
                  <span style={s.heroDot} />
                  <span style={{ color: '#c2410c', fontWeight: 600 }}>
                    {counts.Pending} pending
                  </span>
                </>
              )}
            </p>
          </div>
        </div>

        <div style={{ padding: '0 20px' }}>
          {/* Search */}
          <div style={s.searchWrap}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input
              type="text"
              placeholder="Search assignments"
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

          {/* Filter pills */}
          <div style={s.filterRow}>
            {FILTERS.map(f => {
              const active = filter === f.key;
              return (
                <button
                  key={f.key}
                  style={{ ...s.filterBtn, ...(active ? s.filterActive : {}) }}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                  <span style={{ ...s.filterCount, ...(active ? s.filterCountActive : {}) }}>
                    {counts[f.key]}
                  </span>
                </button>
              );
            })}
          </div>

          {error && (
            <div role="alert" style={s.errorBanner}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <p style={s.errorText}>{error}</p>
            </div>
          )}
          {feedback && (
            <div role="status" style={s.successBanner}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><path d="M20 6L9 17l-5-5"/></svg>
              <p style={s.successText}>{feedback}</p>
            </div>
          )}

          {/* List */}
          {loading ? (
            <div style={s.list}>
              {[0, 1, 2].map(i => (
                <div key={i} style={s.skeletonCard}>
                  <div style={{ ...s.skeletonLine, width: '35%' }} />
                  <div style={{ ...s.skeletonLine, width: '80%', height: 16, marginTop: 10 }} />
                  <div style={{ ...s.skeletonLine, width: '55%', marginTop: 8 }} />
                  <div style={{ ...s.skeletonLine, width: '100%', height: 34, marginTop: 14 }} />
                </div>
              ))}
            </div>
          ) : visibleAssignments.length === 0 ? (
            <div style={s.emptyState}>
              <div style={s.emptyIconWrap}>
                <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="9" y1="13" x2="15" y2="13"/>
                  <line x1="9" y1="17" x2="13" y2="17"/>
                </svg>
              </div>
              <p style={s.emptyTitle}>
                {scoped.length === 0 ? 'No assignments yet' : 'Nothing here'}
              </p>
              <p style={s.emptySub}>
                {scoped.length === 0
                  ? 'Assignments published for your enrolled subjects will appear here.'
                  : 'Try a different filter or search term.'}
              </p>
              {scoped.length === 0 && (
                <button style={s.linkBtn} onClick={() => navigate('/student/classes')}>
                  View my enrolled classes
                </button>
              )}
            </div>
          ) : (
            <div style={s.list}>
              {visibleAssignments.map((assignment, idx) => {
                const status = statusStyle(assignment);
                const tone = toneColors[status.tone];
                const isBusy = busyId === assignment.id;
                const isPastDue = new Date(assignment.dueAt).getTime() <= Date.now();
                const isImportant = status.tone === 'warning' || status.tone === 'danger';
                return (
                  <article
                    key={assignment.id}
                    style={{ ...s.card, animation: `fadeIn 0.35s ease ${idx * 0.04}s both` }}
                  >
                    <span
                      style={{
                        ...s.cardAccent,
                        background: isImportant
                          ? 'linear-gradient(180deg, #f97316, #dc2626)'
                          : 'linear-gradient(180deg, #06b6d4, #2563eb)',
                      }}
                    />

                    <div style={s.cardHeader}>
                      <div style={s.subjectChip}>
                        {assignment.subjectCode} · {assignment.section}
                      </div>
                      <span
                        style={{
                          ...s.status,
                          backgroundColor: tone.bg,
                          color: tone.fg,
                        }}
                      >
                        {status.label}
                      </span>
                    </div>

                    <h2 style={s.cardTitle}>{assignment.title}</h2>

                    <div style={s.dueRow}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                      <span style={s.dueText}>Due {formatDate(assignment.dueAt)}</span>
                      <span style={{
                        ...s.dueBadge,
                        backgroundColor: status.tone === 'danger' ? '#fef2f2' : '#f0f9ff',
                        color: status.tone === 'danger' ? '#dc2626' : '#0891b2',
                      }}>
                        {relativeTime(assignment.dueAt)}
                      </span>
                    </div>

                    <p style={s.meta}>Instructor · {assignment.facultyName}</p>
                    <p style={s.instructions}>{assignment.instructions}</p>

                    {assignment.hasAttachment && (
                      <button
                        style={s.secondaryBtn}
                        onClick={() => handlePreview(getAssignmentAttachmentPreview, assignment, assignment.attachmentFileName)}
                        disabled={isBusy}
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                        Preview {assignment.attachmentFileName}
                      </button>
                    )}

                    {assignment.isSubmitted && (
                      <div style={s.submission}>
                        <div style={s.submissionHeader}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                          <p style={s.submissionInfo}>
                            <button
                              type="button"
                              onClick={() => handlePreview(getMySubmissionPreview, assignment, assignment.submissionFileName)}
                              disabled={isBusy}
                              style={{ border: 0, padding: 0, background: 'transparent', color: '#2563eb', font: 'inherit', cursor: 'pointer', textDecoration: 'underline' }}
                            >
                              {assignment.submissionFileName}
                            </button>
                            {assignment.submissionUploadedAt
                              ? ` · ${formatDate(assignment.submissionUploadedAt)}`
                              : ''}
                          </p>
                          {(assignment.isLate || (assignment.submissionUploadedAt && new Date(assignment.submissionUploadedAt).getTime() >= new Date(assignment.dueAt).getTime())) && (
                            <span
                              role="status"
                              style={{ display: 'inline-flex', alignItems: 'center', borderRadius: 999, padding: '3px 8px', background: '#fee2e2', color: '#b91c1c', fontSize: 11, fontWeight: 800, lineHeight: 1.2, whiteSpace: 'nowrap' }}
                            >
                              Submitted late
                            </span>
                          )}
                        </div>
                        <button
                          style={s.secondaryBtn}
                          onClick={() => handlePreview(getMySubmissionPreview, assignment, assignment.submissionFileName)}
                          disabled={isBusy}
                        >
                          Preview my submission
                        </button>
                        <button
                          style={s.secondaryBtn}
                          onClick={() => handleDownload(downloadMySubmission, assignment)}
                          disabled={isBusy}
                        >
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                          Download my submission
                        </button>
                      </div>
                    )}

                    {isPastDue && (
                      <p style={{ ...s.fileHint, color: '#b45309', fontWeight: 700 }}>
                        The deadline has passed. You can still submit or replace your work; new uploads will be marked late.
                      </p>
                    )}
                    <form style={s.uploadForm} onSubmit={event => handleSubmit(event, assignment)}>
                      <label style={s.fileLabel}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
                        <span>{assignment.isSubmitted
                          ? isPastDue ? 'Replace submission (late)' : 'Replace submission'
                          : isPastDue ? 'Upload late work' : 'Upload your work'}</span>
                        <input
                          style={s.fileInput}
                          type="file"
                          accept={ACCEPTED_FILES}
                          onChange={event => {
                            const file = event.target.files?.[0] || null;
                            if (file && file.size > MAX_FILE_SIZE) {
                              event.target.value = '';
                              setFiles(current => ({ ...current, [assignment.id]: null }));
                              setError('Files must be 10 MB or smaller.');
                            } else {
                              setError('');
                              setFiles(current => ({ ...current, [assignment.id]: file }));
                            }
                          }}
                        />
                      </label>
                      {files[assignment.id] && (
                        <p style={s.fileSelected}>
                          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                          {files[assignment.id].name}
                        </p>
                      )}
                      <p style={s.fileHint}>PDF, Word, or PowerPoint · Max 10 MB</p>
                      <button
                        style={{
                          ...s.primaryBtn,
                          ...(!files[assignment.id] || isBusy ? s.primaryBtnDisabled : {}),
                        }}
                        type="submit"
                        disabled={isBusy || !files[assignment.id]}
                      >
                        {isBusy
                          ? 'Uploading...'
                          : assignment.isSubmitted
                          ? isPastDue ? 'Replace with late submission' : 'Replace submission'
                          : isPastDue ? 'Submit late work' : 'Submit assignment'}
                      </button>
                    </form>
                  </article>
                );
              })}
            </div>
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
      {previewFile && (
        <DocumentPreviewModal
          fileName={previewFile.fileName}
          blob={previewFile.blob}
          onClose={() => setPreviewFile(null)}
        />
      )}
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
    marginBottom: 12,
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

  /* FILTER PILLS */
  filterRow: { display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' },
  filterBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    padding: '9px 14px',
    borderRadius: 50,
    border: '1.5px solid #dbeafe',
    fontSize: 13, fontWeight: 600,
    color: '#475569',
    backgroundColor: '#fff',
    cursor: 'pointer',
    transition: 'all 0.18s ease',
  },
  filterActive: {
    background: 'linear-gradient(135deg, #0891b2, #2563eb)',
    color: '#fff',
    borderColor: 'transparent',
    boxShadow: '0 4px 12px rgba(37,99,235,0.28)',
  },
  filterCount: {
    fontSize: 11, fontWeight: 700,
    background: '#eef2f7', color: '#64748b',
    padding: '1px 7px', borderRadius: 20, minWidth: 16, textAlign: 'center',
  },
  filterCountActive: {
    background: 'rgba(255,255,255,0.28)', color: '#fff',
  },

  /* LIST */
  list: { display: 'flex', flexDirection: 'column', gap: 12 },

  card: {
    position: 'relative',
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: '18px 16px 16px 20px',
    boxShadow: '0 4px 18px rgba(15,20,25,0.06)',
    overflow: 'hidden',
  },
  cardAccent: {
    position: 'absolute',
    left: 6, top: 14, bottom: 14,
    width: 4, borderRadius: 4,
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },
  subjectChip: {
    fontSize: 11, fontWeight: 700, color: '#2563eb',
    backgroundColor: '#eff6ff',
    padding: '4px 10px',
    borderRadius: 20,
    letterSpacing: 0.2,
  },
  status: {
    borderRadius: 20,
    padding: '5px 10px',
    fontSize: 10.5,
    fontWeight: 700,
    flexShrink: 0,
    letterSpacing: 0.2,
  },
  cardTitle: {
    fontSize: 16.5, fontWeight: 700, color: '#0f1419',
    margin: '0 0 10px', lineHeight: 1.35, letterSpacing: -0.2,
  },
  dueRow: {
    display: 'flex', alignItems: 'center', gap: 6,
    marginBottom: 4,
  },
  dueText: {
    fontSize: 12, color: '#374151', fontWeight: 500,
  },
  dueBadge: {
    fontSize: 10.5, fontWeight: 700,
    padding: '2px 8px', borderRadius: 20,
    marginLeft: 4,
  },
  meta: { fontSize: 12, color: '#6b7280', margin: '0 0 4px' },
  instructions: {
    fontSize: 13, lineHeight: 1.55, color: '#374151',
    margin: '12px 0', whiteSpace: 'pre-wrap',
  },

  /* SUBMISSION */
  submission: {
    borderTop: '1px solid #eef2f7',
    paddingTop: 12, marginTop: 12,
  },
  submissionHeader: {
    display: 'flex', alignItems: 'flex-start', gap: 6,
    marginBottom: 8,
  },
  submissionInfo: {
    fontSize: 11.5, lineHeight: 1.5,
    color: '#15803d', margin: 0,
    fontWeight: 600, overflowWrap: 'anywhere',
  },

  /* UPLOAD */
  uploadForm: {
    borderTop: '1px solid #eef2f7',
    paddingTop: 12, marginTop: 12,
  },
  fileLabel: {
    display: 'flex', alignItems: 'center', gap: 8,
    fontSize: 12.5, fontWeight: 700, color: '#2563eb',
    padding: '10px 12px',
    background: '#eff6ff',
    borderRadius: 10,
    border: '1.5px dashed #bfdbfe',
    cursor: 'pointer',
  },
  fileInput: {
    position: 'absolute',
    width: 1, height: 1,
    padding: 0, margin: -1,
    overflow: 'hidden',
    clip: 'rect(0 0 0 0)',
    whiteSpace: 'nowrap',
    border: 0,
  },
  fileSelected: {
    display: 'flex', alignItems: 'center', gap: 5,
    fontSize: 11.5, color: '#15803d', fontWeight: 600,
    margin: '8px 0 0',
    overflowWrap: 'anywhere',
  },
  fileHint: {
    fontSize: 10.5, color: '#9ca3af',
    margin: '6px 0 10px',
  },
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
  secondaryBtn: {
    display: 'inline-flex', alignItems: 'center', gap: 6,
    border: '1px solid #dbeafe',
    borderRadius: 9,
    padding: '9px 12px',
    backgroundColor: '#eff6ff',
    color: '#2563eb',
    fontSize: 11.5, fontWeight: 700,
    cursor: 'pointer',
    margin: '2px 6px 2px 0',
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
    margin: '0 0 12px', lineHeight: 1.5,
  },
  linkBtn: {
    border: 'none', background: 'none',
    color: '#2563eb', fontWeight: 700,
    fontSize: 12.5, cursor: 'pointer',
    padding: 0,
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

  /* SKELETON */
  skeletonCard: {
    background: '#fff',
    borderRadius: 18,
    padding: 18,
    boxShadow: '0 4px 18px rgba(15,20,25,0.06)',
  },
  skeletonLine: {
    height: 10, borderRadius: 6,
    background: 'linear-gradient(90deg, #f1f5f9, #e2e8f0, #f1f5f9)',
    backgroundSize: '200% 100%',
    animation: 'shimmer 1.4s infinite',
  },
};
