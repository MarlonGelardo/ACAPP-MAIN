import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';

function AdminCommunityEvents() {
  const navigate = useNavigate();
  const [tab, setTab]   = useState('Upcoming');
  const [done, setDone] = useState('');

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>Community Events</h1>
        </div>
        <p style={s.subtitle}>Admin · Organization event review</p>

        {/* Tabs */}
        <div style={s.tabs}>
          {['Upcoming', 'Drafts', 'Past'].map(t => (
            <button key={t} style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        {/* Event item */}
        <div style={s.card}>
          <span style={s.upcomingBadge}>Upcoming</span>
          <p style={s.eventTitle}>Student Leadership Circle</p>
          <p style={s.eventMeta}>FSTLP · November 18, 2026</p>
        </div>

        {/* Event details */}
        {done === '' ? (
          <div style={s.card}>
            <p style={s.cardTitle}>Event details</p>
            <p style={s.detailDate}>November 18, 2026 · 3–5 PM</p>
            <p style={s.detailLocation}>Student Activity Hall</p>
            <p style={s.detailOrganizer}>Organizer: <span style={s.orgLink}>Luigie Delos Reyes · FSTLP President</span></p>
            <p style={s.detailBody}>Meet fellow FSTLP members, exchange leadership experiences and plan ways to contribute to our community. Read the member guide before attending.</p>
            <p style={s.audienceLabel}><strong>Audience: approved FSTLP members</strong></p>
            <p style={s.rsvpInfo}>RSVP enabled · Going / Not going</p>
            <button style={s.rsvpLink} onClick={() => alert('RSVP settings: 12 Going · 3 Not going · 8 Pending')}>Review RSVP settings and member list →</button>

            <div style={s.noteBox}>
              <p style={s.noteText}>Administrative review preserves the president's event details and approved-member audience. No attendance total is reported.</p>
            </div>

            <div style={s.actionRow}>
              <button style={s.confirmBtn} onClick={() => setDone('confirmed')}>Confirm review</button>
              <button style={s.revisionBtn} onClick={() => setDone('revision')}>Request revision</button>
            </div>
            <button style={s.returnLink} onClick={() => navigate(-1)}>Return to Community Review</button>
          </div>
        ) : (
          <div style={{ ...s.card, textAlign: 'center', padding: '28px' }}>
            <p style={{ fontSize: '36px', margin: '0 0 12px' }}>{done === 'confirmed' ? '✅' : '📝'}</p>
            <p style={{ fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' }}>
              {done === 'confirmed' ? 'Event Confirmed' : 'Revision Requested'}
            </p>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 16px' }}>
              {done === 'confirmed' ? 'The event is confirmed and visible to approved members.' : 'The organization president has been asked to revise.'}
            </p>
            <button style={s.confirmBtn} onClick={() => setDone('')}>Back to review</button>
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
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0 },
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 14px' },
  tabs: { display: 'flex', gap: '0', marginBottom: '14px', backgroundColor: '#e5e7eb', borderRadius: '10px', padding: '3px' },
  tab: { flex: 1, padding: '9px', borderRadius: '8px', border: 'none', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: 'transparent', cursor: 'pointer' },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', fontWeight: '700' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  cardTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 10px' },
  upcomingBadge: { fontSize: '11px', fontWeight: '600', color: '#2563eb', backgroundColor: '#eff6ff', padding: '3px 10px', borderRadius: '20px', display: 'inline-block', marginBottom: '8px' },
  eventTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 4px' },
  eventMeta: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  detailDate: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  detailLocation: { fontSize: '13px', color: '#6b7280', margin: '0 0 6px' },
  detailOrganizer: { fontSize: '12px', color: '#374151', margin: '0 0 10px' },
  orgLink: { color: '#2563eb', fontWeight: '600' },
  detailBody: { fontSize: '13px', color: '#374151', lineHeight: '1.6', margin: '0 0 10px' },
  audienceLabel: { fontSize: '13px', color: '#0f1419', margin: '0 0 2px' },
  rsvpInfo: { fontSize: '12px', color: '#6b7280', margin: '0 0 2px' },
  rsvpLink: { background: 'none', border: 'none', fontSize: '12px', color: '#2563eb', margin: '0 0 12px', cursor: 'pointer', padding: 0, textAlign: 'left' },
  noteBox: { backgroundColor: '#eff6ff', borderRadius: '8px', padding: '10px 12px', margin: '10px 0 14px' },
  noteText: { fontSize: '11px', color: '#374151', margin: 0, lineHeight: '1.5' },
  actionRow: { display: 'flex', gap: '8px', marginBottom: '10px' },
  confirmBtn: { flex: 1, backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  revisionBtn: { flex: 1, backgroundColor: '#fff', color: '#2563eb', border: '1.5px solid #2563eb', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  returnLink: { width: '100%', background: 'none', border: 'none', fontSize: '13px', color: '#2563eb', fontWeight: '600', cursor: 'pointer', textAlign: 'center' },
};

export default AdminCommunityEvents;
