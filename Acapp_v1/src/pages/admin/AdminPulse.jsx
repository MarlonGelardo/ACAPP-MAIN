import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { getAllUsers, getUserActivity } from '../../services/authService';
import { getPendingSubjects } from '../../services/subjectService';
import { formatDisplayName } from '../../utils/displayName';

const ADMIN_PULSE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

  .adm-pulse-page {
    --ap-display: 'Bebas Neue', 'Oswald', Impact, sans-serif;
    --ap-text: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --ap-ink: #0c2347;
    --ap-muted: #5b6b80;
    --ap-faint: #94a3b8;
    --ap-line: #dbe7f3;
    --ap-blue: #2563eb;
    --ap-green: #059669;
    --ap-gold: #f2b544;
    --ap-surface: #fff;
    --ap-radius: 16px;
    --ap-shadow: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03);
    --ap-ease: cubic-bezier(0.16, 1, 0.3, 1);
    position: relative;
    min-height: 100%;
    padding: 16px 16px 0;
    color: var(--ap-ink);
    font-family: var(--ap-text);
    background:
      radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.22), transparent 24%),
      radial-gradient(circle at 0% 40%, rgba(29, 94, 171, 0.06), transparent 28%),
      linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 40%, #edf6fa 100%);
  }
  .adm-pulse-page *,
  .adm-pulse-page *::before,
  .adm-pulse-page *::after { box-sizing: border-box; }
  .adm-pulse-page h1,
  .adm-pulse-page h2,
  .adm-pulse-page h3,
  .adm-pulse-page p { margin: 0; }
  .adm-pulse-page button { font-family: inherit; }
  .adm-pulse-shell { max-width: none; margin: 0 auto; }

  .adm-pulse-hero {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    margin-bottom: 18px;
    padding: 20px 22px 24px;
    border-radius: 24px;
    background: linear-gradient(128deg, #081f48 0%, #123b77 38%, #1d5eab 70%, #2f86cd 100%);
    box-shadow: 0 22px 40px -16px rgba(10, 42, 94, 0.6);
    color: #fff;
    animation: ap-rise 650ms var(--ap-ease) both;
  }
  .adm-pulse-hero-bg { position: absolute; inset: 0; z-index: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
  .adm-pulse-paper {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, transparent 42px, rgba(255, 255, 255, 0.1) 42px, rgba(255, 255, 255, 0.1) 43px, transparent 43px),
      repeating-linear-gradient(180deg, transparent 0, transparent 29px, rgba(255, 255, 255, 0.06) 29px, rgba(255, 255, 255, 0.06) 30px);
    -webkit-mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 52%, transparent 100%);
    mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 52%, transparent 100%);
  }
  .adm-pulse-blob { position: absolute; top: -70px; right: -40px; width: 220px; height: 220px; border-radius: 50%; background: rgba(116, 188, 255, 0.5); filter: blur(36px); animation: ap-drift 14s ease-in-out infinite alternate; }
  .adm-pulse-campus { position: absolute; right: 12px; bottom: -3px; width: min(250px, 52%); height: auto; opacity: 0.18; }
  .adm-pulse-campus path,
  .adm-pulse-campus circle { stroke: #fff; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
  .adm-pulse-hero-inner { position: relative; z-index: 1; }
  .adm-pulse-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 25px; }
  .adm-pulse-hero-tools { display: flex; align-items: center; gap: 9px; }
  .adm-pulse-back { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border: 1px solid rgba(255, 255, 255, 0.24); border-radius: 12px; background: rgba(255, 255, 255, 0.13); color: #fff; cursor: pointer; transition: background-color 180ms ease, transform 180ms var(--ap-ease); }
  .adm-pulse-back:hover { transform: translateY(-2px); background: rgba(255, 255, 255, 0.24); }
  .adm-pulse-badge,
  .adm-pulse-live { display: inline-flex; min-height: 32px; align-items: center; gap: 7px; padding: 6px 11px; border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 999px; background: rgba(255, 255, 255, 0.12); color: #d4e8ff; font-size: 9px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
  .adm-pulse-badge svg { color: var(--ap-gold); }
  .adm-pulse-live { color: #fff; letter-spacing: 0; text-transform: none; }
  .adm-pulse-dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; animation: ap-pulse 2s infinite; }
  .adm-pulse-title { color: #fff; font-family: var(--ap-display); font-size: clamp(50px, 14vw, 80px); font-weight: 400; letter-spacing: 0.025em; line-height: 0.9; }
  .adm-pulse-subtitle { margin-top: 10px !important; color: rgba(255, 255, 255, 0.8); font-size: 12px; font-weight: 500; }
  .adm-pulse-hero-note { display: inline-flex; align-items: center; gap: 7px; margin-top: 18px; color: rgba(255, 255, 255, 0.8); font-size: 10px; font-weight: 600; }

  .adm-pulse-error { display: flex; align-items: flex-start; gap: 10px; margin: 0 0 16px; padding: 12px 14px; border: 1px solid #fecaca; border-left: 4px solid #dc2626; border-radius: 14px; background: #fef2f2; color: #991b1b; font-size: 12px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
  .adm-pulse-error svg { flex: 0 0 auto; }
  .adm-pulse-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 9px; margin-bottom: 20px; }
  .adm-pulse-stat { min-width: 0; padding: 13px 12px 12px; border: 1px solid var(--ap-line); border-bottom: 2px solid var(--ap-tone, var(--ap-blue)); border-radius: 14px; background: rgba(255, 255, 255, 0.96); box-shadow: var(--ap-shadow); animation: ap-rise 550ms var(--ap-ease) both; animation-delay: var(--ap-delay, 0ms); }
  .adm-pulse-stat-top { display: flex; align-items: center; justify-content: space-between; gap: 4px; }
  .adm-pulse-stat-icon { display: grid; width: 29px; height: 29px; flex: 0 0 29px; place-items: center; border-radius: 9px; background: var(--ap-icon-bg, #e4efff); color: var(--ap-tone, var(--ap-blue)); }
  .adm-pulse-stat-label { color: #718198; font-size: 8px; font-weight: 800; letter-spacing: 0.07em; line-height: 1.3; }
  .adm-pulse-stat-value { display: block; margin-top: 9px !important; color: var(--ap-ink); font-family: var(--ap-display); font-size: clamp(28px, 9vw, 40px); font-variant-numeric: tabular-nums; letter-spacing: 0.02em; line-height: 0.9; }
  .adm-pulse-stat-note { display: block; margin-top: 7px !important; color: var(--ap-muted); font-size: 8px; font-weight: 600; line-height: 1.35; }

  .adm-pulse-section { margin-bottom: 20px; animation: ap-rise 600ms var(--ap-ease) both; }
  .adm-pulse-section-heading { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
  .adm-pulse-section-icon { display: grid; width: 36px; height: 36px; flex: 0 0 36px; place-items: center; border-radius: 12px; background: #e4efff; color: #2563eb; }
  .adm-pulse-section-icon.is-green { background: #dcf5ea; color: #059669; }
  .adm-pulse-section-icon.is-violet { background: #efeaff; color: #7c3aed; }
  .adm-pulse-section-heading h2 { color: var(--ap-ink); font-family: var(--ap-display); font-size: 25px; font-weight: 400; letter-spacing: 0.04em; line-height: 1; }
  .adm-pulse-card { min-width: 0; padding: 15px 14px; border: 1px solid var(--ap-line); border-radius: var(--ap-radius); background: rgba(255, 255, 255, 0.96); box-shadow: var(--ap-shadow); }
  .adm-pulse-card-note { margin: 0 0 14px !important; color: var(--ap-muted); font-size: 10px; font-weight: 500; }
  .adm-pulse-chart { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; align-items: end; }
  .adm-pulse-bar-col { display: flex; min-width: 0; flex-direction: column; align-items: center; justify-content: flex-end; gap: 5px; padding: 8px 0 9px; border-radius: 13px; background: #f7faff; }
  .adm-pulse-bar-count { color: var(--ap-ink); font-family: var(--ap-display); font-size: 25px; line-height: 1; }
  .adm-pulse-bar { display: block; width: 36px; max-width: 70%; height: var(--ap-bar-h, 6px); border-radius: 7px 7px 3px 3px; background: var(--ap-bar-color, #2563eb); transform-origin: bottom; animation: ap-grow 600ms var(--ap-ease) both; }
  .adm-pulse-bar-label { color: var(--ap-muted); font-size: 9px; font-weight: 700; }
  .adm-pulse-list { display: flex; flex-direction: column; }
  .adm-pulse-user { display: flex; min-width: 0; align-items: center; gap: 10px; padding: 11px 0; border-top: 1px solid #edf2f8; }
  .adm-pulse-user:first-child { padding-top: 2px; border-top: 0; }
  .adm-pulse-avatar { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border-radius: 50%; background: linear-gradient(135deg, #1d5eab, #3187cc); color: #fff; font-family: var(--ap-display); font-size: 17px; letter-spacing: 0.04em; }
  .adm-pulse-user-info { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 3px; }
  .adm-pulse-user-name { overflow: hidden; color: var(--ap-ink); font-size: 11px; font-weight: 700; text-overflow: ellipsis; white-space: nowrap; }
  .adm-pulse-user-email { overflow: hidden; color: var(--ap-muted); font-size: 9px; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
  .adm-pulse-user-date { flex: 0 0 auto; color: var(--ap-faint); font-size: 8px; font-weight: 600; text-align: right; white-space: nowrap; }
  .adm-pulse-empty { padding: 14px 0 4px; color: var(--ap-muted); font-size: 11px; text-align: center; }
  .adm-pulse-actions { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .adm-pulse-action { display: flex; min-height: 54px; align-items: center; gap: 9px; padding: 10px; border: 1px solid #dbe7f3; border-radius: 12px; background: #f7faff; color: #2867ad; text-align: left; cursor: pointer; transition: transform 200ms var(--ap-ease), background-color 180ms ease, box-shadow 180ms ease; }
  .adm-pulse-action:hover { transform: translateY(-2px); background: #edf5ff; box-shadow: 0 8px 14px -10px rgba(18, 59, 119, 0.45); }
  .adm-pulse-action-icon { display: grid; width: 30px; height: 30px; flex: 0 0 30px; place-items: center; border-radius: 9px; background: #e4efff; }
  .adm-pulse-action-label { flex: 1; font-size: 9px; font-weight: 800; line-height: 1.25; }
  .adm-pulse-action-arrow { flex: 0 0 auto; color: #91a9c5; }
  .adm-pulse-footer-space { height: 24px; }
  .adm-pulse-page button:focus-visible { outline: 3px solid rgba(37, 99, 235, 0.45); outline-offset: 2px; }

  @keyframes ap-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes ap-drift { to { transform: translate(-36px, 30px) scale(1.12); } }
  @keyframes ap-grow { from { transform: scaleY(0); } to { transform: scaleY(1); } }
  @keyframes ap-pulse { 70% { box-shadow: 0 0 0 7px rgba(52, 211, 153, 0); } 100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); } }
  @media (max-width: 390px) {
    .adm-pulse-page { padding-right: 12px; padding-left: 12px; }
    .adm-pulse-hero { padding: 16px 16px 20px; }
    .adm-pulse-hero-top { flex-wrap: wrap; }
    .adm-pulse-live { margin-left: auto; }
    .adm-pulse-badge { gap: 5px; padding: 6px 8px; font-size: 8px; }
    .adm-pulse-stat { padding: 11px 8px 10px; }
    .adm-pulse-stat-label { font-size: 7px; }
    .adm-pulse-stat-note { font-size: 7px; }
    .adm-pulse-user { gap: 8px; }
    .adm-pulse-avatar { width: 34px; height: 34px; flex-basis: 34px; }
  }
  @media (min-width: 820px) {
    .adm-pulse-page { padding: 24px 28px 0; }
    .adm-pulse-shell { max-width: none; }
    .adm-pulse-hero { padding: 26px 30px 30px; }
    .adm-pulse-main { display: grid; grid-template-columns: 1fr 1fr; align-items: start; gap: 18px; }
    .adm-pulse-main .adm-pulse-section { min-width: 0; }
    .adm-pulse-actions { grid-template-columns: repeat(4, minmax(0, 1fr)); }
  }
  .adm-pulse-hero { padding: 14px 14px 16px; border-radius: 18px; box-shadow: 0 6px 18px rgba(10, 42, 94, 0.14); }
  .adm-pulse-hero-top { margin-bottom: 12px; }
  .adm-pulse-title { font-family: inherit; font-size: clamp(24px, 2vw, 28px); font-weight: 750; letter-spacing: -0.035em; line-height: 1.1; }
  .adm-pulse-subtitle { margin-top: 6px !important; font-size: 12.5px; }
  .adm-pulse-hero-note { margin-top: 8px; }
  @media (max-width: 760px) {
    .adm-pulse-hero { padding: 16px; }
    .adm-pulse-hero-top { margin-bottom: 10px; }
  }
  @media (max-width: 360px) { .adm-pulse-hero { padding: 14px; } }
  @media (prefers-reduced-motion: reduce) {
    .adm-pulse-page *,
    .adm-pulse-page *::before,
    .adm-pulse-page *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; animation-delay: 0ms !important; transition-duration: 0.01ms !important; }
  }
`;

function AdminPulse() {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [pendingSubjects, setPendingSubjects] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let refreshing = false;
    const syncPulse = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const results = await Promise.allSettled([getAllUsers(), getPendingSubjects(), getUserActivity(8)]);
        if (results[0].status === 'rejected') throw results[0].reason;
        if (results[1].status === 'rejected') throw results[1].reason;
        const accounts = results[0].value;
        const proposals = results[1].value;
        if (active) {
          setUsers(accounts);
          setPendingSubjects(proposals);
          setRecentActivity(results[2].status === 'fulfilled' ? results[2].value : []);
          setError(results[2].status === 'rejected' ? `Platform activity could not be loaded: ${results[2].reason?.message || String(results[2].reason)}` : '');
        }
      } catch (requestError) {
        if (active) setError(requestError.message);
      } finally {
        if (active) setLoading(false);
        refreshing = false;
      }
    };

    syncPulse();
    const intervalId = window.setInterval(syncPulse, 30000);
    window.addEventListener('focus', syncPulse);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncPulse);
    };
  }, []);

  const activeUsers = users.filter(user => user.isActive).length;
  const inactiveUsers = users.length - activeUsers;
  const roleCounts = ['Student', 'Faculty', 'Admin'].map(role => ({
    role,
    count: users.filter(user => user.role === role).length,
  }));
  const maxRoleCount = Math.max(...roleCounts.map(item => item.count), 1);
  const recentUsers = [...users]
    .sort((left, right) => new Date(right.createdAt) - new Date(left.createdAt))
    .slice(0, 5);

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <style>{ADMIN_PULSE_CSS}</style>
      <div className="adm-pulse-page">
        <div className="adm-pulse-shell">
          <header className="adm-pulse-hero">
            <div className="adm-pulse-hero-bg" aria-hidden="true">
              <span className="adm-pulse-paper" />
              <span className="adm-pulse-blob" />
              <svg className="adm-pulse-campus" viewBox="0 0 240 152" fill="none">
                <path d="M20 54 120 8l100 46z" />
                <circle cx="120" cy="36" r="8" />
                <path d="M28 64h184M28 130h184M16 141h208M6 152h228" />
                {[44, 80, 116, 152, 188].map(x => <path key={x} d={`M${x} 74v48`} />)}
              </svg>
            </div>
            <div className="adm-pulse-hero-inner">
              <div className="adm-pulse-hero-top">
                <div className="adm-pulse-hero-tools">
                  <button type="button" className="adm-pulse-back" onClick={() => navigate(-1)} aria-label="Go back">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
                  </button>
                  <span className="adm-pulse-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                    Administrator workspace
                  </span>
                </div>
                <span className="adm-pulse-live"><span className="adm-pulse-dot" />Live monitoring</span>
              </div>
              <h1 className="adm-pulse-title">System Pulse</h1>
              <p className="adm-pulse-subtitle">A live overview of accounts and platform activity</p>
              <span className="adm-pulse-hero-note">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 8v4l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" /></svg>
                Refreshes automatically every 30 seconds
              </span>
            </div>
          </header>

          {error && (
            <div role="alert" className="adm-pulse-error">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v4m0 4h.01" /></svg>
              <span>{error}</span>
            </div>
          )}

          <div className="adm-pulse-stats">
            <article className="adm-pulse-stat" style={{ '--ap-tone': '#059669', '--ap-icon-bg': '#dcf5ea', '--ap-delay': '80ms' }}>
              <div className="adm-pulse-stat-top">
                <span className="adm-pulse-stat-label">ACTIVE ACCOUNTS</span>
                <span className="adm-pulse-stat-icon" aria-hidden="true">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-3-3.87M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0m7 4a4 4 0 1 0-1-7.87" /></svg>
                </span>
              </div>
              <p className="adm-pulse-stat-value">{loading ? '—' : activeUsers.toLocaleString()}</p>
              <p className="adm-pulse-stat-note">Current user records</p>
            </article>
            <article className="adm-pulse-stat" style={{ '--ap-tone': '#d99019', '--ap-icon-bg': '#fff3d8', '--ap-delay': '140ms' }}>
              <div className="adm-pulse-stat-top">
                <span className="adm-pulse-stat-label">PENDING SUBJECTS</span>
                <span className="adm-pulse-stat-icon" aria-hidden="true">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 3h8l4 4v14H4V3z" /><path d="M8 12h8m-8 4h8m-8-8h3" /></svg>
                </span>
              </div>
              <p className="adm-pulse-stat-value">{loading ? '—' : pendingSubjects.length.toLocaleString()}</p>
              <p className="adm-pulse-stat-note">Awaiting review</p>
            </article>
            <article className="adm-pulse-stat" style={{ '--ap-tone': '#8b9bb0', '--ap-icon-bg': '#eef2f7', '--ap-delay': '200ms' }}>
              <div className="adm-pulse-stat-top">
                <span className="adm-pulse-stat-label">INACTIVE</span>
                <span className="adm-pulse-stat-icon" aria-hidden="true">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M8.5 8.5l7 7m0-7-7 7" /></svg>
                </span>
              </div>
              <p className="adm-pulse-stat-value">{loading ? '—' : inactiveUsers.toLocaleString()}</p>
              <p className="adm-pulse-stat-note">Disabled accounts</p>
            </article>
          </div>

          <div className="adm-pulse-main">
            <section className="adm-pulse-section">
              <div className="adm-pulse-section-heading">
                <span className="adm-pulse-section-icon" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18M7 14l4-4 4 4 6-7" /></svg>
                </span>
                <h2>Account distribution</h2>
              </div>
              <div className="adm-pulse-card">
                <p className="adm-pulse-card-note">Current account records by role</p>
                <div className="adm-pulse-chart" role="group" aria-label="Accounts by role">
                  {roleCounts.map((item, i) => {
                    const barHeight = Math.max(6, (item.count / maxRoleCount) * 82);
                    const colors = ['#2563eb', '#059669', '#d99019'];
                    return (
                      <div className="adm-pulse-bar-col" key={item.role}>
                        <span className="adm-pulse-bar-count">{loading ? '—' : item.count.toLocaleString()}</span>
                        <span className="adm-pulse-bar" style={{ '--ap-bar-h': `${barHeight}px`, '--ap-bar-color': colors[i] }} />
                        <span className="adm-pulse-bar-label">{item.role}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            <section className="adm-pulse-section">
              <div className="adm-pulse-section-heading">
                <span className="adm-pulse-section-icon is-green" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M5 21v-2a7 7 0 0 1 14 0v2" /></svg>
                </span>
                <h2>Recent registrations</h2>
              </div>
              <div className="adm-pulse-card">
                <p className="adm-pulse-card-note">Latest user accounts created</p>
                {loading ? (
                  <p className="adm-pulse-empty" role="status">Loading accounts...</p>
                ) : recentUsers.length === 0 ? (
                  <p className="adm-pulse-empty">No account records yet.</p>
                ) : (
                  <div className="adm-pulse-list">
                    {recentUsers.map(user => {
                      const fullName = formatDisplayName(user);
                      const initials = `${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}` || '?';
                      return (
                        <div className="adm-pulse-user" key={user.id}>
                          <span className="adm-pulse-avatar" aria-hidden="true">{initials}</span>
                          <span className="adm-pulse-user-info">
                            <span className="adm-pulse-user-name">{user.role} · {fullName || user.username || 'Unnamed account'}</span>
                            <span className="adm-pulse-user-email">{user.email}</span>
                          </span>
                          <time className="adm-pulse-user-date" dateTime={user.createdAt || undefined}>
                            {user.createdAt ? new Date(user.createdAt).toLocaleString() : 'Date unavailable'}
                          </time>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          </div>

          <section className="adm-pulse-section">
            <div className="adm-pulse-section-heading">
              <span className="adm-pulse-section-icon is-violet" aria-hidden="true">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5m4-1v5l3 2"/></svg>
              </span>
              <h2>Recent platform activity</h2>
            </div>
            <div className="adm-pulse-card">
              <p className="adm-pulse-card-note">Latest account and access events</p>
              {loading ? <p className="adm-pulse-empty" role="status">Loading activity...</p> : recentActivity.length === 0 ? <p className="adm-pulse-empty">No recent activity recorded.</p> : (
                <div className="adm-pulse-list">
                  {recentActivity.slice(0, 6).map(event => (
                    <div className="adm-pulse-user" key={event.id}>
                      <span className="adm-pulse-avatar" aria-hidden="true">{(event.actorUsername || '?').slice(0, 1).toUpperCase()}</span>
                      <span className="adm-pulse-user-info">
                        <span className="adm-pulse-user-name">{String(event.action || 'Activity').replace(/([A-Z])/g, ' $1').trim()}</span>
                        <span className="adm-pulse-user-email">{event.actorRole || 'User'} · {event.actorUsername || 'Unknown account'}{event.details ? ` · ${event.details}` : ''}</span>
                      </span>
                      <time className="adm-pulse-user-date" dateTime={event.occurredAtUtc || undefined}>{event.occurredAtUtc ? new Date(event.occurredAtUtc).toLocaleString() : 'Time unavailable'}</time>
                    </div>
                  ))}
                </div>
              )}
              <button type="button" className="adm-pulse-action" style={{ marginTop: 10 }} onClick={() => navigate('/admin/activity')}>
                <span className="adm-pulse-action-label">Open activity log</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </section>

          <section className="adm-pulse-section">
            <div className="adm-pulse-section-heading">
              <span className="adm-pulse-section-icon is-violet" aria-hidden="true">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" /><circle cx="12" cy="12" r="4" /></svg>
              </span>
              <h2>Quick actions</h2>
            </div>
            <div className="adm-pulse-card">
              <div className="adm-pulse-actions">
                {[
                  { label: 'Review pending subjects', route: '/admin/subjects' },
                  { label: 'User reports', route: '/admin/logs' },
                  { label: 'Export report', route: '/admin/logs' },
                  { label: 'Config alerts', route: '/admin/settings' },
                  { label: 'User activity', route: '/admin/activity' },
                ].map(action => (
                  <button type="button" className="adm-pulse-action" key={action.label} onClick={() => navigate(action.route)}>
                    <span className="adm-pulse-action-icon" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg>
                    </span>
                    <span className="adm-pulse-action-label">{action.label}</span>
                    <svg className="adm-pulse-action-arrow" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                  </button>
                ))}
              </div>
            </div>
          </section>
          <div className="adm-pulse-footer-space" />
        </div>
      </div>
    </PhoneShell>
  );
}

export default AdminPulse;
