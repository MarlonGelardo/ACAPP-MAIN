import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { getAllUsers } from '../../services/authService';

const capabilities = [
  { role: 'Admin',   desc: 'Admin: system accounts, approvals, and community membership review.' },
  { role: 'Faculty', desc: 'Faculty: classes, rosters, grades, schedules, materials, and announcements.' },
  { role: 'Student', desc: 'Student: own learning and membership requests.' },
];

const configs = [
  { role: 'Admin', label: 'System Admin', auth: 'Auth: High', authColor: '#dc2626', authBg: '#fef2f2' },
  { role: 'Faculty', label: 'Faculty Instructor', auth: 'Auth: Medium', authColor: '#ea580c', authBg: '#fff7ed' },
  { role: 'Student', label: 'University Student', auth: 'Auth: Low', authColor: '#6b7280', authBg: '#f3f4f6' },
];

const ADMIN_ROLES_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

  .adm-roles-page {
    --ar-display: 'Bebas Neue', 'Oswald', Impact, sans-serif;
    --ar-text: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --ar-ink: #0c2347;
    --ar-muted: #5b6b80;
    --ar-faint: #94a3b8;
    --ar-line: #dbe7f3;
    --ar-blue: #2563eb;
    --ar-surface: #fff;
    --ar-radius: 16px;
    --ar-shadow: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03);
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
  .adm-roles-page *,
  .adm-roles-page *::before,
  .adm-roles-page *::after { box-sizing: border-box; }
  .adm-roles-page h1,
  .adm-roles-page h2,
  .adm-roles-page h3,
  .adm-roles-page p { margin: 0; }
  .adm-roles-page button { font-family: inherit; }
  .adm-roles-shell { max-width: 1180px; margin: 0 auto; }

  .adm-roles-hero {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    margin-bottom: 20px;
    padding: 18px 20px 22px;
    border-radius: 24px;
    background: linear-gradient(128deg, #081f48 0%, #123b77 38%, #1d5eab 70%, #2f86cd 100%);
    box-shadow: 0 22px 40px -16px rgba(10, 42, 94, 0.6);
    color: #fff;
    animation: roles-rise 650ms var(--ar-ease) both;
  }
  .adm-roles-hero-bg { position: absolute; inset: 0; z-index: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
  .adm-roles-paper {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, transparent 42px, rgba(255, 255, 255, 0.1) 42px, rgba(255, 255, 255, 0.1) 43px, transparent 43px),
      repeating-linear-gradient(180deg, transparent 0, transparent 29px, rgba(255, 255, 255, 0.06) 29px, rgba(255, 255, 255, 0.06) 30px);
    -webkit-mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 52%, transparent 100%);
    mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 52%, transparent 100%);
  }
  .adm-roles-blob { position: absolute; top: -70px; right: -40px; width: 220px; height: 220px; border-radius: 50%; background: rgba(116, 188, 255, 0.5); filter: blur(36px); animation: roles-drift 14s ease-in-out infinite alternate; }
  .adm-roles-campus { position: absolute; right: 12px; bottom: -3px; width: min(230px, 52%); height: auto; opacity: 0.18; }
  .adm-roles-campus path,
  .adm-roles-campus circle { stroke: #fff; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
  .adm-roles-hero-inner { position: relative; z-index: 1; }
  .adm-roles-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 24px; }
  .adm-roles-hero-tools { display: flex; align-items: center; gap: 9px; }
  .adm-roles-back { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border: 1px solid rgba(255, 255, 255, 0.24); border-radius: 12px; background: rgba(255, 255, 255, 0.13); color: #fff; cursor: pointer; transition: background-color 180ms ease, transform 180ms var(--ar-ease); }
  .adm-roles-back:hover { transform: translateY(-2px); background: rgba(255, 255, 255, 0.24); }
  .adm-roles-badge,
  .adm-roles-live { display: inline-flex; min-height: 32px; align-items: center; gap: 7px; padding: 6px 11px; border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 999px; background: rgba(255, 255, 255, 0.12); color: #d4e8ff; font-size: 9px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
  .adm-roles-badge svg { color: #f2b544; }
  .adm-roles-live { color: #fff; letter-spacing: 0; text-transform: none; }
  .adm-roles-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; animation: roles-pulse 2s infinite; }
  .adm-roles-title { color: #fff; font-family: var(--ar-display); font-size: clamp(42px, 11vw, 68px); font-weight: 400; letter-spacing: 0.025em; line-height: 0.92; }
  .adm-roles-subtitle { margin-top: 10px !important; color: rgba(255, 255, 255, 0.8); font-size: 12px; font-weight: 500; }
  .adm-roles-hero-note { display: inline-flex; align-items: center; gap: 7px; margin-top: 17px; color: rgba(255, 255, 255, 0.82); font-size: 10px; font-weight: 600; }

  .adm-roles-error { display: flex; align-items: flex-start; gap: 10px; margin: 0 0 16px; padding: 12px 14px; border: 1px solid #fecaca; border-left: 4px solid #dc2626; border-radius: 14px; background: #fef2f2; color: #991b1b; font-size: 12px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
  .adm-roles-error svg { flex: 0 0 auto; }
  .adm-roles-section { margin-bottom: 20px; animation: roles-rise 550ms var(--ar-ease) both; }
  .adm-roles-section:nth-of-type(2) { animation-delay: 100ms; }
  .adm-roles-section-heading { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
  .adm-roles-section-icon { display: grid; width: 36px; height: 36px; flex: 0 0 36px; place-items: center; border-radius: 12px; background: #e4efff; color: #2563eb; }
  .adm-roles-section-icon.is-violet { background: #efeaff; color: #7c3aed; }
  .adm-roles-section-heading h2 { color: var(--ar-ink); font-family: var(--ar-display); font-size: 25px; font-weight: 400; letter-spacing: 0.04em; line-height: 1; }
  .adm-roles-card { padding: 15px 14px; border: 1px solid var(--ar-line); border-radius: var(--ar-radius); background: rgba(255, 255, 255, 0.96); box-shadow: var(--ar-shadow); }
  .adm-roles-intro { display: flex; align-items: center; gap: 11px; margin-bottom: 16px; padding: 13px; border: 1px solid #d6e6fb; border-radius: 13px; background: linear-gradient(110deg, #f1f7ff, #f8fbff); }
  .adm-roles-intro-icon { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border-radius: 11px; background: #e4efff; color: #2563eb; }
  .adm-roles-intro strong { display: block; color: var(--ar-ink); font-size: 11px; font-weight: 800; }
  .adm-roles-intro p { margin-top: 3px !important; color: var(--ar-muted); font-size: 10px; line-height: 1.45; }
  .adm-roles-label { margin: 0 0 8px !important; color: #718198; font-size: 9px; font-weight: 800; letter-spacing: 0.09em; }
  .adm-roles-capabilities { display: grid; gap: 8px; }
  .adm-roles-capability { display: flex; align-items: flex-start; gap: 10px; padding: 11px; border: 1px solid #e6edf6; border-radius: 12px; background: #fbfdff; transition: transform 180ms var(--ar-ease), border-color 180ms ease, background-color 180ms ease; }
  .adm-roles-capability:hover { transform: translateY(-1px); border-color: #c8d9ef; background: #f6faff; }
  .adm-roles-capability-icon { display: grid; width: 34px; height: 34px; flex: 0 0 34px; place-items: center; border-radius: 10px; background: #e4efff; color: #2563eb; }
  .adm-roles-capability.is-faculty .adm-roles-capability-icon { background: #dcf5ea; color: #059669; }
  .adm-roles-capability.is-student .adm-roles-capability-icon { background: #fff3d8; color: #b7791f; }
  .adm-roles-capability h3 { margin-bottom: 3px !important; color: var(--ar-ink); font-size: 11px; font-weight: 800; }
  .adm-roles-capability p { color: var(--ar-muted); font-size: 10px; font-weight: 500; line-height: 1.5; }
  .adm-roles-config { display: flex; align-items: center; gap: 11px; padding: 12px 0; border-top: 1px solid #edf2f8; }
  .adm-roles-config:first-child { padding-top: 2px; border-top: 0; }
  .adm-roles-config-icon { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border-radius: 11px; background: #e4efff; color: #2563eb; }
  .adm-roles-config.is-faculty .adm-roles-config-icon { background: #dcf5ea; color: #059669; }
  .adm-roles-config.is-student .adm-roles-config-icon { background: #fff3d8; color: #b7791f; }
  .adm-roles-config-info { min-width: 0; flex: 1; }
  .adm-roles-config-label { color: var(--ar-ink); font-size: 11px; font-weight: 800; }
  .adm-roles-config-count { margin-top: 3px !important; color: var(--ar-muted); font-size: 9px; font-weight: 500; }
  .adm-roles-auth { flex: 0 0 auto; padding: 5px 8px; border: 1px solid color-mix(in srgb, var(--auth-color), white 78%); border-radius: 999px; background: var(--auth-bg); color: var(--auth-color); font-size: 8px; font-weight: 800; letter-spacing: 0.03em; white-space: nowrap; }
  .adm-roles-profile-link { display: flex; width: 100%; min-height: 44px; align-items: center; justify-content: center; gap: 9px; margin-top: 14px; border: 0; border-radius: 12px; background: linear-gradient(118deg, #123b77, #1d5eab); box-shadow: 0 8px 18px -8px rgba(18, 59, 119, 0.55); color: #fff; font-size: 11px; font-weight: 800; cursor: pointer; transition: transform 180ms var(--ar-ease), filter 180ms ease; }
  .adm-roles-profile-link:hover { transform: translateY(-2px); filter: brightness(1.08); }
  .adm-roles-footer-space { height: 24px; }
  .adm-roles-page button:focus-visible { outline: 3px solid rgba(37, 99, 235, 0.45); outline-offset: 2px; }
  @keyframes roles-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes roles-drift { to { transform: translate(-36px, 30px) scale(1.12); } }
  @keyframes roles-pulse { 70% { box-shadow: 0 0 0 7px rgba(52, 211, 153, 0); } 100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); } }
  @media (max-width: 390px) {
    .adm-roles-page { padding-right: 13px; padding-left: 13px; }
    .adm-roles-hero { padding: 16px 16px 20px; }
    .adm-roles-hero-top { flex-wrap: wrap; }
    .adm-roles-live { margin-left: auto; }
    .adm-roles-badge { gap: 5px; padding: 6px 8px; font-size: 8px; }
    .adm-roles-config { gap: 8px; }
    .adm-roles-config-icon { width: 34px; height: 34px; flex-basis: 34px; }
    .adm-roles-auth { padding: 5px 6px; font-size: 7px; }
  }
  @media (min-width: 820px) {
    .adm-roles-page { padding: 24px 28px 0; }
    .adm-roles-shell { max-width: 960px; }
    .adm-roles-hero { padding: 26px 30px 30px; }
    .adm-roles-layout { display: grid; grid-template-columns: 1.1fr 0.9fr; align-items: start; gap: 18px; }
  }
  @media (prefers-reduced-motion: reduce) {
    .adm-roles-page *,
    .adm-roles-page *::before,
    .adm-roles-page *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; animation-delay: 0ms !important; transition-duration: 0.01ms !important; }
  }
`;

function AdminRolesPermissions() {
  const navigate = useNavigate();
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

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <style>{ADMIN_ROLES_CSS}</style>
      <div className="adm-roles-page">
        <div className="adm-roles-shell">
          <header className="adm-roles-hero">
            <div className="adm-roles-hero-bg" aria-hidden="true">
              <span className="adm-roles-paper" />
              <span className="adm-roles-blob" />
              <svg className="adm-roles-campus" viewBox="0 0 240 152" fill="none">
                <path d="M20 54 120 8l100 46z" />
                <circle cx="120" cy="36" r="8" />
                <path d="M28 64h184M28 130h184M16 141h208M6 152h228" />
                {[44, 80, 116, 152, 188].map(x => <path key={x} d={`M${x} 74v48`} />)}
              </svg>
            </div>
            <div className="adm-roles-hero-inner">
              <div className="adm-roles-hero-top">
                <div className="adm-roles-hero-tools">
                  <button type="button" className="adm-roles-back" onClick={() => navigate(-1)} aria-label="Go back">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
                  </button>
                  <span className="adm-roles-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                    Administrator workspace
                  </span>
                </div>
                <span className="adm-roles-live"><span className="adm-roles-live-dot" />Live role data</span>
              </div>
              <h1 className="adm-roles-title">Roles &amp; Permissions</h1>
              <p className="adm-roles-subtitle">Define role capabilities and manage platform access</p>
              <span className="adm-roles-hero-note">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                Three built-in roles · no custom role creation
              </span>
            </div>
          </header>

          {error && (
            <div role="alert" className="adm-roles-error">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 8v4m0 4h.01" /></svg>
              <span>{error}</span>
            </div>
          )}

          <div className="adm-roles-layout">
            <section className="adm-roles-section">
              <div className="adm-roles-section-heading">
                <span className="adm-roles-section-icon" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="m9 12 2 2 4-4" /></svg>
                </span>
                <h2>Role access model</h2>
              </div>
              <div className="adm-roles-card">
                <div className="adm-roles-intro">
                  <span className="adm-roles-intro-icon" aria-hidden="true">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
                  </span>
                  <div>
                    <strong>Fixed three-role access model</strong>
                    <p>Admin, Faculty, and Student roles only. Custom role creation is disabled.</p>
                  </div>
                </div>
                <p className="adm-roles-label">ROLE CAPABILITIES</p>
                <div className="adm-roles-capabilities">
                  {capabilities.map(capability => (
                    <article className={`adm-roles-capability is-${capability.role.toLowerCase()}`} key={capability.role}>
                      <span className="adm-roles-capability-icon" aria-hidden="true">
                        {capability.role.charAt(0)}
                      </span>
                      <div>
                        <h3>{capability.role}</h3>
                        <p>{capability.desc.slice(capability.desc.indexOf(':') + 1).trim()}</p>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            </section>

            <section className="adm-roles-section">
              <div className="adm-roles-section-heading">
                <span className="adm-roles-section-icon is-violet" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-3-3.87M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0m7 4a4 4 0 1 0-1-7.87" /></svg>
                </span>
                <h2>Active configurations</h2>
              </div>
              <div className="adm-roles-card">
                {configs.map(config => (
                  <div className={`adm-roles-config is-${config.role.toLowerCase()}`} key={config.role}>
                    <span className="adm-roles-config-icon" aria-hidden="true">{config.role.charAt(0)}</span>
                    <div className="adm-roles-config-info">
                      <p className="adm-roles-config-label">{config.label}</p>
                      <p className="adm-roles-config-count">
                        {loading ? 'Loading account count...' : `Active accounts: ${users.filter(user => user.role === config.role && user.isActive).length.toLocaleString()}`}
                      </p>
                    </div>
                    <span className="adm-roles-auth" style={{ '--auth-color': config.authColor, '--auth-bg': config.authBg }}>{config.auth}</span>
                  </div>
                ))}
                <button type="button" className="adm-roles-profile-link" onClick={() => navigate('/admin/profile')}>
                  Check Admin Profile
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" /></svg>
                </button>
              </div>
            </section>
          </div>
          <div className="adm-roles-footer-space" />
        </div>
      </div>
    </PhoneShell>
  );
}

export default AdminRolesPermissions;
