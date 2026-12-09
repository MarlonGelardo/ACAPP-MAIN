import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import PasswordInput from '../../components/PasswordInput';
import DepartmentPicker from '../../components/DepartmentPicker';
import { useConfirm } from '../../components/useConfirm';
import { getMyProfile, getMyProfileImage, updateMyProfile, uploadMyProfileImage } from '../../services/authService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { formatDisplayName } from '../../utils/displayName';
import { ProfileIcon as Icon, ProfileLogoutButton, ProfileTopBar } from '../ProfileDesign';

const NOTIFICATION_META = {
  'Deadline reminders': { icon: 'bell', description: 'Upcoming academic deadlines' },
  'Announcement alerts': { icon: 'megaphone', description: 'News and updates from your classes' },
  'Grade updates': { icon: 'clipboard', description: 'Changes to your academic results' },
  'Organization events': { icon: 'cap', description: 'Events from your campus community' },
};

function initialsOf(firstName, lastName, fallback) {
  const src = `${firstName || ''} ${lastName || ''}`.trim() || fallback || '';
  const letters = src.split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
  return letters || '?';
}

export default function Profile() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const cachedName = localStorage.getItem('name') || '';
  const [firstName, setFirstName] = useState(localStorage.getItem('firstName') || cachedName.split(' ')[0] || '');
  const [lastName, setLastName] = useState(localStorage.getItem('lastName') || cachedName.split(' ').slice(1).join(' '));
  const name = formatDisplayName({ firstName, lastName, middleName: localStorage.getItem('middleName'), department: localStorage.getItem('department') }) || 'Student';
  const [email, setEmail] = useState(localStorage.getItem('email') || '—');
  const [phoneNumber, setPhoneNumber] = useState(localStorage.getItem('phoneNumber') || '');
  const [userId, setUserId] = useState(localStorage.getItem('username') || '');
  const [accountId, setAccountId] = useState('');
  const [role, setRole] = useState('Student');
  const [academicDetails, setAcademicDetails] = useState({ studentStatus: '', yearLevel: '', department: '' });

  const [view, setView] = useState('profile');
  const [toast, setToast] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const editBaseline = useRef(null);
  const photoInputRef = useRef(null);
  const photoUrlRef = useRef(null);
  const [profileImage, setProfileImage] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);

  // Notification prefs — lifted here so hooks never run conditionally
  const [notifPrefs, setNotifPrefs] = useState({
    'Deadline reminders':  true,
    'Announcement alerts': true,
    'Grade updates':       false,
    'Organization events': true,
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
        const accountFirstName = account.firstName || '';
        const accountLastName = account.lastName || '';
        const fullName = `${accountFirstName} ${accountLastName}`.trim();
        setFirstName(accountFirstName);
        setLastName(accountLastName);
        setEmail(account.email || '');
        setPhoneNumber(account.phoneNumber || '');
        setUserId(account.username || '');
        setAccountId(String(account.id).padStart(4, '0'));
        setRole(account.role || 'Student');
        setAcademicDetails({ studentStatus: account.studentStatus || '', yearLevel: account.yearLevel || '', department: account.department || '' });
        setProfileError('');
        localStorage.setItem('firstName', accountFirstName);
        localStorage.setItem('lastName', accountLastName);
        localStorage.setItem('name', fullName);
        localStorage.setItem('email', account.email || '');
        localStorage.setItem('phoneNumber', account.phoneNumber || '');
        localStorage.setItem('username', account.username || '');
        localStorage.setItem('role', account.role || 'Student');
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
    editBaseline.current = { firstName, lastName, userId, email, phoneNumber, academicDetails: { ...academicDetails } };
    setProfileError('');
    setView('edit');
  }

  async function cancelEditProfile() {
    const baseline = editBaseline.current;
    const currentEmail = email === '—' ? '' : email;
    const baselineEmail = baseline?.email === '—' ? '' : baseline?.email;
    const isDirty = !baseline
      || firstName !== baseline.firstName
      || lastName !== baseline.lastName
      || userId !== baseline.userId
      || currentEmail !== baselineEmail
      || phoneNumber !== baseline.phoneNumber
      || Object.keys(academicDetails).some(key => academicDetails[key] !== baseline.academicDetails?.[key]);
    if (!await confirmDiscardChanges(isDirty, confirm)) return;
    if (baseline) {
      setFirstName(baseline.firstName);
      setLastName(baseline.lastName);
      setUserId(baseline.userId);
      setEmail(baseline.email);
      setPhoneNumber(baseline.phoneNumber);
      setAcademicDetails(baseline.academicDetails);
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
    if (!firstName.trim() || !lastName.trim() || !userId.trim() || !email.trim()) {
      setProfileError('First name, last name, username, and email are required.');
      return;
    }
    if (role === 'Student' && (!academicDetails.department.trim() || academicDetails.department === 'Other')) {
      setProfileError('Choose a department or enter its name.');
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
        username: userId.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
        ...academicDetails,
        yearLevel: academicDetails.yearLevel ? Number(academicDetails.yearLevel) : null,
      });
      setFirstName(account.firstName);
      setLastName(account.lastName);
      setEmail(account.email);
      setPhoneNumber(account.phoneNumber || '');
      setUserId(account.username);
      setAccountId(String(account.id).padStart(4, '0'));
      setRole(account.role);
      setAcademicDetails({ studentStatus: account.studentStatus || '', yearLevel: account.yearLevel || '', department: account.department || '' });
      localStorage.setItem('firstName', account.firstName);
      localStorage.setItem('lastName', account.lastName);
      localStorage.setItem('name', `${account.firstName} ${account.lastName}`.trim());
      localStorage.setItem('email', account.email);
      localStorage.setItem('phoneNumber', account.phoneNumber || '');
      localStorage.setItem('username', account.username);
      localStorage.setItem('role', account.role);
      setView('profile');
      showToast('Account profile updated.');
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setProfileSaving(false);
    }
  }

  const details = [
    { icon: 'id', label: 'Account ID', value: accountId || '—' },
    { icon: 'user', label: 'First name', value: firstName || '—' },
    { icon: 'user', label: 'Last name', value: lastName || '—' },
    { icon: 'at', label: 'Username', value: userId || '—' },
    { icon: 'phone', label: 'Contact number', value: phoneNumber || '—' },
    { icon: 'mail', label: 'Email', value: email || '—' },
    { icon: 'shield', label: 'Account role', value: role },
    { icon: 'shield', label: 'Student status', value: role === 'Student' ? academicDetails.studentStatus || 'Not set' : '—' },
    { icon: 'id', label: 'Year level', value: role === 'Student' ? academicDetails.yearLevel ? `${academicDetails.yearLevel}` : 'Not set' : '—' },
    { icon: 'book', label: 'Department', value: role === 'Student' ? academicDetails.department || 'Not set' : '—' },
  ];

  /* ── EDIT PROFILE VIEW ── */
  if (view === 'edit') {
    const fields = [
      { label: 'First name', val: firstName, set: setFirstName, placeholder: 'e.g. Juan', icon: 'user', isName: true, required: true },
      { label: 'Last name', val: lastName, set: setLastName, placeholder: 'e.g. Dela Cruz', icon: 'user', isName: true, required: true },
      { label: 'Username', val: userId, set: setUserId, placeholder: 'e.g. juan.delacruz', icon: 'at', required: true },
      { label: 'Email', val: email === '—' ? '' : email, set: setEmail, type: 'email', placeholder: 'e.g. juan@academic.edu', icon: 'mail', required: true },
      { label: 'Contact number', val: phoneNumber, set: setPhoneNumber, type: 'tel', placeholder: 'e.g. +63 917 000 0000', icon: 'phone' },
      ...(role === 'Student' ? [
        { label: 'Student status', val: academicDetails.studentStatus, set: value => setAcademicDetails(p => ({ ...p, studentStatus: value })), placeholder: 'Regular or Irregular', icon: 'shield', required: true },
        { label: 'Year level', val: academicDetails.yearLevel, set: value => setAcademicDetails(p => ({ ...p, yearLevel: value })), placeholder: '1 to 4', icon: 'book', required: true },
        { label: 'Department', val: academicDetails.department, set: value => setAcademicDetails(p => ({ ...p, department: value })), icon: 'book', required: true, department: true },
      ] : []),
    ];

    return (
      <PhoneShell nav={<BottomNav />}>
        <div className="fac-prof-page student-workspace-profile">
          <div className="fac-prof-shell">
            <ProfileTopBar title="Edit Profile" onBack={cancelEditProfile} />

            <div className="fac-prof-card is-form">
              <div className="fac-prof-edit-head">
                <div className="fac-prof-avatar" aria-hidden="true">{initialsOf(firstName, lastName, name)}</div>
                <div>
                  <strong>{name}</strong>
                  <small>Keep your details current for your instructors.</small>
                </div>
              </div>
              <div className="fac-prof-edit-grid">
                {fields.map(field => field.department ? (
                  <DepartmentPicker key={field.label} className="fac-prof-field" label="Department *" value={field.val} onChange={field.set} inputClassName="fac-prof-input" />
                ) : (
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

  /* ── NOTIFICATION SETTINGS VIEW ── */
  if (view === 'notifications') {
    const enabledCount = Object.values(notifPrefs).filter(Boolean).length;
    const totalCount = Object.keys(notifPrefs).length;

    return (
      <PhoneShell nav={<BottomNav />}>
        <div className="fac-prof-page student-workspace-profile">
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

  /* ── CHANGE PASSWORD VIEW ── */
  if (view === 'password') {
    return (
      <PhoneShell nav={<BottomNav />}>
        <div className="fac-prof-page student-workspace-profile">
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
  return (
    <PhoneShell nav={<BottomNav />}>
      <div className="fac-prof-page student-workspace-profile">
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
              <div className="fac-prof-avatar">{profileImage ? <img src={profileImage} alt="Profile" /> : <span>{initialsOf(firstName, lastName, name)}</span>}</div>
              <div className="fac-prof-hero-copy">
                <p className="fac-prof-kicker"><Icon name="cap" size={14} /> STUDENT WORKSPACE</p>
                <h2 className="fac-prof-name">{name}</h2>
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

          {profileError && <div role="alert" className="fac-prof-alert is-error"><Icon name="alert" size={18} /><span>{profileError}</span></div>}

          <div className="fac-prof-grid">
            <div className="fac-prof-section is-details">
              <h3 className="fac-prof-section-title">Student Details</h3>
              <div className="fac-prof-card">
                {details.map((detail, index) => (
                  <div className="fac-prof-row" key={detail.label} style={{ '--i': index }}>
                    <span className="fac-prof-row-icon"><Icon name={detail.icon} size={17} /></span>
                    <span className="fac-prof-row-label">{detail.label}</span>
                    <span className="fac-prof-row-value">{profileLoading ? <span className="fac-prof-skeleton" /> : detail.value}</span>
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
