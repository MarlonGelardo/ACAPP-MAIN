const API_BASE_URL = 'http://localhost:5286/api/exams';

async function getErrorMessage(response) {
  const text = await response.text();
  if (!text) return `Request failed (${response.status}).`;
  try {
    const data = JSON.parse(text);
    return data?.message || `Request failed (${response.status}).`;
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
