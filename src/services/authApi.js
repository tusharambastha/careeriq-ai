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
