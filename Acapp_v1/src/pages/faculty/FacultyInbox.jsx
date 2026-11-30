import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import FacultyBottomNav from '../../components/FacultyBottomNav';

const MESSAGES_INIT = [
  {
    id: 1, type: 'direct',
    initials: null, avatarBg: '#dbeafe', avatarColor: '#1e40af',
    name: 'Luigie Delos Reyes', time: '2:18 PM',
    preview: 'You: Yes. Include the actors, inputs...', tag: 'Student · PC316 · Read',
    unread: 0,
    fullText: 'Yes. Include the actors, inputs and outputs, plus one level-0 data flow diagram.',
    history: [
      { from: 'them', text: 'Good afternoon, Dr. Santos. Should the ERP worksheet include a level-0 DFD?', time: '2:14 PM' },
      { from: 'me',   text: 'Yes. Include the actors, inputs and outputs, plus one level-0 data flow diagram.', time: '2:18 PM' },
    ],
  },
  {
    id: 2, type: 'class',
    initials: null, avatarBg: '#e5e7eb', avatarColor: '#374151',
    name: 'PC316 · Section 1A', time: '1:48 PM',
    preview: 'Class president: Reminder received.', tag: 'Class group · Enrolled students + faculty',
    unread: 1,
    fullText: 'Class president: Reminder received.',
    history: [
      { from: 'me',   text: 'New module is available. Please review Module 2 — Process analysis.', time: '1:42 PM' },
      { from: 'them', text: 'Reminder received. I\'ll remind the class to review the module.', time: '1:48 PM', sender: 'CP' },
    ],
  },
  {
    id: 3, type: 'direct',
    initials: null, avatarBg: '#e5e7eb', avatarColor: '#374151',
    name: 'Academic administration', time: '11:30 AM',
    preview: 'Please review the class access request.', tag: 'Admin · Faculty coordination',
    unread: 1,
    fullText: 'Please review the class access request submitted for PC316. Deadline is today.',
    history: [
      { from: 'them', text: 'Please review the class access request submitted for PC316. Deadline is today.', time: '11:30 AM' },
    ],
  },
  {
    id: 4, type: 'direct',
    initials: 'MG', avatarBg: '#fce7f3', avatarColor: '#be185d',
    name: 'Marlon Gelardo', time: '10:15 AM',
    preview: 'Thank you for your guidance, Doctor.', tag: 'Student · PC316',
    unread: 0,
    fullText: 'Thank you for your guidance, Doctor. I will apply your feedback on the final submission.',
    history: [
      { from: 'them', text: 'Thank you for your guidance, Doctor. I will apply your feedback on the final submission.', time: '10:15 AM' },
    ],
  },
  {
    id: 5, type: 'direct',
    initials: 'AC', avatarBg: '#d1fae5', avatarColor: '#065f46',
    name: 'Alyssa Cruz', time: 'Yesterday',
    preview: 'You: Please check the instructions PDF.', tag: 'Student · PC316 · Delivered',
    unread: 0,
    fullText: 'Please check the instructions PDF I sent earlier for the lab activity.',
    history: [
      { from: 'me', text: 'Please check the instructions PDF I sent earlier for the lab activity.', time: 'Yesterday' },
    ],
  },
];

const TABS = ['All', 'Direct', 'Class groups'];

