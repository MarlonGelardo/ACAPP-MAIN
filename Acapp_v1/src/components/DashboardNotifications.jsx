import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createChatHubConnection, getChatConversations } from '../services/chatService';
import { getReadNotificationIds, markNotificationsRead } from '../services/notificationService';
import './DashboardNotifications.css';

function getUserId() {
  const token = localStorage.getItem('token');
  if (!token) return 'unknown';
  try {
    const rawPayload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const encodedPayload = rawPayload.padEnd(Math.ceil(rawPayload.length / 4) * 4, '=');
    const payload = JSON.parse(window.atob(encodedPayload));
    return payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier']
      || payload.nameid
      || payload.sub
      || 'unknown';
  } catch {
    return 'unknown';
  }
}

function readStoredIds(storageKey) {
  try {
    const value = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(value) ? value.filter(item => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function formatTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
}

export default function DashboardNotifications({ role, items = [] }) {
  const navigate = useNavigate();
  const currentUserId = getUserId();
  const [open, setOpen] = useState(false);
  const [chatConversations, setChatConversations] = useState([]);
  const [chatError, setChatError] = useState('');
  const [notificationError, setNotificationError] = useState('');
  const [readStateLoaded, setReadStateLoaded] = useState(false);
  const containerRef = useRef(null);
  const storageKey = `acapp.notifications.read.${role}.${getUserId()}`;
  const [readIds, setReadIds] = useState([]);

  useEffect(() => {
    let active = true;

    async function loadReadState() {
      try {
        const legacyIds = readStoredIds(storageKey);
        const response = await getReadNotificationIds();

        if (legacyIds.length) {
          await markNotificationsRead(legacyIds);
          if (active) localStorage.removeItem(storageKey);
        }

        if (active) {
          setReadIds([...new Set([...(response.notificationIds || []), ...legacyIds])]);
        }
      } catch (error) {
        if (active) setNotificationError(`Read status could not be loaded or saved: ${error.message}`);
      } finally {
        if (active) setReadStateLoaded(true);
      }
    }

    loadReadState();
    return () => {
      active = false;
    };
  }, [storageKey]);

  const refreshChats = useCallback(async () => {
    try {
      setChatConversations(await getChatConversations());
      setChatError('');
    } catch (requestError) {
      setChatError(requestError.message);
    }
  }, []);

  useEffect(() => {
    const initialLoadId = window.setTimeout(refreshChats, 0);
    const intervalId = window.setInterval(refreshChats, 30000);
    window.addEventListener('focus', refreshChats);
    return () => {
      window.clearTimeout(initialLoadId);
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refreshChats);
    };
  }, [refreshChats]);

  useEffect(() => {
    const connection = createChatHubConnection();
    let active = true;
    let retryTimer;
    const refresh = () => refreshChats();
    const start = async () => {
      try {
        await connection.start();
      } catch {
        if (active) retryTimer = window.setTimeout(start, 5000);
      }
    };

    connection.on('message.created', refresh);
    connection.on('conversation.created', refresh);
    connection.on('conversation.read', refresh);
    connection.onreconnected(refresh);
    start();
    return () => {
      active = false;
      window.clearTimeout(retryTimer);
      connection.off('message.created', refresh);
      connection.off('conversation.created', refresh);
      connection.off('conversation.read', refresh);
      connection.stop();
    };
  }, [refreshChats]);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = event => {
      if (!containerRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = event => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const notifications = useMemo(() => {
    const unreadChats = chatConversations
      .filter(conversation => conversation.unreadCount > 0
        && conversation.lastMessage
        && String(conversation.lastMessage.senderId) !== String(currentUserId))
      .map(conversation => {
        const message = conversation.lastMessage;
        const senderName = message.senderName || conversation.contact?.displayName || conversation.title;
        return {
          id: `chat-${conversation.id}-${message.id}`,
          kind: 'Message',
          title: conversation.type === 'Group' ? `${senderName} · ${conversation.title}` : senderName,
          description: message.text || 'Sent an attachment',
          at: message.sentAt,
          route: role === 'Faculty' ? '/faculty/inbox' : role === 'Admin' ? '/admin/inbox' : '/student/inbox',
          state: { conversationId: conversation.id },
          unreadCount: conversation.unreadCount,
        };
      });

    return [...items, ...unreadChats]
      .filter(item => item && item.id && item.title)
      .filter(item => {
        const actorId = item.actorId ?? item.senderId ?? item.createdByUserId ?? item.createdById;
        return actorId == null || String(actorId) !== String(currentUserId);
      })
      .sort((first, second) => new Date(second.at || 0) - new Date(first.at || 0))
      .slice(0, 30);
  }, [chatConversations, currentUserId, items, role]);

  const unreadCount = readStateLoaded
    ? notifications.filter(item => !readIds.includes(String(item.id))).length
    : 0;

  async function markRead(id) {
    const notificationId = String(id);
    if (readIds.includes(notificationId)) return;
    try {
      await markNotificationsRead([notificationId]);
      setReadIds(current => current.includes(notificationId) ? current : [...current, notificationId]);
      setNotificationError('');
    } catch (error) {
      setNotificationError(`Read status could not be saved: ${error.message}`);
    }
  }

  async function markAllRead() {
    const notificationIds = notifications.map(item => String(item.id));
    try {
      await markNotificationsRead(notificationIds);
      setReadIds(current => [...new Set([...current, ...notificationIds])]);
      setNotificationError('');
    } catch (error) {
      setNotificationError(`Read status could not be saved: ${error.message}`);
    }
  }

  function openNotification(item) {
    markRead(item.id);
    setOpen(false);
    navigate(item.route, item.state ? { state: item.state } : undefined);
  }

  return (
    <div ref={containerRef} style={s.container}>
      <button
        className="dashboard-notification-button"
        style={s.bellButton}
        onClick={() => setOpen(value => !value)}
        aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/>
        </svg>
        {unreadCount > 0 && <span style={s.badge}>{unreadCount > 99 ? '99+' : unreadCount}</span>}
      </button>
      {open && (
        <div className="dashboard-notification-panel" style={s.panel} role="dialog" aria-label="Notifications">
          <div className="dashboard-notification-panel-header" style={s.panelHeader}>
            <div>
              <p style={s.panelTitle}>Notifications</p>
              <p style={s.panelSubtitle}>
                {!readStateLoaded ? 'Loading read status…' : unreadCount ? `${unreadCount} unread` : 'You’re all caught up'}
              </p>
            </div>
            {readStateLoaded && unreadCount > 0 && (
              <button style={s.markAll} onClick={markAllRead}>Mark all read</button>
            )}
          </div>
          {notificationError && <p role="alert" style={s.error}>{notificationError}</p>}
          {chatError && <p role="alert" style={s.error}>{chatError}</p>}
          {notifications.length ? (
            <div className="dashboard-notification-list" style={s.list}>
              {notifications.map(item => {
                const unread = readStateLoaded && !readIds.includes(String(item.id));
                return (
                  <button
                    key={item.id}
                    style={{ ...s.item, ...(unread ? s.unreadItem : {}) }}
                    onClick={() => openNotification(item)}
                  >
                    <span style={{ ...s.itemDot, ...(unread ? s.unreadDot : {}) }} />
                    <span style={s.itemContent}>
                      <span style={s.itemTop}>
                        <span style={s.itemTitle}>{item.title}</span>
                        <span style={s.itemTime}>{formatTime(item.at)}</span>
                      </span>
                      <span style={s.itemDescription}>{item.description || item.kind}</span>
                      {item.unreadCount > 1 && <span style={s.itemCount}>{item.unreadCount} unread messages</span>}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : (
            <p style={s.empty}>{chatError ? 'Chat notifications could not be loaded.' : 'No notifications yet.'}</p>
          )}
        </div>
      )}
    </div>
  );
}

const s = {
  container: { position: 'relative', flexShrink: 0 },
  bellButton: { width: '40px', height: '40px', padding: '4px', border: 'none', borderRadius: '50%', background: 'none', cursor: 'pointer', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: '0px', right: '-1px', minWidth: '17px', height: '17px', padding: '0 4px', boxSizing: 'border-box', borderRadius: '12px', border: '1.5px solid #dff2f8', backgroundColor: '#dc2626', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '9px', fontWeight: '700' },
  panel: { position: 'absolute', top: 'calc(100% + 7px)', right: 0, width: 'min(340px, calc(100vw - 40px))', maxHeight: 'min(70vh, 480px)', display: 'flex', flexDirection: 'column', borderRadius: '14px', backgroundColor: '#fff', boxShadow: '0 10px 28px rgba(0,0,0,0.16)', zIndex: 30, overflow: 'hidden' },
  panelHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '10px', padding: '13px 14px', borderBottom: '1px solid #f1f5f9' },
  panelTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: 0 },
  panelSubtitle: { fontSize: '10px', color: '#64748b', margin: '3px 0 0' },
  markAll: { border: 'none', background: 'none', color: '#2563eb', fontSize: '10px', fontWeight: '700', cursor: 'pointer', whiteSpace: 'nowrap' },
  list: { overflowY: 'auto' },
  item: { width: '100%', display: 'flex', alignItems: 'flex-start', gap: '9px', padding: '11px 13px', border: 'none', borderBottom: '1px solid #f1f5f9', backgroundColor: '#fff', textAlign: 'left', cursor: 'pointer' },
  unreadItem: { backgroundColor: '#eff6ff' },
  itemDot: { width: '7px', height: '7px', marginTop: '5px', borderRadius: '50%', backgroundColor: 'transparent', flexShrink: 0 },
  unreadDot: { backgroundColor: '#2563eb' },
  itemContent: { minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: '4px' },
  itemTop: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '8px' },
  itemTitle: { minWidth: 0, fontSize: '11px', lineHeight: '1.35', fontWeight: '700', color: '#0f1419' },
  itemTime: { fontSize: '9px', color: '#94a3b8', whiteSpace: 'nowrap', flexShrink: 0 },
  itemDescription: { fontSize: '10px', lineHeight: '1.4', color: '#64748b', overflowWrap: 'anywhere' },
  itemCount: { fontSize: '9px', color: '#2563eb', fontWeight: '700' },
  empty: { padding: '22px 14px', textAlign: 'center', fontSize: '11px', color: '#64748b', margin: 0 },
  error: { padding: '8px 12px', margin: 0, backgroundColor: '#fef2f2', color: '#b91c1c', fontSize: '10px', overflowWrap: 'anywhere' },
};
