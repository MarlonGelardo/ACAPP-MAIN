import { useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';

export default function StudentModuleDetails() {
  const navigate = useNavigate();

  return (
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        <div style={s.header}>
          <button style={s.back} onClick={() => navigate('/student/learning-materials', { replace: true })} aria-label="Go back">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <h1 style={s.title}>Module details</h1>
        </div>
        <div style={s.card}>
          <h2 style={s.cardTitle}>Choose a shared course material</h2>
          <p style={s.message}>Only files attached to your enrolled subjects are available. Open the learning materials list to view and download current files.</p>
          <button style={s.link} onClick={() => navigate('/student/learning-materials')}>View learning materials</button>
        </div>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 20px 0' },
  header: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' },
  back: { background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' },
  title: { fontSize: '20px', fontWeight: '700', color: '#0f1419', margin: 0 },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '18px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '16px', fontWeight: '700', color: '#0f1419', margin: '0 0 8px' },
  message: { fontSize: '13px', lineHeight: '1.5', color: '#6b7280', margin: '0 0 14px' },
  link: { border: 'none', background: 'none', color: '#2563eb', fontWeight: '700', padding: 0, cursor: 'pointer' },
};
