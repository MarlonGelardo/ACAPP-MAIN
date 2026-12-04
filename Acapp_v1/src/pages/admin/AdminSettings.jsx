import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import { useConfirm } from '../../components/useConfirm';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { getGmailAuthorizationUrl, getGmailSenderStatus } from '../../services/gmailOAuthService';

const ADMIN_SETTINGS_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

  .adm-settings-page {
    --as-display: 'Bebas Neue', 'Oswald', Impact, sans-serif;
    --as-text: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --as-ink: #0c2347;
    --as-muted: #5b6b80;
    --as-faint: #94a3b8;
    --as-line: #dbe7f3;
    --as-blue: #2563eb;
    --as-surface: #fff;
    --as-radius: 16px;
    --as-shadow: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03);
    --as-ease: cubic-bezier(0.16, 1, 0.3, 1);
    min-height: 100%;
    padding: 16px 16px 0;
    color: var(--as-ink);
    font-family: var(--as-text);
    background:
      radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.22), transparent 24%),
      radial-gradient(circle at 0% 40%, rgba(29, 94, 171, 0.06), transparent 28%),
      linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 40%, #edf6fa 100%);
  }
  .adm-settings-page *,
  .adm-settings-page *::before,
  .adm-settings-page *::after { box-sizing: border-box; }
  .adm-settings-page h1,
  .adm-settings-page h2,
  .adm-settings-page p { margin: 0; }
  .adm-settings-page button,
  .adm-settings-page input,
  .adm-settings-page select { font-family: inherit; }
  .adm-settings-shell { max-width: 1180px; margin: 0 auto; }

  .adm-settings-hero {
    position: relative;
    isolation: isolate;
    overflow: hidden;
    margin-bottom: 20px;
    padding: 18px 20px 22px;
    border-radius: 24px;
    background: linear-gradient(128deg, #081f48 0%, #123b77 38%, #1d5eab 70%, #2f86cd 100%);
    box-shadow: 0 22px 40px -16px rgba(10, 42, 94, 0.6);
    color: #fff;
    animation: settings-rise 650ms var(--as-ease) both;
  }
  .adm-settings-hero-bg { position: absolute; inset: 0; z-index: 0; overflow: hidden; border-radius: inherit; pointer-events: none; }
  .adm-settings-paper {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, transparent 42px, rgba(255, 255, 255, 0.1) 42px, rgba(255, 255, 255, 0.1) 43px, transparent 43px),
      repeating-linear-gradient(180deg, transparent 0, transparent 29px, rgba(255, 255, 255, 0.06) 29px, rgba(255, 255, 255, 0.06) 30px);
    -webkit-mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 52%, transparent 100%);
    mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.5) 52%, transparent 100%);
  }
  .adm-settings-blob { position: absolute; top: -70px; right: -40px; width: 220px; height: 220px; border-radius: 50%; background: rgba(116, 188, 255, 0.5); filter: blur(36px); animation: settings-drift 14s ease-in-out infinite alternate; }
  .adm-settings-campus { position: absolute; right: 12px; bottom: -3px; width: min(230px, 52%); height: auto; opacity: 0.18; }
  .adm-settings-campus path,
  .adm-settings-campus circle { stroke: #fff; stroke-width: 2.2; stroke-linecap: round; stroke-linejoin: round; }
  .adm-settings-hero-inner { position: relative; z-index: 1; }
  .adm-settings-hero-top { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 24px; }
  .adm-settings-hero-tools { display: flex; align-items: center; gap: 9px; }
  .adm-settings-back { display: grid; width: 38px; height: 38px; flex: 0 0 38px; place-items: center; border: 1px solid rgba(255, 255, 255, 0.24); border-radius: 12px; background: rgba(255, 255, 255, 0.13); color: #fff; cursor: pointer; transition: background-color 180ms ease, transform 180ms var(--as-ease); }
  .adm-settings-back:hover { transform: translateY(-2px); background: rgba(255, 255, 255, 0.24); }
  .adm-settings-badge,
  .adm-settings-live { display: inline-flex; min-height: 32px; align-items: center; gap: 7px; padding: 6px 11px; border: 1px solid rgba(255, 255, 255, 0.22); border-radius: 999px; background: rgba(255, 255, 255, 0.12); color: #d4e8ff; font-size: 9px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; white-space: nowrap; }
  .adm-settings-badge svg { color: #f2b544; }
  .adm-settings-live { color: #fff; letter-spacing: 0; text-transform: none; }
  .adm-settings-live-dot { width: 7px; height: 7px; border-radius: 50%; background: #34d399; animation: settings-pulse 2s infinite; }
  .adm-settings-title { color: #fff; font-family: var(--as-display); font-size: clamp(42px, 11vw, 68px); font-weight: 400; letter-spacing: 0.025em; line-height: 0.92; }
  .adm-settings-subtitle { margin-top: 10px !important; color: rgba(255, 255, 255, 0.8); font-size: 12px; font-weight: 500; }
  .adm-settings-hero-note { display: inline-flex; align-items: center; gap: 7px; margin-top: 17px; color: rgba(255, 255, 255, 0.82); font-size: 10px; font-weight: 600; }

  .adm-settings-grid { display: grid; gap: 18px; }
  .adm-settings-section { min-width: 0; margin-bottom: 2px; animation: settings-rise 550ms var(--as-ease) both; }
  .adm-settings-section:nth-child(2) { animation-delay: 80ms; }
  .adm-settings-section-heading { display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
  .adm-settings-section-icon { display: grid; width: 36px; height: 36px; flex: 0 0 36px; place-items: center; border-radius: 12px; background: #e4efff; color: #2563eb; }
  .adm-settings-section-icon.is-green { background: #dcf5ea; color: #059669; }
  .adm-settings-section-icon.is-violet { background: #efeaff; color: #7c3aed; }
  .adm-settings-section-heading h2 { color: var(--as-ink); font-family: var(--as-display); font-size: 25px; font-weight: 400; letter-spacing: 0.04em; line-height: 1; }
  .adm-settings-card { padding: 15px 14px; border: 1px solid var(--as-line); border-radius: var(--as-radius); background: rgba(255, 255, 255, 0.96); box-shadow: var(--as-shadow); }
  .adm-settings-field { display: block; margin-bottom: 13px; }
  .adm-settings-field-label { display: block; margin: 0 0 7px !important; color: #718198; font-size: 9px; font-weight: 800; letter-spacing: 0.09em; }
  .adm-settings-input,
  .adm-settings-select { width: 100%; min-height: 44px; padding: 10px 12px; border: 1px solid #dce6f1; border-radius: 12px; outline: none; background: #fbfdff; color: #193451; font-size: 12px; font-weight: 600; transition: border-color 150ms ease, box-shadow 150ms ease, background-color 150ms ease; }
  .adm-settings-input::placeholder { color: #a0aec0; font-weight: 500; }
  .adm-settings-input:focus,
  .adm-settings-select:focus { border-color: #74a8f5; background: #fff; box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.13); }
  .adm-settings-select { cursor: pointer; }
  .adm-settings-save { display: flex; width: 100%; min-height: 45px; align-items: center; justify-content: center; gap: 8px; margin-top: 3px; border: 0; border-radius: 12px; background: linear-gradient(118deg, #123b77, #2563eb); box-shadow: 0 8px 18px -8px rgba(29, 94, 171, 0.55); color: #fff; font-size: 11px; font-weight: 800; cursor: pointer; transition: transform 180ms var(--as-ease), box-shadow 180ms ease, filter 180ms ease; }
  .adm-settings-save:hover { transform: translateY(-2px); box-shadow: 0 12px 22px -8px rgba(29, 94, 171, 0.62); filter: brightness(1.08); }
  .adm-settings-save.is-saved { background: linear-gradient(118deg, #047857, #10b981); }
  .adm-settings-toggle-row { display: flex; align-items: center; gap: 12px; padding: 12px 0; border-top: 1px solid #edf2f8; }
  .adm-settings-toggle-row:first-child { padding-top: 2px; border-top: 0; }
  .adm-settings-toggle-copy { min-width: 0; flex: 1; }
  .adm-settings-toggle-label { color: var(--as-ink); font-size: 11px; font-weight: 700; line-height: 1.4; }
  .adm-settings-toggle-note { margin-top: 3px !important; color: var(--as-muted); font-size: 9px; font-weight: 500; line-height: 1.45; }
  .adm-settings-toggle { position: relative; width: 48px; height: 28px; flex: 0 0 48px; padding: 0; border: 0; border-radius: 999px; background: #cbd7e5; cursor: pointer; transition: background-color 200ms ease, box-shadow 200ms ease; }
  .adm-settings-toggle.is-on { background: #2563eb; }
  .adm-settings-toggle-thumb { position: absolute; top: 3px; left: 3px; width: 22px; height: 22px; border-radius: 50%; background: #fff; box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2); transition: transform 220ms var(--as-ease); }
  .adm-settings-toggle.is-on .adm-settings-toggle-thumb { transform: translateX(20px); }
  .adm-settings-lockout { margin-top: 6px; padding-top: 13px; border-top: 1px solid #edf2f8; }
  .adm-settings-feedback { margin: 0 0 10px !important; padding: 10px 12px; border: 1px solid #fecaca; border-left: 4px solid #dc2626; border-radius: 11px; background: #fef2f2; color: #991b1b; font-size: 10px; font-weight: 600; line-height: 1.5; overflow-wrap: anywhere; }
  .adm-settings-feedback.is-notice { border-color: #bbf7d0; border-left-color: #16a34a; background: #f0fdf4; color: #166534; }
  .adm-settings-gmail-status { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 13px; padding: 12px; border: 1px solid #e6edf6; border-radius: 12px; background: #f8fbff; }
  .adm-settings-gmail-mark { display: grid; width: 36px; height: 36px; flex: 0 0 36px; place-items: center; border-radius: 11px; background: #fff0ef; color: #d14336; }
  .adm-settings-gmail-copy { min-width: 0; flex: 1; }
  .adm-settings-gmail-copy strong { display: block; color: var(--as-ink); font-size: 11px; font-weight: 800; }
  .adm-settings-gmail-copy p { margin-top: 4px !important; color: var(--as-muted); font-size: 10px; line-height: 1.5; overflow-wrap: anywhere; }
  .adm-settings-status-pill { flex: 0 0 auto; padding: 4px 7px; border-radius: 999px; background: #eef2f7; color: #64748b; font-size: 8px; font-weight: 800; white-space: nowrap; }
  .adm-settings-status-pill.is-connected { background: #dcf5ea; color: #047857; }
  .adm-settings-gmail-hint { margin: 0 0 12px !important; color: var(--as-muted); font-size: 10px; line-height: 1.5; }
  .adm-settings-gmail-button { display: flex; width: 100%; min-height: 44px; align-items: center; justify-content: center; gap: 8px; border: 1px solid #dbe7f3; border-radius: 12px; background: #f7faff; color: #2867ad; font-size: 11px; font-weight: 800; cursor: pointer; transition: background-color 180ms ease, border-color 180ms ease, transform 180ms var(--as-ease); }
  .adm-settings-gmail-button:not(:disabled):hover { transform: translateY(-1px); border-color: #aac6e7; background: #edf5ff; }
  .adm-settings-gmail-button:disabled { opacity: 0.55; cursor: not-allowed; }
  .adm-settings-footer-space { height: 24px; }
  .adm-settings-page button:focus-visible { outline: 3px solid rgba(37, 99, 235, 0.45); outline-offset: 2px; }
  @keyframes settings-rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes settings-drift { to { transform: translate(-36px, 30px) scale(1.12); } }
  @keyframes settings-pulse { 70% { box-shadow: 0 0 0 7px rgba(52, 211, 153, 0); } 100% { box-shadow: 0 0 0 0 rgba(52, 211, 153, 0); } }
  @media (max-width: 390px) {
    .adm-settings-page { padding-right: 13px; padding-left: 13px; }
    .adm-settings-hero { padding: 16px 16px 20px; }
    .adm-settings-hero-top { flex-wrap: wrap; }
    .adm-settings-live { margin-left: auto; }
    .adm-settings-badge { gap: 5px; padding: 6px 8px; font-size: 8px; }
    .adm-settings-card { padding: 14px 12px; }
    .adm-settings-status-pill { padding: 4px 6px; font-size: 7px; }
  }
  @media (min-width: 900px) {
    .adm-settings-page { padding: 24px 28px 0; }
    .adm-settings-shell { max-width: 1040px; }
    .adm-settings-hero { padding: 26px 30px 30px; }
    .adm-settings-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: start; gap: 20px; }
    .adm-settings-section.is-email { grid-column: 1 / -1; }
  }
  @media (prefers-reduced-motion: reduce) {
    .adm-settings-page *,
    .adm-settings-page *::before,
    .adm-settings-page *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; animation-delay: 0ms !important; transition-duration: 0.01ms !important; }
  }
`;

function Toggle({ on, onToggle, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={onToggle}
      className={`adm-settings-toggle${on ? ' is-on' : ''}`}
    >
      <span className="adm-settings-toggle-thumb" />
    </button>
  );
}

function AdminSettings() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [institution, setInstitution] = useState('State Academic University');
  const [contactEmail, setContactEmail] = useState('admin@academic.edu');
  const [domainUrl, setDomainUrl] = useState('https://portal.academic.edu');
  const [mfa, setMfa] = useState(true);
  const [maintenance, setMaintenance] = useState(false);
  const [autoBackup, setAutoBackup] = useState(true);
  const [lockout, setLockout] = useState('5 Attempts (Temporary Lockout)');
  const [saved, setSaved] = useState(false);
  const [gmailStatus, setGmailStatus] = useState({ configured: false, connected: false, senderEmail: null });
  const [gmailStatusLoading, setGmailStatusLoading] = useState(true);
  const [gmailConnecting, setGmailConnecting] = useState(false);
  const [gmailError, setGmailError] = useState('');
  const [gmailNotice, setGmailNotice] = useState(() => {
    const result = new URLSearchParams(window.location.search).get('gmail');
    if (result === 'connected') return 'Gmail sender connected successfully.';
    if (result === 'failed') return 'Gmail connection was not completed. Try again.';
    return '';
  });
  const savedSettings = useRef({
    institution: 'State Academic University',
    contactEmail: 'admin@academic.edu',
    domainUrl: 'https://portal.academic.edu',
    mfa: true,
    maintenance: false,
    autoBackup: true,
    lockout: '5 Attempts (Temporary Lockout)',
  });

  useEffect(() => {
    let active = true;
    getGmailSenderStatus()
      .then(status => {
        if (active) setGmailStatus(status);
      })
      .catch(error => {
        if (active) setGmailError(error.message);
      })
      .finally(() => {
        if (active) setGmailStatusLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  async function handleSave() {
    const confirmed = await confirm({
      title: 'Save settings?',
      message: 'Apply these application settings?',
      confirmLabel: 'Save settings',
    });
    if (!confirmed) return;
    savedSettings.current = { institution, contactEmail, domainUrl, mfa, maintenance, autoBackup, lockout };
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function handleBack() {
    const currentSettings = { institution, contactEmail, domainUrl, mfa, maintenance, autoBackup, lockout };
    const isDirty = JSON.stringify(currentSettings) !== JSON.stringify(savedSettings.current);
    if (await confirmDiscardChanges(isDirty, confirm)) navigate(-1);
  }

  async function handleConnectGmail() {
    setGmailError('');
    setGmailNotice('');
    setGmailConnecting(true);
    try {
      const { authorizationUrl } = await getGmailAuthorizationUrl();
      window.location.assign(authorizationUrl);
    } catch (error) {
      setGmailError(error.message);
      setGmailConnecting(false);
    }
  }

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <style>{ADMIN_SETTINGS_CSS}</style>
      <div className="adm-settings-page">
        <div className="adm-settings-shell">
          <header className="adm-settings-hero">
            <div className="adm-settings-hero-bg" aria-hidden="true">
              <span className="adm-settings-paper" />
              <span className="adm-settings-blob" />
              <svg className="adm-settings-campus" viewBox="0 0 240 152" fill="none">
                <path d="M20 54 120 8l100 46z" />
                <circle cx="120" cy="36" r="8" />
                <path d="M28 64h184M28 130h184M16 141h208M6 152h228" />
                {[44, 80, 116, 152, 188].map(x => <path key={x} d={`M${x} 74v48`} />)}
              </svg>
            </div>
            <div className="adm-settings-hero-inner">
              <div className="adm-settings-hero-top">
                <div className="adm-settings-hero-tools">
                  <button type="button" className="adm-settings-back" onClick={handleBack} aria-label="Go back">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7" /></svg>
                  </button>
                  <span className="adm-settings-badge">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                    Administrator workspace
                  </span>
                </div>
                <span className="adm-settings-live"><span className="adm-settings-live-dot" />System controls</span>
              </div>
              <h1 className="adm-settings-title">Settings &amp; Config</h1>
              <p className="adm-settings-subtitle">Application preferences, security and email configuration</p>
              <span className="adm-settings-hero-note">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></svg>
                Manage your platform-wide settings
              </span>
            </div>
          </header>

          <div className="adm-settings-grid">
            <section className="adm-settings-section">
              <div className="adm-settings-section-heading">
                <span className="adm-settings-section-icon" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 2.94-.08-.02a1.7 1.7 0 0 0-1.75.5l-.05.07h-3.4l-.05-.07a1.7 1.7 0 0 0-1.75-.5l-.08.02-1.7-2.94.06-.06A1.7 1.7 0 0 0 9.6 15l-.09-.03v-3.4l.09-.03a1.7 1.7 0 0 0-.34-1.88l-.06-.06 1.7-2.94.08.02a1.7 1.7 0 0 0 1.75-.5l.05-.07h3.4l.05.07a1.7 1.7 0 0 0 1.75.5l.08-.02 1.7 2.94-.06.06a1.7 1.7 0 0 0-.34 1.88l.09.03v3.4z" /></svg>
                </span>
                <h2>General settings</h2>
              </div>
              <div className="adm-settings-card">
                {[
                  { id: 'institution', label: 'INSTITUTION NAME', val: institution, set: setInstitution, placeholder: 'e.g. State Academic University' },
                  { id: 'contact-email', label: 'CONTACT EMAIL', val: contactEmail, set: setContactEmail, placeholder: 'e.g. admin@academic.edu' },
                  { id: 'domain-url', label: 'SYSTEM DOMAIN URL', val: domainUrl, set: setDomainUrl, placeholder: 'e.g. https://portal.academic.edu' },
                ].map(field => (
                  <label className="adm-settings-field" key={field.id} htmlFor={field.id}>
                    <span className="adm-settings-field-label">{field.label}</span>
                    <input
                      id={field.id}
                      className="adm-settings-input"
                      value={field.val}
                      placeholder={field.placeholder}
                      onChange={event => field.set(event.target.value)}
                    />
                  </label>
                ))}
                <button type="button" className={`adm-settings-save${saved ? ' is-saved' : ''}`} onClick={handleSave}>
                  {saved ? (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 4 4L19 6" /></svg>
                      Saved
                    </>
                  ) : (
                    <>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><path d="M17 21v-8H7v8M7 3v5h8" /></svg>
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </section>

            <section className="adm-settings-section">
              <div className="adm-settings-section-heading">
                <span className="adm-settings-section-icon is-violet" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /><path d="M12 8v4m0 4h.01" /></svg>
                </span>
                <h2>Security configuration</h2>
              </div>
              <div className="adm-settings-card">
                {[
                  { label: 'Enforce Multi-Factor Auth (MFA)', sub: 'Require MFA for all Admin and Faculty profiles', val: mfa, set: setMfa },
                  { label: 'Maintenance Window', sub: 'Put database & app portal into offline status', val: maintenance, set: setMaintenance },
                  { label: 'Database Automatic Backups', sub: 'Back up database systems automatically every 24 hours', val: autoBackup, set: setAutoBackup },
                ].map(item => (
                  <div className="adm-settings-toggle-row" key={item.label}>
                    <div className="adm-settings-toggle-copy">
                      <p className="adm-settings-toggle-label">{item.label}</p>
                      <p className="adm-settings-toggle-note">{item.sub}</p>
                    </div>
                    <Toggle on={item.val} onToggle={() => item.set(value => !value)} label={item.label} />
                  </div>
                ))}
                <label className="adm-settings-field adm-settings-lockout" htmlFor="login-lockout">
                  <span className="adm-settings-field-label">MAX LOGIN ATTEMPTS LOCKOUT</span>
                  <select id="login-lockout" className="adm-settings-select" value={lockout} onChange={event => setLockout(event.target.value)}>
                    <option>3 Attempts (Temporary Lockout)</option>
                    <option>5 Attempts (Temporary Lockout)</option>
                    <option>10 Attempts (Temporary Lockout)</option>
                    <option>Unlimited</option>
                  </select>
                </label>
              </div>
            </section>

            <section className="adm-settings-section is-email">
              <div className="adm-settings-section-heading">
                <span className="adm-settings-section-icon is-green" aria-hidden="true">
                  <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>
                </span>
                <h2>Email verification sender</h2>
              </div>
              <div className="adm-settings-card">
                <div className="adm-settings-gmail-status">
                  <span className="adm-settings-gmail-mark" aria-hidden="true">
                    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg>
                  </span>
                  <div className="adm-settings-gmail-copy">
                    <strong>Gmail sender account</strong>
                    <p>
                      {gmailStatusLoading
                        ? 'Checking Google connection...'
                        : gmailStatus.connected
                          ? gmailStatus.senderEmail
                          : 'No Gmail sender connected'}
                    </p>
                  </div>
                  <span className={`adm-settings-status-pill${gmailStatus.connected ? ' is-connected' : ''}`}>
                    {gmailStatusLoading ? 'Checking' : gmailStatus.connected ? 'Connected' : 'Not connected'}
                  </span>
                </div>
                {!gmailStatus.configured && !gmailStatusLoading && (
                  <p className="adm-settings-gmail-hint">
                    Configure the Google OAuth client settings on the API before connecting a Gmail account.
                  </p>
                )}
                {gmailError && <p role="alert" className="adm-settings-feedback">{gmailError}</p>}
                {gmailNotice && <p role="status" className="adm-settings-feedback is-notice">{gmailNotice}</p>}
                <button
                  type="button"
                  className="adm-settings-gmail-button"
                  onClick={handleConnectGmail}
                  disabled={gmailStatusLoading || gmailConnecting || !gmailStatus.configured}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg>
                  {gmailConnecting
                    ? 'Opening Google...'
                    : gmailStatus.connected
                      ? 'Change Gmail sender'
                      : 'Connect Gmail'}
                </button>
              </div>
            </section>
          </div>
          <div className="adm-settings-footer-space" />
        </div>
      </div>
    </PhoneShell>
  );
}

export default AdminSettings;
