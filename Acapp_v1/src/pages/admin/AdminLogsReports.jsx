import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { getAllUsers } from '../../services/authService';
import { formatDisplayName } from '../../utils/displayName';

const TIME_FRAMES = ['Last 7 Days', 'Last 30 Days', 'Last 90 Days', 'All Records'];

const ADMIN_LOGS_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

  .adm-reports-page {
    --ar-display: 'Bebas Neue', 'Oswald', Impact, sans-serif;
    --ar-text: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --ar-ink: #0c2347;
    --ar-muted: #5b6b80;
    --ar-faint: #94a3b8;
    --ar-line: #dbe7f3;
    --ar-radius: 16px;
    --ar-shadow-sm: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03);
    --ar-ease: cubic-bezier(0.16, 1, 0.3, 1);
    min-height: 100%;
    padding: 16px 16px 0;
    color: var(--ar-ink);
    font-family: var(--ar-text);
    background:
      radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.22), transparent 24%),
      radial-gradient(circle at 0% 40%, rgba(29, 94, 171, 0.06), transparent 28%),
      linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 40%, #edf6fa 100%);
  }
  .adm-reports-page *,
  .adm-reports-page *::before,
  .adm-reports-page *::after { box-sizing: border-box; }
  .adm-reports-page h1,
  .adm-reports-page h2,
  .adm-reports-page p { margin: 0; }
  .adm-reports-shell { max-width: none; margin: 0 auto; }
  .adm-reports-page button,
  .adm-reports-page select { font-family: inherit; }

  .adm-reports-hero {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    margin-bottom: 20px;
    padding: 18px 20px 22px;
    border-radius: 24px;
    background: linear-gradient(128deg, #081f48 0%, #123b77 38%, #1d5eab 70%, #2f86cd 100%);
    box-shadow: 0 22px 40px -16px rgba(10, 42, 94, 0.6);
    color: #fff;
    animation: ar-rise 700ms var(--ar-ease) both;
  }
  .adm-reports-hero-bg { position: absolute; inset: 0; z-index: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
  .adm-reports-paper {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, transparent 42px, rgba(255, 255, 255, 0.1) 42px, rgba(255, 255, 255, 0.1) 43px, transparent 43px),
      repeating-linear-gradient(180deg, transparent 0, transparent 29px, rgba(255, 255, 255, 0.06) 29px, rgba(255, 255, 255, 0.06) 30px);
    -webkit-mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 50%, transparent 100%);
    mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 50%, transparent 100%);
  }
  .adm-reports-blob { position: absolute; top: -70px; right: -40px; width: 220px; height: 220px; border-radius: 50%; background: rgba(116, 188, 255, 0.5); filter: blur(36px); animation: ar-drift 14s ease-in-out infinite alternate; }
  .adm-reports-campus { position: absolute; right: 4px; bottom: -5px; width: min(220px, 55%); height: auto; opacity: 0.18; }
  .adm-reports-campus path,
  .adm-reports-campus circle { stroke: #fff; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
  .adm-reports-hero-inner { position: relative; z-index: 1; }
  .adm-reports-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 25px; }
  .adm-reports-hero-tools { display: flex; align-items: center; gap: 8px; }
  .adm-reports-back {
    display: grid;
    width: 36px;
    height: 36px;
    flex: 0 0 36px;
    place-items: center;
    border: 1px solid rgba(255, 255, 255, 0.24);
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.13);
    color: #fff;
    cursor: pointer;
    transition: background-color 180ms ease, transform 180ms var(--ar-ease);
  }
  .adm-reports-back:hover { transform: translateY(-2px); background: rgba(255, 255, 255, 0.24); }
  .adm-reports-badge,
  .adm-reports-live {
    display: inline-flex;
    min-height: 32px;
    align-items: center;
    gap: 7px;
    padding: 6px 10px;
    border: 1px solid rgba(255, 255, 255, 0.22);
    border-radius: 999px;
    background: rgba(255, 255, 255, 0.12);
    color: #d4e8ff;
    font-size: 9px;
    font-weight: 700;
    letter-spacing: 0.045em;
    text-transform: uppercase;
    white-space: nowrap;
  }
  .adm-reports-badge svg { color: #f2b544; }
  .adm-reports-live { padding: 6px 9px; color: #fff; text-transform: none; letter-spacing: 0; }
  .adm-reports-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; box-shadow: 0 0 0 0 rgba(52, 211, 153, 0.55); animation: ar-pulse 2s infinite; }
  .adm-reports-title { color: #fff; font-family: var(--ar-display); font-size: clamp(48px, 13vw, 76px); font-weight: 400; letter-spacing: 0.025em; line-height: 0.9; }
  .adm-reports-subtitle { margin-top: 10px !important; color: rgba(255, 255, 255, 0.78); font-size: 12px; font-weight: 500; }
  .adm-reports-hero-note { display: inline-flex; align-items: center; gap: 7px; margin-top: 18px; color: rgba(255, 255, 255, 0.82); font-size: 10px; font-weight: 600; }

  .adm-reports-alert { display: flex; align-items: center; gap: 10px; margin: 0 0 16px; padding: 11px 13px; border: 1px solid #fecaca; border-radius: 14px; background: #fff5f5; color: #b91c1c; font-size: 12px; font-weight: 600; overflow-wrap: anywhere; }
  .adm-reports-alert svg { flex: 0 0 auto; }
  .adm-reports-section { margin-bottom: 20px; animation: ar-rise 600ms var(--ar-ease) both; }
  .adm-reports-section:nth-of-type(2) { animation-delay: 100ms; }
  .adm-reports-section-heading { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 12px; }
  .adm-reports-section-title { display: flex; min-width: 0; align-items: center; gap: 10px; }
  .adm-reports-section-title h2 { color: var(--ar-ink); font-family: var(--ar-display); font-size: 25px; font-weight: 400; letter-spacing: 0.04em; line-height: 1; }
  .adm-reports-section-icon { display: grid; width: 36px; height: 36px; flex: 0 0 36px; place-items: center; border-radius: 12px; background: #e4efff; color: #2563eb; }
  .adm-reports-section-icon.is-green { background: #dcf5ea; color: #059669; }
  .adm-reports-count { display: inline-grid; min-width: 24px; height: 24px; padding: 0 7px; place-items: center; border-radius: 8px; background: #e4efff; color: #1d4ed8; font-size: 10px; font-weight: 800; }
  .adm-reports-card { padding: 15px 14px; border: 1px solid var(--ar-line); border-radius: var(--ar-radius); background: rgba(255, 255, 255, 0.96); box-shadow: var(--ar-shadow-sm); }
  .adm-reports-list { display: flex; flex-direction: column; }
  .adm-reports-row { display: flex; min-width: 0; align-items: center; gap: 10px; padding: 11px 0; border-top: 1px solid #edf2f8; animation: ar-rise 450ms var(--ar-ease) both; animation-delay: calc(var(--row-index, 0) * 45ms); }
  .adm-reports-row:first-child { border-top: 0; padding-top: 2px; }
  .adm-reports-avatar { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border-radius: 50%; background: linear-gradient(135deg, #1d5eab, #3187cc); color: #fff; font-family: var(--ar-display); font-size: 17px; letter-spacing: 0.04em; }
  .adm-reports-user { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 3px; }
  .adm-reports-user-name { overflow: hidden; color: var(--ar-ink); font-size: 12px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
  .adm-reports-user-email { overflow: hidden; color: var(--ar-muted); font-size: 10px; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
  .adm-reports-row-meta { display: flex; flex: 0 0 auto; flex-direction: column; align-items: flex-end; gap: 5px; }
  .adm-reports-role { padding: 3px 7px; border-radius: 6px; background: #eaf2ff; color: #2867ad; font-size: 8px; font-weight: 800; letter-spacing: 0.04em; text-transform: uppercase; }
  .adm-reports-date { color: var(--ar-faint); font-size: 9px; font-weight: 600; white-space: nowrap; }
  .adm-reports-empty { display: flex; flex-direction: column; align-items: center; padding: 24px 16px; border: 2px dashed #cfdeee; border-radius: 14px; background: rgba(255, 255, 255, 0.7); text-align: center; }
  .adm-reports-empty-icon { display: grid; width: 42px; height: 42px; margin-bottom: 10px; place-items: center; border-radius: 13px; background: #dcf5ea; color: #059669; }
  .adm-reports-empty strong { color: var(--ar-ink); font-size: 12px; }
  .adm-reports-empty > span:not(.adm-reports-empty-icon) { margin-top: 4px; color: var(--ar-muted); font-size: 10px; }
  .adm-reports-summary { margin: -3px 0 16px !important; color: var(--ar-muted); font-size: 11px; font-weight: 500; line-height: 1.5; }
  .adm-reports-field { display: block; margin: 14px 0 7px; color: #718198; font-size: 9px; font-weight: 800; letter-spacing: 0.09em; }
  .adm-reports-select { width: 100%; min-height: 44px; padding: 10px 12px; border: 1px solid #dce6f1; border-radius: 12px; outline: none; background: #fbfdff; color: #193451; font-size: 12px; font-weight: 600; cursor: pointer; transition: border-color 150ms ease, box-shadow 150ms ease; }
  .adm-reports-select:focus { border-color: #74a8f5; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.13); }
  .adm-reports-format-row { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
  .adm-reports-format { min-height: 42px; border: 1px solid #dce6f1; border-radius: 11px; background: #fbfdff; color: #5b6b80; font-size: 11px; font-weight: 800; cursor: pointer; transition: border-color 160ms ease, background-color 160ms ease, color 160ms ease, transform 180ms var(--ar-ease); }
  .adm-reports-format:hover { transform: translateY(-1px); border-color: #9dbbe6; }
  .adm-reports-format.is-active { border-color: #2563eb; background: #e4efff; color: #1d4ed8; box-shadow: inset 0 0 0 1px #2563eb; }
  .adm-reports-download { display: flex; width: 100%; min-height: 46px; align-items: center; justify-content: center; gap: 9px; margin-top: 16px; border: 0; border-radius: 12px; background: linear-gradient(120deg, #123b77, #2563eb); box-shadow: 0 8px 18px -8px rgba(29, 94, 171, 0.55); color: #fff; font-size: 11px; font-weight: 800; cursor: pointer; transition: transform 180ms var(--ar-ease), box-shadow 180ms ease, filter 180ms ease; }
  .adm-reports-download:not(:disabled):hover { transform: translateY(-2px); box-shadow: 0 12px 22px -8px rgba(29, 94, 171, 0.62); filter: brightness(1.08); }
  .adm-reports-download.is-done { background: linear-gradient(120deg, #047857, #10b981); }
  .adm-reports-download:disabled { box-shadow: none; cursor: not-allowed; opacity: 0.55; }
  .adm-reports-footer-space { height: 24px; }
  .adm-reports-page button:focus-visible { outline: 3px solid rgba(37, 99, 235, 0.45); outline-offset: 2px; }

  @keyframes ar-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes ar-drift { to { transform: translate(-30px, 28px) scale(1.12); } }
  @keyframes ar-pulse { 70% { box-shadow: 0 0 0 7px rgba(52, 211, 153, 0); } 100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); } }

  @media (max-width: 390px) {
    .adm-reports-page { padding-right: 13px; padding-left: 13px; }
    .adm-reports-hero { padding: 16px 16px 20px; }
    .adm-reports-badge { gap: 5px; padding-right: 8px; padding-left: 8px; font-size: 8px; }
    .adm-reports-live { gap: 5px; padding-right: 7px; padding-left: 7px; font-size: 9px; }
    .adm-reports-section-title h2 { font-size: 23px; }
    .adm-reports-row { gap: 8px; }
    .adm-reports-avatar { width: 34px; height: 34px; flex-basis: 34px; }
  }
  @media (max-width: 340px) {
    .adm-reports-hero-top { flex-wrap: wrap; }
    .adm-reports-live { margin-left: auto; }
  }
  @media (prefers-reduced-motion: reduce) {
    .adm-reports-page *,
    .adm-reports-page *::before,
    .adm-reports-page *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; animation-delay: 0ms !important; transition-duration: 0.01ms !important; }
  }
`;

function AdminLogsReports() {
  const navigate = useNavigate();
  const [timeFrame, setTimeFrame]   = useState('Last 7 Days');
  const [format, setFormat]         = useState('CSV');
  const [downloading, setDownloading] = useState(false);
  const [downloaded,  setDownloaded]  = useState(false);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const syncUsers = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const accounts = await getAllUsers();
        if (active) {
          setUsers(accounts);
          setError('');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
        refreshing = false;
      }
    };

    syncUsers();
    const intervalId = window.setInterval(syncUsers, 30000);
    window.addEventListener('focus', syncUsers);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncUsers);
    };
  }, []);

  const recentUsers = [...users]
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .slice(0, 5);

  function handleDownload() {
    setDownloading(true);
    const cutoff = timeFrame === 'All Records'
      ? null
      : Date.now() - Number.parseInt(timeFrame, 10) * 24 * 60 * 60 * 1000;
    const rows = users
      .filter(user => !cutoff || new Date(user.createdAt).getTime() >= cutoff)
      .map(user => ({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        username: user.username,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      }));
    const contents = format === 'JSON'
      ? JSON.stringify(rows, null, 2)
      : [
          ['id', 'firstName', 'lastName', 'username', 'email', 'role', 'isActive', 'createdAt'],
          ...rows.map(user => Object.values(user)),
        ].map(row => row.map(value => `"${String(value ?? '').replaceAll('"', '""')}"`).join(',')).join('\r\n');
    const mimeType = format === 'JSON' ? 'application/json' : 'text/csv';
    const extension = format.toLowerCase();
    const downloadUrl = URL.createObjectURL(new Blob([contents], { type: mimeType }));
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.download = `user-directory-${new Date().toISOString().slice(0, 10)}.${extension}`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    setDownloading(false);
    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2500);
  }

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <style>{ADMIN_LOGS_CSS}</style>
      <div className="adm-reports-page">
        <div className="adm-reports-shell">
          <header className="adm-reports-hero">
            <div className="adm-reports-hero-bg" aria-hidden="true">
              <span className="adm-reports-paper" />
              <span className="adm-reports-blob" />
              <svg className="adm-reports-campus" viewBox="0 0 240 152" fill="none">
                <path d="M20 54 120 8l100 46z" />
                <circle cx="120" cy="36" r="8" />
                <path d="M28 64h184M28 130h184M16 141h208M6 152h228" />
                {[44, 80, 116, 152, 188].map(x => <path key={x} d={`M${x} 74v48`} />)}
              </svg>
            </div>
            <div className="adm-reports-hero-inner">
              <div className="adm-reports-hero-top">
                <div className="adm-reports-hero-tools">
                  <button type="button" className="adm-reports-back" onClick={() => navigate(-1)} aria-label="Go back">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
                  </button>
                  <span className="adm-reports-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                    Administrator workspace
                  </span>
                </div>
                <span className="adm-reports-live"><span className="adm-reports-live-dot" />Live directory</span>
              </div>
              <h1 className="adm-reports-title">User Reports</h1>
              <p className="adm-reports-subtitle">Account directory and export center</p>
              <span className="adm-reports-hero-note">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2z" /></svg>
                Updated automatically while this page is open
              </span>
            </div>
          </header>

          {error && (
            <div role="alert" className="adm-reports-alert">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v4m0 4h.01" /></svg>
              {error}
            </div>
          )}

          <section className="adm-reports-section">
            <div className="adm-reports-section-heading">
              <div className="adm-reports-section-title">
                <span className="adm-reports-section-icon is-green" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M5 21v-2a7 7 0 0 1 14 0v2M19 8h3m-1.5-1.5v3" /></svg>
                </span>
                <h2>Recent registrations</h2>
                {!loading && <span className="adm-reports-count">{recentUsers.length}</span>}
              </div>
            </div>
            <div className="adm-reports-card">
              {loading ? (
                <div className="adm-reports-empty" role="status">
                  <span className="adm-reports-empty-icon">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83" /></svg>
                  </span>
                  <strong>Loading account activity</strong>
                  <span>Fetching the latest registrations.</span>
                </div>
              ) : recentUsers.length === 0 ? (
                <div className="adm-reports-empty">
                  <span className="adm-reports-empty-icon">
                    <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                  </span>
                  <strong>No account records yet</strong>
                  <span>New registrations will appear here.</span>
                </div>
              ) : (
                <div className="adm-reports-list">
                  {recentUsers.map((user, i) => {
                    const fullName = formatDisplayName(user);
                    const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}` || '?';
                    return (
                      <div key={user.id || i} className="adm-reports-row" style={{ '--row-index': i }}>
                        <span className="adm-reports-avatar" aria-hidden="true">{initials}</span>
                        <div className="adm-reports-user">
                          <span className="adm-reports-user-name">{fullName || user.username || 'Unnamed account'}</span>
                          <span className="adm-reports-user-email">{user.email}</span>
                        </div>
                        <div className="adm-reports-row-meta">
                          <span className="adm-reports-role">{user.role}</span>
                          <span className="adm-reports-date">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '—'}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          <section className="adm-reports-section">
            <div className="adm-reports-section-heading">
              <div className="adm-reports-section-title">
                <span className="adm-reports-section-icon" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4m4-5 5 5 5-5m-5 5V3" /></svg>
                </span>
                <h2>Directory export</h2>
              </div>
            </div>
            <div className="adm-reports-card">
              <p className="adm-reports-summary">
                {loading ? 'Loading account records...' : `${users.length.toLocaleString()} account records · timeframe applies to export`}
              </p>

              <label className="adm-reports-field" htmlFor="reports-time-frame">TIME FRAME</label>
              <select id="reports-time-frame" className="adm-reports-select" value={timeFrame} onChange={e => setTimeFrame(e.target.value)}>
                {TIME_FRAMES.map(t => <option key={t}>{t}</option>)}
              </select>

              <span className="adm-reports-field">EXPORT FORMAT</span>
              <div className="adm-reports-format-row" role="group" aria-label="Export format">
                {['CSV', 'JSON'].map(f => (
                  <button
                    type="button"
                    key={f}
                    className={`adm-reports-format${format === f ? ' is-active' : ''}`}
                    aria-pressed={format === f}
                    onClick={() => setFormat(f)}
                  >
                    {f}
                  </button>
                ))}
              </div>

              <button
                type="button"
                className={`adm-reports-download${downloaded ? ' is-done' : ''}`}
                onClick={handleDownload}
                disabled={loading || Boolean(error) || downloading}
              >
                {downloading ? 'Preparing...' : downloaded ? '✓ Downloaded' : `Download ${format}`}
                {!downloading && !downloaded && (
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg>
                )}
              </button>
            </div>
          </section>
          <div className="adm-reports-footer-space" />
        </div>
      </div>
    </PhoneShell>
  );
}

export default AdminLogsReports;
