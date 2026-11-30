import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';
import { getMyProfile } from '../../services/authService';

export default function FacultyProfile() {
  const navigate = useNavigate();

  const [firstName, setFirstName] = useState(localStorage.getItem('firstName') || '');
  const [lastName,  setLastName]  = useState(localStorage.getItem('lastName')  || '');
  const [email,     setEmail]     = useState(localStorage.getItem('email')     || '');
  const [username,  setUsername]  = useState(localStorage.getItem('username')  || '');
  const [phone,     setPhone]     = useState('+63 (917) 843 2911');

  const [view, setView] = useState('profile'); // 'profile' | 'edit' | 'notifications' | 'password'
  const [toast, setToast] = useState('');
  const [profileError, setProfileError] = useState('');

  const [notifPrefs, setNotifPrefs] = useState({
    'Class announcements': true,
    'Grade sync reminders': true,
    'Student submissions':  false,
    'System alerts':        true,
  });

  useEffect(() => {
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
        localStorage.setItem('firstName', account.firstName);
        localStorage.setItem('lastName', account.lastName);
        localStorage.setItem('email', account.email);
        localStorage.setItem('username', account.username);
        localStorage.setItem('name', `${account.firstName} ${account.lastName}`.trim());
        setProfileError('');
      } catch (error) {
        if (active) setProfileError(error.message);
      } finally {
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
  }, []);

  function showToast(msg) { setToast(msg); setTimeout(() => setToast(''), 2500); }

  function handleLogout() { localStorage.clear(); navigate('/login'); }

  /* ── Edit view ── */
  if (view === 'edit') {
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={() => setView('profile')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>Edit profile</h1>
          </div>
          <div style={s.card}>
            {[
              { label: 'First name', val: firstName, set: setFirstName, placeholder: 'e.g. Gabriel', isName: true },
              { label: 'Last name',  val: lastName,  set: setLastName,  placeholder: 'e.g. Santos', isName: true },
              { label: 'Email',      val: email,     set: setEmail,     placeholder: 'e.g. gabriel@academic.edu', type: 'email' },
              { label: 'Phone',      val: phone,     set: setPhone,     placeholder: 'e.g. +63 917 000 0000',   type: 'tel' },
            ].map((f, i) => (
              <div key={i} style={s.field}>
                <p style={s.fieldLabel}>{f.label}</p>
                <input style={f.isName ? { ...s.input, textTransform: 'capitalize' } : s.input} type={f.type || 'text'} value={f.val} placeholder={f.placeholder} onChange={e => f.set(e.target.value)} />
              </div>
            ))}
          </div>
          <button style={s.editBtn} onClick={() => { localStorage.setItem('firstName', firstName); localStorage.setItem('lastName', lastName); localStorage.setItem('name', `${firstName} ${lastName}`.trim()); setView('profile'); showToast('Profile updated.'); }}>Save changes</button>
          <button style={s.logoutBtn} onClick={() => setView('profile')}>Cancel</button>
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
            <button style={s.backBtn} onClick={() => setView('profile')}>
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
          <button style={s.editBtn} onClick={() => { setView('profile'); showToast('Notification preferences saved.'); }}>Save preferences</button>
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
            <button style={s.backBtn} onClick={() => setView('profile')}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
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
          <button style={s.logoutBtn} onClick={() => setView('profile')}>Cancel</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── Main profile view ── */
  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={{ ...s.page, position: 'relative' }}>
        {toast !== '' && <div style={s.toast}><p style={s.toastText}>{toast}</p></div>}

        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>My profile</h1>
        </div>

        {/* Avatar card */}
        <div style={s.avatarCard}>
          <div style={s.avatar}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <p style={s.name}>{firstName} {lastName}</p>
          <p style={s.role}>Faculty</p>
        </div>
        {profileError && <p role="alert" style={s.error}>{profileError}</p>}

        {/* Faculty details */}
        <div style={s.section}>
          <p style={s.sectionTitle}>Faculty details</p>
          <div style={s.card}>
            {[
              { label: 'Faculty ID',       value: username || '2026-0148' },
              { label: 'Email:',           value: email },
              { label: 'Phone:',           value: phone },
              { label: 'Department',       value: 'BS Information Technology' },
              { label: 'Campus Location:', value: 'Main Campus, Building A' },
              { label: 'Office Room',      value: 'BSIT Faculty' },
            ].map((row, i) => (
              <div key={i} style={{ ...s.row, borderTopWidth: i === 0 ? 0 : 1 }}>
                <span style={s.rowLabel}>{row.label}</span>
                <span style={s.rowValue}>{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Account Settings */}
        <div style={s.section}>
          <p style={s.sectionTitle}>Account Settings</p>
          <div style={s.card}>
            {[
              { label: 'Notification Settings', action: () => setView('notifications'),
                icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/></svg> },
              { label: 'Change Password', action: () => setView('password'),
                icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg> },
            ].map((item, i) => (
              <button key={i} style={{ ...s.settingRow, borderTopWidth: i === 0 ? 0 : 1, width: '100%', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={item.action}>
                {item.icon}
                <span style={s.settingLabel}>{item.label}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
              </button>
            ))}
          </div>
        </div>

        <button style={s.editBtn} onClick={() => setView('edit')}>Edit profile</button>
        <button style={s.logoutBtn} onClick={handleLogout}>Log out</button>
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
  editBtn:      { width: '100%', backgroundColor: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '50px', padding: '15px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', marginBottom: '10px' },
  logoutBtn:    { width: '100%', backgroundColor: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '50px', padding: '15px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
  field:        { padding: '10px 0', borderTop: '1px solid #f3f4f6' },
  fieldLabel:   { fontSize: '12px', fontWeight: '600', color: '#6b7280', margin: '0 0 6px' },
  input:        { width: '100%', padding: '11px 13px', fontSize: '14px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box' },
  toggle:       { width: '40px', height: '22px', borderRadius: '11px', position: 'relative', flexShrink: 0 },
  toggleThumb:  { position: 'absolute', top: '2px', width: '18px', height: '18px', borderRadius: '50%', backgroundColor: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.2)', transition: 'transform 0.2s' },
  toast:        { position: 'absolute', top: '12px', left: '16px', right: '16px', backgroundColor: '#1e3a8a', borderRadius: '10px', padding: '12px 16px', zIndex: 99 },
  toastText:    { fontSize: '13px', color: '#fff', fontWeight: '600', margin: 0, textAlign: 'center' },
};
