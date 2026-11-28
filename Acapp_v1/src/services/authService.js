const API_BASE_URL = 'http://localhost:5286/api/Auto';

const parseResponse = async (response) => {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    throw new Error(text || 'Server error');
  }
};

export const registerUser = async ({ firstName, lastName, username, email, password, role }) => {
  const response = await fetch(`${API_BASE_URL}/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ firstName, lastName, username, email, password, role }),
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
    throw new Error(data.message || 'Login failed');
  }

  return data; // { token, role, message, expiration }
};

// ── Admin user management ──────────────────────────────────────

export const getAllUsers = async () => {
  const response = await fetch(`${API_BASE_URL}/users`);
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(data.message || 'Failed to fetch users');
  return Array.isArray(data) ? data : data.value ?? [];
};

export const getMyProfile = async (email) => {
  const response = await fetch(`${API_BASE_URL}/users/me?email=${encodeURIComponent(email)}`);
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(data.message || 'User not found');
  return data; // { id, firstName, lastName, email, role, subRole, isActive }
};

export const updateUserRole = async (userId, role, subRole = 'none') => {
  const response = await fetch(`${API_BASE_URL}/users/${userId}/role`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ role, subRole }),
  });
  const data = await parseResponse(response);
  if (!response.ok) throw new Error(data.message || 'Failed to update role');
  return data; // { message, user }
};
