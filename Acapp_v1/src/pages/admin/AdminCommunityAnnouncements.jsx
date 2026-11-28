import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';

const POST = {
  author: 'Luigie Delos Reyes',
  role: 'Organization President',
  audience: 'Audience: FSTLP · Approved members only',
  body: 'Welcome to the FSTLP community! Follow the member guide shared in our November 12 welcome announcement. Join the Student Leadership Circle on November 18, 2026, 3–5 PM at Student Activity Hall. RSVP in the member hub. The community outreach interest form closes November 20.',
  note: 'President attribution and member audience are retained.',
};

function AdminCommunityAnnouncements() {
  const navigate = useNavigate();
  const [tab, setTab]   = useState('Pending');
  const [done, setDone] = useState('');

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>Community Announcements</h1>
        </div>
        <p style={s.subtitle}>Admin · Organization announcement review</p>

        {/* Tabs */}
        <div style={s.tabs}>
          {['Pending', 'Published', 'Archived'].map(t => (
            <button key={t} style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        {/* Pending post item */}
        <div style={s.card}>
          <span style={s.pendingBadge}>Pending review</span>
          <p style={s.postTitle}>Member guide &amp; Leadership Circle reminder</p>
          <p style={s.postMeta}>FSTLP · Submitted by Luigie Delos Reyes</p>
        </div>

        {/* Selected post details */}
        {done === '' ? (
          <div style={s.card}>
            <p style={s.cardTitle}>Selected post details</p>
            <p style={s.postAuthor}>{POST.author} · {POST.role}</p>
            <p style={s.postAudience}>{POST.audience}</p>
            <p style={s.postBody}>{POST.body}</p>
            <p style={s.postNote}>{POST.note}</p>
            <p style={s.reviewHint}>Review the post for publication or return it to the president for revision.</p>
            <button style={s.publishBtn} onClick={() => setDone('published')}>Publish announcement</button>
            <button style={s.returnBtn} onClick={() => setDone('returned')}>Return for revision</button>
          </div>
        ) : (
          <div style={{ ...s.card, textAlign: 'center', padding: '28px' }}>
            <p style={{ fontSize: '36px', margin: '0 0 12px' }}>{done === 'published' ? '📢' : '↩️'}</p>
            <p style={{ fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' }}>
              {done === 'published' ? 'Announcement Published' : 'Returned for Revision'}
            </p>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 16px' }}>
              {done === 'published' ? 'The announcement is now live for FSTLP members.' : 'The organization president has been notified.'}
            </p>
            <button style={s.publishBtn} onClick={() => setDone('')}>Back to review</button>
          </div>
        )}

        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2px' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex' },
  title: { fontSize: '20px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  tabs: { display: 'flex', gap: '0', marginBottom: '14px', backgroundColor: '#e5e7eb', borderRadius: '10px', padding: '3px' },
  tab: { flex: 1, padding: '9px', borderRadius: '8px', border: 'none', fontSize: '12px', fontWeight: '500', color: '#6b7280', backgroundColor: 'transparent', cursor: 'pointer' },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', fontWeight: '700' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 10px' },
  pendingBadge: { fontSize: '11px', fontWeight: '600', color: '#2563eb', backgroundColor: '#eff6ff', padding: '3px 10px', borderRadius: '20px', display: 'inline-block', marginBottom: '8px' },
  postTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 4px' },
  postMeta: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  postAuthor: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  postAudience: { fontSize: '12px', color: '#2563eb', margin: '0 0 10px' },
  postBody: { fontSize: '13px', color: '#374151', lineHeight: '1.6', margin: '0 0 10px' },
  postNote: { fontSize: '11px', color: '#9ca3af', margin: '0 0 12px' },
  reviewHint: { fontSize: '12px', color: '#2563eb', margin: '0 0 14px', lineHeight: '1.5' },
  publishBtn: { width: '100%', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '14px', fontSize: '14px', fontWeight: '700', cursor: 'pointer', marginBottom: '10px' },
  returnBtn: { width: '100%', backgroundColor: '#fff', color: '#2563eb', border: '1.5px solid #2563eb', borderRadius: '10px', padding: '13px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
};

export default AdminCommunityAnnouncements;
