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
