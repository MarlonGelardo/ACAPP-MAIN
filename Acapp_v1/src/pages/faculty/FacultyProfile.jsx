import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import PasswordInput from '../../components/PasswordInput';
import { useConfirm } from '../../components/useConfirm';
import { getMyProfile, updateMyProfile } from '../../services/authService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { clearSessionPreservingNotifications } from '../../utils/session';
import '../ProfilePage.css';

export default function FacultyProfile() {
  const navigate = useNavigate();
  const confirm = useConfirm();

  const [firstName, setFirstName] = useState('');
  const [lastName,  setLastName]  = useState('');
  const [email,     setEmail]     = useState('');
  const [username,  setUsername]  = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [accountId, setAccountId] = useState('');
  const [role, setRole] = useState('Faculty');
  const [profileLoading, setProfileLoading] = useState(true);
  const initials = [firstName, lastName].map(name => name.trim().charAt(0)).join('').toUpperCase() || 'F';

  const [view, setView] = useState('profile'); // 'profile' | 'edit' | 'notifications' | 'password'
  const [toast, setToast] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const editBaseline = useRef(null);

  const [notifPrefs, setNotifPrefs] = useState({
    'Class announcements': true,
    'Grade sync reminders': true,
    'Student submissions':  false,
    'System alerts':        true,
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
        setFirstName(account.firstName);
        setLastName(account.lastName);
        setEmail(account.email);
        setUsername(account.username);
        setPhoneNumber(account.phoneNumber || '');
        setAccountId(String(account.id));
        setRole(account.role || 'Faculty');
        localStorage.setItem('firstName', account.firstName);
        localStorage.setItem('lastName', account.lastName);
        localStorage.setItem('email', account.email);
        localStorage.setItem('username', account.username);
        localStorage.setItem('phoneNumber', account.phoneNumber || '');
        localStorage.setItem('role', account.role || 'Faculty');
        localStorage.setItem('name', `${account.firstName} ${account.lastName}`.trim());
        setProfileError('');
      } catch (error) {
        if (active) setProfileError(error.message);
      } finally {
        refreshing = false;
        if (active) setProfileLoading(false);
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

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2500); }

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

  async function saveProfile() {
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
      setUsername(account.username);
      setPhoneNumber(account.phoneNumber || '');
      setAccountId(String(account.id));
      setRole(account.role || 'Faculty');
      localStorage.setItem('firstName', account.firstName);
      localStorage.setItem('lastName', account.lastName);
      localStorage.setItem('name', `${account.firstName} ${account.lastName}`.trim());
      localStorage.setItem('email', account.email);
      localStorage.setItem('username', account.username);
      localStorage.setItem('phoneNumber', account.phoneNumber || '');
      localStorage.setItem('role', account.role || 'Faculty');
      setView('profile');
      showToast('Profile updated successfully.');
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setProfileSaving(false);
    }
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

  async function handleLogout() {
    const confirmed = await confirm({
      title: 'Log out?',
      message: 'Are you sure you want to log out of your account?',
      confirmLabel: 'Log out',
      confirmVariant: 'danger',
    });
    if (!confirmed) return;
    clearSessionPreservingNotifications();
    navigate('/login');
  }

  /* ── Edit view ── */
  if (view === 'edit') {
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={cancelEditProfile}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>Edit profile</h1>
          </div>
          <div style={s.card}>
            {[
              { label: 'First name', val: firstName, set: setFirstName, placeholder: 'e.g. Gabriel', isName: true },
              { label: 'Last name',  val: lastName,  set: setLastName,  placeholder: 'e.g. Santos', isName: true },
              { label: 'Username', val: username, set: setUsername, placeholder: 'e.g. gabriel.santos' },
              { label: 'Email',      val: email,     set: setEmail,     placeholder: 'e.g. gabriel@academic.edu', type: 'email' },
              { label: 'Contact number', val: phoneNumber, set: setPhoneNumber, placeholder: 'e.g. +63 917 000 0000', type: 'tel' },
            ].map((f, i) => (
              <div key={i} style={s.field}>
                <p style={s.fieldLabel}>{f.label}</p>
                <input style={f.isName ? { ...s.input, textTransform: 'capitalize' } : s.input} type={f.type || 'text'} value={f.val} placeholder={f.placeholder} onChange={e => f.set(e.target.value)} />
              </div>
            ))}
          </div>
          {profileError && <p role="alert" style={s.error}>{profileError}</p>}
          <button style={{ ...s.editBtn, opacity: profileSaving ? 0.7 : 1 }} onClick={saveProfile} disabled={profileSaving}>{profileSaving ? 'Saving...' : 'Save changes'}</button>
          <button style={s.logoutBtn} onClick={cancelEditProfile} disabled={profileSaving}>Cancel</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── Notifications view ── */
  if (view === 'notifications') {
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={closeNotifications}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>Notification Settings</h1>
          </div>
          <div style={s.card}>
            {Object.entries(notifPrefs).map(([label, on], i) => (
              <div key={i} style={{ ...s.settingRow, borderTopWidth: i === 0 ? 0 : 1 }}>
                <span style={s.settingLabel}>{label}</span>
                <button onClick={() => setNotifPrefs(p => ({ ...p, [label]: !p[label] }))}
                  style={{ ...s.toggle, backgroundColor: on ? '#2563eb' : '#d1d5db', border: 'none', cursor: 'pointer' }}>
                  <div style={{ ...s.toggleThumb, transform: on ? 'translateX(18px)' : 'translateX(2px)' }} />
                </button>
              </div>
            ))}
          </div>
          <button style={s.editBtn} onClick={saveNotifications}>Save preferences</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── Change password view ── */
  if (view === 'password') {
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={closePasswordForm}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>Change Password</h1>
          </div>
          <div style={s.card}>
            {[
              { label: 'Current password', key: 'current' },
              { label: 'New password', key: 'next' },
              { label: 'Confirm new password', key: 'confirm' },
            ].map((field, i) => (
              <div key={i} style={s.field}>
                <p style={s.fieldLabel}>{field.label}</p>
                <PasswordInput
                  style={s.input}
                  placeholder="••••••••••••"
                  value={passwordFields[field.key]}
                  onChange={event => setPasswordFields(current => ({ ...current, [field.key]: event.target.value }))}
                />
              </div>
            ))}
          </div>
          <button style={s.editBtn} onClick={savePasswordForm}>Update password</button>
          <button style={s.logoutBtn} onClick={closePasswordForm}>Cancel</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── Main profile view ── */
  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div className="profile-page faculty-profile-page" style={{ position: 'relative' }}>
        {toast !== '' && <div style={s.toast}><p style={s.toastText}>{toast}</p></div>}

        <div className="profile-topbar" style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>My profile</h1>
        </div>

        <div className="profile-hero">
          <div className="profile-avatar">
            <span>{initials}</span>
          </div>
          <div className="profile-hero-copy">
            <p className="profile-hero-kicker">FACULTY WORKSPACE</p>
            <h2 className="profile-name">{`${firstName} ${lastName}`.trim() || (profileLoading ? 'Loading profile…' : 'Faculty member')}</h2>
            <p className="profile-email">{profileLoading ? 'Fetching account details…' : email || 'Email not available'}</p>
          </div>
          <span className="profile-role-chip">{role}</span>
        </div>
        {profileError && <p role="alert" style={s.error}>{profileError}</p>}

        <div className="profile-content-grid">
          <div className="profile-section" style={s.section}>
            <p className="profile-section-title" style={s.sectionTitle}>Faculty details</p>
            <div className="profile-card" style={s.card}>
              {[
                { label: 'Account ID:',      value: profileLoading ? 'Loading…' : accountId || '—' },
                { label: 'First name:',      value: profileLoading ? 'Loading…' : firstName || '—' },
                { label: 'Last name:',       value: profileLoading ? 'Loading…' : lastName || '—' },
                { label: 'Username:',        value: profileLoading ? 'Loading…' : username || '—' },
                { label: 'Contact number:',  value: profileLoading ? 'Loading…' : phoneNumber || '—' },
                { label: 'Email:',           value: profileLoading ? 'Loading…' : email || '—' },
                { label: 'Account role:',    value: role },
              ].map((row, i) => (
                <div className="profile-detail-row" key={i} style={{ ...s.row, borderTopWidth: i === 0 ? 0 : 1 }}>
                  <span className="profile-detail-label" style={s.rowLabel}>{row.label}</span>
                  <span className="profile-detail-value" style={s.rowValue}>{row.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="profile-section" style={s.section}>
            <p className="profile-section-title" style={s.sectionTitle}>Account settings</p>
            <div className="profile-card" style={s.card}>
              {[
                { label: 'Notification Settings', action: openNotifications,
                  icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg> },
                { label: 'Change Password', action: openPasswordForm,
                  icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg> },
              ].map((item, i) => (
                <button className="profile-setting-row" key={i} style={{ ...s.settingRow, borderTopWidth: i === 0 ? 0 : 1, width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={item.action}>
                  {item.icon}
                  <span style={s.settingLabel}>{item.label}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              ))}
            </div>
          </div>
        </div>

        <button className="profile-edit-button" style={s.editBtn} onClick={openEditProfile}>Edit profile</button>
        <button className="profile-page-logout" style={s.logoutBtn} onClick={handleLogout}>Log out</button>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:         { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar:       { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' },
  backBtn:      { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title:        { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  avatarCard:   { backgroundColor: '#fff', borderRadius: '16px', padding: '24px 16px', textAlign: 'center', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  avatar:       { width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#e5e7eb', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  name:         { fontSize: '18px', fontWeight: '700', color: '#0f1419', margin: '0 0 4px' },
  role:         { fontSize: '13px', color: '#2563eb', fontWeight: '600', margin: 0 },
  section:      { marginBottom: '14px' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' },
  card:         { backgroundColor: '#fff', borderRadius: '14px', padding: '0 14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  row:          { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderTop: '1px solid #f3f4f6' },
  rowLabel:     { fontSize: '13px', color: '#6b7280' },
  rowValue:     { fontSize: '13px', fontWeight: '600', color: '#0f1419', textAlign: 'right', maxWidth: '55%' },
  error:        { fontSize: '12px', color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px' },
  settingRow:   { display: 'flex', alignItems: 'center', gap: '10px', padding: '13px 0', borderTop: '1px solid #f3f4f6', cursor: 'pointer' },
  settingLabel: { flex: 1, fontSize: '13px', color: '#0f1419' },
  editBtn:      { width: '100%', backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '50px', padding: '15px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', marginBottom: '10px' },
  logoutBtn:    { width: '100%', backgroundColor: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '50px', padding: '15px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  field:        { padding: '10px 0', borderTop: '1px solid #f3f4f6' },
  fieldLabel:   { fontSize: '12px', fontWeight: '600', color: '#6b7280', margin: '0 0 6px' },
  input:        { width: '100%', padding: '11px 13px', fontSize: '14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box' },
  toggle:       { width: '40px', height: '22px', borderRadius: '11px', position: 'relative', flexShrink: 0 },
  toggleThumb:  { position: 'absolute', top: '2px', width: '18px', height: '18px', borderRadius: '50%', backgroundColor: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', transition: 'transform 0.2s' },
  toast:        { position: 'absolute', top: '12px', left: '16px', right: '16px', backgroundColor: '#1e3a8a', borderRadius: '10px', padding: '12px 16px', zIndex: 99 },
  toastText:    { fontSize: '13px', color: '#fff', fontWeight: '600', margin: 0, textAlign: 'center' },
};
