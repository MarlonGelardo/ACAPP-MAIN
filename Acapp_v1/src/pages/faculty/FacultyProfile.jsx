import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import PasswordInput from '../../components/PasswordInput';
import { useConfirm } from '../../components/useConfirm';
import { getMyProfile, getMyProfileImage, updateMyProfile, uploadMyProfileImage } from '../../services/authService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { formatDisplayName } from '../../utils/displayName';
import { ProfileIcon as Icon, ProfileLogoutButton, ProfileTopBar as TopBar } from '../ProfileDesign';

const NOTIF_META = {
  'Class announcements': { icon: 'megaphone', desc: 'Updates posted to your classes' },
  'Grade sync reminders': { icon: 'clipboard', desc: 'Reminders to sync pending grades' },
  'Student submissions': { icon: 'inbox', desc: 'Alerts when students submit work' },
  'System alerts': { icon: 'alert', desc: 'Maintenance and account notices' },
};

function passwordChecks(value) {
  return [
    value.length >= 8,
    /[a-z]/.test(value) && /[A-Z]/.test(value),
    /\d/.test(value),
    /[^A-Za-z0-9]/.test(value),
  ];
}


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
  const [profileImage, setProfileImage] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const photoInputRef = useRef(null);
  const photoUrlRef = useRef(null);
  const editBaseline = useRef(null);
  const toastTimer = useRef(null);

  const [notifPrefs, setNotifPrefs] = useState({
    'Class announcements': true,
    'Grade sync reminders': true,
    'Student submissions':  false,
    'System alerts':        true,
  });
  const [notifBaseline, setNotifBaseline] = useState(notifPrefs);
  const [passwordFields, setPasswordFields] = useState({ current: '', next: '', confirm: '' });

  useEffect(() => {
    let active = true;
    getMyProfileImage().then(url => {
      if (!active) {
        if (url) URL.revokeObjectURL(url);
        return;
      }
      photoUrlRef.current = url;
      setProfileImage(url);
    }).catch(error => { if (active) setProfileError(error.message); });
    return () => {
      active = false;
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = null;
    };
  }, []);

  async function handleProfileImageChange(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setProfileError('Profile images must be 5 MB or smaller.');
      return;
    }
    setPhotoUploading(true);
    setProfileError('');
    try {
      await uploadMyProfileImage(file);
      const nextUrl = URL.createObjectURL(file);
      if (photoUrlRef.current) URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = nextUrl;
      setProfileImage(nextUrl);
      showToast('Profile photo updated.');
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setPhotoUploading(false);
    }
  }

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
        setAccountId(String(account.id).padStart(4, '0'));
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

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  function showToast(msg) {
    window.clearTimeout(toastTimer.current);
    setToast(msg);
    toastTimer.current = window.setTimeout(() => setToast(''), 2500);
  }

  async function copyValue(label, value) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      showToast(`${label} copied.`);
    } catch {
      showToast('Copy is not available in this browser.');
    }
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
      setAccountId(String(account.id).padStart(4, '0'));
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

  if (view === 'edit') {
    const fields = [
      { label: 'First name', val: firstName, set: setFirstName, placeholder: 'e.g. Gabriel', isName: true, icon: 'user', required: true },
      { label: 'Last name', val: lastName, set: setLastName, placeholder: 'e.g. Santos', isName: true, icon: 'user', required: true },
      { label: 'Username', val: username, set: setUsername, placeholder: 'e.g. gabriel.santos', icon: 'at', required: true },
      { label: 'Email', val: email, set: setEmail, placeholder: 'e.g. gabriel@academic.edu', type: 'email', icon: 'mail', required: true },
      { label: 'Contact number', val: phoneNumber, set: setPhoneNumber, placeholder: 'e.g. +63 917 000 0000', type: 'tel', icon: 'phone' },
    ];

    return (
      <PhoneShell nav={<FacultyBottomNav />}>


        <div className="fac-prof-page">
          <div className="fac-prof-shell">
            <TopBar title="Edit Profile" onBack={cancelEditProfile} />

            <div className="fac-prof-card is-form">
              <div className="fac-prof-edit-head">
                <div className="fac-prof-avatar" aria-hidden="true">{initials}</div>
                <div>
                  <strong>{formatDisplayName({ firstName, lastName, middleName: localStorage.getItem('middleName'), department: localStorage.getItem('department') }) || 'Your name'}</strong>
                  <small>Update how you appear to students and colleagues.</small>
                </div>
              </div>

              <div className="fac-prof-edit-grid">
                {fields.map((f) => (
                  <label key={f.label} className="fac-prof-field">
                    <span>{f.label} {f.required && <i>*</i>}</span>
                    <div className="fac-prof-input-wrap">
                      <Icon name={f.icon} size={17} />
                      <input
                        className={`fac-prof-input${f.isName ? ' capitalize' : ''}`}
                        type={f.type || 'text'}
                        value={f.val}
                        placeholder={f.placeholder}
                        onChange={e => f.set(e.target.value)}
                      />
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {profileError && (
              <div role="alert" className="fac-prof-alert is-error">
                <Icon name="alert" size={18} /> <span>{profileError}</span>
              </div>
            )}

            <button type="button" className="fac-prof-btn-primary" onClick={saveProfile} disabled={profileSaving}>
              {profileSaving ? <><span className="fac-prof-spinner" /> Saving...</> : <><Icon name="check" size={17} strokeWidth={2.6} /> Save Changes</>}
            </button>
            <button type="button" className="fac-prof-btn-secondary" onClick={cancelEditProfile} disabled={profileSaving}>
              Cancel
            </button>
            <div style={{ height: '24px' }} />
          </div>
        </div>
      </PhoneShell>
    );
  }

  // ==========================================
  // NOTIFICATIONS VIEW
  // ==========================================
  if (view === 'notifications') {
    const enabledCount = Object.values(notifPrefs).filter(Boolean).length;
    const totalCount = Object.keys(notifPrefs).length;

    return (
      <PhoneShell nav={<FacultyBottomNav />}>


        <div className="fac-prof-page">
          <div className="fac-prof-shell">
            <TopBar title="Notifications" onBack={closeNotifications} />

            <div className="fac-prof-summary" role="status">
              <span>Alerts turned on</span>
              <strong>{enabledCount} / {totalCount}</strong>
            </div>

            <div className="fac-prof-card" style={{ marginBottom: 24 }}>
              {Object.entries(notifPrefs).map(([label, on], i) => {
                const meta = NOTIF_META[label];
                return (
                  <div key={label} className="fac-prof-setting-row" style={{ '--i': i }}>
                    <span className="fac-prof-setting-icon"><Icon name={meta ? meta.icon : 'bell'} size={18} /></span>
                    <span className="fac-prof-setting-text">
                      <span className="fac-prof-setting-label">{label}</span>
                      {meta && <span className="fac-prof-setting-desc">{meta.desc}</span>}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={on}
                      onClick={() => setNotifPrefs(p => ({ ...p, [label]: !p[label] }))}
                      className={`fac-prof-toggle${on ? ' is-active' : ''}`}
                      aria-label={`Toggle ${label}`}
                    >
                      <span className="fac-prof-toggle-thumb" />
                    </button>
                  </div>
                );
              })}
            </div>

            <button type="button" className="fac-prof-btn-primary" onClick={saveNotifications}>
              <Icon name="check" size={17} strokeWidth={2.6} /> Save Preferences
            </button>
            <div style={{ height: '24px' }} />
          </div>
        </div>
      </PhoneShell>
    );
  }

  // ==========================================
  // PASSWORD VIEW
  // ==========================================
  if (view === 'password') {
    const checks = passwordChecks(passwordFields.next);
    const score = checks.filter(Boolean).length;
    const strengthLabel = ['', 'Weak', 'Fair', 'Good', 'Strong'][score];
    const showMatch = passwordFields.confirm.length > 0;
    const matches = passwordFields.confirm === passwordFields.next;

    return (
      <PhoneShell nav={<FacultyBottomNav />}>


        <div className="fac-prof-page">
          <div className="fac-prof-shell">
            <TopBar title="Change Password" onBack={closePasswordForm} />

            <div className="fac-prof-card is-form">
              {[
                { label: 'Current password', key: 'current' },
                { label: 'New password', key: 'next' },
                { label: 'Confirm new password', key: 'confirm' },
              ].map((field) => (
                <label key={field.key} className="fac-prof-field">
                  <span>{field.label}</span>
                  <div className="fac-prof-input-wrapper">
                    <PasswordInput
                      placeholder="••••••••••••"
                      value={passwordFields[field.key]}
                      onChange={event => setPasswordFields(current => ({ ...current, [field.key]: event.target.value }))}
                    />
                  </div>

                  {field.key === 'next' && passwordFields.next && (
                    <>
                      <div className={`fac-prof-meter is-${score}`} aria-hidden="true">
                        {[0, 1, 2, 3].map(i => <span key={i} className={i < score ? 'is-on' : ''} />)}
                      </div>
                      <p className={`fac-prof-hint${score >= 3 ? ' is-good' : ''}`}>
                        {strengthLabel} · use 8+ characters, mixed case, a number and a symbol
                      </p>
                    </>
                  )}

                  {field.key === 'confirm' && showMatch && (
                    <p className={`fac-prof-hint ${matches ? 'is-good' : 'is-bad'}`} role="status">
                      {matches ? 'Passwords match' : 'Passwords do not match yet'}
                    </p>
                  )}
                </label>
              ))}
            </div>

            <button type="button" className="fac-prof-btn-primary" onClick={savePasswordForm}>
              <Icon name="lock" size={17} /> Update Password
            </button>
            <button type="button" className="fac-prof-btn-secondary" onClick={closePasswordForm}>Cancel</button>
            <div style={{ height: '24px' }} />
          </div>
        </div>
      </PhoneShell>
    );
  }

  // ==========================================
  // MAIN PROFILE VIEW
  // ==========================================
  const loadingValue = <span className="fac-prof-skeleton" />;
  const detailRows = [
    { icon: 'id', label: 'Account ID', value: accountId || '—', copy: !!accountId },
    { icon: 'user', label: 'First name', value: firstName || '—' },
    { icon: 'user', label: 'Last name', value: lastName || '—' },
    { icon: 'at', label: 'Username', value: username || '—', copy: !!username },
    { icon: 'phone', label: 'Contact', value: phoneNumber || '—', copy: !!phoneNumber },
    { icon: 'mail', label: 'Email', value: email || '—', copy: !!email },
    { icon: 'shield', label: 'Role', value: role },
  ];

  return (
    <PhoneShell nav={<FacultyBottomNav />}>


      <div className="fac-prof-page">
        {toast !== '' && (
          <div className="fac-prof-toast" role="status">
            <span className="fac-prof-toast-icon"><Icon name="check" size={14} strokeWidth={3} /></span>
            {toast}
          </div>
        )}

        <div className="fac-prof-shell">
          <TopBar title="My Profile" onBack={() => navigate(-1)} />

          <div className="fac-prof-hero">
            <div className="fac-prof-hero-bg" aria-hidden="true">
              <span className="fac-prof-paper" />
              <span className="fac-prof-blob" />
              <Icon name="cap" size={44} strokeWidth={1.6} className="fac-prof-doodle is-cap" />
              <Icon name="book" size={32} strokeWidth={1.6} className="fac-prof-doodle is-book" />
            </div>

            <div className="fac-prof-hero-main">
              <div className="fac-prof-avatar">{profileImage ? <img src={profileImage} alt="Profile" /> : <span>{initials}</span>}</div>
              <div className="fac-prof-hero-copy">
                <p className="fac-prof-kicker"><Icon name="cap" size={14} /> FACULTY WORKSPACE</p>
                <h2 className="fac-prof-name">{formatDisplayName({ firstName, lastName, middleName: localStorage.getItem('middleName'), department: localStorage.getItem('department') }) || (profileLoading ? 'Loading...' : 'Faculty')}</h2>
                <p className="fac-prof-email">{profileLoading ? 'Fetching...' : email || 'Email not available'}</p>
                <button type="button" onClick={() => photoInputRef.current?.click()} disabled={photoUploading} style={{ marginTop: 8, padding: '6px 10px', border: '1px solid rgba(255,255,255,.55)', borderRadius: 8, background: 'rgba(255,255,255,.12)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>{photoUploading ? 'Uploading…' : profileImage ? 'Change photo' : 'Upload photo'}</button>
                <input ref={photoInputRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={handleProfileImageChange} hidden />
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

          {profileError && (
            <div role="alert" className="fac-prof-alert is-error">
              <Icon name="alert" size={18} /> <span>{profileError}</span>
            </div>
          )}

          <div className="fac-prof-grid">
            <div className="fac-prof-section is-details">
              <h3 className="fac-prof-section-title">Faculty Details</h3>
              <div className="fac-prof-card">
                {detailRows.map((row, i) => (
                  <div className="fac-prof-row" key={row.label} style={{ '--i': i }}>
                    <span className="fac-prof-row-icon"><Icon name={row.icon} size={17} /></span>
                    <span className="fac-prof-row-label">{row.label}</span>
                    <span className="fac-prof-row-value">{profileLoading ? loadingValue : row.value}</span>
                    {row.copy && !profileLoading && (
                      <button type="button" className="fac-prof-copy" onClick={() => copyValue(row.label, row.value)} aria-label={`Copy ${row.label}`}>
                        <Icon name="copy" size={15} />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="fac-prof-section is-settings">
                <h3 className="fac-prof-section-title">Account Settings</h3>
                <div className="fac-prof-card">
                  <button type="button" className="fac-prof-setting-btn" onClick={openNotifications}>
                    <span className="fac-prof-setting-icon"><Icon name="bell" size={18} /></span>
                    <span className="fac-prof-setting-text">
                      <strong>Notification Settings</strong>
                      <small>{Object.values(notifPrefs).filter(Boolean).length} of {Object.keys(notifPrefs).length} alerts on</small>
                    </span>
                    <Icon name="chevronRight" size={17} strokeWidth={2.5} className="fac-prof-chevron" />
                  </button>

                  <button type="button" className="fac-prof-setting-btn" onClick={openPasswordForm}>
                    <span className="fac-prof-setting-icon"><Icon name="lock" size={18} /></span>
                    <span className="fac-prof-setting-text">
                      <strong>Change Password</strong>
                      <small>Keep your account secure</small>
                    </span>
                    <Icon name="chevronRight" size={17} strokeWidth={2.5} className="fac-prof-chevron" />
                  </button>
                </div>
              </div>

              <div className="fac-prof-actions">
                <button type="button" className="fac-prof-btn-primary" onClick={openEditProfile}>
                  <Icon name="pencil" size={17} /> Edit Profile
                </button>
                <ProfileLogoutButton />
              </div>
            </div>
          </div>

          <div style={{ height: '24px' }} />
        </div>
      </div>
    </PhoneShell>
  );
}
