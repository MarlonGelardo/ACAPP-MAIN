import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';
import { getMyProfile, updateMyProfile } from '../../services/authService';

export default function Profile() {
  const navigate = useNavigate();
  const cachedName = localStorage.getItem('name') || '';
  const [firstName, setFirstName] = useState(localStorage.getItem('firstName') || cachedName.split(' ')[0] || '');
  const [lastName, setLastName] = useState(localStorage.getItem('lastName') || cachedName.split(' ').slice(1).join(' '));
  const name = `${firstName} ${lastName}`.trim() || 'Student';
  const [email, setEmail] = useState(localStorage.getItem('email') || '—');
  const [userId, setUserId] = useState(localStorage.getItem('username') || '');
  const [role, setRole] = useState('Student');

  const [view, setView] = useState('profile');
  const [toast, setToast] = useState('');
  const [profileLoading, setProfileLoading] = useState(true);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState('');

  // Notification prefs — lifted here so hooks never run conditionally
  const [notifPrefs, setNotifPrefs] = useState({
    'Deadline reminders':  true,
    'Announcement alerts': true,
    'Grade updates':       false,
    'Organization events': true,
  });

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
        setUserId(account.username || '');
        setRole(account.role || 'Student');
        setProfileError('');
        localStorage.setItem('firstName', accountFirstName);
        localStorage.setItem('lastName', accountLastName);
        localStorage.setItem('name', fullName);
        localStorage.setItem('email', account.email || '');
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

  async function handleSaveEdit() {
    if (!firstName.trim() || !lastName.trim() || !email.trim()) {
      setProfileError('First name, last name, and email are required.');
      return;
    }

    setProfileSaving(true);
    setProfileError('');
    try {
      const account = await updateMyProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
      });
      setFirstName(account.firstName);
      setLastName(account.lastName);
      setEmail(account.email);
      setUserId(account.username);
      setRole(account.role);
      localStorage.setItem('firstName', account.firstName);
      localStorage.setItem('lastName', account.lastName);
      localStorage.setItem('name', `${account.firstName} ${account.lastName}`.trim());
      localStorage.setItem('email', account.email);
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
    { label: 'Username:', value: userId || '—' },
    { label: 'Email:', value: email || '—' },
    { label: 'Account role:', value: role },
  ];

  /* ── Edit profile view ── */
  if (view === 'edit') {
    return (
      <PhoneShell nav={<BottomNav />}>
        <div style={s.page}>
          <div style={s.header}>
            <button style={s.back} onClick={() => setView('profile')}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <h1 style={s.title}>Edit profile</h1>
          </div>
          <div style={s.card}>
            {[
              { label: 'First name', val: firstName, set: setFirstName, type: 'text', placeholder: 'e.g. Juan', isName: true },
              { label: 'Last name', val: lastName, set: setLastName, type: 'text', placeholder: 'e.g. Dela Cruz', isName: true },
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
          <button style={{ ...s.logoutBtn, marginTop: '8px' }} onClick={() => setView('profile')}>Cancel</button>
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
            <button style={s.back} onClick={() => setView('profile')}>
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
          <button style={s.editBtn} onClick={() => { setView('profile'); showToast('Notification preferences saved.'); }}>Save preferences</button>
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
            <button style={s.back} onClick={() => setView('profile')}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
            </button>
            <h1 style={s.title}>Change Password</h1>
          </div>
          <div style={s.card}>
            {['Current password', 'New password', 'Confirm new password'].map((label, i) => (
              <div key={i} style={s.field}>
                <p style={s.fieldLabel}>{label}</p>
                <input style={s.input} type="password" placeholder="••••••••••••" />
              </div>
            ))}
          </div>
          <button style={s.editBtn} onClick={() => { setView('profile'); showToast('Password changed successfully.'); }}>Update password</button>
          <button style={{ ...s.logoutBtn, marginTop: '8px' }} onClick={() => setView('profile')}>Cancel</button>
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
            { label: 'Notification Settings', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>, action: () => setView('notifications') },
            { label: 'Change Password',       icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>, action: () => setView('password') },
          ].map((item, i) => (
            <button key={i} style={{ ...s.settingRow, borderTopWidth: i === 0 ? 0 : 1, width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={item.action}>
              {item.icon}
              <span style={s.settingLabel}>{item.label}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          ))}
        </div>

        <button style={s.editBtn} onClick={() => setView('edit')} disabled={profileLoading}>Edit profile</button>
        <button style={s.logoutBtn} onClick={() => { localStorage.clear(); navigate('/login'); }}>Log out</button>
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
