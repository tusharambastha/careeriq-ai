function resolveDefaultApiBaseUrl() {
  if (typeof window === 'undefined') {
    return 'http://localhost:8080';
  }
  const { hostname, origin } = window.location;
  if (hostname === 'localhost' || hostname === '127.0.0.1') {
    return 'http://localhost:8080';
  }
  if (hostname.endsWith('github.io')) {
    return 'https://careeriq-backend-production.up.railway.app';
  }
  return origin;
}

export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || resolveDefaultApiBaseUrl()
).replace(/\/+$/, '');

export const GUEST_STORAGE_KEY = 'careeriq_guest_id';

export function getOrCreateGuestId() {
  if (typeof window === 'undefined') {
    return 'default';
  }
  try {
    let guestId = localStorage.getItem(GUEST_STORAGE_KEY);
    if (!guestId || !/^[a-zA-Z0-9_-]{4,64}$/.test(guestId)) {
      const randomPart =
        typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
          ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
          : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
      guestId = `guest_${randomPart}`;
      localStorage.setItem(GUEST_STORAGE_KEY, guestId);
    }
    return guestId;
  } catch {
    return 'default';
  }
}

export function buildAuthHeaders(token, extraHeaders = {}) {
  const headers = {
    'X-Guest-Id': getOrCreateGuestId(),
    ...extraHeaders
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

export class ApiError extends Error {
  constructor(message, { status = 0, fieldErrors = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

async function requestJson(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      }
    });
  } catch {
    throw new ApiError(
      `Unable to connect to CareerIQ backend at ${API_BASE_URL}. Please ensure the server is running.`
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const fieldErrors =
      data && data.fieldErrors && typeof data.fieldErrors === 'object'
        ? data.fieldErrors
        : null;

    let message =
      (data && data.message) ||
      `Request failed with status ${response.status}.`;

    if (fieldErrors) {
      const details = Object.values(fieldErrors).filter(Boolean);
      if (details.length > 0) {
        message = details.join(' ');
      }
    }

    throw new ApiError(message, {
      status: response.status,
      fieldErrors
    });
  }

  return data;
}

export async function apiFetchJson(path, token = null, options = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: buildAuthHeaders(token, {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      })
    });
  } catch {
    throw new ApiError(
      `Unable to reach CareerIQ backend at ${API_BASE_URL}. Please ensure the server is running.`
    );
  }

  if (response.status === 204) {
    return null;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const fieldErrors =
      data && data.fieldErrors && typeof data.fieldErrors === 'object'
        ? data.fieldErrors
        : null;

    let message =
      (data && data.message) ||
      `Request failed with status ${response.status}.`;

    if (fieldErrors) {
      const details = Object.values(fieldErrors).filter(Boolean);
      if (details.length > 0) {
        message = details.join(' ');
      }
    }

    throw new ApiError(message, {
      status: response.status,
      fieldErrors
    });
  }

  return data;
}

export function registerUser({ fullName, email, password, role }) {
  return requestJson('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      fullName: fullName.trim(),
      email: email.trim(),
      password,
      role: String(role || 'CANDIDATE').toUpperCase()
    })
  });
}

export function loginUser({ email, password }) {
  return requestJson('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify({
      email: email.trim(),
      password
    })
  });
}
