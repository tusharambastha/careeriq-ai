import { API_BASE_URL, ApiError } from './authApi';

async function authFetchJson(path, token, options = {}) {
  if (!token) {
    throw new ApiError('Please sign in to access your Career Roadmap.', { status: 401 });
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
    const fieldErrors =
      data && data.fieldErrors && typeof data.fieldErrors === 'object'
        ? data.fieldErrors
        : null;
    let message =
      (data && data.message) || `Request failed with status ${response.status}.`;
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

export function fetchRoadmap(token) {
  return authFetchJson('/api/roadmap', token);
}

export function createRoadmapApi(token, payload) {
  return authFetchJson('/api/roadmap', token, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function updateRoadmapGoalsApi(token, payload) {
  return authFetchJson('/api/roadmap/goals', token, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
}

export function addMilestoneApi(token, payload) {
  return authFetchJson('/api/roadmap/milestones', token, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function updateMilestoneApi(token, milestoneId, payload) {
  return authFetchJson(`/api/roadmap/milestones/${milestoneId}`, token, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

export function deleteMilestoneApi(token, milestoneId) {
  return authFetchJson(`/api/roadmap/milestones/${milestoneId}`, token, {
    method: 'DELETE'
  });
}

export function addRoadmapTaskApi(token, milestoneId, payload) {
  return authFetchJson(`/api/roadmap/milestones/${milestoneId}/tasks`, token, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function updateRoadmapTaskApi(token, taskId, payload) {
  return authFetchJson(`/api/roadmap/tasks/${taskId}`, token, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

export function deleteRoadmapTaskApi(token, taskId) {
  return authFetchJson(`/api/roadmap/tasks/${taskId}`, token, {
    method: 'DELETE'
  });
}
