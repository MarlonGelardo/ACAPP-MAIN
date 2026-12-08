const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();

// Set VITE_API_URL to the deployed API root, including /api.
export const API_BASE_URL = (configuredApiUrl || 'http://localhost:5286/api').replace(/\/+$/, '');
export const API_ROOT_URL = API_BASE_URL.replace(/\/api$/i, '');
