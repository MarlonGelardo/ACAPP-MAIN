import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import PasswordInput from '../../components/PasswordInput';
import { useConfirm } from '../../components/useConfirm';
import { getMyProfile, updateMyProfile } from '../../services/authService';
import { confirmDiscardChanges } from '../../utils/confirmations';
import { clearSessionPreservingNotifications } from '../../utils/session';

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
    editBaseline.current = { firstName, lastName, userId, email, phoneNumber };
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
    { label: 'Account ID', value: profileLoading ? 'Loading…' : accountId || '—' },
    { label: 'First name', value: firstName || '—' },
    { label: 'Last name', value: lastName || '—' },
    { label: 'Username', value: userId || '—' },
    { label: 'Contact number', value: phoneNumber || '—' },
    { label: 'Email', value: email || '—' },
    { label: 'Account role', value: role },
  ];

  /* ── EDIT PROFILE VIEW ── */
  if (view === 'edit') {
    return (
      <PhoneShell nav={<BottomNav />}>
        <div style={s.page}>
          <div style={s.heroHeader}>
            <div style={s.heroBlobA} />
            <div style={s.heroBlobB} />
            <button style={s.backOnHero} onClick={cancelEditProfile} aria-label="Back">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <p style={s.heroEyebrow}>Account</p>
              <h1 style={s.heroTitle}>Edit profile</h1>
              <p style={s.heroSub}>Keep your details accurate for your instructors.</p>
            </div>
          </div>

          <div style={s.content}>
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
                  <input
                    style={f.isName ? { ...s.input, textTransform: 'capitalize' } : s.input}
                    type={f.type}
                    value={f.val}
                    placeholder={f.placeholder}
                    onChange={e => f.set(e.target.value)}
                  />
                </div>
              ))}
              {profileError && (
                <div role="alert" style={s.errorBanner}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  <p style={s.errorText}>{profileError}</p>
                </div>
              )}
            </div>

            <button
              style={{ ...s.primaryBtn, ...(profileSaving ? s.primaryBtnDisabled : {}) }}
              onClick={handleSaveEdit}
              disabled={profileSaving}
            >
              {profileSaving ? 'Saving…' : 'Save changes'}
            </button>
            <button style={s.cancelBtn} onClick={cancelEditProfile}>Cancel</button>
            <div style={{ height: 24 }} />
          </div>
        </div>
      </PhoneShell>
    );
  }

  /* ── NOTIFICATION SETTINGS VIEW ── */
  if (view === 'notifications') {
    return (
      <PhoneShell nav={<BottomNav />}>
        <div style={s.page}>
          <div style={s.heroHeader}>
            <div style={s.heroBlobA} />
            <div style={s.heroBlobB} />
            <button style={s.backOnHero} onClick={closeNotifications} aria-label="Back">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <p style={s.heroEyebrow}>Preferences</p>
              <h1 style={s.heroTitle}>Notifications</h1>
              <p style={s.heroSub}>Choose what updates you want to receive.</p>
            </div>
          </div>

          <div style={s.content}>
            <div style={s.card}>
              {Object.entries(notifPrefs).map(([label, on], i) => (
                <div key={i} style={{ ...s.settingRow, borderTopWidth: i === 0 ? 0 : 1 }}>
                  <span style={s.settingLabel}>{label}</span>
                  <button
                    onClick={() => setNotifPrefs(p => ({ ...p, [label]: !p[label] }))}
                    style={{ ...s.toggle, background: on ? 'linear-gradient(135deg, #0891b2, #2563eb)' : '#d1d5db' }}
                    aria-pressed={on}
                    aria-label={`Toggle ${label}`}
                  >
                    <div style={{ ...s.toggleThumb, transform: on ? 'translateX(18px)' : 'translateX(2px)' }} />
                  </button>
                </div>
              ))}
            </div>

            <button style={s.primaryBtn} onClick={saveNotifications}>Save preferences</button>
            <div style={{ height: 24 }} />
          </div>
        </div>
      </PhoneShell>
    );
  }

  /* ── CHANGE PASSWORD VIEW ── */
  if (view === 'password') {
    return (
      <PhoneShell nav={<BottomNav />}>
        <div style={s.page}>
          <div style={s.heroHeader}>
            <div style={s.heroBlobA} />
            <div style={s.heroBlobB} />
            <button style={s.backOnHero} onClick={closePasswordForm} aria-label="Back">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <p style={s.heroEyebrow}>Security</p>
              <h1 style={s.heroTitle}>Change password</h1>
              <p style={s.heroSub}>Use a strong password you don't reuse elsewhere.</p>
            </div>
          </div>

          <div style={s.content}>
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

            <button style={s.primaryBtn} onClick={savePasswordForm}>Update password</button>
            <button style={s.cancelBtn} onClick={closePasswordForm}>Cancel</button>
            <div style={{ height: 24 }} />
          </div>
        </div>
      </PhoneShell>
    );
  }

  /* ── MAIN PROFILE VIEW (FULL WIDTH WEB LAYOUT) ── */
  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        {toast !== '' && (
          <div style={s.toast}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
            <p style={s.toastText}>{toast}</p>
          </div>
        )}

        {/* Full-width Hero */}
        <div style={s.heroHeader}>
          <div style={s.heroBlobA} />
          <div style={s.heroBlobB} />
          <button style={s.backOnHero} onClick={() => navigate(-1)} aria-label="Back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>

          <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={s.avatarRing}>
              <div style={s.avatarInner}>
                <span style={s.avatarInitials}>{initialsOf(firstName, lastName, name)}</span>
              </div>
            </div>
            <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
              <p style={{ ...s.heroEyebrow, margin: 0 }}>Signed in as</p>
              <h1 style={{ ...s.heroTitleProfile, margin: 0 }}>{name}</h1>
              <span style={s.roleChip}>{role.toUpperCase()}</span>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div style={s.content}>
          {profileLoading && (
            <p style={s.profileStatus}>Syncing account profile…</p>
          )}
          {profileError && (
            <div role="alert" style={s.errorBanner}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <p style={s.errorText}>{profileError}</p>
            </div>
          )}

          <div style={s.animatedContent}>
            
            {/* Student Details Card */}
            <div style={s.card}>
              <div style={s.cardHeaderRow}>
                <div style={s.cardIconBubble}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                </div>
                <p style={s.cardTitle}>Student details</p>
              </div>
              {details.map((d, i) => (
                <div key={i} style={{ ...s.detailRow, borderTopWidth: i === 0 ? 0 : 1 }}>
                  <span style={s.detailLabel}>{d.label}</span>
                  <span style={s.detailValue}>{d.value}</span>
                </div>
              ))}
            </div>

            {/* Account Settings Card */}
            <div style={s.card}>
              <div style={s.cardHeaderRow}>
                <div style={s.cardIconBubble}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 11-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 11-4 0v-.09A1.65 1.65 0 008 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 11-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 110-4h.09A1.65 1.65 0 004.6 8a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 112.83-2.83l.06.06a1.65 1.65 0 001.82.33H9a1.65 1.65 0 001-1.51V3a2 2 0 114 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 112.83 2.83l-.06.06a1.65 1.65 0 00-.33 1.82V9a1.65 1.65 0 001.51 1H21a2 2 0 110 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg>
                </div>
                <p style={s.cardTitle}>Account settings</p>
              </div>
              {[
                { label: 'Notification preferences', action: openNotifications, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg> },
                { label: 'Change password', action: openPasswordForm, icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0891b2" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg> },
              ].map((item, i) => (
                <button
                  key={i}
                  className="profile-setting-btn"
                  style={{ ...s.settingRow, borderTopWidth: i === 0 ? 0 : 1 }}
                  onClick={item.action}
                >
                  <div style={s.settingIconBubble}>{item.icon}</div>
                  <span style={s.settingLabel}>{item.label}</span>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#c7cdd4" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
                </button>
              ))}
            </div>

            {/* Bottom Buttons */}
            <button className="profile-primary-btn" style={s.primaryBtn} onClick={openEditProfile} disabled={profileLoading}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
              Edit profile
            </button>
            
            <button className="profile-logout-btn" style={s.logoutBtn} onClick={handleLogout}>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#dc2626" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
              Log out
            </button>

          </div>
        </div>
      </div>

      <style>{`
        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .profile-setting-btn:hover {
          background-color: #f8fafc !important;
          border-radius: 8px;
        }
        .profile-primary-btn:hover {
          opacity: 0.9;
          transform: translateY(-1px);
        }
        .profile-primary-btn:active {
          transform: translateY(1px);
        }
        .profile-logout-btn:hover {
          background-color: #dc2626 !important;
          color: #ffffff !important;
          border-color: #dc2626 !important;
        }
        .profile-logout-btn:hover svg {
          stroke: #ffffff !important;
        }
        .profile-logout-btn:active {
          transform: scale(0.98);
        }
      `}</style>
    </PhoneShell>
  );
}

