import { API_BASE_URL, ApiError } from './authApi';

async function authFetchJson(path, token, options = {}) {
  if (!token) {
    throw new ApiError('Please sign in to access Job Matching.', { status: 401 });
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(options.headers || {})
      }
    });
  } catch {
    throw new ApiError(
      `Unable to reach CareerIQ backend at ${API_BASE_URL}. Please ensure the server is running.`
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new ApiError(
      (data && data.message) || `Request failed with status ${response.status}.`,
      { status: response.status, fieldErrors: data?.fieldErrors || null }
    );
  }

  return data;
}

export function fetchJobs(token) {
  return authFetchJson('/api/jobs', token);
}

export function runJobMatching(token, { skills = [], useAi = true } = {}) {
  return authFetchJson('/api/jobs/match', token, {
    method: 'POST',
    body: JSON.stringify({ skills, useAi })
  });
}

export function toggleSaveJobApi(token, jobId) {
  return authFetchJson(`/api/jobs/${jobId}/save`, token, {
    method: 'POST'
  });
}

export function applyToJobApi(token, jobId, coverNote = '') {
  return authFetchJson(`/api/jobs/${jobId}/apply`, token, {
    method: 'POST',
    body: JSON.stringify({ coverNote })
  });
}
