import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';

const REQUESTS = [
  { name: 'Luigie Delos Reyes', sub: 'BSIT Student SI++ · Selected for review', id: '2026-0148', program: 'BSIT 1A', membership: 'BSIT Student SI++ · Regular membership' },
  { name: 'Andrea Cruz',        sub: 'FSTLP · Student · Pending',               id: '2026-0201', program: 'BSIT 2A', membership: 'FSTLP · Student membership' },
];

function AdminCommunityReview() {
  const navigate  = useNavigate();
  const [tab, setTab]           = useState('Pending');
  const [reason, setReason]     = useState('');
  const [done, setDone]         = useState('');
  const [activeReq, setActiveReq] = useState(REQUESTS[0]);

  function handleApprove() { setDone('approved'); }
  function handleDecline() {
    if (!reason.trim()) return;
    setDone('declined');
  }
  function selectReq(r) {
    setActiveReq(r);
    setDone('');
    setReason('');
  }

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>Community review</h1>
        </div>
        <p style={s.subtitle}>Admin · Student membership requests</p>

        {/* Tabs */}
        <div style={s.tabs}>
          {['Pending', 'Reviewed'].map(t => (
            <button key={t} style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>{t}{t === 'Pending' ? ' (2)' : ''}</button>
          ))}
        </div>

        {/* Request list */}
        <div style={s.card}>
          {REQUESTS.map((r, i) => (
            <button key={i} style={{ ...s.requestRow, backgroundColor: activeReq.name === r.name ? '#eff6ff' : '#fff', borderTopWidth: i === 0 ? 0 : 1, width: '100%', border: 'none', cursor: 'pointer', textAlign: 'left' }} onClick={() => selectReq(r)}>
              <div style={s.reqAvatar}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
              </div>
              <div style={s.reqInfo}>
                <p style={s.reqName}>{r.name}</p>
                <p style={s.reqSub}>{r.sub}</p>
              </div>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          ))}
        </div>

        {/* Review detail */}
        {done === '' ? (
          <div style={s.card}>
            <p style={s.cardTitle}>Review membership request</p>
            <div style={s.reviewHeader}>
              <div style={s.reviewAvatar}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
              </div>
              <div>
                <p style={s.reviewName}>{activeReq.name}</p>
                <p style={s.reviewMeta}>{activeReq.program} · ID {activeReq.id}</p>
              </div>
            </div>
            <p style={s.membershipType}>{activeReq.membership}</p>
            <p style={s.membershipSub}>Submitted Nov 12, 2026 · Awaiting Admin decision</p>

            <p style={s.eligLabel}>ELIGIBILITY CHECK</p>
            {['Active Student account', 'BSIT program meets community eligibility', 'No existing SI++ membership on record'].map((c, i) => (
              <p key={i} style={s.checkItem}>✓ {c}</p>
            ))}

            <div style={s.noteBox}>
              <p style={s.noteText}>Role stays Student; approval unlocks member access only. The decision appears in My applications.</p>
            </div>

            <p style={s.reasonLabel}>Decision reason · Required to decline</p>
            <textarea
              style={s.reasonInput}
              placeholder="Enter a reason for this decision..."
              value={reason}
              onChange={e => setReason(e.target.value)}
              rows={3}
            />

            <div style={s.actionRow}>
              <button style={s.approveBtn} onClick={handleApprove}>Approve membership</button>
              <button style={s.declineBtn} onClick={handleDecline}>Decline with reason</button>
            </div>
          </div>
        ) : (
          <div style={{ ...s.card, textAlign: 'center', padding: '28px' }}>
            <p style={{ fontSize: '36px', margin: '0 0 12px' }}>{done === 'approved' ? '✅' : '❌'}</p>
            <p style={{ fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' }}>
              {done === 'approved' ? 'Membership Approved' : 'Membership Declined'}
            </p>
            <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 16px' }}>
              {done === 'approved' ? `${activeReq.name} now has member access.` : 'The applicant has been notified with your reason.'}
            </p>
            <button style={s.approveBtn} onClick={() => setDone('')}>Back to review</button>
          </div>
        )}

        {/* Community management */}
        <div style={s.card}>
          <p style={s.cardTitle}>Community management</p>
          <div style={s.mgmtRow}>
            <button style={s.mgmtLink} onClick={() => navigate('/admin/announcements')}>Announcements →</button>
            <button style={s.mgmtLink} onClick={() => navigate('/admin/events')}>Events →</button>
          </div>
        </div>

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
  cardTitle: { fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 12px' },
  requestRow: { display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 8px', borderTop: '1px solid #f3f4f6', borderRadius: '8px' },
  reqAvatar: { width: '36px', height: '36px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  reqInfo: { flex: 1 },
  reqName: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  reqSub: { fontSize: '11px', color: '#6b7280', margin: 0 },
  reviewHeader: { display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '12px' },
  reviewAvatar: { width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  reviewName: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  reviewMeta: { fontSize: '12px', color: '#6b7280', margin: 0 },
  membershipType: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  membershipSub: { fontSize: '11px', color: '#6b7280', margin: '0 0 10px' },
  eligLabel: { fontSize: '11px', fontWeight: '700', color: '#2563eb', letterSpacing: '0.4px', margin: '10px 0 6px' },
  checkItem: { fontSize: '12px', color: '#374151', margin: '0 0 3px' },
  noteBox: { backgroundColor: '#eff6ff', borderRadius: '8px', padding: '10px 12px', margin: '10px 0' },
  noteText: { fontSize: '11px', color: '#374151', margin: 0, lineHeight: '1.5' },
  reasonLabel: { fontSize: '12px', fontWeight: '600', color: '#374151', margin: '10px 0 6px' },
  reasonInput: { width: '100%', padding: '10px 12px', fontSize: '13px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', resize: 'none', boxSizing: 'border-box', fontFamily: 'inherit' },
  actionRow: { display: 'flex', gap: '8px', marginTop: '12px' },
  approveBtn: { flex: 1, backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  declineBtn: { flex: 1, backgroundColor: '#fff', color: '#2563eb', border: '1.5px solid #2563eb', borderRadius: '10px', padding: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },
  mgmtRow: { display: 'flex', gap: '16px' },
  mgmtLink: { background: 'none', border: 'none', fontSize: '13px', fontWeight: '600', color: '#2563eb', cursor: 'pointer', padding: 0 },
};

export default AdminCommunityReview;