/* ─────────── STYLES ─────────── */
const s = {
  page: {
    backgroundColor: '#f4fafd',
    minHeight: '100vh', // Forces the page to stretch to the bottom of the screen
    paddingBottom: 24,
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
  },
  content: {
    padding: '0 32px',
    width: '100%',
    boxSizing: 'border-box',
    flex: 1, // Pushes content to fill the remaining height
  },
  animatedContent: {
    animation: 'fadeUp 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
    display: 'flex',
    flexDirection: 'column',
  },

  /* HERO */
  heroHeader: {
    position: 'relative',
    padding: '32px',
    background: 'linear-gradient(135deg, #dff2f8 0%, #c7eaf3 55%, #b3e2ef 100%)',
    borderBottomLeftRadius: 26,
    borderBottomRightRadius: 26,
    overflow: 'hidden',
    marginBottom: 24,
  },
  heroBlobA: {
    position: 'absolute',
    width: 250, height: 250,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(6,182,212,0.22) 0%, rgba(6,182,212,0) 70%)',
    top: -70, right: -50,
  },
  heroBlobB: {
    position: 'absolute',
    width: 200, height: 200,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(37,99,235,0.18) 0%, rgba(37,99,235,0) 70%)',
    bottom: -60, left: -30,
  },
  backOnHero: {
    width: 36, height: 36,
    borderRadius: 12,
    border: 'none',
    background: 'rgba(255,255,255,0.7)',
    backdropFilter: 'blur(6px)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    cursor: 'pointer',
    marginBottom: 16,
    position: 'relative', zIndex: 1,
    boxShadow: '0 2px 6px rgba(15,20,25,0.08)',
  },
  heroEyebrow: {
    fontSize: 11, fontWeight: 700, letterSpacing: 1.2,
    color: '#0891b2', textTransform: 'uppercase',
  },
  heroTitle: {
    fontSize: 26, fontWeight: 800, color: '#0f1419',
    margin: '0 0 4px', letterSpacing: -0.5,
  },
  heroTitleProfile: {
    fontSize: 24, fontWeight: 800, color: '#0f1419',
    letterSpacing: -0.5,
    overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
  },
  heroSub: {
    fontSize: 13, color: '#4b5563', margin: 0, fontWeight: 500,
  },
  roleChip: {
    display: 'inline-block',
    fontSize: 10, fontWeight: 700, letterSpacing: 0.8,
    color: '#0891b2',
    backgroundColor: 'rgba(255,255,255,0.72)',
    padding: '4px 10px', borderRadius: 20,
    border: '1px solid rgba(8,145,178,0.25)',
    alignSelf: 'flex-start',
  },

  /* AVATAR */
  avatarRing: {
    width: 80, height: 80, borderRadius: '50%',
    background: 'linear-gradient(135deg, #06b6d4, #2563eb)',
    padding: 3,
    flexShrink: 0,
    boxShadow: '0 6px 18px rgba(37,99,235,0.28)',
  },
  avatarInner: {
    width: '100%', height: '100%', borderRadius: '50%',
    background: '#fff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  avatarInitials: {
    fontSize: 28, fontWeight: 800, letterSpacing: -0.5,
    background: 'linear-gradient(135deg, #0891b2, #2563eb)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    backgroundClip: 'text',
  },

  /* CARDS */
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: '20px',
    marginBottom: '14px',
    boxShadow: '0 4px 18px rgba(15,20,25,0.06)',
  },
  cardHeaderRow: {
    display: 'flex', alignItems: 'center', gap: 10,
    marginBottom: 12,
  },
  cardIconBubble: {
    width: 28, height: 28, borderRadius: 9,
    background: 'linear-gradient(135deg, #ecfeff, #e0f2fe)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  cardTitle: {
    fontSize: 15, fontWeight: 700, color: '#0f1419',
    margin: 0,
  },

  /* DETAIL ROWS */
  detailRow: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    paddingTop: 12, paddingBottom: 12,
    borderTop: '1px solid #eef2f7',
    gap: 12,
  },
  detailLabel: { fontSize: 13.5, color: '#6b7280', flexShrink: 0 },
  detailValue: {
    fontSize: 13.5, fontWeight: 600, color: '#0f1419',
    textAlign: 'right', maxWidth: '60%',
    overflowWrap: 'anywhere',
  },

  /* SETTING ROWS */
  settingRow: {
    display: 'flex', alignItems: 'center', gap: 10,
    paddingTop: 14, paddingBottom: 14,
    borderTop: '1px solid #eef2f7',
    width: '100%',
    background: 'none',
    borderLeft: 'none',
    borderRight: 'none',
    borderBottom: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'background 0.15s ease',
  },
  settingIconBubble: {
    width: 32, height: 32, borderRadius: 10,
    background: '#eff6ff',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0,
  },
  settingLabel: {
    flex: 1, fontSize: 14, color: '#0f1419', fontWeight: 500,
  },

  /* TOGGLE */
  toggle: {
    width: 40, height: 22, borderRadius: 11,
    border: 'none', position: 'relative', flexShrink: 0,
    cursor: 'pointer',
    transition: 'background 0.2s ease',
    padding: 0,
  },
  toggleThumb: {
    position: 'absolute', top: 2,
    width: 18, height: 18, borderRadius: '50%',
    backgroundColor: '#fff',
    boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
    transition: 'transform 0.2s ease',
  },

  /* FORM */
  field: { marginBottom: 16 },
  fieldLabel: {
    fontSize: 12.5, fontWeight: 700, color: '#374151',
    margin: '0 0 6px',
  },
  input: {
    width: '100%', padding: '12px 14px',
    fontSize: 14,
    border: '1.5px solid #e5e7eb',
    borderRadius: 10,
    outline: 'none',
    backgroundColor: '#f8fafc',
    color: '#0f1419',
    boxSizing: 'border-box',
  },

  /* BUTTONS */
  primaryBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    width: '100%',
    padding: '15px',
    background: 'linear-gradient(135deg, #0891b2, #2563eb)',
    color: '#fff', border: 'none', borderRadius: 50,
    fontSize: 14, fontWeight: 700, cursor: 'pointer',
    boxShadow: '0 4px 14px rgba(37,99,235,0.28)',
    marginBottom: 10,
    transition: 'all 0.2s ease',
  },
  primaryBtnDisabled: {
    background: '#cbd5e1',
    boxShadow: 'none',
    cursor: 'not-allowed',
  },
  logoutBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    width: '100%',
    padding: '15px',
    backgroundColor: '#fee2e2',
    color: '#dc2626',
    border: '1.5px solid transparent',
    borderRadius: 50,
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  cancelBtn: {
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
    width: '100%',
    padding: '15px',
    backgroundColor: '#f3f4f6',
    color: '#4b5563',
    border: '1.5px solid transparent',
    borderRadius: 50,
    fontSize: 14,
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'all 0.2s ease',
    marginTop: '8px',
  },

  /* BANNERS & TOAST */
  profileStatus: {
    fontSize: 12, color: '#6b7280', margin: '0 0 12px',
  },
  errorBanner: {
    display: 'flex', alignItems: 'flex-start', gap: 10,
    background: '#fef2f2', borderRadius: 12,
    padding: '12px 14px', marginBottom: 12,
    border: '1px solid #fecaca',
  },
  errorText: {
    fontSize: 12.5, lineHeight: 1.45,
    color: '#b91c1c', margin: 0, overflowWrap: 'anywhere',
  },
  toast: {
    position: 'fixed', top: 24, left: '50%', transform: 'translateX(-50%)',
    backgroundColor: '#0f1419', borderRadius: 30,
    padding: '10px 20px', zIndex: 999,
    display: 'flex', alignItems: 'center', gap: 8,
    boxShadow: '0 8px 24px rgba(15,20,25,0.25)',
    animation: 'fadeUp 0.3s ease-out both',
  },
  toastText: {
    fontSize: 13, color: '#fff', fontWeight: 600, margin: 0,
  },
};