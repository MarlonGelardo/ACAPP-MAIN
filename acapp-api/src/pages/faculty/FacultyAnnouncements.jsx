import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';

const ALL_ANNOUNCEMENTS = [
  { title: 'Class Suspension Next Week', desc: 'Nov 15 Class suspension due to University Sync assembly and strategic planning.', date: 'MW 1:00 PM - Nov 12', tag: 'IMPORTANT', tagColor: '#dc2626' },
  { title: 'Submission of Activity 5', desc: 'Submit the UML structural diagrams in this app.', date: 'TTh 9:00 AM - Nov 10', tag: 'GENERAL', tagColor: '#2563eb' },
  { title: 'Exam Blueprint Uploaded', desc: 'Students can now view the review guidelines for the upcoming midterm exam.', date: 'MW 3:30 PM - Nov 08', tag: 'GENERAL', tagColor: '#2563eb' },
  { title: 'Midterm Exam Schedule', desc: 'Schedule has been finalized. Ensure students are checked for proper clearances.', date: 'Lab 3 - Nov 05', tag: 'GENERAL', tagColor: '#2563eb' },
];

const TABS = ['All', 'General', 'Class Related', 'Important'];

function FacultyAnnouncements() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('All');

  const filtered = ALL_ANNOUNCEMENTS.filter((a) => {
    if (tab === 'All') return true;
    if (tab === 'General') return a.tag === 'GENERAL';
    if (tab === 'Important') return a.tag === 'IMPORTANT';
    return true;
  });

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
          <h1 style={s.title}>Announcements</h1>
          <button style={s.addBtn}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div style={s.tabs}>
          {TABS.map((t) => (
            <button
              key={t}
              style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Announcement list */}
        <div style={s.list}>
          {filtered.map((a, i) => (
            <div key={i} style={s.card}>
              <div style={s.cardTop}>
                <div style={s.iconBox}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
                  </svg>
                </div>
                <div style={s.cardInfo}>
                  <div style={s.cardRow}>
                    <p style={s.cardTitle}>{a.title}</p>
                    <span style={{ ...s.badge, backgroundColor: a.tagColor }}>{a.tag}</span>
                  </div>
                  <p style={s.cardDesc}>{a.desc}</p>
                  <p style={s.cardDate}>{a.date}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0, flex: 1, textAlign: 'left' },
  addBtn: { backgroundColor: '#2563eb', borderRadius: '50%', width: '40px', height: '40px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  tabs: { display: 'flex', gap: '8px', marginBottom: '14px', overflowX: 'auto', whiteSpace: 'nowrap' },
  tab: { padding: '7px 16px', borderRadius: '20px', border: '1px solid #e5e7eb', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: '#fff', cursor: 'pointer', flexShrink: 0 },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', border: '1px solid #2563eb' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTop: { display: 'flex', gap: '12px' },
  iconBox: { backgroundColor: '#eff6ff', borderRadius: '10px', padding: '8px', flexShrink: 0, width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  cardInfo: { flex: 1 },
  cardRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' },
  cardTitle: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: 0, flex: 1 },
  badge: { fontSize: '10px', fontWeight: '700', color: '#fff', padding: '3px 8px', borderRadius: '6px', flexShrink: 0 },
  cardDesc: { fontSize: '12px', color: '#4b5563', margin: '0 0 6px' },
  cardDate: { fontSize: '11px', color: '#9ca3af', margin: 0 },
};

export default FacultyAnnouncements;
