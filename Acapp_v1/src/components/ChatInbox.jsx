import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import PhoneShell from './PhoneShell';
import DocumentPreviewModal from './DocumentPreviewModal';
import ChatUserAvatarContent from './ChatUserAvatarContent';
import './ChatInbox.css';
import {
  createChatHubConnection,
  downloadChatAttachment,
  getChatAttachmentPreview,
  getChatContacts,
  getChatConversations,
  getChatMessages,
  markConversationRead,
  openDirectConversation,
  openGroupConversation,
  sendAssistantChatMessage,
  sendChatAttachment,
  sendChatMessage,
} from '../services/chatService';

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ACCEPTED_FILES = '.png,.jpg,.jpeg,.gif,.webp,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv';
const PAGE_SIZE = 50;

const CHAT_INBOX_THEME_CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Montserrat:wght@400;500;600;700;800&display=swap');

  .chat-inbox-page {
    --chat-display: 'Bebas Neue', 'Oswald', Impact, sans-serif;
    --chat-text: 'Montserrat', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --chat-ink: #0c2347;
    --chat-muted: #5b6b80;
    --chat-line: #dbe7f3;
    color: var(--chat-ink) !important;
    font-family: var(--chat-text) !important;
    background:
      radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.2), transparent 24%),
      radial-gradient(circle at 0% 40%, rgba(29, 94, 171, 0.06), transparent 28%),
      linear-gradient(180deg, #eaf5ff 0%, #f5f9fd 45%, #edf6fa 100%) !important;
  }
  .chat-inbox-page *,
  .chat-inbox-page *::before,
  .chat-inbox-page *::after { box-sizing: border-box; }
  .chat-inbox-page button,
  .chat-inbox-page input,
  .chat-inbox-page textarea { font-family: var(--chat-text) !important; }
  .chat-inbox-header {
    position: relative;
    isolation: isolate;
    min-height: 58px;
    padding: 8px 12px !important;
    margin-bottom: 10px !important;
    overflow: hidden;
    border-radius: 20px;
    background: linear-gradient(128deg, #081f48 0%, #123b77 38%, #1d5eab 70%, #2f86cd 100%);
    box-shadow: 0 18px 34px -18px rgba(10, 42, 94, 0.58);
  }
  .chat-inbox-header::after {
    position: absolute;
    z-index: 0;
    top: -54px;
    right: -24px;
    width: 164px;
    height: 164px;
    border: 1px solid rgba(255, 255, 255, 0.16);
    border-radius: 50%;
    box-shadow: 0 0 0 22px rgba(255, 255, 255, 0.045), 0 0 0 46px rgba(255, 255, 255, 0.035);
    content: '';
    pointer-events: none;
  }
  .chat-inbox-header > button:first-child {
    position: relative;
    z-index: 1;
    border: 1px solid rgba(255, 255, 255, 0.25) !important;
    border-radius: 12px !important;
    background: rgba(255, 255, 255, 0.13) !important;
    box-shadow: none !important;
  }
  .chat-inbox-header > button:first-child svg { stroke: #fff !important; }
  .chat-inbox-header > * { position: relative; z-index: 1; }
  .chat-inbox-mobile-title,
  .chat-inbox-desktop-title {
    color: #fff !important;
    font-family: var(--chat-display) !important;
    font-size: 24px !important;
    font-weight: 400 !important;
    letter-spacing: 0.035em !important;
    line-height: 0.98 !important;
  }
  .chat-inbox-mobile-title,
  .chat-inbox-desktop-title {
    font-family: var(--chat-text) !important;
    text-transform: none !important;
  }
  .chat-inbox-page.is-thread .chat-inbox-mobile-title { font-size: 25px !important; }
  .chat-inbox-subtitle { color: rgba(255, 255, 255, 0.78) !important; font-size: 10px !important; }
  .chat-inbox-header > button:last-child {
    position: relative;
    z-index: 1;
    border: 1px solid rgba(255, 255, 255, 0.24) !important;
    border-radius: 13px !important;
    background: rgba(255, 255, 255, 0.14) !important;
    box-shadow: none !important;
  }
  .chat-inbox-header > button.chat-inbox-compose-button {
    width: auto !important;
    min-width: 38px;
    height: 38px !important;
    padding: 0 12px !important;
    gap: 8px;
    border-radius: 12px !important;
    color: #fff !important;
    font-size: 12px !important;
    font-weight: 700;
    white-space: nowrap;
  }
  .chat-inbox-compose-button svg { flex: 0 0 auto; }
  .chat-inbox-live-badge { border-color: rgba(255, 255, 255, 0.24) !important; background: rgba(255, 255, 255, 0.12) !important; color: #fff !important; }
  .chat-inbox-live-badge.is-live { border-color: rgba(187, 247, 208, 0.45) !important; background: rgba(22, 101, 52, 0.28) !important; }
  .chat-inbox-controls {
    border-color: transparent !important;
    background: transparent !important;
    box-shadow: none !important;
  }
  .chat-inbox-search { border-color: var(--chat-line) !important; }
  .chat-inbox-tab.is-active { border-color: #2563eb !important; background: #e4efff !important; color: #1d4ed8 !important; }
  .chat-inbox-workspace { border-color: var(--chat-line) !important; }
  .chat-inbox-people,
  .chat-inbox-conversation-list,
  .chat-inbox-new-chat-list { border-color: var(--chat-line) !important; }
  .chat-inbox-conversation-row.is-active { background: linear-gradient(90deg, #edf5ff 0%, #f6faff 100%) !important; }
  .chat-inbox-conversation-row.is-active::before { background: #2563eb; }
  .chat-inbox-avatar { font-family: var(--chat-display) !important; font-weight: 400 !important; letter-spacing: 0.03em; }
  .chat-inbox-conversation-title,
  .chat-inbox-thread-copy h2,
  .chat-inbox-empty-card > p:first-child,
  .chat-inbox-empty-thread > p:first-of-type,
  .chat-inbox-thread-empty h2 {
    color: var(--chat-ink) !important;
    font-family: var(--chat-display) !important;
    font-size: 21px !important;
    font-weight: 400 !important;
    letter-spacing: 0.035em;
    line-height: 1.05 !important;
  }
  .chat-inbox-thread-pane { background-color: #f5f9fd !important; }
  .chat-inbox-message-bubble { border-color: #e2eaf3 !important; }
  .chat-inbox-message-bubble.is-outgoing { border-color: #1d5eab !important; background: linear-gradient(128deg, #123b77, #2563eb) !important; }
  .chat-inbox-composer { border-color: var(--chat-line) !important; }
  .chat-inbox-send-button { background: linear-gradient(128deg, #123b77, #2563eb) !important; }
  .chat-inbox-page button:focus-visible { outline-color: rgba(37, 99, 235, 0.48) !important; }

  @media (max-width: 800px) {
    .chat-inbox-page { background:
      radial-gradient(circle at 96% 2%, rgba(116, 188, 255, 0.16), transparent 24%),
      linear-gradient(180deg, #edf6ff 0%, #f5f9fd 45%, #edf6fa 100%) !important; }
    .chat-inbox-header { min-height: 52px; padding: 6px 10px !important; margin-bottom: 8px !important; border-radius: 15px; }
    .chat-inbox-mobile-title { font-size: 29px !important; }
    .chat-inbox-page.is-thread .chat-inbox-mobile-title { font-size: 23px !important; }
    .chat-inbox-subtitle,
    .chat-inbox-live-badge { display: none !important; }
    .chat-inbox-tab.is-active { background: linear-gradient(128deg, #123b77, #2563eb) !important; color: #fff !important; }
  }
  @media (prefers-reduced-motion: reduce) {
    .chat-inbox-page *,
    .chat-inbox-page *::before,
    .chat-inbox-page *::after { transition-duration: 0.01ms !important; }
  }
`;

function getTokenUserId() {
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const rawPayload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const encodedPayload = rawPayload.padEnd(Math.ceil(rawPayload.length / 4) * 4, '=');
    const payload = JSON.parse(window.atob(encodedPayload));
    const value = payload['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier']
      || payload.nameid
      || payload.sub;
    return value !== undefined && value !== null && Number.isInteger(Number(value)) ? Number(value) : null;
  } catch {
    return null;
  }
}

function formatTime(value) {
  if (!value) return '';
  return new Date(value).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function formatMessageDate(value) {
  const date = new Date(value);
  const today = new Date();
  if (date.toDateString() === today.toDateString()) return 'Today';
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (date.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return date.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
}

function messagePreview(message, currentUserId) {
  if (!message) return 'Start a conversation';
  const prefix = message.senderId === currentUserId ? 'You: ' : '';
  return `${prefix}${message.text || (message.attachments?.length ? 'Attachment' : '')}`;
}

function mergeConversationReadStates(conversation, previous) {
  if (!previous || previous.id !== conversation.id) return conversation;

  const states = new Map();
  [...(previous.otherMembersReadStates || []), ...(conversation.otherMembersReadStates || [])]
    .forEach(state => {
      const previousMessageId = states.get(state.userId)?.lastReadMessageId || 0;
      const lastReadMessageId = Math.max(previousMessageId, state.lastReadMessageId || 0) || null;
      states.set(state.userId, { userId: state.userId, lastReadMessageId });
    });

  return {
    ...conversation,
    otherMembersReadStates: [...states.values()],
    currentUserLastReadMessageId: Math.max(
      previous.currentUserLastReadMessageId || 0,
      conversation.currentUserLastReadMessageId || 0,
    ) || null,
  };
}

export default function ChatInbox({ role, nav }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [view, setView] = useState('conversations');
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [conversations, setConversations] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [groups, setGroups] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [assistantMessages, setAssistantMessages] = useState([]);
  const currentUserId = getTokenUserId();
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [loadingContacts, setLoadingContacts] = useState(false);
  const [sending, setSending] = useState(false);
  const [messageText, setMessageText] = useState('');
  const [attachment, setAttachment] = useState(null);
  const [preview, setPreview] = useState(null);
  const [previewingFileId, setPreviewingFileId] = useState(null);
  const [error, setError] = useState('');
  const [connectionState, setConnectionState] = useState('Connecting');
  const [hasOlderMessages, setHasOlderMessages] = useState(false);
  const messageEndRef = useRef(null);
  const attachmentInputRef = useRef(null);
  const activeConversationRef = useRef(null);
  const requestedConversationIdRef = useRef(Number(location.state?.conversationId) || null);
  const lastMarkedMessageRef = useRef({});

  useEffect(() => {
    activeConversationRef.current = activeConversation;
  }, [activeConversation]);

  const refreshConversations = useCallback(async () => {
    try {
      const records = await getChatConversations();
      setConversations(current => records.map(conversation => mergeConversationReadStates(
        conversation,
        current.find(previous => previous.id === conversation.id),
      )));
      setActiveConversation(current => {
        if (!current) return null;
        const updated = records.find(conversation => conversation.id === current.id);
        return updated ? mergeConversationReadStates(updated, current) : current;
      });
      if (requestedConversationIdRef.current) {
        const requestedConversation = records.find(conversation => conversation.id === requestedConversationIdRef.current);
        requestedConversationIdRef.current = null;
        if (requestedConversation) {
          setActiveConversation(current => mergeConversationReadStates(requestedConversation, current));
          setView('thread');
          setMessages([]);
        }
      }
      setError('');
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingConversations(false);
    }
  }, []);

  const refreshContacts = useCallback(async () => {
    setLoadingContacts(true);
    setError('');
    try {
      const result = await getChatContacts();
      setContacts(result.contacts || []);
      setGroups(result.groups || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoadingContacts(false);
    }
  }, []);

  const loadMessages = useCallback(async (conversationId, beforeMessageId, append) => {
    if (append) setLoadingOlder(true);
    else setLoadingMessages(true);
    try {
      const records = await getChatMessages(conversationId, {
        take: PAGE_SIZE,
        beforeMessageId,
      });
      if (activeConversationRef.current?.id !== conversationId) return;

      setMessages(current => {
        if (!append) return records;
        const knownIds = new Set(current.map(message => message.id));
        return [...records.filter(message => !knownIds.has(message.id)), ...current];
      });
      if (append) {
        setHasOlderMessages(records.length === PAGE_SIZE);
      } else {
        setHasOlderMessages(records.length === PAGE_SIZE);
        const latestMessage = records[records.length - 1];
        const lastMarked = lastMarkedMessageRef.current[conversationId] || 0;
        if (latestMessage && latestMessage.id > lastMarked) {
          const readState = await markConversationRead(conversationId, latestMessage.id);
          lastMarkedMessageRef.current[conversationId] = latestMessage.id;
          setActiveConversation(current => current?.id === conversationId
            ? { ...current, currentUserLastReadMessageId: Math.max(current.currentUserLastReadMessageId || 0, readState.lastReadMessageId || 0) || null }
            : current);
          await refreshConversations();
        }
      }
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      if (append) setLoadingOlder(false);
      else setLoadingMessages(false);
    }
  }, [refreshConversations]);

  useEffect(() => {
    const initialLoadId = window.setTimeout(refreshConversations, 0);
    const intervalId = window.setInterval(refreshConversations, 30000);
    window.addEventListener('focus', refreshConversations);
    return () => {
      window.clearTimeout(initialLoadId);
      window.clearInterval(intervalId);
      window.removeEventListener('focus', refreshConversations);
    };
  }, [refreshConversations]);

  useEffect(() => {
    const conversationId = activeConversation?.id;
    if (!conversationId || view !== 'thread') return undefined;
    lastMarkedMessageRef.current[conversationId] = 0;
    const initialLoadId = window.setTimeout(() => loadMessages(conversationId, undefined, false), 0);
    const intervalId = window.setInterval(() => loadMessages(conversationId, undefined, false), 20000);
    const onFocus = () => loadMessages(conversationId, undefined, false);
    window.addEventListener('focus', onFocus);
    return () => {
      window.clearTimeout(initialLoadId);
      window.clearInterval(intervalId);
      window.removeEventListener('focus', onFocus);
    };
  }, [activeConversation?.id, loadMessages, view]);

  useEffect(() => {
    const connection = createChatHubConnection();
    let active = true;
    let retryTimer;

    const onMessageCreated = message => {
      refreshConversations();
      if (activeConversationRef.current?.id !== message.conversationId) return;
      setMessages(current => current.some(item => item.id === message.id)
        ? current
        : [...current, message].sort((a, b) => a.id - b.id));
      if (message.senderId !== currentUserId) {
        const lastMarked = lastMarkedMessageRef.current[message.conversationId] || 0;
        if (message.id > lastMarked) {
          markConversationRead(message.conversationId, message.id)
            .then(() => {
              lastMarkedMessageRef.current[message.conversationId] = message.id;
              refreshConversations();
            })
            .catch(requestError => setError(requestError.message));
        }
      }
    };
    const refreshFromSignalR = () => refreshConversations();
    const onConversationRead = readState => {
      if (readState.userId === currentUserId) return;

      const mergeReadState = conversation => {
        if (conversation.id !== readState.conversationId) return conversation;
        const nextState = mergeConversationReadStates({
          ...conversation,
          otherMembersReadStates: [...(conversation.otherMembersReadStates || []), {
            userId: readState.userId,
            lastReadMessageId: readState.lastReadMessageId,
          }],
        }, conversation);
        return nextState;
      };

      setConversations(current => current.map(mergeReadState));
      setActiveConversation(current => current ? mergeReadState(current) : current);
      refreshConversations();
    };
    const start = async () => {
      try {
        await connection.start();
        if (active) {
          setConnectionState('Live');
          setError('');
        }
      } catch {
        if (active) {
          setConnectionState('Reconnecting');
          retryTimer = window.setTimeout(start, 5000);
        }
      }
    };

    connection.on('message.created', onMessageCreated);
    connection.on('conversation.created', refreshFromSignalR);
    connection.on('conversation.read', onConversationRead);
    connection.onreconnecting(() => {
      if (active) setConnectionState('Reconnecting');
    });
    connection.onreconnected(() => {
      if (active) {
        setConnectionState('Live');
        refreshConversations();
        const conversationId = activeConversationRef.current?.id;
        if (conversationId) loadMessages(conversationId, undefined, false);
      }
    });
    connection.onclose(() => {
      if (active) setConnectionState('Offline');
    });
    start();

    return () => {
      active = false;
      window.clearTimeout(retryTimer);
      connection.off('message.created', onMessageCreated);
      connection.off('conversation.created', refreshFromSignalR);
      connection.off('conversation.read', onConversationRead);
      connection.stop();
    };
  }, [currentUserId, loadMessages, refreshConversations]);

  useEffect(() => {
    if ((view === 'thread' && messages.length) || (view === 'assistant' && assistantMessages.length)) {
      messageEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [assistantMessages.length, messages.length, view]);

  const visibleConversations = useMemo(() => conversations.filter(conversation => {
    const isGroup = conversation.type === 'Group';
    const matchesTab = filter === 'All' || (filter === 'Direct' ? !isGroup : isGroup);
    const searchable = `${conversation.title} ${messagePreview(conversation.lastMessage, currentUserId)}`.toLowerCase();
    return matchesTab && searchable.includes(search.toLowerCase().trim());
  }), [conversations, currentUserId, filter, search]);

  const visibleContacts = useMemo(
    () => contacts.filter(contact => `${contact.displayName} ${contact.role}`.toLowerCase().includes(search.toLowerCase().trim())),
    [contacts, search],
  );
  const visibleGroups = useMemo(
    () => groups.filter(group => `${group.subjectCode} ${group.subjectName} ${group.section}`.toLowerCase().includes(search.toLowerCase().trim())),
    [groups, search],
  );

  async function openConversation(conversation) {
    if (activeConversationRef.current?.id === conversation.id && view === 'thread') return;
    const currentConversation = conversations.find(item => item.id === conversation.id);
    const conversationWithLatestReadState = mergeConversationReadStates(conversation, currentConversation);
    setActiveConversation(conversationWithLatestReadState);
    setView('thread');
    setMessages([]);
    setMessageText('');
    setAttachment(null);
    setError('');
    setConversations(current => [
      mergeConversationReadStates(conversationWithLatestReadState, current.find(item => item.id === conversation.id)),
      ...current.filter(item => item.id !== conversation.id),
    ]);
    await refreshConversations();
  }

  async function startDirectChat(contact) {
    setError('');
    try {
      const conversation = await openDirectConversation(contact.id);
      await openConversation(conversation);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function startGroupChat(group) {
    setError('');
    try {
      const conversation = await openGroupConversation(group.subjectId);
      await openConversation(conversation);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function openAssistant() {
    setView('assistant');
    setActiveConversation(null);
    setMessages([]);
    setMessageText('');
    setAttachment(null);
    setError('');
  }

  async function handleSend(event) {
    event.preventDefault();
    const text = messageText.trim();
    if (view === 'assistant' ? !text || sending : (!text && !attachment) || !activeConversation || sending) return;

    setSending(true);
    setError('');
    if (view === 'assistant') {
      const nextMessages = [...assistantMessages, { role: 'user', content: text, sentAt: new Date().toISOString() }];
      setAssistantMessages(nextMessages);
      setMessageText('');
      try {
        const response = await sendAssistantChatMessage(nextMessages.slice(-20).map(({ role: messageRole, content }) => ({ role: messageRole, content })));
        setAssistantMessages(current => [...current, { role: 'assistant', content: response.message, sentAt: new Date().toISOString() }]);
      } catch (requestError) {
        setError(requestError.message);
      } finally {
        setSending(false);
      }
      return;
    }
    try {
      const sent = attachment
        ? await sendChatAttachment(activeConversation.id, attachment, text)
        : await sendChatMessage(activeConversation.id, text);
      setMessages(current => current.some(message => message.id === sent.id)
        ? current
        : [...current, sent].sort((a, b) => a.id - b.id));
      setMessageText('');
      setAttachment(null);
      if (attachmentInputRef.current) attachmentInputRef.current.value = '';
      setConversations(current => [
        mergeConversationReadStates(activeConversation, current.find(item => item.id === activeConversation.id)),
        ...current.filter(item => item.id !== activeConversation.id),
      ]);
      await refreshConversations();
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setSending(false);
    }
  }

  async function handleDownload(file) {
    setError('');
    try {
      await downloadChatAttachment(file);
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function handlePreview(file) {
    setError('');
    setPreviewingFileId(file.id);
    try {
      const blob = await getChatAttachmentPreview(file);
      setPreview({ fileName: file.fileName, blob });
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setPreviewingFileId(null);
    }
  }

  function goBack() {
    if (view === 'thread' || view === 'assistant') {
      setView('conversations');
      setActiveConversation(null);
      setMessages([]);
      setAttachment(null);
      setMessageText('');
    } else if (view === 'new') {
      setView('conversations');
      setSearch('');
    } else {
      navigate(role === 'Faculty' ? '/faculty' : role === 'Admin' ? '/admin' : '/student');
    }
  }

  const activeId = activeConversation?.id;
  const isThreadOpen = view === 'thread' && activeConversation;
  const isAssistantOpen = view === 'assistant';
  const latestMessageIdBySender = new Map();
  messages.forEach(message => latestMessageIdBySender.set(message.senderId, message.id));
  const composer = isThreadOpen || isAssistantOpen ? (
    <form className="chat-inbox-composer" style={s.composer} onSubmit={handleSend}>
      {isThreadOpen && <label className="chat-inbox-attach-button" style={s.attachButton} title="Attach a file">
        <input
          ref={attachmentInputRef}
          type="file"
          accept={ACCEPTED_FILES}
          style={s.hiddenFileInput}
          onChange={event => {
            const file = event.target.files?.[0] || null;
            if (file && file.size > MAX_FILE_SIZE) {
              event.target.value = '';
              setAttachment(null);
              setError('Attachments must be 10 MB or smaller.');
              return;
            }
            setError('');
            setAttachment(file);
          }}
        />
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.44 11.05l-9.19 9.19a6 6 0 01-8.49-8.49l9.19-9.19a4 4 0 015.66 5.66l-9.2 9.19a2 2 0 01-2.83-2.83l8.49-8.48"/>
        </svg>
      </label>}
      <div className="chat-inbox-composer-fields" style={s.composerFields}>
        {attachment && <span style={s.attachmentChip}>{attachment.name}</span>}
        <textarea
          className="chat-inbox-message-input"
          style={s.messageInput}
          placeholder={isAssistantOpen ? 'Ask ACAPP Assistant...' : 'Message...'}
          value={messageText}
          maxLength={4000}
          rows={1}
          onChange={event => setMessageText(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              handleSend(event);
            }
          }}
        />
      </div>
      <button className="chat-inbox-send-button" style={{ ...s.sendButton, opacity: messageText.trim() || attachment ? 1 : 0.55 }} type="submit" disabled={sending || (!messageText.trim() && !attachment)} aria-label="Send message">
        {sending ? '…' : (
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
          </svg>
        )}
      </button>
    </form>
  ) : null;

  const assistantEntry = (
    <button className="chat-inbox-contact-row" style={{ ...s.contactRow, ...s.assistantEntry }} onClick={openAssistant}>
      <div className="chat-inbox-avatar" style={{ ...s.avatar, ...s.assistantAvatar }} aria-hidden="true">
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/></svg>
      </div>
      <span style={s.conversationContent}>
        <span style={s.conversationTitle}>ACAPP Assistant</span>
        <span style={s.conversationMeta}>Ask a question or get study help</span>
      </span>
      <span className="chat-inbox-start-link" style={s.startLink}>Chat</span>
    </button>
  );

  return (
    <PhoneShell nav={nav}>
      <style>{CHAT_INBOX_THEME_CSS}</style>
      <div style={s.page} className={`chat-inbox-page is-${view}${view === 'assistant' ? ' is-thread' : ''}`}>
        <div style={s.header} className="chat-inbox-header">
          <button style={s.backButton} onClick={goBack} aria-label={view === 'thread' || view === 'assistant' || view === 'new' ? 'Back to inbox' : 'Back to dashboard'}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f1419" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
          </button>
          <div style={s.headerTitleWrap}>
            <h1 className="chat-inbox-mobile-title" style={s.title}>{view === 'thread' ? activeConversation?.title : view === 'assistant' ? 'ACAPP Assistant' : view === 'new' ? 'New chat' : 'Messages'}</h1>
            <h1 className="chat-inbox-desktop-title" style={s.title}>{view === 'new' ? 'New chat' : view === 'assistant' ? 'ACAPP Assistant' : 'Messages'}</h1>
            {view === 'conversations' && (
              <p className="chat-inbox-subtitle" style={s.subtitle}>
                {role === 'Admin' ? 'Direct messages with active accounts' : 'Student and faculty conversations'}
              </p>
            )}
          </div>
          {view === 'conversations' && (
            <span className={`chat-inbox-live-badge${connectionState === 'Live' ? ' is-live' : ''}`} style={{ ...s.liveBadge, ...(connectionState === 'Live' ? s.live : {}) }}>
              <span style={{ ...s.liveDot, ...(connectionState === 'Live' ? s.liveDotOn : {}) }} />
              {connectionState}
            </span>
          )}
          {view === 'conversations' && (
            <button className="chat-inbox-compose-button" style={s.composeButton} onClick={() => { setView('new'); setSearch(''); refreshContacts(); }} aria-label="Start a chat">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 013 3L8 18l-4 1 1-4Z"/></svg>
              <span>Start a chat</span>
            </button>
          )}
        </div>

        {error && <p role="alert" className="chat-inbox-error" style={s.error}>{error}</p>}

        {view === 'new' && (
          <>
            <div style={s.searchBox} className="chat-inbox-search">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
              <input
                style={s.searchInput}
                placeholder={role === 'Admin' ? 'Find an account to message' : 'Find a student, faculty, or class'}
                value={search}
                onChange={event => setSearch(event.target.value)}
              />
            </div>
            <div style={s.newChatList} className="chat-inbox-new-chat-list">
              {assistantEntry}
              {loadingContacts ? <p style={s.empty}>Loading eligible contacts...</p> : (
                <>
                  <p className="chat-inbox-list-section-title" style={s.listSectionTitle}>DIRECT MESSAGES</p>
                  {visibleContacts.length ? visibleContacts.map(contact => (
                    <button key={contact.id} className="chat-inbox-contact-row" style={s.contactRow} onClick={() => startDirectChat(contact)}>
                      <div className="chat-inbox-avatar" style={s.avatar}><ChatUserAvatarContent userId={contact.id} displayName={contact.displayName} /></div>
                      <span style={s.conversationContent}>
                        <span style={s.conversationTitle}>{contact.displayName}</span>
                        <span className="chat-inbox-contact-meta" style={s.conversationMeta}>{contact.role}</span>
                      </span>
                      <span className="chat-inbox-start-link" style={s.startLink}>Message</span>
                    </button>
                  )) : <p style={s.emptySmall}>No eligible contacts match your search.</p>}

                  {role !== 'Admin' && (
                    <>
                      <p className="chat-inbox-list-section-title" style={s.listSectionTitle}>CLASS GROUPS</p>
                      {visibleGroups.length ? visibleGroups.map(group => (
                        <button key={group.subjectId} className="chat-inbox-contact-row" style={s.contactRow} onClick={() => startGroupChat(group)}>
                          <div className="chat-inbox-avatar is-group" style={{ ...s.avatar, ...s.groupAvatar }}>
                            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
                          </div>
                          <span style={s.conversationContent}>
                            <span style={s.conversationTitle}>{group.subjectCode} · {group.section}</span>
                            <span className="chat-inbox-contact-meta" style={s.conversationMeta}>{group.subjectName}</span>
                          </span>
                          <span className="chat-inbox-start-link" style={s.startLink}>{group.conversationId ? 'Open' : 'Join'}</span>
                        </button>
                      )) : search.trim()
                        ? <p style={s.emptySmall}>No class groups match your search.</p>
                        : <div className="chat-inbox-new-chat-empty">
                          <span className="chat-inbox-new-chat-empty-icon" aria-hidden="true">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5H10l2 2h6.5A2.5 2.5 0 0 1 21 9.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z"/><path d="M8 13h8M8 16h5"/></svg>
                          </span>
                          <div className="chat-inbox-new-chat-empty-copy">
                            <strong>No class chats yet</strong>
                            <p>Class chats appear after you join an approved subject. You can still message the System Admin for help.</p>
                          </div>
                          <button type="button" onClick={() => navigate(role === 'Faculty' ? '/faculty/classes' : '/student/classes')}>View classes</button>
                        </div>}
                    </>
                  )}
                </>
              )}
            </div>
          </>
        )}

        {view !== 'new' && (
          <div className={`chat-inbox-workspace${view === 'thread' || view === 'assistant' ? ' is-thread-open' : ''}`}>
            <section className="chat-inbox-people" aria-label="Conversations">
              <div className={`chat-inbox-controls${view === 'thread' || view === 'assistant' ? ' is-thread-open' : ''}`}>
                <div style={s.searchBox} className="chat-inbox-search">
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                  <input
                    style={s.searchInput}
                    placeholder="Search messages"
                    value={search}
                    onChange={event => setSearch(event.target.value)}
                  />
                </div>
                <div style={s.tabs} className="chat-inbox-tabs">
                  {(role === 'Admin' ? ['All', 'Direct'] : ['All', 'Direct', 'Groups']).map(value => (
                    <button
                      key={value}
                      className={`chat-inbox-tab${filter === value ? ' is-active' : ''}`}
                      style={{ ...s.tab, ...(filter === value ? s.activeTab : {}) }}
                      onClick={() => setFilter(value)}
                      aria-pressed={filter === value}
                    >
                      {value}
                    </button>
                  ))}
                </div>
              </div>
              {assistantEntry}
              {loadingConversations ? <p style={s.empty}>Loading conversations...</p> : visibleConversations.length ? (
                <div style={s.conversationList} className="chat-inbox-conversation-list">
                  {visibleConversations.map(conversation => {
                    const preview = messagePreview(conversation.lastMessage, currentUserId);
                    const active = activeConversation?.id === conversation.id;
                    return (
                      <button
                        key={conversation.id}
                        className={`chat-inbox-conversation-row${active ? ' is-active' : ''}`}
                        style={{ ...s.conversationRow, ...(active ? s.selectedConversationRow : {}) }}
                        onClick={() => openConversation(conversation)}
                        aria-current={active ? 'true' : undefined}
                      >
                        <div className={`chat-inbox-avatar${conversation.type === 'Group' ? ' is-group' : ''}`} style={{ ...s.avatar, ...(conversation.type === 'Group' ? s.groupAvatar : {}) }}>
                          {conversation.type === 'Group' ? (
                            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
                          ) : <ChatUserAvatarContent userId={conversation.contact?.id} displayName={conversation.contact?.displayName || conversation.title} />}
                        </div>
                        <span style={s.conversationContent}>
                          <span style={s.conversationTop}>
                            <span className="chat-inbox-conversation-title" style={s.conversationTitle}>{conversation.title}</span>
                            <span className="chat-inbox-conversation-time" style={s.conversationTime}>{formatTime(conversation.lastMessage?.sentAt || conversation.updatedAt)}</span>
                          </span>
                          <span style={s.conversationBottom}>
                            <span className="chat-inbox-conversation-preview" style={s.preview}>{preview || (conversation.lastMessage?.attachments?.length ? 'Attachment' : 'No messages yet')}</span>
                            {conversation.unreadCount > 0 && <span className="chat-inbox-unread" style={s.unreadBadge}>{conversation.unreadCount > 99 ? '99+' : conversation.unreadCount}</span>}
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="chat-inbox-empty-card" style={s.emptyCard}>
                  <p style={s.emptyTitle}>No conversations yet</p>
                  <p style={s.emptyText}>
                    {role === 'Admin'
                      ? 'Start a direct chat with any active account. Class-group conversations are not available to admins.'
                      : 'Start a direct chat with a student or faculty member connected through an approved class, or open a class group.'}
                  </p>
                  <button style={s.emptyAction} onClick={() => { setView('new'); setSearch(''); refreshContacts(); }}>Start a chat</button>
                </div>
              )}
            </section>

            <section className="chat-inbox-thread-pane" aria-label="Conversation">
              {isThreadOpen ? (
                <>
                  <div className="chat-inbox-thread-heading">
                    <div className="chat-inbox-thread-identity">
                      <div className={`chat-inbox-avatar chat-inbox-thread-avatar${activeConversation.type === 'Group' ? ' is-group' : ''}`}>
                        {activeConversation.type === 'Group' ? (
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>
                        ) : <ChatUserAvatarContent userId={activeConversation.contact?.id} displayName={activeConversation.contact?.displayName || activeConversation.title} />}
                      </div>
                      <div className="chat-inbox-thread-copy">
                        <h2>{activeConversation.title}</h2>
                        <p>{activeConversation.type === 'Group' ? 'Class group' : activeConversation.contact?.role || 'Direct chat'}</p>
                      </div>
                    </div>
                  </div>
                  <div className="chat-inbox-thread-notice" style={s.threadNotice}>
                    <span style={s.threadType}>{activeConversation.type === 'Group' ? 'Class group · Approved enrollment' : 'Private direct chat'}</span>
                    <span style={s.threadLive}><span style={s.liveDotOn} /> {connectionState === 'Live' ? 'Live' : 'Messages sync when connected'}</span>
                  </div>
                  <div style={s.thread} className="chat-inbox-thread">
                    {hasOlderMessages && (
                      <button style={s.loadOlder} disabled={loadingOlder} onClick={() => loadMessages(activeId, messages[0]?.id, true)}>
                        {loadingOlder ? 'Loading earlier messages...' : 'Load earlier messages'}
                      </button>
                    )}
                    {loadingMessages && messages.length === 0 && <p style={s.empty}>Loading messages...</p>}
                    {!loadingMessages && messages.length === 0 && (
                      <div className="chat-inbox-empty-thread" style={s.emptyThread}>
                        <div style={s.emptyAvatar}>
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.5 8.5 0 01-12.13 7.68L3 21l1.82-5.46A8.5 8.5 0 1121 11.5z"/></svg>
                        </div>
                        <p style={s.emptyTitle}>Start the conversation</p>
                        <p style={s.emptyText}>Messages are visible only to people eligible for this chat.</p>
                      </div>
                    )}
                    {messages.map((message, index) => {
                      const outgoing = message.senderId === currentUserId;
                      const previousMessage = messages[index - 1];
                      const showDate = !previousMessage
                        || formatMessageDate(previousMessage.sentAt) !== formatMessageDate(message.sentAt);
                      return (
                        <div key={message.id}>
                          {showDate && <p className="chat-inbox-date-divider" style={s.dateDivider}>{formatMessageDate(message.sentAt)}</p>}
                          <div style={{ ...s.messageRow, ...(outgoing ? s.outgoingRow : {}) }}>
                            {!outgoing && <div className="chat-inbox-avatar is-message-avatar" style={s.messageAvatar}><ChatUserAvatarContent userId={message.senderId} displayName={message.senderName} /></div>}
                            <div className={`chat-inbox-message-bubble${outgoing ? ' is-outgoing' : ''}`} style={{ ...s.messageBubble, ...(outgoing ? s.outgoingBubble : {}) }}>
                              {!outgoing && activeConversation.type === 'Group' && <p style={s.senderName}>{message.senderName}</p>}
                              {message.text && <p className="chat-inbox-message-body" style={{ ...s.messageBody, ...(outgoing ? s.outgoingText : {}) }}>{message.text}</p>}
                              {message.attachments?.map(file => (
                                <div key={file.id} style={{ ...s.fileButton, ...(outgoing ? s.outgoingFileButton : {}) }}>
                                  <span style={s.fileIcon}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                                  </span>
                                  <span style={s.fileText}>
                                    <span style={s.fileName}>{file.fileName}</span>
                                    <span style={s.fileSize}>{Math.max(1, Math.round(file.fileSize / 1024))} KB</span>
                                  </span>
                                  <span style={s.fileActions}>
                                    <button type="button" style={{ ...s.fileAction, color: outgoing ? '#fff' : '#1d4ed8' }} disabled={previewingFileId === file.id} onClick={() => handlePreview(file)}>
                                      {previewingFileId === file.id ? 'Opening…' : 'Preview'}
                                    </button>
                                    <button type="button" style={{ ...s.fileAction, color: outgoing ? '#fff' : '#1d4ed8' }} onClick={() => handleDownload(file)}>Download</button>
                                  </span>
                                </div>
                              ))}
                              <p className="chat-inbox-message-meta" style={{ ...s.messageMeta, ...(outgoing ? s.outgoingMeta : {}) }}>{formatTime(message.sentAt)}</p>
                              {message.id === latestMessageIdBySender.get(message.senderId) && (outgoing || (activeConversation.currentUserLastReadMessageId || 0) >= message.id) && (() => {
                                const seenByCount = (activeConversation.otherMembersReadStates || [])
                                  .filter(readState => readState.lastReadMessageId !== null && readState.lastReadMessageId >= message.id)
                                  .length;
                                const hasBeenSeen = outgoing && seenByCount > 0;
                                return (
                                  <p className="chat-inbox-read-receipt" style={{ display: 'flex', alignItems: 'center', justifyContent: outgoing ? 'flex-end' : 'flex-start', gap: 5, margin: '5px 0 0', color: outgoing ? '#fff' : '#1d4ed8', fontSize: 11, fontWeight: 800, lineHeight: 1 }} aria-label={!outgoing ? 'Read' : hasBeenSeen ? (activeConversation.type === 'Group' ? `Seen by ${seenByCount} people` : 'Seen') : 'Sent'}>
                                    <svg width={hasBeenSeen ? 21 : 15} height="16" viewBox="0 0 21 16" fill="none" aria-hidden="true">
                                      {hasBeenSeen ? (
                                        <path d="m1.5 8 4.1 4.1L14 3.7M7.5 8l4.1 4.1L20 3.7" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                                      ) : (
                                        <path d="m2 8 4.1 4.1L16 3.7" stroke={outgoing ? '#fff' : '#1d4ed8'} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                                      )}
                                    </svg>
                                    {!outgoing ? 'Read'
                                      : hasBeenSeen
                                      ? activeConversation.type === 'Group' ? `Seen by ${seenByCount}` : 'Seen'
                                      : 'Sent'}
                                  </p>
                                );
                              })()}
                            </div>
                            {outgoing && <div className="chat-inbox-avatar is-message-avatar" style={s.messageAvatar}><ChatUserAvatarContent userId={message.senderId} displayName={localStorage.getItem('name') || 'Me'} /></div>}
                          </div>
                        </div>
                      );
                    })}
                    <div ref={messageEndRef} />
                  </div>
                  {composer}
                </>
              ) : isAssistantOpen ? (
                <>
                  <div className="chat-inbox-thread-heading">
                    <div className="chat-inbox-thread-identity">
                      <div className="chat-inbox-avatar chat-inbox-thread-avatar" style={s.assistantAvatar} aria-hidden="true">
                        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/></svg>
                      </div>
                      <div className="chat-inbox-thread-copy">
                        <h2>ACAPP Assistant</h2>
                        <p>AI study and app helper</p>
                      </div>
                    </div>
                  </div>
                  <div className="chat-inbox-thread-notice" style={s.threadNotice}>
                    <span style={s.threadType}>OpenRouter AI</span>
                    <span style={s.threadLive}>Avoid sharing passwords or private account details</span>
                  </div>
                  <div style={s.thread} className="chat-inbox-thread">
                    {assistantMessages.length === 0 && (
                      <div className="chat-inbox-empty-thread" style={s.emptyThread}>
                        <div style={{ ...s.emptyAvatar, ...s.assistantAvatar }} aria-hidden="true">
                          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3Z"/><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z"/></svg>
                        </div>
                        <p style={s.emptyTitle}>What can I help with?</p>
                        <p style={s.emptyText}>Ask for help understanding a topic, planning study time, or finding your way around ACAPP.</p>
                      </div>
                    )}
                    {assistantMessages.map((message, index) => {
                      const outgoing = message.role === 'user';
                      const previousMessage = assistantMessages[index - 1];
                      const showDate = !previousMessage || formatMessageDate(previousMessage.sentAt) !== formatMessageDate(message.sentAt);
                      return (
                        <div key={`${message.role}-${index}`}>
                          {showDate && <p className="chat-inbox-date-divider" style={s.dateDivider}>{formatMessageDate(message.sentAt)}</p>}
                          <div style={{ ...s.messageRow, ...(outgoing ? s.outgoingRow : {}) }}>
                            <div className={`chat-inbox-message-bubble${outgoing ? ' is-outgoing' : ''}`} style={{ ...s.messageBubble, ...(outgoing ? s.outgoingBubble : {}) }}>
                              <p className="chat-inbox-message-body" style={{ ...s.messageBody, ...(outgoing ? s.outgoingText : {}) }}>{message.content}</p>
                              <p className="chat-inbox-message-meta" style={{ ...s.messageMeta, ...(outgoing ? s.outgoingMeta : {}) }}>{formatTime(message.sentAt)}</p>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {sending && <p style={s.assistantTyping}>ACAPP Assistant is thinking…</p>}
                    <div ref={messageEndRef} />
                  </div>
                  {composer}
                </>
              ) : view === 'thread' ? (
                <p style={s.empty}>This conversation is no longer available to your account.</p>
              ) : (
                <div className="chat-inbox-thread-empty">
                  <div style={s.emptyAvatar} aria-hidden="true">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.5 8.5 0 01-12.13 7.68L3 21l1.82-5.46A8.5 8.5 0 1121 11.5z"/></svg>
                  </div>
                  <h2>Choose a conversation</h2>
                  <p>Select someone from your messages to see the conversation here.</p>
                </div>
              )}
            </section>
          </div>
        )}
      </div>
      {preview && <DocumentPreviewModal fileName={preview.fileName} blob={preview.blob} onClose={() => setPreview(null)} />}
    </PhoneShell>
  );
}

const s = {
  page: { height: '100%', minHeight: 'calc(100vh - 146px)', backgroundColor: '#dff2f8', padding: '16px 16px 8px', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' },
  header: { display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '12px', flexShrink: 0 },
  backButton: { width: '34px', height: '34px', border: 'none', borderRadius: '50%', background: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 },
  headerTitleWrap: { minWidth: 0, flex: 1 },
  title: { fontSize: '21px', lineHeight: '1.2', fontWeight: '700', color: '#0f1419', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  subtitle: { fontSize: '11px', color: '#6b7280', margin: '3px 0 0' },
  composeButton: { width: '38px', height: '38px', border: 'none', borderRadius: '50%', backgroundColor: '#2563eb', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 },
  liveBadge: { display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b', fontSize: '10px', whiteSpace: 'nowrap' },
  live: { color: '#15803d' },
  liveDot: { width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#94a3b8' },
  liveDotOn: { display: 'inline-block', width: '7px', height: '7px', borderRadius: '50%', backgroundColor: '#22c55e' },
  searchBox: { display: 'flex', alignItems: 'center', gap: '9px', borderRadius: '12px', padding: '10px 12px', backgroundColor: '#fff', marginBottom: '12px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', flexShrink: 0 },
  searchInput: { minWidth: 0, flex: 1, border: 'none', outline: 'none', background: 'transparent', fontSize: '13px', color: '#1f2937' },
  tabs: { display: 'flex', gap: '7px', marginBottom: '8px', flexShrink: 0 },
  tab: { flex: 1, padding: '9px 8px', border: '1px solid #dbe3eb', borderRadius: '10px', backgroundColor: '#fff', color: '#475569', fontSize: '11px', fontWeight: '700', cursor: 'pointer' },
  activeTab: { backgroundColor: '#2563eb', borderColor: '#2563eb', color: '#fff' },
  conversationList: { overflowY: 'auto', backgroundColor: '#fff', borderRadius: '14px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  conversationRow: { width: '100%', display: 'flex', alignItems: 'center', gap: '11px', padding: '12px', border: 'none', borderBottom: '1px solid #f1f5f9', backgroundColor: '#fff', textAlign: 'left', cursor: 'pointer' },
  selectedConversationRow: { backgroundColor: '#eff6ff' },
  avatar: { width: '42px', height: '42px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', backgroundColor: '#dbeafe', color: '#1d4ed8', fontSize: '12px', fontWeight: '700', flexShrink: 0 },
  assistantAvatar: { backgroundColor: '#e9eaff', color: '#5b4ddd' },
  assistantEntry: { borderRadius: '10px', padding: '10px', margin: '0 0 6px', background: 'linear-gradient(105deg, #f5f4ff, #fff)' },
  groupAvatar: { backgroundColor: '#eff6ff' },
  conversationContent: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '5px' },
  conversationTop: { display: 'flex', alignItems: 'center', gap: '7px' },
  conversationTitle: { minWidth: 0, flex: 1, fontSize: '13px', fontWeight: '700', color: '#0f1419', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  conversationTime: { fontSize: '10px', color: '#94a3b8', flexShrink: 0 },
  conversationBottom: { display: 'flex', alignItems: 'center', gap: '8px' },
  preview: { minWidth: 0, flex: 1, fontSize: '11px', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  unreadBadge: { minWidth: '18px', height: '18px', padding: '0 5px', display: 'flex', alignItems: 'center', justifyContent: 'center', boxSizing: 'border-box', borderRadius: '20px', backgroundColor: '#2563eb', color: '#fff', fontSize: '10px', fontWeight: '700' },
  newChatList: { overflowY: 'auto', backgroundColor: '#fff', borderRadius: '14px', padding: '2px 12px 12px', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  listSectionTitle: { fontSize: '10px', fontWeight: '700', color: '#94a3b8', letterSpacing: '0.6px', margin: '13px 0 4px' },
  contactRow: { width: '100%', display: 'flex', alignItems: 'center', gap: '10px', border: 'none', borderBottom: '1px solid #f1f5f9', background: '#fff', padding: '10px 0', textAlign: 'left', cursor: 'pointer' },
  conversationMeta: { fontSize: '11px', color: '#64748b', marginTop: '3px' },
  startLink: { color: '#2563eb', fontSize: '11px', fontWeight: '700', flexShrink: 0 },
  threadNotice: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', backgroundColor: '#fff', borderRadius: '10px', padding: '9px 11px', marginBottom: '8px', flexShrink: 0 },
  threadType: { fontSize: '10px', color: '#475569', fontWeight: '600' },
  threadLive: { display: 'flex', alignItems: 'center', gap: '5px', fontSize: '10px', color: '#64748b', whiteSpace: 'nowrap' },
  thread: { flex: 1, minHeight: '0', maxHeight: 'none', overflowY: 'auto', padding: '8px 2px 12px', display: 'flex', flexDirection: 'column' },
  loadOlder: { alignSelf: 'center', padding: '7px 12px', margin: '0 0 10px', border: 'none', borderRadius: '20px', backgroundColor: '#fff', color: '#2563eb', fontSize: '11px', fontWeight: '700', cursor: 'pointer' },
  dateDivider: { alignSelf: 'center', margin: '8px 0 12px', padding: '4px 9px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.72)', color: '#64748b', fontSize: '10px' },
  messageRow: { display: 'flex', alignItems: 'flex-end', justifyContent: 'flex-start', gap: '6px', marginBottom: '8px' },
  messageAvatar: { width: '28px', height: '28px', borderRadius: '50%', fontSize: '10px', marginBottom: '3px' },
  outgoingRow: { justifyContent: 'flex-end' },
  messageBubble: { maxWidth: '76%', minWidth: '64px', padding: '9px 11px 6px', borderRadius: '14px 14px 14px 4px', backgroundColor: '#fff', boxShadow: '0 1px 2px rgba(0,0,0,0.05)', overflowWrap: 'anywhere' },
  outgoingBubble: { backgroundColor: '#2563eb', color: '#fff', borderRadius: '14px 14px 4px 14px' },
  senderName: { fontSize: '13px', fontWeight: '700', color: '#2563eb', margin: '0 0 5px' },
  messageBody: { fontSize: '13px', lineHeight: '1.45', color: '#0f1419', margin: 0, whiteSpace: 'pre-wrap' },
  outgoingText: { color: '#fff' },
  messageMeta: { fontSize: '9px', color: '#94a3b8', textAlign: 'right', margin: '5px 0 0' },
  outgoingMeta: { color: '#dbeafe' },
  fileButton: { width: '100%', display: 'flex', alignItems: 'center', gap: '8px', padding: '8px', margin: '2px 0', border: '1px solid #e2e8f0', borderRadius: '9px', backgroundColor: '#f8fafc', color: '#2563eb', textAlign: 'left' },
  outgoingFileButton: { backgroundColor: 'rgba(255,255,255,0.12)', borderColor: 'rgba(255,255,255,0.35)', color: '#fff' },
  fileIcon: { display: 'flex', flexShrink: 0 },
  fileText: { minWidth: 0, display: 'flex', flexDirection: 'column', gap: '2px' },
  fileName: { fontSize: '10px', fontWeight: '700', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  fileSize: { fontSize: '9px', opacity: 0.8 },
  fileActions: { display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: '4px', marginLeft: 'auto', flexShrink: 0 },
  fileAction: { padding: '5px 7px', border: '1px solid currentColor', borderRadius: '7px', background: 'transparent', fontSize: '9px', fontWeight: '700', cursor: 'pointer' },
  emptyThread: { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', textAlign: 'center', padding: '30px 18px' },
  emptyAvatar: { width: '48px', height: '48px', borderRadius: '50%', backgroundColor: '#eff6ff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '12px' },
  empty: { backgroundColor: '#fff', borderRadius: '14px', padding: '20px 14px', textAlign: 'center', fontSize: '12px', color: '#64748b' },
  emptyCard: { backgroundColor: '#fff', borderRadius: '14px', padding: '24px 18px', textAlign: 'center', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' },
  emptyTitle: { fontSize: '14px', fontWeight: '700', color: '#0f1419', margin: '0 0 5px' },
  emptyText: { maxWidth: '280px', fontSize: '12px', lineHeight: '1.5', color: '#64748b', margin: '0 auto 12px' },
  assistantTyping: { alignSelf: 'flex-start', margin: '5px 0 10px', padding: '8px 11px', borderRadius: '12px', backgroundColor: '#fff', color: '#64748b', fontSize: '11px' },
  emptySmall: { fontSize: '11px', color: '#94a3b8', margin: '8px 0 12px' },
  emptyAction: { padding: '9px 14px', border: 'none', borderRadius: '9px', backgroundColor: '#2563eb', color: '#fff', fontSize: '12px', fontWeight: '700', cursor: 'pointer' },
  composer: { width: '100%', display: 'flex', alignItems: 'flex-end', gap: '8px', padding: '9px 12px', backgroundColor: '#fff', boxSizing: 'border-box' },
  attachButton: { width: '34px', height: '34px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '50%', cursor: 'pointer', flexShrink: 0 },
  hiddenFileInput: { display: 'none' },
  composerFields: { flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px', padding: '8px 10px', border: '1px solid #e2e8f0', borderRadius: '18px', backgroundColor: '#f8fafc' },
  attachmentChip: { maxWidth: '100%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', fontSize: '10px', color: '#2563eb' },
  messageInput: { width: '100%', maxHeight: '92px', resize: 'none', outline: 'none', border: 'none', background: 'transparent', color: '#0f1419', fontFamily: 'inherit', fontSize: '13px', lineHeight: '1.4', boxSizing: 'border-box' },
  sendButton: { width: '36px', height: '36px', border: 'none', borderRadius: '50%', backgroundColor: '#2563eb', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 },
  error: { borderRadius: '10px', backgroundColor: '#fef2f2', padding: '9px 11px', margin: '0 0 10px', color: '#b91c1c', fontSize: '11px', lineHeight: '1.4', overflowWrap: 'anywhere', flexShrink: 0 },
};
