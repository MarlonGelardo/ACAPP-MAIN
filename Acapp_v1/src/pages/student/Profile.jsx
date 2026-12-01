import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import PasswordInput from '../../components/PasswordInput';
import { useConfirm } from '../../components/useConfirm';
import { getMyProfile, updateMyProfile } from '../../services/authService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { clearSessionPreservingNotifications } from '../../utils/session';

export default function Profile() {
  const navigate = useNavigate();
  const confirm = useConfirm();
  const cachedName = localStorage.getItem('name') || '';
  const [firstName, setFirstName] = useState(localStorage.getItem('firstName') || cachedName.split(' ')[0] || '');
  const [lastName, setLastName] = useState(localStorage.getItem('lastName') || cachedName.split(' ').slice(1).join(' '));
  const name = `${firstName} ${lastName}`.trim() || 'Student';
  const [email, setEmail] = useState(localStorage.getItem('email') || '—');
  const [phoneNumber, setPhoneNumber] = useState(localStorage.getItem('phoneNumber') || '');
  const [userId, setUserId] = useState(localStorage.getItem('username') || '');
  const [accountId, setAccountId] = useState('');
  const [role, setRole] = useState('Student');

  const [view, setView] = useState('profile');
  const [toast, setToast] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');
  const editBaseline = useRef(null);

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
        setAccountId(String(account.id));
        setRole(account.role || 'Student');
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
    editBaseline.current = {
      firstName,
      lastName,
      userId,
      email,
      phoneNumber,
    };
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
      || phoneNumber !== baseline.phoneNumber;
    if (!await confirmDiscardChanges(isDirty, confirm)) return;
    if (baseline) {
      setFirstName(baseline.firstName);
      setLastName(baseline.lastName);
      setUserId(baseline.userId);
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
    if (!firstName.trim() || !lastName.trim() || !userId.trim() || !email.trim()) {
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
        username: userId.trim(),
        email: email.trim(),
        phoneNumber: phoneNumber.trim(),
      });
      setFirstName(account.firstName);
      setLastName(account.lastName);
      setEmail(account.email);
      setPhoneNumber(account.phoneNumber || '');
      setUserId(account.username);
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
      showToast('Account profile updated.');
    } catch (error) {
      setProfileError(error.message);
    } finally {
      setProfileSaving(false);
    }
  }

  const details = [
    { label: 'Account ID:', value: profileLoading ? 'Loading…' : accountId || '—' },
    { label: 'First name:', value: firstName || '—' },
    { label: 'Last name:', value: lastName || '—' },
    { label: 'Username:', value: userId || '—' },
    { label: 'Contact number:', value: phoneNumber || '—' },
    { label: 'Email:', value: email || '—' },
    { label: 'Account role:', value: role },
  ];

  /* ── Edit profile view ── */
  if (view === 'edit') {
    return (
      <PhoneShell nav={<BottomNav />}>
        <div style={s.page}>
          <div style={s.header}>
            <button style={s.back} onClick={cancelEditProfile}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <h1 style={s.title}>Edit profile</h1>
          </div>
          <div style={s.card}>
            {[
              { label: 'First name', val: firstName, set: setFirstName, type: 'text', placeholder: 'e.g. Juan', isName: true },
              { label: 'Last name', val: lastName, set: setLastName, type: 'text', placeholder: 'e.g. Dela Cruz', isName: true },
              { label: 'Username', val: userId, set: setUserId, type: 'text', placeholder: 'e.g. juan.delacruz' },
              { label: 'Contact number', val: phoneNumber, set: setPhoneNumber, type: 'tel', placeholder: 'e.g. +63 917 000 0000' },
              { label: 'Email', val: email === '—' ? '' : email, set: setEmail, type: 'email', placeholder: 'e.g. juan@academic.edu' },
            ].map((f, i) => (
              <div key={i} style={s.field}>
                <p style={s.fieldLabel}>{f.label}</p>
                <input style={f.isName ? { ...s.input, textTransform: 'capitalize' } : s.input} type={f.type} value={f.val} placeholder={f.placeholder} onChange={e => f.set(e.target.value)} />
              </div>
            ))}
            {profileError && <p role="alert" style={s.profileError}>{profileError}</p>}
          </div>
          <button style={s.editBtn} onClick={handleSaveEdit} disabled={profileSaving}>
            {profileSaving ? 'Saving...' : 'Save changes'}
          </button>
          <button style={{ ...s.logoutBtn, marginTop: '8px' }} onClick={cancelEditProfile}>Cancel</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── Notification settings view ── */
  if (view === 'notifications') {
    return (
      <PhoneShell nav={<BottomNav />}>
        <div style={s.page}>
          <div style={s.header}>
            <button style={s.back} onClick={closeNotifications}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <h1 style={s.title}>Notification Settings</h1>
          </div>
          <div style={s.card}>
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
      <PhoneShell nav={<BottomNav />}>
        <div style={s.page}>
          <div style={s.header}>
            <button style={s.back} onClick={closePasswordForm}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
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
          <button style={{ ...s.logoutBtn, marginTop: '8px' }} onClick={closePasswordForm}>Cancel</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── Main profile view ── */
  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        {toast !== '' && (
          <div style={s.toast}><p style={s.toastText}>{toast}</p></div>
        )}

        <div style={s.header}>
          <button style={s.back} onClick={() => navigate(-1)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>My profile</h1>
        </div>

        {profileLoading && <p style={s.profileStatus}>Syncing account profile...</p>}
        {profileError && <p role="alert" style={s.profileError}>{profileError}</p>}

        <div style={s.avatarCard}>
          <div style={s.avatar}>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <p style={s.avatarName}>{name}</p>
          <p style={s.avatarRole}>{role.toUpperCase()}</p>
        </div>

        <div style={s.card}>
          <p style={s.cardTitle}>Student details</p>
          {details.map((d, i) => (
            <div key={i} style={{ ...s.detailRow, borderTopWidth: i === 0 ? 0 : 1 }}>
              <span style={s.detailLabel}>{d.label}</span>
              <span style={s.detailValue}>{d.value}</span>
            </div>
          ))}
        </div>

        <div style={s.card}>
          <p style={s.cardTitle}>Account Settings</p>
          {[
            { label: 'Notification Settings', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>, action: openNotifications },
            { label: 'Change Password',       icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>, action: openPasswordForm },
          ].map((item, i) => (
            <button key={i} style={{ ...s.settingRow, borderTopWidth: i === 0 ? 0 : 1, width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={item.action}>
              {item.icon}
              <span style={s.settingLabel}>{item.label}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          ))}
        </div>

        <button style={s.editBtn} onClick={openEditProfile} disabled={profileLoading}>Edit profile</button>
        <button style={s.logoutBtn} onClick={handleLogout}>Log out</button>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '20px 20px 0', position: 'relative' },
  header: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px' },
  back: { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  avatarCard: { backgroundColor: '#fff', borderRadius: '16px', padding: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  avatar: { width: '72px', height: '72px', borderRadius: '50%', backgroundColor: '#e5e7eb', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' },
  avatarName: { fontSize: '17px', fontWeight: '700', color: '#0f1419', margin: '0 0 4px' },
  avatarRole: { fontSize: '12px', fontWeight: '700', color: '#6b7280', letterSpacing: '1px' },
  card: { backgroundColor: '#fff', borderRadius: '16px', padding: '16px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', marginBottom: '12px' },
  detailRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', paddingBottom: '10px', borderTop: '1px solid #f3f4f6' },
  detailLabel: { fontSize: '13px', color: '#6b7280' },
  detailValue: { fontSize: '13px', fontWeight: '600', color: '#0f1419', textAlign: 'right', maxWidth: '55%' },
  profileStatus: { fontSize: '12px', color: '#6b7280', margin: '-12px 0 12px' },
  profileError: { fontSize: '12px', lineHeight: '1.4', color: '#dc2626', margin: '0 0 12px', overflowWrap: 'anywhere' },
  settingRow: { display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '12px', paddingBottom: '12px', borderTop: '1px solid #f3f4f6' },
  settingLabel: { flex: 1, fontSize: '14px', color: '#0f1419' },
  editBtn: { width: '100%', padding: '15px', backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '50px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', marginBottom: '10px' },
  logoutBtn: { width: '100%', padding: '15px', backgroundColor: '#fff0f0', color: '#dc2626', border: 'none', borderRadius: '50px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  field: { marginBottom: '12px' },
  fieldLabel: { fontSize: '13px', fontWeight: '600', color: '#0f1419', margin: '0 0 6px' },
  input: { width: '100%', padding: '12px 14px', fontSize: '14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box' },
  toggle: { width: '40px', height: '22px', borderRadius: '11px', border: 'none', position: 'relative', flexShrink: 0 },
  toggleThumb: { position: 'absolute', top: '2px', width: '18px', height: '18px', borderRadius: '50%', backgroundColor: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', transition: 'transform 0.2s' },
  toast: { position: 'absolute', top: '12px', left: '20px', right: '20px', backgroundColor: '#1e3a8a', borderRadius: '10px', padding: '12px 16px', zIndex: 99 },
  toastText: { fontSize: '13px', color: '#fff', fontWeight: '600', margin: 0, textAlign: 'center' },
};
