import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';

const MESSAGES_INIT = [
  { initials: 'GS', name: 'Dr. Gabriel Santos',      avatarBg: '#dbeafe', avatarColor: '#1e40af', time: '2:20 PM',  preview: 'PC316 access details are ready to review.',  tag: 'Faculty · Class access coordination',    unread: 1,
    fullText: 'The PC316 class access details are ready for your review. I have updated the roster with the latest enrollment changes. Please confirm the access permissions at your earliest convenience.',
    color: '#1e40af', bg: '#bfdbfe' },
  { initials: 'FP', name: 'FSTLP president',          avatarBg: '#ede9fe', avatarColor: '#6d28d9', time: '1:35 PM',  preview: 'Membership recommendations are ready.',       tag: 'Organization · Admin final review',       unread: 2,
    fullText: 'The membership recommendations for the latest applicant batch are now ready for your final review. We have 3 pending approvals and 1 clarification request that need Admin decision.',
    color: '#6d28d9', bg: '#ede9fe' },
  { initials: null, name: 'Academic administration',  avatarBg: '#e5e7eb', avatarColor: '#374151', time: '11:48 AM', preview: 'You: The account details are verified.',       tag: 'Administrative group · Internal',         unread: 0,
    fullText: 'All account details for the new batch of faculty members have been verified and are ready for activation. Please proceed with the final approval step.',
    color: '#374151', bg: '#e5e7eb' },
  { initials: 'IT', name: 'IT support',               avatarBg: '#d1fae5', avatarColor: '#065f46', time: '10:30 AM', preview: 'You: I will create the database backup.',      tag: 'System administration · Internal',        unread: 0,
    fullText: 'The scheduled maintenance window for tonight has been confirmed. We will begin the database backup at 2:00 AM. Expected downtime is 15 minutes. All users have been notified.',
    color: '#065f46', bg: '#d1fae5' },
  { initials: 'RG', name: 'Registrar',                avatarBg: '#fef9c3', avatarColor: '#92400e', time: 'Yesterday',preview: 'Please confirm the faculty record.',           tag: 'Account and identity coordination',       unread: 0,
    fullText: 'Please confirm the faculty record for Prof. Juan dela Cruz. We need the official designation updated before the enrollment period closes on November 30.',
    color: '#92400e', bg: '#fde68a' },
];

const TABS = ['All', 'Direct', 'Groups'];

