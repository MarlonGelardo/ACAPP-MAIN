import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';

const TOOLS = [
  { label: 'Account Approvals', sub: 'Review verified student and faculty registrations.', route: '/admin/account-approvals', icon: 'users' },
  { label: 'User Management', sub: 'Manage accounts, identity and account status.', route: '/admin/users', icon: 'users' },
  { label: 'Roles & Permissions', sub: 'Admin, Faculty and Student access only.', route: '/admin/roles', icon: 'shield' },
  { label: 'Settings & Security', sub: 'Configure app settings and security policies.', route: '/admin/settings', icon: 'settings' },
  { label: 'Database & Backups', sub: 'Manage backup files and restore records.', route: '/admin/database', icon: 'database' },
  { label: 'User Activity', sub: 'Review successful sign-ins and account changes.', route: '/admin/activity', icon: 'activity' },
  { label: 'Logs & Reports', sub: 'Export the user directory and review registration reports.', route: '/admin/logs', icon: 'reports' },
];

const TOOL_ICONS = {
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="10" cy="7" r="4" /><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></>,
  shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1a1.7 1.7 0 0 1-2.4 2.4l-.1-.1a1.7 1.7 0 0 0-2.9 1.2v.2a1.7 1.7 0 0 1-3.4 0v-.2a1.7 1.7 0 0 0-2.9-1.2l-.1.1a1.7 1.7 0 0 1-2.4-2.4l.1-.1a1.7 1.7 0 0 0-1.2-2.9H4a1.7 1.7 0 0 1 0-3.4h.2a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a1.7 1.7 0 0 1 2.4-2.4l.1.1a1.7 1.7 0 0 0 2.9-1.2V2a1.7 1.7 0 0 1 3.4 0v.2a1.7 1.7 0 0 0 2.9 1.2l.1-.1a1.7 1.7 0 0 1 2.4 2.4l-.1.1a1.7 1.7 0 0 0 1.2 2.9h.2a1.7 1.7 0 0 1 0 3.4h-.2a1.7 1.7 0 0 0-1.2 2.9z" /></>,
  database: <><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14c0 1.7 4 3 9 3s9-1.3 9-3V5M3 12c0 1.7 4 3 9 3s9-1.3 9-3" /></>,
  activity: <><path d="M3 12h4l3-9 4 18 3-9h4" /></>,
  reports: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8m-8 4h8" /></>,
};

