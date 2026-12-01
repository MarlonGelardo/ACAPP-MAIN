import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import PasswordInput from '../../components/PasswordInput';
import { useConfirm } from '../../components/useConfirm';
import { getMyProfile, updateMyProfile } from '../../services/authService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { clearSessionPreservingNotifications } from '../../utils/session';
import '../ProfilePage.css';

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
  const [notifPrefs, setNotifPrefs] = useState({
    'System alerts': true,
    'User activity reports': true,
    'Backup notifications': true,
    'Community review alerts': false,
    'Login anomalies': true,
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
        setAccountId(String(account.id));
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
      setAccountId(String(account.id));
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
    return (
      <PhoneShell nav={<AdminBottomNav />}>
        <div style={s.page} className="admin-page admin-profile-form-page">
          <div style={s.topBar} className="admin-page-header">
            <button style={s.backBtn} onClick={cancelEditProfile}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>Edit profile</h1>
          </div>
          <div className="admin-page-card" style={s.card}>
            {[
              { label: 'First name', val: firstName, set: setFirstName, placeholder: 'e.g. Robert', isName: true },
              { label: 'Last name',  val: lastName,  set: setLastName,  placeholder: 'e.g. Jose', isName: true },
              { label: 'Username', val: username, set: setUsername, placeholder: 'e.g. admin.jose' },
              { label: 'Contact number', val: phoneNumber, set: setPhoneNumber, placeholder: 'e.g. +63 917 000 0000', type: 'tel' },
              { label: 'Email',      val: email,     set: setEmail,     type: 'email', placeholder: 'e.g. admin@academic.edu' },
            ].map((f, i) => (
              <div key={i} style={s.field}>
                <p style={s.fieldLabel}>{f.label}</p>
                <input style={f.isName ? { ...s.input, textTransform: 'capitalize' } : s.input} type={f.type || 'text'} value={f.val} placeholder={f.placeholder} onChange={e => f.set(e.target.value)} />
              </div>
            ))}
          </div>
          {profileError && <p role="alert" style={s.error}>{profileError}</p>}
          <button style={{ ...s.editBtn, opacity: profileSaving ? 0.7 : 1 }} onClick={handleSaveEdit} disabled={profileSaving}>
            {profileSaving ? 'Saving...' : 'Save changes'}
          </button>
          <button style={s.cancelBtn} onClick={cancelEditProfile}>Cancel</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── Notifications view ── */
  if (view === 'notifications') {
    return (
      <PhoneShell nav={<AdminBottomNav />}>
        <div style={s.page} className="admin-page admin-profile-form-page">
          <div style={s.topBar} className="admin-page-header">
            <button style={s.backBtn} onClick={closeNotifications}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>Notification Preferences</h1>
          </div>
          <div className="admin-page-card" style={s.card}>
            {Object.entries(notifPrefs).map(([label, on], i) => (
              <div key={i} style={{ ...s.settingRow, borderTopWidth: i === 0 ? 0 : 1 }}>
                <span style={s.settingLabel}>{label}</span>
                <button
                  onClick={() => setNotifPrefs(p => ({ ...p, [label]: !p[label] }))}
                  style={{ ...s.toggle, backgroundColor: on ? '#2563eb' : '#d1d5db', border: 'none', cursor: 'pointer' }}
                >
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
      <PhoneShell nav={<AdminBottomNav />}>
        <div style={s.page} className="admin-page admin-profile-form-page">
          <div style={s.topBar} className="admin-page-header">
            <button style={s.backBtn} onClick={closePasswordForm}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>Change Password</h1>
          </div>
          <div className="admin-page-card" style={s.card}>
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
          <button style={s.cancelBtn} onClick={closePasswordForm}>Cancel</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── Main profile view ── */
  const SETTINGS = [
    { label: 'Notification Preferences', action: openNotifications, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg> },
    { label: 'Change Password',          action: openPasswordForm,       icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg> },
    { label: 'Roles & Permissions',      action: () => navigate('/admin/roles'),  icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg> },
  ];

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div className="profile-page admin-profile-page" style={{ position: 'relative' }}>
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
            <p className="profile-hero-kicker">ADMIN WORKSPACE</p>
            <h2 className="profile-name">{`${firstName} ${lastName}`.trim() || (profileLoading ? 'Loading profile…' : 'Administrator')}</h2>
            <p className="profile-email">{profileLoading ? 'Fetching account details…' : email || 'Email not available'}</p>
          </div>
          <span className="profile-role-chip">Administrator</span>
        </div>

        <div className="profile-content-grid">
          <div className="profile-section" style={s.section}>
            <p className="profile-section-title" style={s.sectionTitle}>Admin details</p>
            <div className="profile-card" style={s.card}>
              {[
                { label: 'Account ID',  value: profileLoading ? 'Loading...' : accountId || '—' },
                { label: 'First name',  value: profileLoading ? 'Loading…' : firstName || '—' },
                { label: 'Last name',   value: profileLoading ? 'Loading…' : lastName || '—' },
                { label: 'Username',    value: profileLoading ? 'Loading…' : username || '—' },
                { label: 'Contact number', value: profileLoading ? 'Loading…' : phoneNumber || '—' },
                { label: 'Email',       value: profileLoading ? 'Loading…' : email || '—' },
                { label: 'Role',        value: role },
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
              {SETTINGS.map((item, i) => (
                <button className="profile-setting-row" key={i} style={{ ...s.settingRow, borderTopWidth: i === 0 ? 0 : 1, width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={item.action}>
                  {item.icon}
                  <span style={s.settingLabel}>{item.label}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              ))}
            </div>
          </div>
        </div>

        {profileError && <p role="alert" style={s.error}>{profileError}</p>}
        <button className="profile-edit-button" style={s.editBtn} onClick={openEditProfile}>Edit profile</button>
        <button className="profile-page-logout" style={s.logoutBtn} onClick={handleLogout}>Log out</button>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  avatarCard: { backgroundColor: '#fff', borderRadius: '16px', padding: '24px 16px', textAlign: 'center', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  avatar: { width: '80px', height: '80px', borderRadius: '50%', backgroundColor: '#e5e7eb', margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: '18px', fontWeight: '700', color: '#0f1419', margin: '0 0 4px' },
  role: { fontSize: '13px', color: '#2563eb', fontWeight: '600', margin: 0 },
  section: { marginBottom: '14px' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '0 14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  row: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderTop: '1px solid #f3f4f6' },
  rowLabel: { fontSize: '13px', color: '#6b7280' },
  rowValue: { fontSize: '13px', fontWeight: '600', color: '#0f1419', textAlign: 'right', maxWidth: '55%' },
  settingRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '13px 0', borderTop: '1px solid #f3f4f6', cursor: 'pointer' },
  settingLabel: { flex: 1, fontSize: '13px', color: '#0f1419' },
  editBtn: { width: '100%', backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginBottom: '10px' },
  logoutBtn: { width: '100%', backgroundColor: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
  cancelBtn: { width: '100%', backgroundColor: '#f3f4f6', color: '#374151', border: 'none', borderRadius: '12px', padding: '13px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  field: { padding: '10px 0', borderTop: '1px solid #f3f4f6' },
  fieldLabel: { fontSize: '12px', fontWeight: '600', color: '#6b7280', margin: '0 0 6px' },
  input: { width: '100%', padding: '11px 13px', fontSize: '14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box' },
  error: { fontSize: '12px', color: '#dc2626', backgroundColor: '#fef2f2', borderRadius: '10px', padding: '10px 12px' },
  toggle: { width: '40px', height: '22px', borderRadius: '11px', border: 'none', position: 'relative', flexShrink: 0 },
  toggleThumb: { position: 'absolute', top: '2px', width: '18px', height: '18px', borderRadius: '50%', backgroundColor: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', transition: 'transform 0.2s' },
  toast: { position: 'absolute', top: '12px', left: '16px', right: '16px', backgroundColor: '#1e3a8a', borderRadius: '10px', padding: '12px 16px', zIndex: 99 },
  toastText: { fontSize: '13px', color: '#fff', fontWeight: '600', margin: 0, textAlign: 'center' },
};
