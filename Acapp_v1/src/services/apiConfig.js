const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const isLocalDevelopment = ['localhost', '127.0.0.1'].includes(window.location.hostname);
const defaultApiUrl = isLocalDevelopment
  ? 'http://localhost:5286/api'
  : 'https://acapp.runasp.net/api';

// Set VITE_API_URL to the deployed API root, including /api.
export const API_BASE_URL = (configuredApiUrl || defaultApiUrl).replace(/\/+$/, '');
export const API_ROOT_URL = API_BASE_URL.replace(/\/api$/i, '');
