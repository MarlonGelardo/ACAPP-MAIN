import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import PasswordInput from '../../components/PasswordInput';
import { useConfirm } from '../../components/useConfirm';
import { getMyProfile, updateMyProfile } from '../../services/authService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { formatDisplayName } from '../../utils/displayName';
import { getAdminNotificationPreferences, saveAdminNotificationPreferences } from '../../utils/adminNotificationPreferences';
import { ProfileIcon as Icon, ProfileLogoutButton, ProfileTopBar } from '../ProfileDesign';

const NOTIFICATION_META = {
  'System alerts': { icon: 'alert', description: 'Maintenance and account notices' },
  'User activity reports': { icon: 'clipboard', description: 'Updates to account activity' },
  'Backup notifications': { icon: 'inbox', description: 'Status of platform backups' },
  'Login anomalies': { icon: 'shield', description: 'Unusual account sign-in activity' },
};

const ADMIN_PROFILE_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

  .admin-prof-page {
    --prof-navy: #0a2a5e;
    --prof-royal: #1d5eab;
    --prof-sky: #74bcff;
    --prof-gold: #f2b544;
    --prof-ink: #0c2347;
    --prof-muted: #5b6b80;
    --prof-faint: #94a3b8;
    --prof-border: #dbe7f3;
    --prof-surface: #fff;
    --prof-primary: #2563eb;
    --prof-danger: #dc2626;
    --prof-radius: 18px;
    --prof-radius-sm: 12px;
    --prof-shadow-sm: 0 1px 3px rgba(15, 35, 71, 0.05), 0 1px 2px rgba(15, 35, 71, 0.03);
    --prof-shadow-md: 0 12px 26px -14px rgba(15, 35, 71, 0.2);
    --prof-ease: cubic-bezier(0.16, 1, 0.3, 1);
    position: relative;
    min-height: 100vh;
    padding: 16px 16px 0;
    color: var(--prof-ink);
    font-family: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
    background:
      radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.22), transparent 24%),
      radial-gradient(circle at 0% 50%, rgba(29, 94, 171, 0.06), transparent 28%),
      linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 40%, #edf6fa 100%);
    animation: adminProfFade 0.4s ease-out both;
  }
  .admin-prof-page *,
  .admin-prof-page *::before,
  .admin-prof-page *::after { box-sizing: border-box; }
  .admin-prof-page h1,
  .admin-prof-page h2,
  .admin-prof-page h3,
  .admin-prof-page p { margin: 0; }
  .admin-prof-page button,
  .admin-prof-page input { font-family: inherit; }
  .admin-prof-page .fac-prof-shell { width: 100%; max-width: none; margin: 0 auto; }
  .admin-prof-page .fac-prof-header-title,
  .admin-prof-page .fac-prof-name,
  .admin-prof-page .fac-prof-section-title,
  .admin-prof-page .fac-prof-idstrip strong,
  .admin-prof-page .fac-prof-edit-head strong {
    font-family: 'Bebas Neue', 'Oswald', Impact, sans-serif;
    font-weight: 400;
  }
  .admin-prof-page .fac-prof-hero {
    position: relative;
    isolation: isolate;
    display: flex;
    flex-direction: column;
    gap: 20px;
    margin-bottom: 24px;
    padding: 30px 22px 18px;
    overflow: hidden;
    border-radius: 24px;
    background: linear-gradient(128deg, #081f48 0%, #123b77 40%, #1d5eab 72%, #2f86cd 100%);
    box-shadow: 0 22px 40px -16px rgba(10, 42, 94, 0.6);
    color: #fff;
  }
  .admin-prof-page .fac-prof-hero-bg { position: absolute; inset: 0; z-index: -1; pointer-events: none; }
  .admin-prof-page .fac-prof-paper {
    position: absolute;
    inset: 0;
    background:
      linear-gradient(90deg, transparent 42px, rgba(255, 255, 255, 0.1) 42px, rgba(255, 255, 255, 0.1) 43px, transparent 43px),
      repeating-linear-gradient(180deg, transparent 0, transparent 29px, rgba(255, 255, 255, 0.06) 29px, rgba(255, 255, 255, 0.06) 30px);
    -webkit-mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.45) 55%, transparent 100%);
    mask-image: linear-gradient(100deg, #000 0%, rgba(0, 0, 0, 0.45) 55%, transparent 100%);
  }
  .admin-prof-page .fac-prof-blob { position: absolute; top: -70px; right: -40px; width: 220px; height: 220px; border-radius: 50%; background: rgba(116, 188, 255, 0.5); filter: blur(36px); animation: adminProfDrift 14s ease-in-out infinite alternate; }
  .admin-prof-page .fac-prof-doodle { position: absolute; color: #fff; opacity: 0.22; }
  .admin-prof-page .fac-prof-doodle.is-cap { top: 18%; right: 8%; animation: adminProfFloat 6s ease-in-out infinite; }
  .admin-prof-page .fac-prof-doodle.is-book { right: 26%; bottom: 28%; color: var(--prof-gold); opacity: 0.35; rotate: 10deg; animation: adminProfFloat 7s 0.6s ease-in-out infinite; }
  .admin-prof-page .fac-prof-hero-main { display: flex; align-items: center; gap: 18px; }
  .admin-prof-page .fac-prof-avatar {
    position: relative;
    display: grid;
    width: 84px;
    height: 84px;
    flex: 0 0 84px;
    place-items: center;
    border: 3px solid var(--prof-gold);
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.16);
    color: #fff;
    font-family: 'Bebas Neue', 'Oswald', Impact, sans-serif;
    font-size: 38px;
    letter-spacing: 2px;
    box-shadow: 0 0 0 5px rgba(242, 181, 68, 0.2), 0 10px 20px rgba(0, 0, 0, 0.25);
  }
  .admin-prof-page .fac-prof-edit-head .fac-prof-avatar { width: 64px; height: 64px; flex-basis: 64px; background: linear-gradient(135deg, #123b77, #2468b0); font-size: 28px; box-shadow: 0 0 0 4px rgba(242, 181, 68, 0.2), 0 8px 16px -6px rgba(18, 59, 119, 0.5); animation: none; }
  .admin-prof-page .fac-prof-hero-copy { min-width: 0; flex: 1; }
  .admin-prof-page .fac-prof-kicker { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 6px; color: #c4e0ff; font-size: 10.5px; font-weight: 700; letter-spacing: 0.1em; }
  .admin-prof-page .fac-prof-kicker svg { color: var(--prof-gold); }
  .admin-prof-page .fac-prof-name { margin-bottom: 4px; overflow: hidden; color: #fff; font-size: 38px; letter-spacing: 1.5px; line-height: 1; text-overflow: ellipsis; white-space: nowrap; }
  .admin-prof-page .fac-prof-email { overflow: hidden; color: rgba(255, 255, 255, 0.8); font-size: 12px; font-weight: 500; text-overflow: ellipsis; white-space: nowrap; }
  .admin-prof-page .fac-prof-idstrip { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 14px; background: rgba(8, 31, 72, 0.4); backdrop-filter: blur(8px); }
  .admin-prof-page .fac-prof-idstrip .label { display: block; color: rgba(255, 255, 255, 0.65); font-size: 9.5px; font-weight: 700; letter-spacing: 0.1em; }
  .admin-prof-page .fac-prof-idstrip strong { display: block; margin-top: 2px; font-size: 24px; letter-spacing: 2px; line-height: 1; }
  .admin-prof-page .fac-prof-role-chip { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 999px; background: var(--prof-gold); color: #3a2a00; font-size: 11px; font-weight: 800; letter-spacing: 0.08em; text-transform: uppercase; }
  .admin-prof-page .fac-prof-grid { display: block; }
  .admin-prof-page .fac-prof-section { margin-bottom: 24px; }
  .admin-prof-page .fac-prof-section-title { display: flex; align-items: center; gap: 10px; margin: 0 0 12px 4px; color: var(--prof-ink); font-size: 26px; letter-spacing: 1.2px; }
  .admin-prof-page .fac-prof-section-title::after { flex: 1; height: 2px; border-radius: 2px; background: linear-gradient(90deg, var(--prof-border), transparent); content: ''; }
  .admin-prof-page .fac-prof-card { margin-bottom: 20px; padding: 8px 20px; border: 1px solid var(--prof-border); border-radius: var(--prof-radius); background: var(--prof-surface); box-shadow: var(--prof-shadow-md); }
  .admin-prof-page .fac-prof-section .fac-prof-card { margin-bottom: 0; }
  .admin-prof-page .fac-prof-row { display: flex; align-items: center; gap: 12px; padding: 13px 0; border-top: 1px solid var(--prof-border); }
  .admin-prof-page .fac-prof-row:first-child { border-top: 0; }
  .admin-prof-page .fac-prof-row-icon,
  .admin-prof-page .fac-prof-setting-icon { display: grid; flex: 0 0 38px; place-items: center; border-radius: 12px; background: #e4efff; color: var(--prof-primary); }
  .admin-prof-page .fac-prof-row-icon { width: 34px; height: 34px; flex-basis: 34px; border-radius: 10px; }
  .admin-prof-page .fac-prof-row-label { flex: 0 0 auto; color: var(--prof-muted); font-size: 12.5px; font-weight: 500; }
  .admin-prof-page .fac-prof-row-value { min-width: 0; flex: 1; color: var(--prof-ink); font-size: 13px; font-weight: 700; text-align: right; word-break: break-word; }
  .admin-prof-page .fac-prof-setting-btn { display: flex; width: 100%; align-items: center; gap: 14px; padding: 15px 0; border: 0; border-top: 1px solid var(--prof-border); background: transparent; color: inherit; text-align: left; cursor: pointer; }
  .admin-prof-page .fac-prof-setting-btn:first-child { border-top: 0; }
  .admin-prof-page .fac-prof-setting-icon { width: 38px; height: 38px; background: #eef2f7; color: var(--prof-muted); }
  .admin-prof-page .fac-prof-setting-text { min-width: 0; flex: 1; }
  .admin-prof-page .fac-prof-setting-text strong { display: block; color: var(--prof-ink); font-size: 14px; font-weight: 700; }
  .admin-prof-page .fac-prof-setting-text small { display: block; margin-top: 2px; color: var(--prof-faint); font-size: 11px; font-weight: 500; }
  .admin-prof-page .fac-prof-actions { display: flex; flex-direction: column; gap: 12px; margin-top: 8px; }
  .admin-prof-page .fac-prof-btn-primary,
  .admin-prof-page .fac-prof-btn-secondary,
  .admin-prof-page .fac-prof-btn-danger { display: inline-flex; width: 100%; align-items: center; justify-content: center; gap: 10px; margin-bottom: 12px; padding: 15px; border-radius: 14px; font-size: 14px; font-weight: 700; cursor: pointer; }
  .admin-prof-page .fac-prof-btn-primary { border: 0; background: linear-gradient(118deg, #123b77, #1d5eab); color: #fff; box-shadow: 0 10px 20px -8px rgba(18, 59, 119, 0.6); }
  .admin-prof-page .fac-prof-btn-secondary { border: 1.5px solid var(--prof-border); background: #fff; color: var(--prof-ink); }
  .admin-prof-page .fac-prof-btn-danger { border: 1px solid #fecaca; background: #fef2f2; color: var(--prof-danger); }
  .admin-prof-page .fac-prof-actions .fac-prof-btn-primary,
  .admin-prof-page .fac-prof-actions .fac-prof-btn-danger { margin-bottom: 0; }
  .admin-prof-page .fac-prof-field { display: block; margin-bottom: 16px; }
  .admin-prof-page .fac-prof-field > span { display: block; margin-bottom: 6px; color: #475569; font-size: 11px; font-weight: 700; letter-spacing: 0.05em; text-transform: uppercase; }
  .admin-prof-page .fac-prof-input-wrap { position: relative; }
  .admin-prof-page .fac-prof-input,
  .admin-prof-page .fac-prof-input-wrapper input { width: 100%; padding: 14px 16px; border: 1.5px solid var(--prof-border); border-radius: var(--prof-radius-sm); background: #f4f8fd; color: var(--prof-ink); font-size: 14px; font-weight: 500; }
  .admin-prof-page .fac-prof-input-wrap .fac-prof-input { padding-left: 44px; }
  .admin-prof-page .fac-prof-summary { display: flex; align-items: center; justify-content: space-between; margin-bottom: 14px; padding: 12px 16px; border: 1px solid var(--prof-border); border-radius: 14px; background: #fff; box-shadow: var(--prof-shadow-sm); color: var(--prof-muted); font-size: 12px; font-weight: 700; }
  .admin-prof-page .fac-prof-summary strong { color: var(--prof-ink); font-family: 'Bebas Neue', 'Oswald', Impact, sans-serif; font-size: 26px; font-weight: 400; }
  .admin-prof-page .fac-prof-setting-row { display: flex; align-items: center; gap: 14px; padding: 15px 0; border-top: 1px solid var(--prof-border); }
  .admin-prof-page .fac-prof-setting-row:first-child { border-top: 0; }
  .admin-prof-page .fac-prof-setting-label { display: block; color: var(--prof-ink); font-size: 14px; font-weight: 700; }
  .admin-prof-page .fac-prof-setting-desc { display: block; margin-top: 2px; color: var(--prof-faint); font-size: 11px; font-weight: 500; }
  .admin-prof-page .fac-prof-setting-row .fac-prof-setting-text { flex: 1; }
  .admin-prof-page .fac-prof-toggle { position: relative; width: 52px; height: 30px; flex: 0 0 52px; padding: 0; border: 0; border-radius: 15px; background: #cbd7e5; cursor: pointer; }
  .admin-prof-page .fac-prof-toggle.is-active { background: var(--prof-primary); }
  .admin-prof-page .fac-prof-toggle-thumb { position: absolute; top: 3px; left: 3px; width: 24px; height: 24px; border-radius: 50%; background: #fff; box-shadow: 0 2px 5px rgba(0, 0, 0, 0.25); transition: transform 320ms var(--prof-ease); }
  .admin-prof-page .fac-prof-toggle.is-active .fac-prof-toggle-thumb { transform: translateX(22px); }
  .admin-prof-page button:focus-visible { outline: 3px solid rgba(37, 99, 235, 0.45); outline-offset: 2px; }
  @keyframes adminProfFade { from { opacity: 0; } to { opacity: 1; } }
  @keyframes adminProfDrift { to { transform: translate(-40px, 36px) scale(1.15); } }
  @keyframes adminProfFloat { 0%, 100% { translate: 0 0; } 50% { translate: 0 -9px; } }
  @media (max-width: 420px) {
    .admin-prof-page .fac-prof-avatar { width: 72px; height: 72px; flex-basis: 72px; font-size: 32px; }
    .admin-prof-page .fac-prof-name { font-size: 32px; }
    .admin-prof-page .fac-prof-row-label { display: none; }
    .admin-prof-page .fac-prof-row-value { text-align: left; }
  }
  @media (min-width: 820px) {
    .admin-prof-page { padding: 24px 28px 0; }
    .admin-prof-page .fac-prof-shell { max-width: none; }
    .admin-prof-page .fac-prof-grid { display: grid; grid-template-columns: 1.15fr 1fr; gap: 24px; align-items: start; }
    .admin-prof-page .fac-prof-hero { padding: 34px 32px 20px; }
    .admin-prof-page .fac-prof-name { font-size: 46px; }
    .admin-prof-page .fac-prof-avatar { width: 96px; height: 96px; flex-basis: 96px; font-size: 44px; }
    .admin-prof-page .fac-prof-row-label { display: block; }
  }
  @media (prefers-reduced-motion: reduce) {
    .admin-prof-page *,
    .admin-prof-page *::before,
    .admin-prof-page *::after { animation-duration: 0.01ms !important; animation-iteration-count: 1 !important; animation-delay: 0ms !important; transition-duration: 0.01ms !important; }
  }
`;

export default function AdminProfile() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const [firstName, setFirstName] = useState('');
  const [lastName,  setLastName]  = useState('');
  const [email,     setEmail]     = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [username, setUsername] = useState(localStorage.getItem('username') || '');
  const [accountId, setAccountId] = useState('');
  const [role, setRole] = useState('Admin');
  const initials = [firstName, lastName].map(name => name.trim().charAt(0)).join('').toUpperCase() || 'A';

  // 'profile' | 'edit' | 'notifications' | 'password'
  const [view, setView] = useState('profile');
  const [toast, setToast] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const editBaseline = useRef(null);

  // Notification prefs — lifted here so hooks never run conditionally
  const [notifPrefs, setNotifPrefs] = useState(() => {
    const preferences = getAdminNotificationPreferences();
    delete preferences['Community review alerts'];
    return preferences;
  });
  const [notifBaseline, setNotifBaseline] = useState(notifPrefs);
  const [passwordFields, setPasswordFields] = useState({ current: '', next: '', confirm: '' });

  useEffect(() => {
    if (view === 'edit') return undefined;
    let active = true;
    let refreshing = false;
    const syncProfile = async () => {
      if (refreshing) return;
      refreshing = true;
      try {
        const account = await getMyProfile();
        if (!active) return;
        const fullName = `${account.firstName} ${account.lastName}`.trim();
        setFirstName(account.firstName);
        setLastName(account.lastName);
        setEmail(account.email);
        setPhoneNumber(account.phoneNumber || '');
        setUsername(account.username);
        setAccountId(String(account.id).padStart(4, '0'));
        setRole(account.role);
        localStorage.setItem('firstName', account.firstName);
        localStorage.setItem('lastName', account.lastName);
        localStorage.setItem('name', fullName);
        localStorage.setItem('email', account.email);
        localStorage.setItem('phoneNumber', account.phoneNumber || '');
        localStorage.setItem('username', account.username);
        localStorage.setItem('role', account.role);
        setProfileError('');
      } catch (error) {
        if (active) setProfileError(error.message);
      } finally {
        if (active) setProfileLoading(false);
        refreshing = false;
      }
    };

    syncProfile();
    const intervalId = window.setInterval(syncProfile, 30000);
    window.addEventListener('focus', syncProfile);
    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener('focus', syncProfile);
    };
  }, [view]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  }

  function openEditProfile() {
    editBaseline.current = { firstName, lastName, username, email, phoneNumber };
    setProfileError('');
    setView('edit');
  }

  async function cancelEditProfile() {
    const baseline = editBaseline.current;
    const isDirty = !baseline
      || firstName !== baseline.firstName
      || lastName !== baseline.lastName
      || username !== baseline.username
      || email !== baseline.email
      || phoneNumber !== baseline.phoneNumber;
    if (!await confirmDiscardChanges(isDirty, confirm)) return;
    if (baseline) {
      setFirstName(baseline.firstName);
      setLastName(baseline.lastName);
      setUsername(baseline.username);
      setEmail(baseline.email);
      setPhoneNumber(baseline.phoneNumber);
    }
    setView('profile');
  }

  function openNotifications() {
    setNotifBaseline({ ...notifPrefs });
    setView('notifications');
  }

  async function closeNotifications() {
    const isDirty = Object.keys(notifBaseline).some(key => notifPrefs[key] !== notifBaseline[key]);
    if (!await confirmDiscardChanges(isDirty, confirm)) return;
    setNotifPrefs({ ...notifBaseline });
    setView('profile');
  }

  function saveNotifications() {
    saveAdminNotificationPreferences(notifPrefs);
    setNotifBaseline({ ...notifPrefs });
    setView('profile');
    showToast('Notification preferences saved.');
  }

  function openPasswordForm() {
    setPasswordFields({ current: '', next: '', confirm: '' });
    setView('password');
  }

  async function closePasswordForm() {
    const isDirty = Object.values(passwordFields).some(Boolean);
    if (!await confirmDiscardChanges(isDirty, confirm)) return;
    setPasswordFields({ current: '', next: '', confirm: '' });
    setView('profile');
  }

  function savePasswordForm() {
    setPasswordFields({ current: '', next: '', confirm: '' });
    setView('profile');
    showToast('Password changed successfully.');
  }

  async function handleSaveEdit() {
    if (!firstName.trim() || !lastName.trim() || !username.trim() || !email.trim()) {
      setProfileError('First name, last name, username, and email are required.');
      return;
    }

    const confirmed = await confirm({
      title: 'Save profile changes?',
      message: 'Save these changes to your profile?',
      confirmLabel: 'Save changes',
    });
    if (!confirmed) return;

    setProfileSaving(true);
    setProfileError('');
    try {
      const account = await updateMyProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        username: username.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
      });
      setFirstName(account.firstName);
      setLastName(account.lastName);
      setEmail(account.email);
      setPhoneNumber(account.phoneNumber || '');
      setUsername(account.username);
      setAccountId(String(account.id).padStart(4, '0'));
      setRole(account.role);
      localStorage.setItem('firstName', account.firstName);
      localStorage.setItem('lastName', account.lastName);
      localStorage.setItem('name', `${account.firstName} ${account.lastName}`.trim());
      localStorage.setItem('email', account.email);
      localStorage.setItem('phoneNumber', account.phoneNumber || '');
      localStorage.setItem('username', account.username);
      localStorage.setItem('role', account.role);
      setView('profile');
      showToast('Profile updated successfully.');
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setProfileSaving(false);
    }
  }

  /* ── Edit view ── */
  if (view === 'edit') {
    const fields = [
      { label: 'First name', val: firstName, set: setFirstName, placeholder: 'e.g. Robert', icon: 'user', isName: true, required: true },
      { label: 'Last name', val: lastName, set: setLastName, placeholder: 'e.g. Jose', icon: 'user', isName: true, required: true },
      { label: 'Username', val: username, set: setUsername, placeholder: 'e.g. admin.jose', icon: 'at', required: true },
      { label: 'Email', val: email, set: setEmail, type: 'email', placeholder: 'e.g. admin@academic.edu', icon: 'mail', required: true },
      { label: 'Contact number', val: phoneNumber, set: setPhoneNumber, type: 'tel', placeholder: 'e.g. +63 917 000 0000', icon: 'phone' },
    ];

    return (
      <PhoneShell nav={<AdminBottomNav />}>
        <style>{ADMIN_PROFILE_CSS}</style>
        <div className="fac-prof-page admin-prof-page">
          <div className="fac-prof-shell">
            <ProfileTopBar title="Edit Profile" onBack={cancelEditProfile} />
            <div className="fac-prof-card is-form">
              <div className="fac-prof-edit-head">
                <div className="fac-prof-avatar" aria-hidden="true">{initials}</div>
                <div>
                  <strong>{formatDisplayName({ firstName, lastName, middleName: localStorage.getItem('middleName'), department: localStorage.getItem('department') }) || 'Your name'}</strong>
                  <small>Update your administrator account details.</small>
                </div>
              </div>
              <div className="fac-prof-edit-grid">
                {fields.map(field => (
                  <label key={field.label} className="fac-prof-field">
                    <span>{field.label} {field.required && <i>*</i>}</span>
                    <div className="fac-prof-input-wrap">
                      <Icon name={field.icon} size={17} />
                      <input
                        className={`fac-prof-input${field.isName ? ' capitalize' : ''}`}
                        type={field.type || 'text'}
                        value={field.val}
                        placeholder={field.placeholder}
                        onChange={event => field.set(event.target.value)}
                      />
                    </div>
                  </label>
                ))}
              </div>
            </div>
            {profileError && <div role="alert" className="fac-prof-alert is-error"><Icon name="alert" size={18} /><span>{profileError}</span></div>}
            <button type="button" className="fac-prof-btn-primary" onClick={handleSaveEdit} disabled={profileSaving}>
              {profileSaving ? <><span className="fac-prof-spinner" /> Saving...</> : <><Icon name="check" size={17} /> Save Changes</>}
            </button>
            <button type="button" className="fac-prof-btn-secondary" onClick={cancelEditProfile} disabled={profileSaving}>Cancel</button>
          </div>
        </div>
      </PhoneShell>
    );
  }

  /* ── Notifications view ── */
  if (view === 'notifications') {
    const enabledCount = Object.values(notifPrefs).filter(Boolean).length;
    const totalCount = Object.keys(notifPrefs).length;

    return (
      <PhoneShell nav={<AdminBottomNav />}>
        <style>{ADMIN_PROFILE_CSS}</style>
        <div className="fac-prof-page admin-prof-page">
          <div className="fac-prof-shell">
            <ProfileTopBar title="Notifications" onBack={closeNotifications} />
            <div className="fac-prof-summary" role="status">
              <span>Alerts turned on</span>
              <strong>{enabledCount} / {totalCount}</strong>
            </div>
            <div className="fac-prof-card" style={{ marginBottom: 24 }}>
              {Object.entries(notifPrefs).map(([label, on], index) => (
                <div key={label} className="fac-prof-setting-row" style={{ '--i': index }}>
                  <span className="fac-prof-setting-icon"><Icon name={NOTIFICATION_META[label].icon} size={18} /></span>
                  <span className="fac-prof-setting-text">
                    <span className="fac-prof-setting-label">{label}</span>
                    <span className="fac-prof-setting-desc">{NOTIFICATION_META[label].description}</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    onClick={() => setNotifPrefs(current => ({ ...current, [label]: !current[label] }))}
                    className={`fac-prof-toggle${on ? ' is-active' : ''}`}
                    aria-label={`Toggle ${label}`}
                  >
                    <span className="fac-prof-toggle-thumb" />
                  </button>
                </div>
              ))}
            </div>
            <button type="button" className="fac-prof-btn-primary" onClick={saveNotifications}><Icon name="check" size={17} /> Save Preferences</button>
          </div>
        </div>
      </PhoneShell>
    );
  }

  /* ── Change password view ── */
  if (view === 'password') {
    return (
      <PhoneShell nav={<AdminBottomNav />}>
        <style>{ADMIN_PROFILE_CSS}</style>
        <div className="fac-prof-page admin-prof-page">
          <div className="fac-prof-shell">
            <ProfileTopBar title="Change Password" onBack={closePasswordForm} />
            <div className="fac-prof-card is-form">
              {[
                { label: 'Current password', key: 'current' },
                { label: 'New password', key: 'next' },
                { label: 'Confirm new password', key: 'confirm' },
              ].map(field => (
                <label key={field.key} className="fac-prof-field">
                  <span>{field.label}</span>
                  <PasswordInput
                    placeholder="••••••••••••"
                    value={passwordFields[field.key]}
                    onChange={event => setPasswordFields(current => ({ ...current, [field.key]: event.target.value }))}
                  />
                </label>
              ))}
            </div>
            <button type="button" className="fac-prof-btn-primary" onClick={savePasswordForm}><Icon name="lock" size={17} /> Update Password</button>
            <button type="button" className="fac-prof-btn-secondary" onClick={closePasswordForm}>Cancel</button>
          </div>
        </div>
      </PhoneShell>
    );
  }

  /* ── Main profile view ── */
  const detailRows = [
    { icon: 'id', label: 'Account ID', value: accountId || '—' },
    { icon: 'user', label: 'First name', value: firstName || '—' },
    { icon: 'user', label: 'Last name', value: lastName || '—' },
    { icon: 'at', label: 'Username', value: username || '—' },
    { icon: 'phone', label: 'Contact number', value: phoneNumber || '—' },
    { icon: 'mail', label: 'Email', value: email || '—' },
    { icon: 'shield', label: 'Role', value: role },
  ];
  const settings = [
    { label: 'Notification Preferences', action: openNotifications, icon: 'bell', description: `${Object.values(notifPrefs).filter(Boolean).length} of ${Object.keys(notifPrefs).length} alerts on` },
    { label: 'Change Password', action: openPasswordForm, icon: 'lock', description: 'Keep your account secure' },
    { label: 'Roles & Permissions', action: () => navigate('/admin/roles'), icon: 'shield', description: 'Manage platform access' },
  ];

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <style>{ADMIN_PROFILE_CSS}</style>
      <div className="fac-prof-page admin-prof-page">
        {toast !== '' && (
          <div className="fac-prof-toast" role="status">
            <span className="fac-prof-toast-icon"><Icon name="check" size={14} strokeWidth={3} /></span>
            {toast}
          </div>
        )}
        <div className="fac-prof-shell">
          <ProfileTopBar title="My Profile" onBack={() => navigate(-1)} />
          <div className="fac-prof-hero">
            <div className="fac-prof-hero-bg" aria-hidden="true">
              <span className="fac-prof-paper" />
              <span className="fac-prof-blob" />
              <Icon name="cap" size={44} strokeWidth={1.6} className="fac-prof-doodle is-cap" />
              <Icon name="book" size={32} strokeWidth={1.6} className="fac-prof-doodle is-book" />
            </div>
            <div className="fac-prof-hero-main">
              <div className="fac-prof-avatar"><span>{initials}</span></div>
              <div className="fac-prof-hero-copy">
                <p className="fac-prof-kicker"><Icon name="cap" size={14} /> ADMIN WORKSPACE</p>
                <h2 className="fac-prof-name">{formatDisplayName({ firstName, lastName, middleName: localStorage.getItem('middleName'), department: localStorage.getItem('department') }) || (profileLoading ? 'Loading...' : 'Administrator')}</h2>
                <p className="fac-prof-email">{profileLoading ? 'Fetching...' : email || 'Email not available'}</p>
              </div>
            </div>
            <div className="fac-prof-idstrip">
              <div>
                <span className="label">ACCOUNT ID</span>
                <strong>{profileLoading ? '···' : accountId || '—'}</strong>
              </div>
              <span className="fac-prof-role-chip"><Icon name="shield" size={13} strokeWidth={2.4} /> {role}</span>
            </div>
          </div>

          {profileError && <div role="alert" className="fac-prof-alert is-error"><Icon name="alert" size={18} /><span>{profileError}</span></div>}

          <div className="fac-prof-grid">
            <div className="fac-prof-section is-details">
              <h3 className="fac-prof-section-title">Admin Details</h3>
              <div className="fac-prof-card">
                {detailRows.map((row, index) => (
                  <div className="fac-prof-row" key={row.label} style={{ '--i': index }}>
                    <span className="fac-prof-row-icon"><Icon name={row.icon} size={17} /></span>
                    <span className="fac-prof-row-label">{row.label}</span>
                    <span className="fac-prof-row-value">{profileLoading ? <span className="fac-prof-skeleton" /> : row.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="fac-prof-section is-settings">
                <h3 className="fac-prof-section-title">Account Settings</h3>
                <div className="fac-prof-card">
                  {settings.map(item => (
                    <button type="button" className="fac-prof-setting-btn" key={item.label} onClick={item.action}>
                      <span className="fac-prof-setting-icon"><Icon name={item.icon} size={18} /></span>
                      <span className="fac-prof-setting-text">
                        <strong>{item.label}</strong>
                        <small>{item.description}</small>
                      </span>
                      <Icon name="chevronRight" size={17} strokeWidth={2.5} className="fac-prof-chevron" />
                    </button>
                  ))}
                </div>
              </div>
              <div className="fac-prof-actions">
                <button type="button" className="fac-prof-btn-primary" onClick={openEditProfile} disabled={profileLoading}>
                  <Icon name="pencil" size={17} /> Edit Profile
                </button>
                <ProfileLogoutButton />
              </div>
            </div>
          </div>
        </div>
      </div>
    </PhoneShell>
  );
}
