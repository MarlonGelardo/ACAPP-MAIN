import { API_BASE_URL as API_ROOT } from './apiConfig';

const API_BASE_URL = `${API_ROOT}/admin/database/backups`;

function getToken() {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  return token;
}

async function request(path = '', options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers || {}),
    },
  });
  if (response.status === 204) return null;
  const text = await response.text();
  let data = null;
  if (text) {
    try { data = JSON.parse(text); } catch { data = { message: text }; }
  }
  if (!response.ok) throw new Error(data?.message || `Request failed (${response.status}).`);
  return data;
}

export const getDatabaseBackups = () => request();
export const createDatabaseBackup = () => request('', { method: 'POST' });
export const restoreDatabaseBackup = fileName => request(`/${encodeURIComponent(fileName)}/restore`, { method: 'POST' });
export const deleteDatabaseBackup = fileName => request(`/${encodeURIComponent(fileName)}`, { method: 'DELETE' });

export async function downloadDatabaseBackup(fileName) {
  const response = await fetch(`${API_BASE_URL}/${encodeURIComponent(fileName)}`, {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!response.ok) {
    const text = await response.text();
    let message = text;
    try { message = JSON.parse(text)?.message || text; } catch { /* use response text */ }
    throw new Error(message || `Request failed (${response.status}).`);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
