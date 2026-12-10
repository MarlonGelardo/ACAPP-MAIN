import { API_BASE_URL as API_ORIGIN } from './apiConfig';
const API_BASE_URL = `${API_ORIGIN}/Auto`;

const getErrorMessage = (data, fallback) => {
  if (data?.message) return data.message;
  if (data?.title) return data.title;
  const validationErrors = Object.values(data?.errors || {}).flat();
  return validationErrors.length ? validationErrors.join(' ') : fallback;
};

const parseResponse = async (response) => {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(text || 'Server error');
  }
};

export const requestRegistrationVerificationCode = async (email) => {
  const response = await fetch(`${API_ORIGIN}/registration/verification-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  const data = await parseResponse(response);
  if (!response.ok) {
    throw new Error(getErrorMessage(data, 'Could not send the verification code.'));
  }
  return data;
};

export const requestPasswordResetCode = async (email) => {
  const response = await fetch(`${API_ORIGIN}/password-reset/request-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Could not request a password reset code.'));
  return data;
};

export const resetPassword = async ({ email, code, newPassword }) => {
  const response = await fetch(`${API_ORIGIN}/password-reset/reset`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code, newPassword }),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Could not reset the password.'));
  return data;
};

export const verifyPasswordResetCode = async ({ email, code }) => {
  const response = await fetch(`${API_ORIGIN}/password-reset/verify-code`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, code }),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Could not verify the reset code.'));
  return data;
};

export const registerUser = async ({
  firstName,
  lastName,
  username,
  phoneNumber,
  email,
  verificationCode,
  password,
  role,
  department,
  yearLevel,
}) => {
  const response = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName, lastName, username, phoneNumber, email, verificationCode, password, role, department, yearLevel }),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    throw new Error(data.message || 'Registration failed');
  }

  return data;
};

export const loginUser = async ({ identifier, password }) => {
  const response = await fetch(`${API_BASE_URL}/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier, password }),
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    const error = new Error(data.message || 'Login failed');
    error.accountStatus = data.accountStatus;
    error.applicant = data.accountStatus === 'PendingApproval' ? {
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      role: data.role,
    } : null;
    throw error;
  }

  return data; // { token, role, message, expiration }
};

// ── Admin user management ──────────────────────────────────────

const getAdminHeaders = (hasBody = false) => {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  return {
    ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
    Authorization: `Bearer ${token}`,
  };
};

export const getAllUsers = async () => {
  const response = await fetch(`${API_BASE_URL}/users`, {
    headers: getAdminHeaders(),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Failed to fetch users.'));
  return Array.isArray(data) ? data : data.value ?? [];
};

export const getUserActivity = async (limit = 200) => {
  const response = await fetch(`${API_BASE_URL}/user-activity?limit=${limit}`, {
    headers: getAdminHeaders(),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Failed to fetch user activity.'));
  return Array.isArray(data) ? data : data.value ?? [];
};

export const createAdminUser = async (user) => {
  const response = await fetch(`${API_BASE_URL}/users`, {
    method: 'POST',
    headers: getAdminHeaders(true),
    body: JSON.stringify(user),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Failed to create user.'));
  return data;
};

export const updateAdminUser = async (userId, user) => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
    method: 'PUT',
    headers: getAdminHeaders(true),
    body: JSON.stringify(user),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Failed to update user.'));
  return data;
};

export const approveAccount = async userId => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}/approve`, {
    method: 'POST',
    headers: getAdminHeaders(),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Failed to approve account.'));
  return data;
};

export const rejectAccount = async userId => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}/reject`, {
    method: 'POST',
    headers: getAdminHeaders(),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Failed to reject account.'));
  return data;
};

export const permanentlyDeleteUser = async (userId) => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}`, {
    method: 'DELETE',
    headers: getAdminHeaders(),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Failed to delete user.'));
  return data;
};

export const getMyProfile = async () => {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  const response = await fetch(`${API_BASE_URL}/profile`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Failed to load your account profile.'));
  return data;
};

export const getMyProfileImage = async () => {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  const response = await fetch(`${API_ORIGIN}/profile/image`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (response.status === 404) return null;
  if (!response.ok) {
    const data = await parseResponse(response);
    throw new Error(getErrorMessage(data, 'Could not load your profile image.'));
  }
  return URL.createObjectURL(await response.blob());
};

export const uploadMyProfileImage = async (file) => {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  const body = new FormData();
  body.append('file', file);
  const response = await fetch(`${API_ORIGIN}/profile/image`, {
    method: 'PUT',
    headers: { Authorization: `Bearer ${token}` },
    body,
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Could not upload your profile image.'));
  return data;
};

export const updateMyProfile = async ({ firstName, lastName, username, email, phoneNumber, studentStatus, yearLevel, department }) => {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  const response = await fetch(`${API_BASE_URL}/profile`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ firstName, lastName, username, email, phoneNumber, studentStatus, yearLevel, department }),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Failed to update your account profile.'));
  return data;
};

export const updateUserRole = async (userId, role) => {
  const token = localStorage.getItem('token');
  if (!token) throw new Error('Your session is missing. Please sign in again.');
  const response = await fetch(`${API_BASE_URL}/users/${userId}/role`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ role }),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(getErrorMessage(data, 'Failed to update role.'));
  return data; // { message, user }
};
