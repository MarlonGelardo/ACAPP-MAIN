import { API_BASE_URL as API_ROOT } from './apiConfig';

const API_BASE_URL = `${API_ROOT}/classes`;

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
  if (!response.ok) {
    const error = new Error(data?.message || `Request failed (${response.status}).`);
    error.status = response.status;
    throw error;
  }
  return data;
}

export const getFacultySubjects = async () => {
  const subjects = await request('/faculty');
  if (!Array.isArray(subjects)) return subjects;

  return subjects.map(subject => ({
    ...subject,
    id: subject.id ?? subject.Id ?? subject.subjectId ?? subject.SubjectId
      ?? subject.subjectID ?? subject.SubjectID ?? subject.classId ?? subject.ClassId
      ?? subject.classID ?? subject.ClassID,
  }));
};
export const getFacultyJoinRequests = () => request('/faculty/join-requests');
export const getStudentSubjects = () => request('/student');
export const getStudentJoinRequests = () => request('/student/join-requests');
export const requestSubjectJoinByCode = (classCode) => request('/student/join-requests', {
  method: 'POST',
  body: JSON.stringify({ classCode }),
});
export const createSubject = (subject) => request('', {
  method: 'POST',
  body: JSON.stringify(subject),
});
// The API's legacy route is named "subjects", but faculty create class offerings.
export const createClass = createSubject;
export const updateClass = (subjectId, subject) => request(`/${subjectId}`, {
  method: 'PUT',
  body: JSON.stringify(subject),
});
export const getPendingSubjects = () => request('/pending');
export const getAdminSubjects = status => request(`/admin/${encodeURIComponent(status)}`);
export const archiveSubject = subjectId => request(`/${subjectId}/archive`, { method: 'PUT' });
export const reviewSubject = (subjectId, status, reviewNote) => request(`/${subjectId}/review`, {
  method: 'PUT',
  body: JSON.stringify({ status, reviewNote }),
});
export const getSubjectStudents = (subjectId) => request(`/${subjectId}/students`);
export const getSubjectJoinRequests = (subjectId) => request(`/${subjectId}/join-requests`);
export const reviewSubjectJoinRequest = (subjectId, studentId, status) => request(
  `/${subjectId}/join-requests/${studentId}`,
  {
    method: 'PUT',
    body: JSON.stringify({ status }),
  },
);
export const getAvailableStudents = (subjectId) => request(`/${subjectId}/available-students`);
export const enrollStudent = (subjectId, studentId) => request(`/${subjectId}/students`, {
  method: 'POST',
  body: JSON.stringify({ studentId }),
});
export const removeStudent = (subjectId, studentId) => request(`/${subjectId}/students/${studentId}`, {
  method: 'DELETE',
});
