
const DEFAULT_API_URL = 'http://localhost:5000';

export const API = import.meta.env.PROD
  ? '/api'
  : (
      import.meta.env.VITE_API_URL || DEFAULT_API_URL
    ).replace(/\/+$/, '');

export async function apiRequest(path, options = {}) {
  const headers = {
    ...(options.body instanceof FormData
      ? {}
      : { 'Content-Type': 'application/json' }),
    ...(options.headers || {})
  };

  const response = await fetch(`${API}${path}`, {
    ...options,
    credentials: 'include',
    headers
  });

  const result = response.status === 204
    ? {}
    : await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.message || `Request failed (${response.status})`
    );
  }

  return result;
}
