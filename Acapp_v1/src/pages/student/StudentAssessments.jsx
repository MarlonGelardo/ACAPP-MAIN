import { useLocation, useNavigate } from 'react-router-dom';
import BottomNav from '../../components/BottomNav';
import PhoneShell from '../../components/PhoneShell';

export default function StudentAssessments() {
  const navigate = useNavigate();
  const location = useLocation();
  const returnTo = location.state?.returnTo || '/student';
  const subjectId = location.state?.subjectId;
  const stateForChild = { returnTo: '/student/assessments', ...(subjectId ? { subjectId } : {}) };

  return (
    <PhoneShell nav={<BottomNav />}>
      <main className="student-workspace-page" style={styles.page}>
        <header className="student-workspace-hero" style={styles.hero}>
          <button className="uniform-btn" type="button" style={styles.back} onClick={() => navigate(returnTo)} aria-label="Go back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <p style={styles.eyebrow}>Academic Record</p>
          <h1 style={styles.title}>Exams &amp; Schoolworks</h1>
          <p style={styles.subtitle}>View exam schedules and manage your class assignments in one place.</p>
        </header>

        <section aria-label="Exams and schoolworks" style={styles.cards}>
          <button className="uniform-btn uniform-card" type="button" style={styles.card} onClick={() => navigate('/student/exams', { state: stateForChild })}>
            <span style={{ ...styles.icon, background: '#ecfeff', color: '#0891b2' }} aria-hidden="true">
              <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" /><path d="M16 2v4M8 2v4M3 10h18M8 14h3M8 18h8" /></svg>
            </span>
            <span style={styles.cardText}><strong>Exam schedules</strong><span>Check upcoming and past exams for your enrolled classes.</span></span>
            <span style={styles.arrow} aria-hidden="true">›</span>
          </button>

          <button className="uniform-btn uniform-card" type="button" style={styles.card} onClick={() => navigate('/student/deadlines', { state: stateForChild })}>
            <span style={{ ...styles.icon, background: '#f5f3ff', color: '#7c3aed' }} aria-hidden="true">
              <svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6M8 13h8M8 17h8" /></svg>
            </span>
            <span style={styles.cardText}><strong>Schoolworks</strong><span>Review deadlines, submit work, and track submissions.</span></span>
            <span style={styles.arrow} aria-hidden="true">›</span>
          </button>
        </section>
      </main>
    </PhoneShell>
  );
}

const styles = {
  page: { minHeight: '100vh', paddingBottom: 32, background: '#f4fafd' },
  hero: { position: 'relative', padding: '32px', background: 'linear-gradient(135deg, #e9e7ff 0%, #d8e5ff 55%, #c7eaf3 100%)', borderBottomLeftRadius: 26, borderBottomRightRadius: 26, marginBottom: 24 },
  back: { width: 38, height: 38, border: 0, borderRadius: 12, background: 'rgba(255,255,255,.75)', display: 'grid', placeItems: 'center', marginBottom: 18, cursor: 'pointer' },
  eyebrow: { margin: '0 0 5px', color: '#6d28d9', fontSize: 11, fontWeight: 700, letterSpacing: 1.2, textTransform: 'uppercase' },
  title: { margin: '0 0 6px', color: '#0f1419', fontSize: 26, fontWeight: 800, letterSpacing: -0.5 },
  subtitle: { margin: 0, color: '#4b5563', fontSize: 13, fontWeight: 500, lineHeight: 1.5 },
  cards: { display: 'grid', gap: 14, padding: '0 32px' },
  card: { display: 'flex', alignItems: 'center', gap: 16, width: '100%', padding: 18, border: 0, borderRadius: 16, background: '#fff', textAlign: 'left', cursor: 'pointer', boxShadow: '0 4px 16px rgba(15,20,25,.06)' },
  icon: { width: 48, height: 48, flexShrink: 0, display: 'grid', placeItems: 'center', borderRadius: 14 },
  cardText: { display: 'grid', gap: 5, flex: 1, color: '#0f1419' },
  arrow: { color: '#9ca3af', fontSize: 28, lineHeight: 1 },
};
