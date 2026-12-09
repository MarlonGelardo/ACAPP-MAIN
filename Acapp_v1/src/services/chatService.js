import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';
import { API_BASE_URL, API_ROOT_URL } from './apiConfig';

const API_ORIGIN = API_ROOT_URL;
const CHAT_API_URL = `${API_BASE_URL}/chat`;
const profileImageCache = new Map();

export async function getChatUserProfileImage(userId) {
  if (!userId) return null;
  const key = String(userId);
  const cached = profileImageCache.get(key);
  if (cached && (cached.imageUrl || Date.now() - cached.createdAt < 60_000)) return cached.promise;

  const promise = (async () => {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const response = await fetch(`${API_BASE_URL}/profile/image/${encodeURIComponent(key)}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(await getErrorMessage(response));
    return URL.createObjectURL(await response.blob());
  })();
  const entry = { promise, createdAt: Date.now(), imageUrl: null };
  profileImageCache.set(key, entry);
  try {
    entry.imageUrl = await promise;
    return entry.imageUrl;
  } catch (error) {
    profileImageCache.delete(key);
    throw error;
  }
}

async function getErrorMessage(response) {
  const text = await response.text();
  if (!text) return `Request failed (${response.status}).`;
  try {
    const data = JSON.parse(text);
    return data?.message || data?.title || `Request failed (${response.status}).`;
  } catch {
    return text;
  }
}

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');

  const response = await fetch(`${CHAT_API_URL}${path}`, {
    ...options,
    // Inbox and message GETs must always reflect server state for every participant.
    cache: 'no-store',
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body && !(options.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) throw new Error(await getErrorMessage(response));
  if (response.status === 204) return null;
  return response.json();
}

export const getChatConversations = () => request('/conversations');
export const getChatContacts = () => request('/contacts');
export const openDirectConversation = userId => request(`/direct/${userId}`, { method: 'POST' });
export const openGroupConversation = subjectId => request(`/groups/${subjectId}`, { method: 'POST' });
export const getChatMessages = (conversationId, { take = 50, beforeMessageId } = {}) => {
  const query = new URLSearchParams({ take: String(take) });
  if (beforeMessageId) query.set('beforeMessageId', String(beforeMessageId));
  return request(`/conversations/${conversationId}/messages?${query}`);
};
export const markConversationRead = (conversationId, messageId) => request(
  `/conversations/${conversationId}/read`,
  { method: 'PUT', body: JSON.stringify(messageId ? { messageId } : {}) },
);
export const sendChatMessage = (conversationId, text) => request(
  `/conversations/${conversationId}/messages`,
  { method: 'POST', body: JSON.stringify({ text }) },
);
export const sendAssistantChatMessage = messages => request(
  '/assistant',
  { method: 'POST', body: JSON.stringify({ messages }) },
);
export const sendChatAttachment = (conversationId, file, text) => {
  const formData = new FormData();
  formData.append('file', file);
  if (text.trim()) formData.append('text', text.trim());
  return request(`/conversations/${conversationId}/messages/attachments`, {
    method: 'POST',
    body: formData,
  });
};

export async function downloadChatAttachment(attachment) {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  const response = await fetch(`${API_ORIGIN}${attachment.downloadUrl}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(await getErrorMessage(response));

  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = attachment.fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function getChatAttachmentPreview(attachment) {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  const response = await fetch(`${API_ORIGIN}${attachment.downloadUrl}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(await getErrorMessage(response));
  return response.blob();
}

export function createChatHubConnection() {
  return new HubConnectionBuilder()
    .withUrl(`${API_ORIGIN}/hubs/chat`, {
      accessTokenFactory: () => localStorage.getItem('token') || '',
    })
    .withAutomaticReconnect([0, 2000, 5000, 10000])
    .configureLogging(LogLevel.Warning)
    .build();
}
