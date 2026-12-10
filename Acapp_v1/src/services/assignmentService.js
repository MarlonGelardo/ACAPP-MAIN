import { API_BASE_URL as API_ROOT } from './apiConfig';

const API_BASE_URL = `${API_ROOT}/assignments`;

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

async function download(path, fileName) {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(await getErrorMessage(response));

  const url = URL.createObjectURL(await response.blob());
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const getFacultyAssignments = () => request('/faculty');
export const getStudentAssignments = () => request('/student');
export const createAssignment = formData => request('', { method: 'POST', body: formData });
export const updateAssignmentDueDate = (assignmentId, dueAt) => request(`/${assignmentId}/due-date`, {
  method: 'PUT',
  body: JSON.stringify({ dueAt }),
});
export const deleteAssignment = assignmentId => request(`/${assignmentId}`, { method: 'DELETE' });
export const getAssignmentSubmissions = assignmentId => request(`/${assignmentId}/submissions`);
export const saveAssignmentSubmissionScore = (assignmentId, studentId, score) => request(
  `/${assignmentId}/submissions/${studentId}/score`,
  { method: 'PUT', body: JSON.stringify({ score: Number(score) }) },
);
export const publishAssignmentSubmissionScore = (assignmentId, studentId) => request(
  `/${assignmentId}/submissions/${studentId}/publish-score`,
  { method: 'PUT' },
);
export const submitAssignment = (assignmentId, formData) => request(`/${assignmentId}/submission`, {
  method: 'POST',
  body: formData,
});
export const downloadAssignmentAttachment = assignment => download(
  `/${assignment.id}/attachment`,
  assignment.attachmentFileName,
);
export async function getAssignmentAttachmentPreview(assignment) {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  const response = await fetch(API_BASE_URL + '/' + assignment.id + '/attachment', {
    headers: { Authorization: 'Bearer ' + token },
  });
  if (!response.ok) throw new Error(await getErrorMessage(response));
  return response.blob();
}
export const downloadAssignmentSubmission = (assignmentId, submission) => download(
  `/${assignmentId}/submissions/${submission.studentId}/download`,
  submission.fileName,
);
export async function getAssignmentSubmissionPreview(assignmentId, submission) {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  const response = await fetch(`${API_BASE_URL}/${assignmentId}/submissions/${submission.studentId}/download`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(await getErrorMessage(response));
  return response.blob();
}
export const downloadMySubmission = assignment => download(
  `/${assignment.id}/my-submission`,
  assignment.submissionFileName,
);
export async function getMySubmissionPreview(assignment) {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  const response = await fetch(API_BASE_URL + '/' + assignment.id + '/my-submission', {
    headers: { Authorization: 'Bearer ' + token },
  });
  if (!response.ok) throw new Error(await getErrorMessage(response));
  return response.blob();
}