export default function FacultyInbox() {
  const navigate = useNavigate();
  const [displayName, setDisplayName] = useState(localStorage.getItem('name') || 'Faculty');
  const [tab, setTab]           = useState('All');
  const [search, setSearch]     = useState('');
  const [openMsg, setOpenMsg]   = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replies, setReplies]   = useState([]);
  const [justSent, setJustSent] = useState(false);
  const [showCompose, setShowCompose] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeText, setComposeText] = useState('');
  const [composeSent, setComposeSent] = useState(false);

  useEffect(() => {
    const email = localStorage.getItem('email');
    if (!email) return;
    fetch(`http://localhost:5286/api/Auto/users/me?email=${encodeURIComponent(email)}`)
      .then(r => r.ok ? r.json() : null)
      .then(user => {
        if (user && (user.firstName || user.lastName)) {
          const full = `${user.firstName} ${user.lastName}`.trim();
          localStorage.setItem('name', full);
          setDisplayName(full);
        }
      }).catch(() => {});
  }, []);

  const filtered = MESSAGES_INIT.filter(m => {
    const matchSearch = m.name.toLowerCase().includes(search.toLowerCase()) || m.preview.toLowerCase().includes(search.toLowerCase());
    if (tab === 'Direct')       return matchSearch && m.type === 'direct';
    if (tab === 'Class groups') return matchSearch && m.type === 'class';
    return matchSearch;
  });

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

  /* ── Compose ── */
  if (showCompose) {
    return (
      <PhoneShell nav={<FacultyBottomNav />}>
        <div style={s.page}>
          <div style={s.topBar}>
            <button style={s.backBtn} onClick={() => { setShowCompose(false); setComposeSent(false); }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
            </button>
            <h1 style={s.title}>New message</h1>
          </div>
          {composeSent ? (
            <div style={{ textAlign: 'center', paddingTop: '48px' }}>
              <p style={{ fontSize: '36px', margin: '0 0 12px' }}>✅</p>
              <p style={{ fontSize: '15px', fontWeight: '700', color: '#0f1419', margin: '0 0 6px' }}>Message sent!</p>
              <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 24px' }}>Delivered to {composeTo || 'recipient'}.</p>
              <button style={s.primaryBtn} onClick={() => { setShowCompose(false); setComposeSent(false); setComposeTo(''); setComposeText(''); }}>Back to inbox</button>
            </div>
          ) : (
            <div style={s.card}>
              <div style={{ marginBottom: '12px' }}>
                <p style={s.fieldLabel}>TO</p>
                <input style={s.composeInput} placeholder="Student name or class group..." value={composeTo} onChange={e => setComposeTo(e.target.value)} />
              </div>
              <div style={{ marginBottom: '14px' }}>
                <p style={s.fieldLabel}>MESSAGE</p>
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

  /* ── Thread view ── */
  if (openMsg) {
    const isClass = openMsg.type === 'class';
    const replyBar = (
      <div style={t.replyBar}>
        <button style={t.attachBtn}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/>
          </svg>
        </button>
        <input
          style={t.replyInput}
          placeholder={isClass ? 'Message the class...' : 'Message...'}
          value={replyText}
          onChange={e => setReplyText(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') sendReply(); }}
        />
        <button style={{ ...t.sendBtn, backgroundColor: replyText.trim() ? '#2563eb' : '#e5e7eb' }} onClick={sendReply}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke={replyText.trim() ? '#fff' : '#9ca3af'} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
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
            <h1 style={t.title}>{isClass ? 'Class conversation' : 'Direct conversation'}</h1>
          </div>
          <p style={t.headerSub}>Faculty · {displayName}</p>

          {/* Contact card */}
          <div style={t.contactCard}>
            <div style={{ ...t.contactAvatar, backgroundColor: openMsg.avatarBg }}>
              {openMsg.initials
                ? <span style={{ fontSize: '15px', fontWeight: '700', color: openMsg.avatarColor }}>{openMsg.initials}</span>
                : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke={openMsg.avatarColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    {isClass
                      ? <><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></>
                      : <><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></>
                    }
                  </svg>
              }
            </div>
            <div style={{ flex: 1 }}>
              <p style={t.contactName}>{openMsg.name}</p>
              <p style={t.contactSub}>{openMsg.tag}</p>
            </div>
            {!isClass && (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
            )}
          </div>

          {/* Class group notice */}
          {isClass && (
            <div style={t.classNotice}>
              <span style={{ fontSize: '12px', fontWeight: '700', color: '#2563eb' }}>Class group · Faculty-led</span>
              <p style={{ fontSize: '12px', color: '#374151', margin: '2px 0 0' }}>You control academic deadlines and grades.</p>
            </div>
          )}

          {/* Privacy notice for direct */}
          {!isClass && (
            <div style={t.privacyNote}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>
              <span style={{ fontSize: '11px', color: '#9ca3af' }}>Private conversation · Only you and {openMsg.name.split(' ')[0]}</span>
            </div>
          )}

          {/* Messages */}
          <div style={t.thread}>
            <p style={t.dateDivider}>Sep 14, 2026</p>

            {openMsg.history.map((msg, i) => (
              msg.from === 'me' ? (
                <div key={i} style={t.outgoingRow}>
                  <div style={t.outgoingBubble}>
                    <p style={t.outgoingText}>{msg.text}</p>
                    <p style={t.outgoingMeta}>You · {msg.time}{i === openMsg.history.length - 1 ? ' · Read' : ''}</p>
                  </div>
                </div>
              ) : (
                <div key={i} style={t.incomingRow}>
                  <div style={{ ...t.incomingAvatar, backgroundColor: openMsg.avatarBg }}>
                    {msg.sender
                      ? <span style={{ fontSize: '10px', fontWeight: '700', color: openMsg.avatarColor }}>{msg.sender}</span>
                      : openMsg.initials
                        ? <span style={{ fontSize: '10px', fontWeight: '700', color: openMsg.avatarColor }}>{openMsg.initials}</span>
                        : <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={openMsg.avatarColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                    }
                  </div>
                  <div style={t.incomingBubble}>
                    <p style={t.incomingText}>{msg.text}</p>
                    <p style={t.incomingMeta}>{msg.sender ? 'Class president' : openMsg.name.split(' ')[0]} · {msg.time}</p>
                  </div>
                </div>
              )
            ))}

            {replies.map((r, i) => (
              <div key={`r${i}`} style={t.outgoingRow}>
                <div style={t.outgoingBubble}>
                  <p style={t.outgoingText}>{r.text}</p>
                  <p style={t.outgoingMeta}>You · {r.time}</p>
                </div>
              </div>
            ))}

            {/* Failed send example (last reply if any) */}
            {replies.length === 0 && openMsg.history.length > 0 && openMsg.history[openMsg.history.length - 1].failed && (
              <div style={t.failedRow}>
                <div style={{ ...t.outgoingBubble, border: '1.5px solid #fca5a5', backgroundColor: '#fff' }}>
                  <p style={{ ...t.outgoingText, color: '#0f1419' }}>Thank you, Dr. Santos.</p>
                </div>
                <div style={t.failedMeta}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  <span style={{ fontSize: '11px', color: '#ef4444' }}>Not sent · Retry</span>
                </div>
              </div>
            )}

            {isClass && (
              <p style={{ fontSize: '11px', color: '#9ca3af', textAlign: 'center', margin: '8px 0 0' }}>Your message will be sent to the class group.</p>
            )}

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
    <PhoneShell nav={<FacultyBottomNav />}>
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
        <p style={s.subtitle}>Faculty · {displayName}</p>

        <div style={s.search}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input style={s.searchInput} placeholder="Search messages" value={search} onChange={e => setSearch(e.target.value)} />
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
              <div style={{ ...s.avatar, backgroundColor: m.avatarBg }}>
                {m.initials
                  ? <span style={{ ...s.avatarText, color: m.avatarColor }}>{m.initials}</span>
                  : m.type === 'class'
                    ? <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={m.avatarColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
                    : <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={m.avatarColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>
                }
              </div>
              <div style={s.msgContent}>
                <div style={s.msgRow}>
                  <p style={s.msgName}>{m.name}</p>
                  <span style={{ ...s.msgTime, color: m.unread > 0 ? '#2563eb' : '#9ca3af' }}>{m.time}</span>
                </div>
                <p style={s.msgPreview}>{m.preview}</p>
                <p style={s.msgTag}>{m.tag}</p>
              </div>
              {m.unread > 0 && <div style={s.unreadBadge}>{m.unread}</div>}
            </button>
          ))}
        </div>

        <p style={s.footer}>Class and student conversations · No alerts in your inbox.</p>
        <div style={{ height: 16 }} />
      </div>
    </PhoneShell>
  );
}

const s = {
  page:         { backgroundColor: '#dff2f8', padding: '16px 16px 0', minHeight: '100%' },
  topBar:       { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2px' },
  backBtn:      { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title:        { fontSize: '22px', fontWeight: '700', color: '#0f1419', margin: 0, flex: 1, paddingLeft: '8px' },
  composeBtn:   { background: 'none', border: 'none', cursor: 'pointer', padding: '4px' },
  subtitle:     { fontSize: '12px', color: '#6b7280', margin: '0 0 12px' },
  search:       { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#fff', borderRadius: '12px', padding: '11px 14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  searchInput:  { border: 'none', outline: 'none', fontSize: '13px', color: '#374151', flex: 1, background: 'transparent' },
  tabs:         { display: 'flex', gap: '0', marginBottom: '14px', backgroundColor: '#e5e7eb', borderRadius: '10px', padding: '3px' },
  tab:          { flex: 1, padding: '8px', borderRadius: '8px', border: 'none', fontSize: '12px', fontWeight: '500', color: '#6b7280', backgroundColor: 'transparent', cursor: 'pointer' },
  tabActive:    { backgroundColor: '#2563eb', color: '#fff', fontWeight: '700' },
  sectionLabel: { fontSize: '11px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '0 0 10px' },
  unreadCount:  { color: '#2563eb', fontWeight: '600' },
  list:         { display: 'flex', flexDirection: 'column', gap: '6px' },
  msgCard:      { display: 'flex', alignItems: 'center', gap: '12px', padding: '12px 14px', backgroundColor: '#fff', borderRadius: '14px', boxShadow: '0 1px 3px rgba(0,0,0,0.06)', border: 'none', cursor: 'pointer', textAlign: 'left', width: '100%' },
  avatar:       { width: '46px', height: '46px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText:   { fontSize: '15px', fontWeight: '700' },
  msgContent:   { flex: 1, minWidth: 0 },
  msgRow:       { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3px' },
  msgName:      { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: 0 },
  msgTime:      { fontSize: '11px', fontWeight: '600', flexShrink: 0, marginLeft: '8px' },
  msgPreview:   { fontSize: '12px', color: '#4b5563', margin: '0 0 3px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  msgTag:       { fontSize: '11px', color: '#9ca3af', margin: 0 },
  unreadBadge:  { backgroundColor: '#2563eb', color: '#fff', fontSize: '11px', fontWeight: '700', minWidth: '20px', height: '20px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, padding: '0 4px' },
  footer:       { fontSize: '11px', color: '#9ca3af', textAlign: 'center', margin: '14px 0 0' },
  card:         { backgroundColor: '#fff', borderRadius: '14px', padding: '14px', marginBottom: '12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  fieldLabel:   { fontSize: '10px', fontWeight: '700', color: '#9ca3af', letterSpacing: '0.5px', margin: '0 0 6px' },
  composeInput: { width: '100%', padding: '12px 14px', fontSize: '13px', border: '1.5px solid #e5e7eb', borderRadius: '10px', outline: 'none', backgroundColor: '#fff', color: '#0f1419', boxSizing: 'border-box', fontFamily: 'inherit' },
  primaryBtn:   { width: '100%', backgroundColor: '#2563eb', color: '#fff', border: 'none', borderRadius: '10px', padding: '13px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },
};

const t = {
  page:          { backgroundColor: '#dff2f8', minHeight: '100%', display: 'flex', flexDirection: 'column' },
  header:        { display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px 6px', backgroundColor: '#fff', borderBottom: '1px solid #f0f0f0', flexShrink: 0 },
  backBtn:       { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center' },
  title:         { fontSize: '18px', fontWeight: '700', color: '#0f1419', margin: 0 },
  headerSub:     { fontSize: '11px', color: '#6b7280', padding: '4px 16px 8px', backgroundColor: '#fff', borderBottom: '1px solid #f0f0f0', flexShrink: 0 },
  contactCard:   { display: 'flex', alignItems: 'center', gap: '12px', margin: '12px 16px', backgroundColor: '#fff', borderRadius: '14px', padding: '12px 14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  contactAvatar: { width: '44px', height: '44px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  contactName:   { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 2px' },
  contactSub:    { fontSize: '12px', color: '#6b7280', margin: 0 },
  classNotice:   { margin: '0 16px 8px', backgroundColor: '#eff6ff', borderRadius: '10px', padding: '10px 14px' },
  privacyNote:   { display: 'flex', alignItems: 'center', gap: '6px', margin: '0 16px 8px' },
  thread:        { flex: 1, padding: '8px 16px 4px', display: 'flex', flexDirection: 'column', gap: '10px', overflowY: 'auto' },
  dateDivider:   { textAlign: 'center', fontSize: '11px', color: '#9ca3af', fontWeight: '500', margin: '4px 0' },
  outgoingRow:   { display: 'flex', justifyContent: 'flex-end' },
  outgoingBubble:{ backgroundColor: '#2563eb', borderRadius: '16px 4px 16px 16px', padding: '12px 14px', maxWidth: '78%' },
  outgoingText:  { fontSize: '14px', color: '#fff', lineHeight: '1.55', margin: '0 0 4px' },
  outgoingMeta:  { fontSize: '10px', color: 'rgba(255,255,255,0.65)', margin: 0, textAlign: 'right' },
  incomingRow:   { display: 'flex', gap: '8px', alignItems: 'flex-end' },
  incomingAvatar:{ width: '28px', height: '28px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  incomingBubble:{ backgroundColor: '#fff', borderRadius: '4px 16px 16px 16px', padding: '12px 14px', maxWidth: '78%', boxShadow: '0 1px 4px rgba(0,0,0,0.07)' },
  incomingText:  { fontSize: '14px', color: '#0f1419', lineHeight: '1.55', margin: '0 0 4px' },
  incomingMeta:  { fontSize: '10px', color: '#9ca3af', margin: 0 },
  failedRow:     { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' },
  failedMeta:    { display: 'flex', alignItems: 'center', gap: '4px' },
  sentFlash:     { display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px', fontSize: '11px', color: '#16a34a', fontWeight: '600' },
  replyBar:      { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 16px 14px', backgroundColor: '#fff', borderTop: '1px solid #f0f0f0' },
  attachBtn:     { background: 'none', border: 'none', cursor: 'pointer', padding: '4px', display: 'flex', alignItems: 'center', flexShrink: 0 },
  replyInput:    { flex: 1, padding: '10px 16px', fontSize: '14px', border: '1.5px solid #e5e7eb', borderRadius: '24px', outline: 'none', backgroundColor: '#f9fafb', color: '#0f1419', fontFamily: 'inherit' },
  sendBtn:       { width: '40px', height: '40px', borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, transition: 'background 0.15s' },
};
