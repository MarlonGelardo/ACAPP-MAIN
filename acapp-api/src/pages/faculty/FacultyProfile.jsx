import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';

function FacultyProfile() {
  const navigate = useNavigate();
  const firstName = localStorage.getItem('firstName') || 'Luigie';
  const lastName = localStorage.getItem('lastName') || 'Delos Reyes';
  const email = localStorage.getItem('email') || 'luigie.delosreyes@academic.edu';

  function handleLogout() {
    localStorage.clear();
    navigate('/login');
  }

  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate('/faculty')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h1 style={s.title}>My profile</h1>
        </div>

        {/* Avatar card */}
        <div style={s.avatarCard}>
          <div style={s.avatar}>
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <p style={s.name}>{firstName} {lastName}</p>
          <p style={s.role}>Faculty</p>
        </div>

        {/* Faculty details */}
        <div style={s.section}>
          <p style={s.sectionTitle}>Faculty details</p>
          <div style={s.card}>
            {[
              { label: 'Faculty ID', value: '2026-0148' },
              { label: 'Email:', value: email },
              { label: 'Phone:', value: '+63 (917) 843 2911' },
              { label: 'Department', value: 'BS Information Technology' },
              { label: 'Campus Location:', value: 'Main Campus, Building A' },
              { label: 'Office Room', value: 'BSIT Faculty' },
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
            <div style={s.settingRow}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
              </svg>
              <span style={s.settingLabel}>Notification Settings</span>
            </div>
            <div style={{ ...s.settingRow, borderTopWidth: 1 }}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/>
              </svg>
              <span style={s.settingLabel}>Change Password</span>
            </div>
          </div>
        </div>

        <button style={s.editBtn}>Edit profile</button>
        <button style={s.logoutBtn} onClick={handleLogout}>Log out</button>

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
  settingRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '13px 0', borderTop: '1px solid #f3f4f6' },
  settingLabel: { fontSize: '13px', color: '#0f1419' },
  editBtn: { width: '100%', backgroundColor: '#1e3a8a', color: '#fff', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginBottom: '10px' },
  logoutBtn: { width: '100%', backgroundColor: '#fef2f2', color: '#dc2626', border: 'none', borderRadius: '12px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
};

export default FacultyProfile;
