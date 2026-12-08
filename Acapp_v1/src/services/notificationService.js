import { API_BASE_URL as API_ROOT } from './apiConfig';

const API_BASE_URL = `${API_ROOT}/notifications`;

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });

  if (response.ok) return response.status === 204 ? null : response.json();

  const text = await response.text();
  let message = `Request failed (${response.status}).`;
  if (text) {
    try {
      const data = JSON.parse(text);
      message = data?.message || data?.title || message;
    } catch {
      message = text;
    }
  }
  throw new Error(message);
}

export const getReadNotificationIds = () => request('/read');

export const markNotificationsRead = notificationIds => request('/read', {
  method: 'PUT',
  body: JSON.stringify({ notificationIds }),
});
