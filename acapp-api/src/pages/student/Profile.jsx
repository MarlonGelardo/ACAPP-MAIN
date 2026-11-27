import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';

function Profile() {
  const navigate = useNavigate();
  const name = localStorage.getItem('name') || 'Student';
  const email = localStorage.getItem('email') || '—';

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  const details = [
    { label: 'Student ID:', value: '2026-0148' },
    { label: 'Email:', value: email },
    { label: 'Phone:', value: '+63 (917) 843 2911' },
    { label: 'Program:', value: 'BS Information Technology' },
    { label: 'Section:', value: '1A' },
    { label: 'Campus:', value: 'Main Campus, Building A' },
    { label: 'Room Assignments:', value: 'BSIT Laboratories' },
  ];

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={() => navigate('/student')}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>My profile</h1>
        </div>

        <div style={s.avatarCard}>
          <div style={s.avatar}>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/>
            </svg>
          </div>
          <p style={s.avatarName}>{name}</p>
          <p style={s.avatarRole}>STUDENT</p>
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
            { label: 'Notification Settings', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg> },
            { label: 'Change Password', icon: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg> },
          ].map((item, i) => (
            <div key={i} style={{ ...s.settingRow, borderTopWidth: i === 0 ? 0 : 1 }}>
              {item.icon}
              <span style={s.settingLabel}>{item.label}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </div>
          ))}
        </div>

        <button style={s.editBtn}>Edit profile</button>
        <button style={s.logoutBtn} onClick={handleLogout}>Log out</button>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '20px 20px 0' },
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
  settingRow: { display: 'flex', alignItems: 'center', gap: '10px', paddingTop: '12px', paddingBottom: '12px', borderTop: '1px solid #f3f4f6', cursor: 'pointer' },
  settingLabel: { flex: 1, fontSize: '14px', color: '#0f1419' },
  editBtn: { width: '100%', padding: '15px', backgroundColor: '#1d4ed8', color: '#fff', border: 'none', borderRadius: '50px', fontSize: '15px', fontWeight: '700', cursor: 'pointer', marginBottom: '10px' },
  logoutBtn: { width: '100%', padding: '15px', backgroundColor: '#fff0f0', color: '#dc2626', border: 'none', borderRadius: '50px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
};

export default Profile;

