import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';
import PasswordInput from '../../components/PasswordInput';
import { useConfirm } from '../../components/useConfirm';
import { getMyProfile, updateMyProfile } from '../../services/authService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { ProfileIcon as Icon, ProfileLogoutButton, ProfileTopBar } from '../ProfileDesign';

const NOTIFICATION_META = {
  'System alerts': { icon: 'alert', description: 'Maintenance and account notices' },
  'User activity reports': { icon: 'clipboard', description: 'Updates to account activity' },
  'Backup notifications': { icon: 'inbox', description: 'Status of platform backups' },
  'Community review alerts': { icon: 'megaphone', description: 'Reports awaiting review' },
  'Login anomalies': { icon: 'shield', description: 'Unusual account sign-in activity' },
};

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
    const fields = [
      { label: 'First name', val: firstName, set: setFirstName, placeholder: 'e.g. Robert', icon: 'user', isName: true, required: true },
      { label: 'Last name', val: lastName, set: setLastName, placeholder: 'e.g. Jose', icon: 'user', isName: true, required: true },
      { label: 'Username', val: username, set: setUsername, placeholder: 'e.g. admin.jose', icon: 'at', required: true },
      { label: 'Email', val: email, set: setEmail, type: 'email', placeholder: 'e.g. admin@academic.edu', icon: 'mail', required: true },
      { label: 'Contact number', val: phoneNumber, set: setPhoneNumber, type: 'tel', placeholder: 'e.g. +63 917 000 0000', icon: 'phone' },
    ];

    return (
      <PhoneShell nav={<AdminBottomNav />}>
        <div className="fac-prof-page">
          <div className="fac-prof-shell">
            <ProfileTopBar title="Edit Profile" onBack={cancelEditProfile} />
            <div className="fac-prof-card is-form">
              <div className="fac-prof-edit-head">
                <div className="fac-prof-avatar" aria-hidden="true">{initials}</div>
                <div>
                  <strong>{`${firstName} ${lastName}`.trim() || 'Your name'}</strong>
                  <small>Update your administrator account details.</small>
                </div>
              </div>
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
        <div className="fac-prof-page">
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
        <div className="fac-prof-page">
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
      <div className="fac-prof-page">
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
                <h2 className="fac-prof-name">{`${firstName} ${lastName}`.trim() || (profileLoading ? 'Loading...' : 'Administrator')}</h2>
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
