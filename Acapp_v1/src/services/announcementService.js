import { API_BASE_URL as API_ROOT } from './apiConfig';

const API_BASE_URL = `${API_ROOT}/announcements`;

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
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }
  if (!response.ok) throw new Error(data?.message || `Request failed (${response.status}).`);
  return data;
}

export const getFacultyAnnouncements = () => request('/faculty');
export const getStudentAnnouncements = () => request('/student');
export const createAnnouncement = (announcement) => request('', {
  method: 'POST',
  body: JSON.stringify(announcement),
});
