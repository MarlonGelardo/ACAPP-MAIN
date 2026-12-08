import { API_BASE_URL as API_ROOT } from './apiConfig';

const API_BASE_URL = `${API_ROOT}/grades`;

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

export const getFacultyGrades = () => request('/faculty');
export const getStudentGrades = async () => {
  const grades = await request('/student');
  // This endpoint supplies published assessment scores for the performance tracker.
  return Array.isArray(grades) ? grades.filter(grade => grade.isPublished === true) : [];
};
export const getStudentSubjectGrades = () => request('/student-subject');
export const getFacultySubjectGrades = () => request('/faculty-subject');
export const submitSubjectGrades = (subjectId, semester, gradePeriod, grades) => request('/submit-subject', {
  method: 'POST',
  body: JSON.stringify({ subjectId, semester, gradePeriod, grades }),
});
export const saveAssessmentGrades = (assessment) => request('/assessment', {
  method: 'POST',
  body: JSON.stringify(assessment),
});
