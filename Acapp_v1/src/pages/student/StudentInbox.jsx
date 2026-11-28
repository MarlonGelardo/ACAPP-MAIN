import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import BottomNav from '../../components/BottomNav';

const MESSAGES_INIT = [
  { initials: 'GS', name: 'Dr. Gabriel Santos',   avatarBg: '#dbeafe', avatarColor: '#1e40af',
    time: '2:18 PM',   preview: 'Yes. Include the actors, inputs and...',  tag: 'Faculty · PC316',                        unread: 1,
    fullText: 'Yes. Include the actors, inputs and outputs in your use case diagram for Activity 3. Submit by Friday before 5 PM.' },
  { initials: null,   name: 'PC316 · Section 1A',  avatarBg: '#e5e7eb', avatarColor: '#374151',
    time: '1:42 PM',   preview: 'Dr. Santos: New module is available.',    tag: 'Class group · Enrolled students + faculty', unread: 2,
    fullText: 'The new module for Systems Analysis has been uploaded. Please review it before Thursday\'s class. Assessment follows next week.' },
  { initials: null,   name: 'FSTLP membership intake', avatarBg: '#ede9fe', avatarColor: '#6d28d9',
    time: '11:20 AM',  preview: 'You: Thank you for the clarification.',   tag: 'Organization · Application conversation',   unread: 0,
    fullText: 'Your FSTLP membership application has been received. The review committee will reach out within 5 business days.' },
  { initials: 'AC',   name: 'Alyssa Cruz',          avatarBg: '#fce7f3', avatarColor: '#be185d',
    time: '10:06 AM',  preview: 'Can we review the process map later?',    tag: 'Student · BSIT 1A',                         unread: 1,
    fullText: 'Can we review the process map later today? I have some questions about the swimlane diagram for our group project.' },
  { initials: 'MC',   name: 'Maria Dela Cruz',      avatarBg: '#d1fae5', avatarColor: '#065f46',
    time: 'Yesterday', preview: 'You: See you in class. Thank you!',       tag: 'Student · BSIT 1A',                         unread: 0,
    fullText: 'Just wanted to confirm our meeting time for the group presentation. See you at 3 PM in Room 204.' },
];

const TABS = ['All', 'Direct', 'Class groups'];

