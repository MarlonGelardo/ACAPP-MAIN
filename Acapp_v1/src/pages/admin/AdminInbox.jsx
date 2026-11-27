import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PhoneShell from '../../components/PhoneShell';
import AdminBottomNav from '../../components/AdminBottomNav';

const MESSAGES = [
  { initials: 'GS', name: 'Dr. Gabriel Santos', time: '2:20 PM', preview: 'PC316 access details are ready to review.', tag: 'Faculty · Class access coordination', unread: 1 },
  { initials: 'FP', name: 'FSTLP president', time: '1:35 PM', preview: 'Membership recommendations are ready.', tag: 'Organization · Admin final review', unread: 2 },
  { initials: null, name: 'Academic administration', time: '11:48 AM', preview: 'You: The account details are verified.', tag: 'Administrative group · Internal', unread: 0 },
  { initials: 'IT', name: 'IT support', time: '10:30 AM', preview: 'You: I will create the database backup.', tag: 'System administration · Internal', unread: 0 },
  { initials: 'RG', name: 'Registrar', time: 'Yesterday', preview: 'Please confirm the faculty record.', tag: 'Account and identity coordination', unread: 0 },
];

const TABS = ['All', 'Direct', 'Groups'];

function AdminInbox() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = MESSAGES.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    m.preview.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <PhoneShell nav={<AdminBottomNav />}>
      <div style={s.page}>
        {/* Header */}
        <div style={s.topBar}>
          <button style={s.backBtn} onClick={() => navigate('/admin')}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 5l-7 7 7 7"/>
            </svg>
          </button>
          <h1 style={s.title}>Inbox</h1>
          <button style={s.composeBtn}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/>
              <path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/>
            </svg>
          </button>
        </div>
        <p style={s.subtitle}>Admin · Institutional coordination</p>

        {/* Search */}
        <div style={s.search}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input
            type="text"
            placeholder="Search messages"
            style={s.searchInput}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Tabs */}
        <div style={s.tabs}>
          {TABS.map((t) => (
            <button key={t} style={{ ...s.tab, ...(tab === t ? s.tabActive : {}) }} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>

        {/* Message count */}
        <p style={s.sectionLabel}>MESSAGES <span style={s.unreadCount}>2 unread chats</span></p>

        {/* Message list */}
        <div style={s.list}>
          {filtered.map((m, i) => (
            <div key={i} style={s.msgCard}>
              {/* Avatar */}
              {m.initials ? (
                <div style={s.avatar}>
                  <span style={s.avatarText}>{m.initials}</span>
                </div>
              ) : (
                <div style={{ ...s.avatar, backgroundColor: '#e5e7eb' }}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7280" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/>
                  </svg>
                </div>
              )}
              {/* Content */}
              <div style={s.msgContent}>
                <div style={s.msgRow}>
                  <p style={s.msgName}>{m.name}</p>
                  <span style={s.msgTime}>{m.time}</span>
                </div>
                <p style={s.msgPreview}>{m.preview}</p>
                <p style={s.msgTag}>{m.tag}</p>
              </div>
              {/* Unread badge */}
              {m.unread > 0 && <div style={s.unreadBadge}>{m.unread}</div>}
            </div>
          ))}
        </div>

        {/* Footer note */}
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
  list: { display: 'flex', flexDirection: 'column', gap: '0' },
  msgCard: { backgroundColor: '#fff', borderRadius: '0', padding: '12px 0', display: 'flex', alignItems: 'flex-start', gap: '12px', borderBottom: '1px solid #f3f4f6' },
  avatar: { width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#bfdbfe', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  avatarText: { fontSize: '14px', fontWeight: '700', color: '#1e40af' },
  msgContent: { flex: 1, minWidth: 0 },
  msgRow: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' },
  msgName: { fontSize: '13px', fontWeight: '700', color: '#0f1419', margin: 0 },
  msgTime: { fontSize: '11px', color: '#2563eb', fontWeight: '500' },
  msgPreview: { fontSize: '12px', color: '#4b5563', margin: '0 0 2px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' },
  msgTag: { fontSize: '11px', color: '#9ca3af', margin: 0 },
  unreadBadge: { backgroundColor: '#2563eb', color: '#fff', fontSize: '11px', fontWeight: '700', width: '20px', height: '20px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  footer: { fontSize: '11px', color: '#9ca3af', textAlign: 'center', margin: '14px 0 0' },
};

export default AdminInbox;
