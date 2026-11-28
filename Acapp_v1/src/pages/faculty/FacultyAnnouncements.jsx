import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';

const INIT_ANNOUNCEMENTS = [
  { id: 1, title: 'Class Suspension Next Week', desc: 'Nov 15 Class suspension due to University Sync assembly and strategic planning.', date: 'MW 1:00 PM - Nov 12', tag: 'IMPORTANT', tagColor: '#dc2626' },
  { id: 2, title: 'Submission of Activity 5',   desc: 'Submit the UML structural diagrams in this app.',                                 date: 'TTh 9:00 AM - Nov 10', tag: 'GENERAL',   tagColor: '#2563eb' },
  { id: 3, title: 'Exam Blueprint Uploaded',     desc: 'Students can now view the review guidelines for the upcoming midterm exam.',       date: 'MW 3:30 PM - Nov 08',  tag: 'GENERAL',   tagColor: '#2563eb' },
  { id: 4, title: 'Midterm Exam Schedule',       desc: 'Schedule has been finalized. Ensure students are checked for proper clearances.', date: 'Lab 3 - Nov 05',        tag: 'GENERAL',   tagColor: '#2563eb' },
];

const TABS = ['All', 'General', 'Class Related', 'Important'];

export default function FacultyAnnouncements() {
  const navigate = useNavigate();
  const [tab, setTab]           = useState('All');
  const [announcements, setAnnouncements] = useState(INIT_ANNOUNCEMENTS);
  const [selected, setSelected] = useState(null);
  const [showCompose, setShowCompose] = useState(false);
  const [composeTitle, setComposeTitle] = useState('');
  const [composeDesc,  setComposeDesc]  = useState('');
  const [composeTag,   setComposeTag]   = useState('GENERAL');
  const [composeSent,  setComposeSent]  = useState(false);

  const filtered = announcements.filter(a => {
    if (tab === 'All')       return true;
    if (tab === 'General')   return a.tag === 'GENERAL';
    if (tab === 'Important') return a.tag === 'IMPORTANT';
    return true;
  });

  /* ── Compose view ── */
  if (showCompose) {
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={() => { setShowCompose(false); setComposeSent(false); }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>New Announcement</h1>
          </div>
          {composeSent ? (
            <div style={{ textAlign: 'center', paddingTop: '48px' }}>
              <p style={{ fontSize: '36px', margin: '0 0 12px' }}>📢</p>
              <p style={{ fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' }}>Announcement posted!</p>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 24px' }}>Your students can now see it in their Announcements.</p>
              <button style={s.primaryBtn} onClick={() => { setShowCompose(false); setComposeSent(false); setComposeTitle(''); setComposeDesc(''); }}>Back to announcements</button>
            </div>
          ) : (
            <div style={s.card}>
              {[
                { label: 'TITLE',   val: composeTitle, set: setComposeTitle, placeholder: 'e.g. Lab submission reminder' },
                { label: 'CONTENT', val: composeDesc,  set: setComposeDesc,  placeholder: 'Write your announcement...',   multi: true },
              ].map((f, i) => (
                <div key={i} style={{ marginBottom: '12px' }}>
                  <p style={s.fieldLabel}>{f.label}</p>
                  {f.multi
                    ? <textarea style={{ ...s.input, minHeight: '90px', resize: 'none' }} placeholder={f.placeholder} value={f.val} onChange={e => f.set(e.target.value)} />
                    : <input style={s.input} placeholder={f.placeholder} value={f.val} onChange={e => f.set(e.target.value)} />
                  }
                </div>
              ))}
              <p style={s.fieldLabel}>TAG</p>
              <div style={{ display: 'flex', gap: '8px', marginBottom: '14px' }}>
                {['GENERAL', 'IMPORTANT'].map(t => (
                  <button key={t} style={{ ...s.tagBtn, backgroundColor: composeTag === t ? '#2563eb' : '#f3f4f6', color: composeTag === t ? '#fff' : '#374151' }} onClick={() => setComposeTag(t)}>{t}</button>
                ))}
              </div>
              <button style={s.primaryBtn} onClick={() => {
                if (!composeTitle.trim() || !composeDesc.trim()) return;
                setAnnouncements(prev => [{ id: Date.now(), title: composeTitle, desc: composeDesc, date: 'Just now', tag: composeTag, tagColor: composeTag === 'IMPORTANT' ? '#dc2626' : '#2563eb' }, ...prev]);
                setComposeSent(true);
              }}>Post announcement</button>
            </div>
          )}
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── Detail view ── */
  if (selected) {
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={() => setSelected(null)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>Announcement</h1>
          </div>
          <div style={s.detailCard}>
            <span style={{ ...s.badge, backgroundColor: selected.tagColor, color: '#fff', marginBottom: '10px', display: 'inline-block' }}>{selected.tag}</span>
            <p style={{ fontSize: '12px', color: '#9ca3af', margin: '0 0 8px' }}>{selected.date}</p>
            <h2 style={{ fontSize: '17px', fontWeight: '700', color: '#0f1419', margin: '0 0 12px', lineHeight: '1.3' }}>{selected.title}</h2>
            <p style={{ fontSize: '14px', color: '#374151', lineHeight: '1.6', margin: 0 }}>{selected.desc}</p>
          </div>
          <button style={s.primaryBtn} onClick={() => setSelected(null)}>Back to announcements</button>
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── List view ── */
  return (
    <PhoneShell nav={<FacultyBottomNav />}>
      <div style={s.page}>
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={{ ...s.title, flex: 1 }}>Announcements</h1>
          <button style={s.addBtn} onClick={() => setShowCompose(true)}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
          </button>
        </div>

        <div style={s.tabs}>
          {TABS.map(t => (
            <button key={t} style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        <div style={s.list}>
          {filtered.map((a) => (
            <button key={a.id} style={s.card} onClick={() => setSelected(a)}>
              <div style={s.cardTop}>
                <div style={s.iconBox}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
                  </svg>
                </div>
                <div style={s.cardInfo}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginBottom: '4px' }}>
                    <p style={s.cardTitle}>{a.title}</p>
                    <span style={{ ...s.badge, backgroundColor: a.tagColor, color: '#fff', flexShrink: 0 }}>{a.tag}</span>
                  </div>
                  <p style={s.cardDesc}>{a.desc}</p>
                  <p style={s.cardDate}>{a.date}</p>
                </div>
              </div>
            </button>
          ))}
          {filtered.length === 0 && <p style={s.empty}>No announcements.</p>}
        </div>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:         { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar:       { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px' },
  backBtn:      { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title:        { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  addBtn:       { backgroundColor: '#2563eb', borderRadius: '50%', width: '40px', height: '40px', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  tabs:         { display: 'flex', gap: '8px', marginBottom: '14px', overflowX: 'auto', whiteSpace: 'nowrap' },
  tab:          { padding: '7px 16px', borderRadius: '20px', border: '1px solid #e5e7eb', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: '#fff', cursor: 'pointer', flexShrink: 0 },
  tabActive:    { backgroundColor: '#2563eb', color: '#fff', border: '1px solid #2563eb' },
  list:         { display: 'flex', flexDirection: 'column', gap: '10px' },
  card:         { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%' },
  cardTop:      { display: 'flex', gap: '12px' },
  iconBox:      { backgroundColor: '#eff6ff', borderRadius: '10px', padding: '8px', flexShrink: 0, width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  cardInfo:     { flex: 1 },
  cardTitle:    { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: 0, flex: 1 },
  badge:        { fontSize: '10px', fontWeight: '700', padding: '3px 8px', borderRadius: '6px' },
  cardDesc:     { fontSize: '12px', color: '#4b5563', margin: '0 0 6px', lineHeight: '1.4' },
  cardDate:     { fontSize: '11px', color: '#9ca3af', margin: 0 },
  detailCard:   { backgroundColor: '#fff', borderRadius: '14px', padding: '16px', marginBottom: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  empty:        { textAlign: 'center', fontSize: '13px', color: '#9ca3af', padding: '24px 0' },
  primaryBtn:   { width: '100%', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
  fieldLabel:   { fontSize: '10px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '0 0 6px' },
  input:        { width: '100%', padding: '12px 14px', fontSize: '13px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box', fontFamily: 'inherit' },
  tagBtn:       { padding: '8px 16px', borderRadius: '20px', border: 'none', fontSize: '12px', fontWeight: '700', cursor: 'pointer' },
};
