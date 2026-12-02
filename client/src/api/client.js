const resolveApiBase = () => {
  const raw = import.meta.env.VITE_API_BASE_URL?.trim();
  if (!raw) return '/api';

  const trimmed = raw.replace(/\/+$/, '');
  // If someone sets the backend origin without /api (e.g. https://api.example.com), append /api
  if (/^https?:\/\//i.test(trimmed) && !trimmed.endsWith('/api')) {
    return `${trimmed}/api`;
  }
  return trimmed;
};

const API_BASE = resolveApiBase();

export class ApiError extends Error {
  constructor(message, status, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

export async function apiRequest(path, options = {}) {
  const url = `${API_BASE}${path}`;
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    const payload = await response.json();
    if (!response.ok || payload.success === false) {
      throw new ApiError(
        payload?.error?.message || `Request failed with status ${response.status}`,
        response.status,
        payload?.error?.details || null
      );
    }
    return payload.data;
  }

  if (!response.ok) {
    throw new ApiError(`Request failed with status ${response.status}`, response.status);
  }

  return response;
}

export const getExportCsvUrl = (formId) => `${API_BASE}/forms/${formId}/responses/export`;