const ADMIN_TOOLS_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

  .adm-tools-page {
    --at-display: 'Bebas Neue', 'Oswald', Impact, sans-serif;
    --at-text: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --at-ink: #0c2347;
    --at-muted: #5b6b80;
    --at-line: #dbe7f3;
    --at-blue: #2563eb;
    --at-radius: 16px;
    --at-shadow: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03);
    --at-ease: cubic-bezier(0.16, 1, 0.3, 1);
    min-height: 100%;
    padding: 16px 16px 0;
    color: var(--at-ink);
    font-family: var(--at-text);
    background:
      radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.22), transparent 24%),
      radial-gradient(circle at 0% 40%, rgba(29, 94, 171, 0.06), transparent 28%),
      linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 40%, #edf6fa 100%);
  }
  .adm-tools-page *,
  .adm-tools-page *::before,
  .adm-tools-page *::after { box-sizing: border-box; }
  .adm-tools-page h1,
  .adm-tools-page h2,
  .adm-tools-page p { margin: 0; }
  .adm-tools-page button { font-family: inherit; }
  .adm-tools-shell { max-width: none; margin: 0 auto; }

  .adm-tools-hero {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    margin-bottom: 20px;
    padding: 18px 20px 22px;
    border-radius: 24px;
    background: linear-gradient(128deg, #081f48 0%, #123b77 38%, #1d5eab 70%, #2f86cd 100%);
    box-shadow: 0 22px 40px -16px rgba(10, 42, 94, 0.6);
    color: #fff;
    animation: tools-rise 650ms var(--at-ease) both;
  }
  .adm-tools-hero-bg { position: absolute; inset: 0; z-index: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
  .adm-tools-paper {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, transparent 42px, rgba(255, 255, 255, 0.1) 42px, rgba(255, 255, 255, 0.1) 43px, transparent 43px),
      repeating-linear-gradient(180deg, transparent 0, transparent 29px, rgba(255, 255, 255, 0.06) 29px, rgba(255, 255, 255, 0.06) 30px);
    -webkit-mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 52%, transparent 100%);
    mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 52%, transparent 100%);
  }
  .adm-tools-blob { position: absolute; top: -70px; right: -40px; width: 220px; height: 220px; border-radius: 50%; background: rgba(116, 188, 255, 0.5); filter: blur(36px); animation: tools-drift 14s ease-in-out infinite alternate; }
  .adm-tools-campus { position: absolute; right: 12px; bottom: -3px; width: min(230px, 52%); height: auto; opacity: 0.18; }
  .adm-tools-campus path,
  .adm-tools-campus circle { stroke: #fff; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
  .adm-tools-hero-inner { position: relative; z-index: 1; }
  .adm-tools-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 24px; }
  .adm-tools-hero-tools { display: flex; align-items: center; gap: 9px; }
  .adm-tools-back { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border: 1px solid rgba(255, 255, 255, 0.24); border-radius: 12px; background: rgba(255, 255, 255, 0.13); color: #fff; cursor: pointer; transition: background-color 180ms ease, transform 180ms var(--at-ease); }
  .adm-tools-back:hover { transform: translateY(-2px); background: rgba(255, 255, 255, 0.24); }
  .adm-tools-badge,
  .adm-tools-live { display: inline-flex; min-height: 32px; align-items: center; gap: 7px; padding: 6px 11px; border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 999px; background: rgba(255, 255, 255, 0.12); color: #d4e8ff; font-size: 9px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
  .adm-tools-badge svg { color: #f2b544; }
  .adm-tools-live { color: #fff; letter-spacing: 0; text-transform: none; }
  .adm-tools-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; animation: tools-pulse 2s infinite; }
  .adm-tools-title { color: #fff; font-family: var(--at-display); font-size: clamp(44px, 12vw, 72px); font-weight: 400; letter-spacing: 0.025em; line-height: 0.92; }
  .adm-tools-subtitle { margin-top: 10px !important; color: rgba(255, 255, 255, 0.8); font-size: 12px; font-weight: 500; }
  .adm-tools-hero-note { display: inline-flex; align-items: center; gap: 7px; margin-top: 17px; color: rgba(255, 255, 255, 0.82); font-size: 10px; font-weight: 600; }

  .adm-tools-section-heading { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
  .adm-tools-section-icon { display: grid; width: 36px; height: 36px; flex: 0 0 36px; place-items: center; border-radius: 12px; background: #e4efff; color: #2563eb; }
  .adm-tools-section-heading h2 { color: var(--at-ink); font-family: var(--at-display); font-size: 25px; font-weight: 400; letter-spacing: 0.04em; line-height: 1; }
  .adm-tools-grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .adm-tools-card { display: flex; min-width: 0; min-height: 92px; align-items: center; gap: 12px; padding: 14px; border: 1px solid var(--at-line); border-radius: 15px; background: rgba(255, 255, 255, 0.96); box-shadow: var(--at-shadow); color: inherit; text-align: left; cursor: pointer; animation: tools-rise 500ms var(--at-ease) both; animation-delay: var(--tool-delay, 0ms); transition: transform 220ms var(--at-ease), border-color 180ms ease, box-shadow 180ms ease, background-color 180ms ease; }
  .adm-tools-card:hover { transform: translateY(-3px); border-color: #b7cde8; background: #fff; box-shadow: 0 12px 22px -14px rgba(15, 35, 71, 0.3); }
  .adm-tools-card:active { transform: scale(0.985); }
  .adm-tools-card-icon { display: grid; width: 44px; height: 44px; flex: 0 0 44px; place-items: center; border-radius: 13px; background: #e4efff; color: #2563eb; transition: transform 240ms var(--at-ease), background-color 180ms ease; }
  .adm-tools-card:hover .adm-tools-card-icon { transform: rotate(-5deg) scale(1.05); }
  .adm-tools-card.is-shield .adm-tools-card-icon { background: #efeaff; color: #7c3aed; }
  .adm-tools-card.is-settings .adm-tools-card-icon { background: #fff3d8; color: #b7791f; }
  .adm-tools-card.is-database .adm-tools-card-icon { background: #dcf5ea; color: #059669; }
  .adm-tools-card.is-activity .adm-tools-card-icon { background: #e0f2fe; color: #0284c7; }
  .adm-tools-card.is-reports .adm-tools-card-icon { background: #ffe8ec; color: #e11d48; }
  .adm-tools-card-copy { min-width: 0; flex: 1; }
  .adm-tools-card-title { color: var(--at-ink); font-size: 11px; font-weight: 800; line-height: 1.4; }
  .adm-tools-card-subtitle { margin-top: 4px !important; color: var(--at-muted); font-size: 9px; font-weight: 500; line-height: 1.45; }
  .adm-tools-card-arrow { flex: 0 0 auto; color: #9aacc2; transition: transform 220ms var(--at-ease), color 180ms ease; }
  .adm-tools-card:hover .adm-tools-card-arrow { transform: translateX(3px); color: var(--at-blue); }
  .adm-tools-return { display: flex; width: 100%; min-height: 44px; align-items: center; justify-content: center; gap: 8px; margin-top: 16px; border: 1px solid #dbe7f3; border-radius: 12px; background: rgba(255, 255, 255, 0.75); color: #2867ad; font-size: 10px; font-weight: 800; cursor: pointer; transition: border-color 180ms ease, background-color 180ms ease, transform 180ms var(--at-ease); }
  .adm-tools-return:hover { transform: translateY(-1px); border-color: #aac6e7; background: #fff; }
  .adm-tools-footer-space { height: 24px; }
  .adm-tools-page button:focus-visible { outline: 3px solid rgba(37, 99, 235, 0.45); outline-offset: 2px; }
  @keyframes tools-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes tools-drift { to { transform: translate(-36px, 30px) scale(1.12); } }
  @keyframes tools-pulse { 70% { box-shadow: 0 0 0 7px rgba(52, 211, 153, 0); } 100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); } }
  @media (max-width: 390px) {
    .adm-tools-page { padding-right: 13px; padding-left: 13px; }
    .adm-tools-hero { padding: 16px 16px 20px; }
    .adm-tools-hero-top { flex-wrap: wrap; }
    .adm-tools-live { margin-left: auto; }
    .adm-tools-badge { gap: 5px; padding: 6px 8px; font-size: 8px; }
    .adm-tools-card { min-height: 84px; padding: 12px; }
    .adm-tools-card-icon { width: 40px; height: 40px; flex-basis: 40px; }
  }
  @media (min-width: 640px) {
    .adm-tools-page { padding: 20px 24px 0; }
    .adm-tools-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  }
  @media (min-width: 1000px) {
    .adm-tools-page { padding: 28px 32px 0; }
    .adm-tools-shell { max-width: none; }
    .adm-tools-hero { padding: 26px 30px 30px; }
    .adm-tools-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  }
  @media (prefers-reduced-motion: reduce) {
    .adm-tools-page *,
    .adm-tools-page *::before,
    .adm-tools-page *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; animation-delay: 0ms !important; transition-duration: 0.01ms !important; }
  }
`;

function AdminTools() {
  const navigate = useNavigate();

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <style>{ADMIN_TOOLS_CSS}</style>
      <div className="adm-tools-page">
        <div className="adm-tools-shell">
          <header className="adm-tools-hero">
            <div className="adm-tools-hero-bg" aria-hidden="true">
              <span className="adm-tools-paper" />
              <span className="adm-tools-blob" />
              <svg className="adm-tools-campus" viewBox="0 0 240 152" fill="none">
                <path d="M20 54 120 8l100 46z" />
                <circle cx="120" cy="36" r="8" />
                <path d="M28 64h184M28 130h184M16 141h208M6 152h228" />
                {[44, 80, 116, 152, 188].map(x => <path key={x} d={`M${x} 74v48`} />)}
              </svg>
            </div>
            <div className="adm-tools-hero-inner">
              <div className="adm-tools-hero-top">
                <div className="adm-tools-hero-tools">
                  <button type="button" className="adm-tools-back" onClick={() => navigate(-1)} aria-label="Go back">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
                  </button>
                  <span className="adm-tools-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                    Administrator workspace
                  </span>
                </div>
                <span className="adm-tools-live"><span className="adm-tools-live-dot" />System tools</span>
              </div>
              <h1 className="adm-tools-title">Administration Tools</h1>
              <p className="adm-tools-subtitle">Manage accounts, platform settings and system activity</p>
              <span className="adm-tools-hero-note">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" /></svg>
                {TOOLS.length} shortcuts for administrator tasks
              </span>
            </div>
          </header>

          <section aria-labelledby="admin-tools-heading">
            <div className="adm-tools-section-heading">
              <span className="adm-tools-section-icon" aria-hidden="true">
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.6 5.6l2.1 2.1m8.6 8.6 2.1 2.1m0-12.8-2.1 2.1m-8.6 8.6-2.1 2.1" /><circle cx="12" cy="12" r="4" /></svg>
              </span>
              <h2 id="admin-tools-heading">System tools</h2>
            </div>
            <div className="adm-tools-grid">
              {TOOLS.map((tool, index) => (
                <button
                  type="button"
                  key={tool.route}
                  className={`adm-tools-card is-${tool.icon}`}
                  style={{ '--tool-delay': `${index * 55}ms` }}
                  onClick={() => navigate(tool.route)}
                >
                  <span className="adm-tools-card-icon" aria-hidden="true">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{TOOL_ICONS[tool.icon]}</svg>
                  </span>
                  <span className="adm-tools-card-copy">
                    <span className="adm-tools-card-title">{tool.label}</span>
                    <span className="adm-tools-card-subtitle">{tool.sub}</span>
                  </span>
                  <svg className="adm-tools-card-arrow" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
                </button>
              ))}
            </div>
          </section>

          <button type="button" className="adm-tools-return" onClick={() => navigate(-1)}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
            Return to Admin Overview
          </button>
          <div className="adm-tools-footer-space" />
        </div>
      </div>
    </PhoneShell>
  );
}

export default AdminTools;