export default function StudentInbox() {
  const navigate = useNavigate();
  const name = localStorage.getItem('name') || 'Student';

  const [tab, setTab]             = useState('All');
  const [search, setSearch]       = useState('');
  const [openMsg, setOpenMsg]     = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replies, setReplies]     = useState([]);
  const [justSent, setJustSent]   = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const [composeTo, setComposeTo]     = useState('');
  const [composeText, setComposeText] = useState('');
  const [composeSent, setComposeSent] = useState(false);

  const filtered = MESSAGES_INIT.filter(m =>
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
      <PhoneShell nav={<BottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={() => { setShowCompose(false); setComposeSent(false); }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>New message</h1>
          </div>
          {composeSent ? (
            <div style={{ textAlign: 'center', paddingTop: '48px' }}>
              <p style={{ fontSize: '40px', margin: '0 0 12px' }}>✅</p>
              <p style={{ fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' }}>Message sent!</p>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 24px' }}>Delivered to {composeTo || 'recipient'}.</p>
              <button style={s.primaryBtn} onClick={() => { setShowCompose(false); setComposeSent(false); setComposeTo(''); setComposeText(''); }}>Back to inbox</button>
            </div>
          ) : (
            <div style={s.card}>
              <div style={s.composeField}>
                <p style={s.composeLabel}>TO</p>
                <input style={s.composeInput} placeholder="Name or class group..." value={composeTo} onChange={e => setComposeTo(e.target.value)} />
              </div>
              <div style={s.composeField}>
                <p style={s.composeLabel}>MESSAGE</p>
                <textarea style={{ ...s.composeInput, minHeight: '100px', resize: 'none' }} placeholder="Type your message..." value={composeText} onChange={e => setComposeText(e.target.value)} />
              </div>
              <button style={s.primaryBtn} onClick={() => { if (composeText.trim()) setComposeSent(true); }}>Send message</button>
            </div>
          )}
          <div style={{ height: 16 }} />
        </div>
      </PhoneShell>
    );
  }

  /* ── Open thread view ── */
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
          {/* Header */}
          <div style={t.header}>
            <button style={t.backBtn} onClick={() => { setOpenMsg(null); setReplyText(''); }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <div style={t.headerCenter}>
              <div style={{ ...t.headerAvatar, backgroundColor: openMsg.avatarBg }}>
                {openMsg.initials
                  ? <span style={{ fontSize: '13px', fontWeight: '700', color: openMsg.avatarColor }}>{openMsg.initials}</span>
                  : <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={openMsg.avatarColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
                }
              </div>
              <div>
                <p style={t.headerName}>{openMsg.name}</p>
                <p style={t.headerTag}>{openMsg.tag}</p>
              </div>
            </div>
            <div style={{ width: 28 }} />
          </div>

          {/* Thread */}
          <div style={t.thread}>
            <div style={t.dateDivider}>
              <div style={t.dividerLine} /><span style={t.dividerLabel}>Today, {openMsg.time}</span><div style={t.dividerLine} />
            </div>

            {/* Incoming */}
            <div style={t.incomingRow}>
              <div style={{ ...t.bubbleAvatar, backgroundColor: openMsg.avatarBg }}>
                {openMsg.initials
                  ? <span style={{ fontSize: '11px', fontWeight: '700', color: openMsg.avatarColor }}>{openMsg.initials}</span>
                  : <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={openMsg.avatarColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/></svg>
                }
              </div>
              <div style={t.incomingBubble}>
                <p style={t.bubbleText}>{openMsg.fullText}</p>
                <p style={t.bubbleTime}>{openMsg.time}</p>
              </div>
            </div>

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
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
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
    <PhoneShell nav={<BottomNav />}>
      <div style={s.page}>
        {/* Header */}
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
        <p style={s.subtitle}>Student · {name} · BSIT 1A</p>

        {/* Search */}
        <div style={s.search}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input type="text" placeholder="Search messages" style={s.searchInput} value={search} onChange={e => setSearch(e.target.value)} />
        </div>

        {/* Tabs */}
        <div style={s.tabs}>
          {TABS.map(t => (
            <button key={t} style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        <p style={s.sectionLabel}>MESSAGES <span style={s.unreadCount}>3 unread chats</span></p>

        {/* Message list */}
        <div style={s.list}>
          {filtered.map((m, i) => (
            <button key={i} style={s.msgCard} onClick={() => openThread(m)}>
              {m.initials ? (
                <div style={{ ...s.avatar, backgroundColor: m.avatarBg }}>
                  <span style={{ ...s.avatarText, color: m.avatarColor }}>{m.initials}</span>
                </div>
              ) : (
                <div style={{ ...s.avatar, backgroundColor: m.avatarBg }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={m.avatarColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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

        <p style={s.footer}>Messages only · Announcements and alerts stay separate.</p>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page: { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' },
  backBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title: { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0, flex: 1, paddingLeft: '8px' },
  composeBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: '4px' },
  subtitle: { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },
  search: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '11px 14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput: { border: 'none', outline: 'none', fontSize: '13px', color: '#374151', flex: 1, background: 'transparent' },
  tabs: { display: 'flex', gap: '0', marginBottom: '14px', backgroundColor: '#e5e7eb', borderRadius: '10px', padding: '3px' },
  tab: { flex: 1, padding: '8px', borderRadius: '8px', border: 'none', fontSize: '12px', fontWeight: '500', color: '#6b7280', backgroundColor: 'transparent', cursor: 'pointer' },
  tabActive: { backgroundColor: '#2563eb', color: '#fff', fontWeight: '700' },
  sectionLabel: { fontSize: '11px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '0 0 10px' },
  unreadCount: { color: '#2563eb', fontWeight: '600' },
  list: { display: 'flex', flexDirection: 'column', gap: '6px' },
  msgCard: { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', backgroundColor: '#fff', borderRadius: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%' },
  avatar: { width: '46px', height: '46px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText: { fontSize: '15px', fontWeight: '700' },
  msgContent: { flex: 1, minWidth: 0 },
  msgRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' },
  msgName: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: 0 },
  msgTime: { fontSize: '11px', color: '#2563eb', fontWeight: '600', flexShrink: 0, marginLeft: '8px' },
  msgPreview: { fontSize: '12px', color: '#4b5563', margin: '0 0 3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  msgTag: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  unreadBadge: { backgroundColor: '#2563eb', color: '#fff', fontSize: '11px', fontWeight: '700', minWidth: '20px', height: '20px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, padding: '0 4px' },
  footer: { fontSize: '11px', color: '#9ca3af', textAlign: 'center', margin: '14px 0 0' },
  card: { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  composeField: { marginBottom: '12px' },
  composeLabel: { fontSize: '10px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '0 0 6px' },
  composeInput: { width: '100%', padding: '12px 14px', fontSize: '13px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box', fontFamily: 'inherit' },
  primaryBtn: { width: '100%', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '13px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
};

/* Chat thread styles */
const t = {
  page:           { backgroundColor: '#dff2f8', minHeight: '100%', display: 'flex', flexDirection: 'column' },
  header:         { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', backgroundColor: '#fff', borderBottom: '1px solid #f0f0f0', flexShrink: 0 },
  backBtn:        { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  headerCenter:   { display: 'flex', alignItems: 'center', gap: '10px', flex: 1, justifyContent: 'center' },
  headerAvatar:   { width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  headerName:     { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: 0 },
  headerTag:      { fontSize: '11px', color: '#6b7280', margin: 0 },
  thread:         { flex: 1, padding: '16px 16px 4px', display: 'flex', flexDirection: 'column', gap: '10px' },
  dateDivider:    { display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 4px' },
  dividerLine:    { flex: 1, height: '1px', backgroundColor: '#e5e7eb' },
  dividerLabel:   { fontSize: '11px', color: '#9ca3af', whiteSpace: 'nowrap', fontWeight: '500' },
  incomingRow:    { display: 'flex', gap: '8px', alignItems: 'flex-end' },
  bubbleAvatar:   { width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginBottom: '2px' },
  incomingBubble: { backgroundColor: '#fff', borderRadius: '4px 16px 16px 16px', padding: '12px 14px', boxShadow: '0 1px 4px rgba(0,0,0,0.07)', maxWidth: '78%' },
  bubbleText:     { fontSize: '14px', color: '#0f1419', lineHeight: '1.55', margin: '0 0 5px' },
  bubbleTime:     { fontSize: '10px', color: '#9ca3af', margin: 0 },
  outgoingRow:    { display: 'flex', justifyContent: 'flex-end' },
  outgoingBubble: { backgroundColor: '#2563eb', borderRadius: '16px 4px 16px 16px', padding: '12px 14px', maxWidth: '78%' },
  outgoingText:   { fontSize: '14px', color: '#fff', lineHeight: '1.55', margin: '0 0 5px' },
  outgoingTime:   { fontSize: '10px', color: 'rgba(255,255,255,0.6)', margin: 0, textAlign: 'right' },
  sentFlash:      { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', fontSize: '11px', color: '#16a34a', fontWeight: '600' },
  replyBar:       { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px 14px', backgroundColor: '#fff', borderTop: '1px solid #f0f0f0' },
  replyInput:     { flex: 1, padding: '10px 16px', fontSize: '14px', border: '1.5px solid #e5e7eb', borderRadius: '24px', outline: 'none', backgroundColor: '#f9fafb', color: '#0f1419', fontFamily: 'inherit' },
  sendBtn:        { width: '40px', height: '40px', borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.15s' },
};