export default function AdminInbox() {
  const navigate = useNavigate();
  const [tab, setTab]             = useState('All');
  const [search, setSearch]       = useState('');
  const [openMsg, setOpenMsg]     = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replies, setReplies]     = useState([]);
  const [justSent, setJustSent]   = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const [composeText, setComposeText] = useState('');
  const [composeTo, setComposeTo]     = useState('');
  const [composeSent, setComposeSent] = useState(false);

  const filtered = MESSAGES_INIT.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.preview.toLowerCase().includes(search.toLowerCase())
  );

  function sendReply() {
    if (!replyText.trim()) return;
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setReplies(prev => [...prev, { text: replyText.trim(), time }]);
    setReplyText('');
    setJustSent(true);
    setTimeout(() => setJustSent(false), 2000);
  }

  function openThread(m) {
    setOpenMsg(m);
    setReplies([]);
    setReplyText('');
    setJustSent(false);
  }

  /* ── Compose view ── */
  if (showCompose) {
    return (
      <PhoneShell nav={<AdminBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={() => { setShowCompose(false); setComposeSent(false); }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>New message</h1>
          </div>
          {composeSent ? (
            <div style={{ textAlign: 'center', paddingTop: '40px' }}>
              <p style={{ fontSize: '36px', margin: '0 0 12px' }}>✅</p>
              <p style={{ fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' }}>Message sent!</p>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 20px' }}>Your message to {composeTo || 'recipient'} has been delivered.</p>
              <button style={s.primaryBtn} onClick={() => { setShowCompose(false); setComposeSent(false); setComposeTo(''); setComposeText(''); }}>Back to inbox</button>
            </div>
          ) : (
            <div style={s.card}>
              <div style={s.field}>
                <p style={s.fieldLabel}>TO</p>
                <input style={s.input} placeholder="Recipient name or role..." value={composeTo} onChange={e => setComposeTo(e.target.value)} />
              </div>
              <div style={s.field}>
                <p style={s.fieldLabel}>MESSAGE</p>
                <textarea style={{ ...s.input, minHeight: '100px', resize: 'none' }} placeholder="Type your message..." value={composeText} onChange={e => setComposeText(e.target.value)} />
              </div>
              <button style={s.primaryBtn} onClick={() => { if (composeText.trim()) setComposeSent(true); }}>Send message</button>
            </div>
          )}
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── Open message thread view ── */
  if (openMsg) {

    const replyBar = (
      <div style={t.replyBar}>
        <input
          style={t.replyInput}
          placeholder="Type a reply..."
          value={replyText}
          onChange={e => setReplyText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') sendReply(); }}
        />
        <button
          style={{ ...t.sendBtn, backgroundColor: replyText.trim() ? '#2563eb' : '#e5e7eb' }}
          onClick={sendReply}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
            stroke={replyText.trim() ? '#fff' : '#9ca3af'}
            strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/>
            <polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        </button>
      </div>
    );

    return (
      <PhoneShell nav={replyBar}>
        <div style={t.page}>

          {/* ── Thread header ── */}
          <div style={t.header}>
            <button style={t.backBtn} onClick={() => { setOpenMsg(null); setReplyText(''); }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419"
                strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 5l-7 7 7 7"/>
              </svg>
            </button>
            <div style={t.headerCenter}>
              <div style={{ ...t.headerAvatar, backgroundColor: openMsg.bg }}>
                {openMsg.initials
                  ? <span style={{ fontSize: '13px', fontWeight: '700', color: openMsg.color }}>{openMsg.initials}</span>
                  : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={openMsg.color}
                      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                    </svg>
                }
              </div>
              <div>
                <p style={t.headerName}>{openMsg.name}</p>
                <p style={t.headerTag}>{openMsg.tag}</p>
              </div>
            </div>
            <div style={{ width: 28 }} />
          </div>

          {/* ── Message bubbles ── */}
          <div style={t.thread}>

            {/* Date divider */}
            <div style={t.dateDivider}>
              <div style={t.dividerLine} />
              <span style={t.dividerLabel}>Today, {openMsg.time}</span>
              <div style={t.dividerLine} />
            </div>

            {/* Incoming bubble */}
            <div style={t.incomingRow}>
              <div style={{ ...t.bubbleAvatar, backgroundColor: openMsg.bg }}>
                {openMsg.initials
                  ? <span style={{ fontSize: '11px', fontWeight: '700', color: openMsg.color }}>{openMsg.initials}</span>
                  : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={openMsg.color}
                      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                    </svg>
                }
              </div>
              <div style={t.incomingBubble}>
                <p style={t.bubbleText}>{openMsg.fullText}</p>
                <p style={t.bubbleTime}>{openMsg.time}</p>
              </div>
            </div>

            {/* Sent replies */}
            {replies.map((r, i) => (
              <div key={i} style={t.outgoingRow}>
                <div style={t.outgoingBubble}>
                  <p style={t.outgoingText}>{r.text}</p>
                  <p style={t.outgoingTime}>{r.time}</p>
                </div>
              </div>
            ))}

            {justSent && (
              <div style={t.sentFlash}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#16a34a"
                  strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                <span>Delivered</span>
              </div>
            )}

            <div style={{ height: 8 }} />
          </div>

        </div>
      </PhoneShell>
    );
  }

  /* ── Inbox list ── */
  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page}>
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate(-1)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <h1 style={s.title}>Inbox</h1>
          <button style={s.composeBtn} onClick={() => setShowCompose(true)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
        </div>
        <p style={s.subtitle}>Admin · Institutional coordination</p>

        <div style={s.search}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Search messages" style={s.searchInput} value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        <div style={s.tabs}>
          {TABS.map(t => (
            <button key={t} style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        <p style={s.sectionLabel}>MESSAGES <span style={s.unreadCount}>2 unread chats</span></p>

        <div style={s.list}>
          {filtered.map((m, i) => (
            <button key={i} style={s.msgCard} onClick={() => openThread(m)}>
              {m.initials ? (
                <div style={{ ...s.avatar, backgroundColor: m.avatarBg }}>
                  <span style={{ ...s.avatarText, color: m.avatarColor }}>{m.initials}</span>
                </div>
              ) : (
                <div style={{ ...s.avatar, backgroundColor: '#e5e7eb' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
                  </svg>
                </div>
              )}
              <div style={s.msgContent}>
                <div style={s.msgRow}>
                  <p style={s.msgName}>{m.name}</p>
                  <span style={s.msgTime}>{m.time}</span>
                </div>
                <p style={s.msgPreview}>{m.preview}</p>
                <p style={s.msgTag}>{m.tag}</p>
              </div>
              {m.unread > 0 && <div style={s.unreadBadge}>{m.unread}</div>}
            </button>
          ))}
        </div>

        <p style={s.footer}>Administrative messages · Academic grading stays with faculty.</p>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0, flex: 1, textAlign: 'left', paddingLeft: '8px' },
  composeBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px' },
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },
  search: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '11px 14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput: { border: 'none', outline: 'none', fontSize: '13px', color: '#374151', flex: 1, background: 'transparent' },
  tabs: { display: 'flex', gap: '0', marginBottom: '14px', backgroundColor: '#e5e7eb', borderRadius: '10px', padding: '3px' },
  tab: { flex: 1, padding: '8px', borderRadius: '8px', border: 'none', fontSize: '13px', fontWeight: '500', color: '#6b7280', backgroundColor: 'transparent', cursor: 'pointer' },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', fontWeight: '700' },
  sectionLabel: { fontSize: '11px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '0 0 10px' },
  unreadCount: { color: '#2563eb', fontWeight: '600' },
  list: { display: 'flex', flexDirection: 'column' },
  msgCard: {
    display: 'flex', alignItems: 'center', gap: '12px',
    padding: '12px 14px', marginBottom: '6px',
    backgroundColor: '#fff', borderRadius: '14px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%',
  },
  avatar: {
    width: '46px', height: '46px', borderRadius: '50%',
    backgroundColor: '#bfdbfe', display: 'flex', alignItems: 'center',
    justifyContent: 'center', flexShrink: 0,
  },
  avatarText: { fontSize: '15px', fontWeight: '700', color: '#1e40af' },
  msgAvatarLg: { width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  msgAvatarText: { fontSize: '15px', fontWeight: '700', color: '#1e40af' },
  msgContent: { flex: 1, minWidth: 0 },
  msgRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' },
  msgName: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: 0 },
  msgTime: { fontSize: '11px', color: '#2563eb', fontWeight: '600', flexShrink: 0, marginLeft: '8px' },
  msgPreview: { fontSize: '12px', color: '#4b5563', margin: '0 0 3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  msgTag: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  unreadBadge: {
    backgroundColor: '#2563eb', color: '#fff', fontSize: '11px', fontWeight: '700',
    minWidth: '20px', height: '20px', borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    flexShrink: 0, padding: '0 4px',
  },
  footer: { fontSize: '11px', color: '#9ca3af', textAlign: 'center', margin: '14px 0 0' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  field: { marginBottom: '10px' },
  fieldLabel: { fontSize: '10px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '0 0 6px' },
  input: { width: '100%', padding: '12px 14px', fontSize: '13px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box', fontFamily: 'inherit' },
  primaryBtn: { width: '100%', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '13px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
};

/* ── Chat thread styles ── */
const t = {
  page:             { backgroundColor: '#dff2f8', minHeight: '100%', display: 'flex', flexDirection: 'column' },
  header:           { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px 10px', backgroundColor: '#fff', borderBottom: '1px solid #f0f0f0', flexShrink: 0 },
  backBtn:          { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  headerCenter:     { display: 'flex', alignItems: 'center', gap: '10px', flex: 1, justifyContent: 'center' },
  headerAvatar:     { width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  headerName:       { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: 0 },
  headerTag:        { fontSize: '11px', color: '#6b7280', margin: 0 },
  thread:           { flex: 1, padding: '16px 16px 4px', display: 'flex', flexDirection: 'column', gap: '10px' },
  dateDivider:      { display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 4px' },
  dividerLine:      { flex: 1, height: '1px', backgroundColor: '#e5e7eb' },
  dividerLabel:     { fontSize: '11px', color: '#9ca3af', whiteSpace: 'nowrap', fontWeight: '500' },
  incomingRow:      { display: 'flex', gap: '8px', alignItems: 'flex-end' },
  bubbleAvatar:     { width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginBottom: '2px' },
  incomingBubble:   { backgroundColor: '#fff', borderRadius: '4px 16px 16px 16px', padding: '12px 14px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', maxWidth: '78%' },
  bubbleText:       { fontSize: '14px', color: '#0f1419', lineHeight: '1.55', margin: '0 0 5px' },
  bubbleTime:       { fontSize: '10px', color: '#9ca3af', margin: 0 },
  outgoingRow:      { display: 'flex', justifyContent: 'flex-end' },
  outgoingBubble:   { backgroundColor: '#2563eb', borderRadius: '16px 4px 16px 16px', padding: '12px 14px', maxWidth: '78%' },
  outgoingText:     { fontSize: '14px', color: '#fff', lineHeight: '1.55', margin: '0 0 5px' },
  outgoingTime:     { fontSize: '10px', color: 'rgba(255,255,255,0.6)', margin: 0, textAlign: 'right' },
  sentFlash:        { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', fontSize: '11px', color: '#16a34a', fontWeight: '600' },
  replyBar:         { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px 14px', backgroundColor: '#fff', borderTop: '1px solid #f0f0f0' },
  replyInput:       { flex: 1, padding: '10px 16px', fontSize: '14px', border: '1.5px solid #e5e7eb', borderRadius: '24px', outline: 'none', backgroundColor: '#f9fafb', color: '#0f1419', fontFamily: 'inherit' },
  sendBtn:          { width: '40px', height: '40px', borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.15s' },
};
