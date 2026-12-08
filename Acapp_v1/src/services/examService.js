import { API_BASE_URL as API_ROOT } from './apiConfig';

const API_BASE_URL = `${API_ROOT}/exams`;

async function getErrorMessage(response) {
  const text = await response.text();
  if (!text) return `Request failed (${response.status}).`;
  try {
    const data = JSON.parse(text);
    const conflicts = Array.isArray(data?.conflicts) ? data.conflicts.map(conflict => {
      const reasons = Array.isArray(conflict.reasons) ? conflict.reasons.join(', ') : 'schedule overlap';
      const when = conflict.startsAt ? new Date(conflict.startsAt).toLocaleString() : 'time unavailable';
      return `${conflict.subjectCode || 'Class'} ${conflict.section || ''} · ${conflict.title || 'Exam'} · ${when} · ${reasons}`;
    }) : [];
    return [data?.message || `Request failed (${response.status}).`, ...conflicts].join(' ');
  } catch {
    return text;
  }
}

async function request(path, options = {}) {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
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

export const getFacultyExams = () => request('/faculty');
export const getStudentExams = () => request('/student');
export const createExam = exam => request('', { method: 'POST', body: JSON.stringify(exam) });
export const deleteExam = examId => request(`/${examId}`, { method: 'DELETE' });
