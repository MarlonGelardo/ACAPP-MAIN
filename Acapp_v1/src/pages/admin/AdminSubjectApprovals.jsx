import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { useConfirm } from '../../components/useConfirm';
import { archiveSubject, getAdminSubjects, getPendingSubjects, reviewSubject } from '../../services/subjectService';

const ADMIN_SUBJECT_APPROVALS_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

  .adm-approvals-page {
    --aa-display: 'Bebas Neue', 'Oswald', Impact, sans-serif;
    --aa-text: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --aa-ink: #0c2347;
    --aa-muted: #5b6b80;
    --aa-faint: #94a3b8;
    --aa-line: #dbe7f3;
    --aa-blue: #2563eb;
    --aa-green: #059669;
    --aa-gold: #f2b544;
    --aa-radius: 16px;
    --aa-shadow: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03);
    --aa-ease: cubic-bezier(0.16, 1, 0.3, 1);
    min-height: 100%;
    padding: 16px 16px 0;
    color: var(--aa-ink);
    font-family: var(--aa-text);
    background:
      radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.22), transparent 24%),
      radial-gradient(circle at 0% 40%, rgba(29, 94, 171, 0.06), transparent 28%),
      linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 40%, #edf6fa 100%);
  }
  .adm-approvals-page *,
  .adm-approvals-page *::before,
  .adm-approvals-page *::after { box-sizing: border-box; }
  .adm-approvals-page h1,
  .adm-approvals-page h2,
  .adm-approvals-page h3,
  .adm-approvals-page p { margin: 0; }
  .adm-approvals-page button,
  .adm-approvals-page textarea { font-family: inherit; }
  .adm-approvals-shell { max-width: none; margin: 0 auto; }

  .adm-approvals-hero {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    margin-bottom: 20px;
    padding: 18px 20px 22px;
    border-radius: 24px;
    background: linear-gradient(128deg, #081f48 0%, #123b77 38%, #1d5eab 70%, #2f86cd 100%);
    box-shadow: 0 22px 40px -16px rgba(10, 42, 94, 0.6);
    color: #fff;
    animation: approvals-rise 650ms var(--aa-ease) both;
  }
  .adm-approvals-hero-bg { position: absolute; inset: 0; z-index: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
  .adm-approvals-paper {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, transparent 42px, rgba(255, 255, 255, 0.1) 42px, rgba(255, 255, 255, 0.1) 43px, transparent 43px),
      repeating-linear-gradient(180deg, transparent 0, transparent 29px, rgba(255, 255, 255, 0.06) 29px, rgba(255, 255, 255, 0.06) 30px);
    -webkit-mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 52%, transparent 100%);
    mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 52%, transparent 100%);
  }
  .adm-approvals-blob { position: absolute; top: -70px; right: -40px; width: 220px; height: 220px; border-radius: 50%; background: rgba(116, 188, 255, 0.5); filter: blur(36px); animation: approvals-drift 14s ease-in-out infinite alternate; }
  .adm-approvals-campus { position: absolute; right: 12px; bottom: -3px; width: min(230px, 52%); height: auto; opacity: 0.18; }
  .adm-approvals-campus path,
  .adm-approvals-campus circle { stroke: #fff; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
  .adm-approvals-hero-inner { position: relative; z-index: 1; }
  .adm-approvals-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 24px; }
  .adm-approvals-hero-tools { display: flex; align-items: center; gap: 9px; }
  .adm-approvals-back { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border: 1px solid rgba(255, 255, 255, 0.24); border-radius: 12px; background: rgba(255, 255, 255, 0.13); color: #fff; cursor: pointer; transition: background-color 180ms ease, transform 180ms var(--aa-ease); }
  .adm-approvals-back:hover { transform: translateY(-2px); background: rgba(255, 255, 255, 0.24); }
  .adm-approvals-badge,
  .adm-approvals-live { display: inline-flex; min-height: 32px; align-items: center; gap: 7px; padding: 6px 11px; border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 999px; background: rgba(255, 255, 255, 0.12); color: #d4e8ff; font-size: 9px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
  .adm-approvals-badge svg { color: var(--aa-gold); }
  .adm-approvals-live { color: #fff; letter-spacing: 0; text-transform: none; }
  .adm-approvals-dot { width: 7px; height: 7px; border-radius: 50%; background: #f2b544; animation: approvals-pulse 2s infinite; }
  .adm-approvals-title { color: #fff; font-family: var(--aa-display); font-size: clamp(42px, 11vw, 68px); font-weight: 400; letter-spacing: 0.025em; line-height: 0.92; }
  .adm-approvals-subtitle { margin-top: 10px !important; color: rgba(255, 255, 255, 0.8); font-size: 12px; font-weight: 500; }
  .adm-approvals-hero-note { display: inline-flex; align-items: center; gap: 7px; margin-top: 17px; color: rgba(255, 255, 255, 0.82); font-size: 10px; font-weight: 600; }

  .adm-approvals-feedback { display: flex; align-items: flex-start; gap: 10px; margin: 0 0 14px; padding: 11px 13px; border: 1px solid #fecaca; border-left: 4px solid #dc2626; border-radius: 13px; background: #fef2f2; color: #991b1b; font-size: 11px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
  .adm-approvals-feedback.is-success { border-color: #bbf7d0; border-left-color: #16a34a; background: #f0fdf4; color: #166534; }
  .adm-approvals-feedback svg { flex: 0 0 auto; }
  .adm-approvals-section { margin-bottom: 20px; }
  .adm-approvals-section-heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
  .adm-approvals-heading-main { display: flex; min-width: 0; align-items: center; gap: 10px; }
  .adm-approvals-section-icon { display: grid; width: 36px; height: 36px; flex: 0 0 36px; place-items: center; border-radius: 12px; background: #fff3d8; color: #b7791f; }
  .adm-approvals-section-heading h2 { color: var(--aa-ink); font-family: var(--aa-display); font-size: 25px; font-weight: 400; letter-spacing: 0.04em; line-height: 1; }
  .adm-approvals-count { display: inline-grid; min-width: 24px; height: 24px; padding: 0 7px; place-items: center; border-radius: 8px; background: #fff3d8; color: #9a670b; font-size: 10px; font-weight: 800; }
  .adm-approvals-list { display: grid; gap: 12px; }
  .adm-approvals-card { min-width: 0; padding: 15px 14px; border: 1px solid var(--aa-line); border-radius: var(--aa-radius); background: rgba(255, 255, 255, 0.97); box-shadow: var(--aa-shadow); animation: approvals-rise 500ms var(--aa-ease) both; }
  .adm-approvals-card-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
  .adm-approvals-code { color: #2867ad; font-size: 9px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; }
  .adm-approvals-pending { display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 999px; background: #fff3d8; color: #9a670b; font-size: 8px; font-weight: 800; white-space: nowrap; }
  .adm-approvals-pending-dot { width: 6px; height: 6px; border-radius: 50%; background: #d99019; }
  .adm-approvals-name { margin-top: 7px !important; color: var(--aa-ink); font-family: var(--aa-display); font-size: 27px; font-weight: 400; letter-spacing: 0.025em; line-height: 1; overflow-wrap: anywhere; }
  .adm-approvals-meta { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; margin: 13px 0 0; }
  .adm-approvals-meta-item { min-width: 0; padding: 9px 10px; border-radius: 10px; background: #f6f9fd; }
  .adm-approvals-meta-label { display: block; margin-bottom: 4px; color: var(--aa-faint); font-size: 8px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; }
  .adm-approvals-meta-value { display: block; color: var(--aa-muted); font-size: 10px; font-weight: 600; line-height: 1.4; overflow-wrap: anywhere; }
  .adm-approvals-submitted { display: flex; align-items: center; gap: 6px; margin: 11px 0 13px !important; color: var(--aa-faint); font-size: 9px; font-weight: 600; }
  .adm-approvals-note-label { display: block; color: var(--aa-ink); font-size: 10px; font-weight: 800; }
  .adm-approvals-optional { color: var(--aa-faint); font-size: 9px; font-weight: 500; }
  .adm-approvals-note { display: block; width: 100%; min-height: 68px; margin-top: 7px; padding: 10px 11px; resize: vertical; border: 1px solid #dce6f1; border-radius: 11px; outline: none; background: #fbfdff; color: #193451; font-size: 11px; line-height: 1.5; transition: border-color 150ms ease, box-shadow 150ms ease, background-color 150ms ease; }
  .adm-approvals-note::placeholder { color: #a0aec0; }
  .adm-approvals-note:focus { border-color: #74a8f5; background: #fff; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.13); }
  .adm-approvals-actions { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 12px; }
  .adm-approvals-action { display: inline-flex; min-height: 42px; align-items: center; justify-content: center; gap: 7px; border-radius: 11px; font-size: 10px; font-weight: 800; cursor: pointer; transition: transform 180ms var(--aa-ease), box-shadow 180ms ease, background-color 180ms ease, opacity 180ms ease; }
  .adm-approvals-action:hover:not(:disabled) { transform: translateY(-2px); }
  .adm-approvals-action:disabled { opacity: 0.55; cursor: not-allowed; }
  .adm-approvals-action.is-approve { border: 0; background: linear-gradient(118deg, #047857, #10b981); box-shadow: 0 7px 15px -8px rgba(5, 150, 105, 0.65); color: #fff; }
  .adm-approvals-action.is-reject { border: 1px solid #fecaca; background: #fff; color: #dc2626; }
  .adm-approvals-action.is-reject:hover:not(:disabled) { background: #fff5f5; }
  .adm-approvals-action.is-archive { grid-column: 1 / -1; border: 1px solid #d8def0; background: #f8faff; color: #3546a8; }
  .adm-approvals-empty { display: flex; flex-direction: column; align-items: center; padding: 30px 18px; border: 2px dashed #cfdeee; border-radius: var(--aa-radius); background: rgba(255, 255, 255, 0.76); text-align: center; }
  .adm-approvals-empty-icon { display: grid; width: 48px; height: 48px; margin-bottom: 11px; place-items: center; border-radius: 14px; background: #dcf5ea; color: #059669; }
  .adm-approvals-empty strong { color: var(--aa-ink); font-size: 12px; font-weight: 800; }
  .adm-approvals-empty span { margin-top: 5px; color: var(--aa-muted); font-size: 10px; line-height: 1.45; }
  .adm-approvals-loading { display: flex; min-height: 140px; flex-direction: column; align-items: center; justify-content: center; gap: 10px; border: 1px solid var(--aa-line); border-radius: var(--aa-radius); background: rgba(255, 255, 255, 0.9); color: var(--aa-muted); font-size: 11px; font-weight: 600; }
  .adm-approvals-spinner { width: 22px; height: 22px; border: 2px solid #dbe7f3; border-top-color: #2563eb; border-radius: 50%; animation: approvals-spin 700ms linear infinite; }
  .adm-approvals-footer-space { height: 24px; }
  .adm-approvals-page button:focus-visible { outline: 3px solid rgba(37, 99, 235, 0.45); outline-offset: 2px; }
  @keyframes approvals-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes approvals-drift { to { transform: translate(-36px, 30px) scale(1.12); } }
  @keyframes approvals-pulse { 70% { box-shadow: 0 0 0 7px rgba(242, 181, 68, 0); } 100% { box-shadow: 0 0 0 0 rgba(242, 181, 68, 0); } }
  @keyframes approvals-spin { to { transform: rotate(360deg); } }
  @media (max-width: 390px) {
    .adm-approvals-page { padding-right: 13px; padding-left: 13px; }
    .adm-approvals-hero { padding: 16px 16px 20px; }
    .adm-approvals-hero-top { flex-wrap: wrap; }
    .adm-approvals-live { margin-left: auto; }
    .adm-approvals-badge { gap: 5px; padding: 6px 8px; font-size: 8px; }
    .adm-approvals-meta { gap: 6px; }
    .adm-approvals-meta-item { padding: 8px; }
  }
  @media (min-width: 820px) {
    .adm-approvals-page { padding: 24px 28px 0; }
    .adm-approvals-shell { max-width: none; }
    .adm-approvals-hero { padding: 26px 30px 30px; }
    .adm-approvals-list { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (prefers-reduced-motion: reduce) {
    .adm-approvals-page *,
    .adm-approvals-page *::before,
    .adm-approvals-page *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; animation-delay: 0ms !important; transition-duration: 0.01ms !important; }
  }
`;

export default function AdminSubjectApprovals() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [subjects, setSubjects] = useState([]);
  const [approvedSubjects, setApprovedSubjects] = useState([]);
  const [archivedSubjects, setArchivedSubjects] = useState([]);
  const [notes, setNotes] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const syncSubjects = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const [data, approved, archived] = await Promise.all([
          getPendingSubjects(),
          getAdminSubjects('Approved'),
          getAdminSubjects('Archived'),
        ]);
        if (active) {
          setSubjects(data);
          setApprovedSubjects(approved);
          setArchivedSubjects(archived);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
        refreshing = false;
      }
    };

    syncSubjects();
    const intervalId = window.setInterval(syncSubjects, 30000);
    window.addEventListener('focus', syncSubjects);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncSubjects);
    };
  }, []);

  async function handleReview(subject, status) {
    if (status === 'Rejected') {
      const confirmed = await confirm({
        title: 'Reject subject proposal?',
        message: `Reject ${subject.code} · ${subject.name}?`,
        confirmLabel: 'Reject proposal',
        confirmVariant: 'danger',
      });
      if (!confirmed) return;
    }
    setBusyId(subject.id);
    setError('');
    setFeedback('');
    try {
      await reviewSubject(subject.id, status, notes[subject.id] || '');
      setSubjects(current => current.filter(item => item.id !== subject.id));
      setFeedback(`${subject.code} · ${subject.name} ${status.toLowerCase()}.`);
    } catch (requestError) {
      setError(requestError.message);
      if (status === 'Approved' && requestError.status === 409) {
        setNotes(current => ({ ...current, [subject.id]: requestError.message }));
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleArchive(subject) {
    const confirmed = await confirm({
      title: 'Archive approved subject?',
      message: `Archive ${subject.code} · ${subject.name}? It will leave active student schedules, while existing records are retained.`,
      confirmLabel: 'Archive subject',
      confirmVariant: 'danger',
    });
    if (!confirmed) return;
    setBusyId(subject.id);
    setError('');
    setFeedback('');
    try {
      await archiveSubject(subject.id);
      setApprovedSubjects(current => current.filter(item => item.id !== subject.id));
      setArchivedSubjects(current => [...current, { ...subject, status: 'Archived' }]);
      setFeedback(`${subject.code} · ${subject.name} archived. Existing records were retained.`);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <style>{ADMIN_SUBJECT_APPROVALS_CSS}</style>
      <div className="adm-approvals-page">
        <div className="adm-approvals-shell">
          <header className="adm-approvals-hero">
            <div className="adm-approvals-hero-bg" aria-hidden="true">
              <span className="adm-approvals-paper" />
              <span className="adm-approvals-blob" />
              <svg className="adm-approvals-campus" viewBox="0 0 240 152" fill="none">
                <path d="M20 54 120 8l100 46z" />
                <circle cx="120" cy="36" r="8" />
                <path d="M28 64h184M28 130h184M16 141h208M6 152h228" />
                {[44, 80, 116, 152, 188].map(x => <path key={x} d={`M${x} 74v48`} />)}
              </svg>
            </div>
            <div className="adm-approvals-hero-inner">
              <div className="adm-approvals-hero-top">
                <div className="adm-approvals-hero-tools">
                  <button type="button" className="adm-approvals-back" onClick={() => navigate('/admin')} aria-label="Back to admin dashboard">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
                  </button>
                  <span className="adm-approvals-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                    Administrator workspace
                  </span>
                </div>
                <span className="adm-approvals-live"><span className="adm-approvals-dot" />Review queue</span>
              </div>
              <h1 className="adm-approvals-title">Subject Approvals</h1>
              <p className="adm-approvals-subtitle">Review and manage subject proposals submitted by faculty</p>
              <span className="adm-approvals-hero-note">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z" /></svg>
                {loading ? 'Checking for pending proposals' : `${subjects.length.toLocaleString()} proposals awaiting review`}
              </span>
            </div>
          </header>

          {error && (
            <div role="alert" className="adm-approvals-feedback">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v4m0 4h.01" /></svg>
              <span>{error}</span>
            </div>
          )}
          {feedback && (
            <div role="status" className="adm-approvals-feedback is-success">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>
              <span>{feedback}</span>
            </div>
          )}

          <section className="adm-approvals-section">
            <div className="adm-approvals-section-heading">
              <div className="adm-approvals-heading-main">
                <span className="adm-approvals-section-icon" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="8" y="2" width="8" height="4" rx="1" /><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" /><path d="m9 14 2 2 4-4" /></svg>
                </span>
                <h2>Pending proposals</h2>
                {!loading && <span className="adm-approvals-count">{subjects.length}</span>}
              </div>
            </div>

            {loading ? (
              <div className="adm-approvals-loading" role="status">
                <span className="adm-approvals-spinner" />
                Loading proposals...
              </div>
            ) : subjects.length === 0 ? (
              <div className="adm-approvals-empty">
                <span className="adm-approvals-empty-icon" aria-hidden="true">
                  <svg width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="m9 12 2 2 4-4" /><circle cx="12" cy="12" r="10" /></svg>
                </span>
                <strong>No pending subject proposals</strong>
                <span>New faculty submissions will appear here.</span>
              </div>
            ) : (
              <div className="adm-approvals-list">
                {subjects.map((subject, index) => (
                  <article className="adm-approvals-card" key={subject.id} style={{ animationDelay: `${index * 55}ms` }}>
                    <div className="adm-approvals-card-top">
                      <p className="adm-approvals-code">{subject.code} · Section {subject.section}</p>
                      <span className="adm-approvals-pending"><span className="adm-approvals-pending-dot" />Pending</span>
                    </div>
                    <h3 className="adm-approvals-name">{subject.name}</h3>

                    <div className="adm-approvals-meta">
                      <div className="adm-approvals-meta-item">
                        <span className="adm-approvals-meta-label">Faculty</span>
                        <span className="adm-approvals-meta-value">{subject.facultyName} · {subject.facultyEmail}</span>
                      </div>
                      <div className="adm-approvals-meta-item">
                        <span className="adm-approvals-meta-label">Schedule</span>
                        <span className="adm-approvals-meta-value">{subject.schedule}</span>
                      </div>
                      <div className="adm-approvals-meta-item">
                        <span className="adm-approvals-meta-label">Room</span>
                        <span className="adm-approvals-meta-value">{subject.room}</span>
                      </div>
                    </div>
                    <p className="adm-approvals-submitted">
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 6v6l4 2" /></svg>
                      Submitted {new Date(subject.createdAt).toLocaleDateString()}
                    </p>

                    <label className="adm-approvals-note-label" htmlFor={`review-note-${subject.id}`}>
                      Review note <span className="adm-approvals-optional">(optional, visible to faculty)</span>
                    </label>
                    <textarea
                      id={`review-note-${subject.id}`}
                      className="adm-approvals-note"
                      rows={2}
                      maxLength={500}
                      value={notes[subject.id] || ''}
                      onChange={event => setNotes(current => ({ ...current, [subject.id]: event.target.value }))}
                      placeholder="Add feedback for the faculty member"
                    />
                    <div className="adm-approvals-actions">
                      <button
                        type="button"
                        className="adm-approvals-action is-approve"
                        onClick={() => handleReview(subject, 'Approved')}
                        disabled={busyId !== null}
                      >
                        {busyId === subject.id ? (
                          <><span className="adm-approvals-spinner" />Saving...</>
                        ) : (
                          <><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>Approve</>
                        )}
                      </button>
                      <button
                        type="button"
                        className="adm-approvals-action is-reject"
                        onClick={() => handleReview(subject, 'Rejected')}
                        disabled={busyId !== null}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18M6 6l12 12" /></svg>
                        Reject
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="adm-approvals-section">
            <div className="adm-approvals-section-heading">
              <div className="adm-approvals-heading-main">
                <span className="adm-approvals-section-icon" aria-hidden="true">✓</span>
                <h2>Approved subjects</h2>
                {!loading && <span className="adm-approvals-count">{approvedSubjects.length}</span>}
              </div>
            </div>
            {loading ? <div className="adm-approvals-loading">Loading approved subjects...</div> : approvedSubjects.length === 0 ? (
              <div className="adm-approvals-empty"><strong>No active approved subjects</strong><span>Approved classes will appear here for archiving.</span></div>
            ) : (
              <div className="adm-approvals-list">
                {approvedSubjects.map(subject => (
                  <article className="adm-approvals-card" key={subject.id}>
                    <div className="adm-approvals-card-top">
                      <p className="adm-approvals-code">{subject.code} · Section {subject.section}</p>
                      <span className="adm-approvals-pending" style={{ background: '#e9f8ef', color: '#16804a' }}>Approved · {subject.studentCount} students</span>
                    </div>
                    <h3 className="adm-approvals-name">{subject.name}</h3>
                    <div className="adm-approvals-meta">
                      <div className="adm-approvals-meta-item"><span className="adm-approvals-meta-label">Faculty</span><span className="adm-approvals-meta-value">{subject.facultyName} · {subject.facultyEmail}</span></div>
                      <div className="adm-approvals-meta-item"><span className="adm-approvals-meta-label">Schedule</span><span className="adm-approvals-meta-value">{subject.schedule}</span></div>
                      <div className="adm-approvals-meta-item"><span className="adm-approvals-meta-label">Room</span><span className="adm-approvals-meta-value">{subject.room}</span></div>
                    </div>
                    <div className="adm-approvals-actions">
                      <button type="button" className="adm-approvals-action is-archive" onClick={() => handleArchive(subject)} disabled={busyId !== null}>
                        {busyId === subject.id ? <><span className="adm-approvals-spinner" />Archiving...</> : 'Archive subject'}
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="adm-approvals-section">
            <div className="adm-approvals-section-heading">
              <div className="adm-approvals-heading-main">
                <span className="adm-approvals-section-icon" aria-hidden="true">⌑</span>
                <h2>Archived subjects</h2>
                {!loading && <span className="adm-approvals-count">{archivedSubjects.length}</span>}
              </div>
            </div>
            {loading ? <div className="adm-approvals-loading">Loading archived subjects...</div> : archivedSubjects.length === 0 ? (
              <div className="adm-approvals-empty"><strong>No archived subjects</strong><span>Archived subjects remain available here for reference.</span></div>
            ) : (
              <div className="adm-approvals-list">
                {archivedSubjects.map(subject => (
                  <article className="adm-approvals-card" key={subject.id}>
                    <div className="adm-approvals-card-top"><p className="adm-approvals-code">{subject.code} · Section {subject.section}</p><span className="adm-approvals-pending">Archived</span></div>
                    <h3 className="adm-approvals-name">{subject.name}</h3>
                    <div className="adm-approvals-meta">
                      <div className="adm-approvals-meta-item"><span className="adm-approvals-meta-label">Faculty</span><span className="adm-approvals-meta-value">{subject.facultyName}</span></div>
                      <div className="adm-approvals-meta-item"><span className="adm-approvals-meta-label">Schedule</span><span className="adm-approvals-meta-value">{subject.schedule}</span></div>
                      <div className="adm-approvals-meta-item"><span className="adm-approvals-meta-label">Room</span><span className="adm-approvals-meta-value">{subject.room}</span></div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
          <div className="adm-approvals-footer-space" />
        </div>
      </div>
    </PhoneShell>
  );
}
