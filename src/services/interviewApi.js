import { API_BASE_URL, ApiError } from './authApi';

async function authFetchJson(path, token, options = {}) {
  if (!token) {
    throw new ApiError('Please sign in to access Interview Preparation.', { status: 401 });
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

export function fetchInterviewOverview(token) {
  return authFetchJson('/api/interview/overview', token);
}

export function fetchInterviewHistory(token, questionId = null) {
  const query = questionId ? `?questionId=${encodeURIComponent(questionId)}` : '';
  return authFetchJson(`/api/interview/history${query}`, token);
}

export function submitInterviewAnswer(
  token,
  { questionId, answerText, practiceDurationSeconds = 0, useAi = true }
) {
  return authFetchJson('/api/interview/answers', token, {
    method: 'POST',
    body: JSON.stringify({
      questionId,
      answerText,
      practiceDurationSeconds,
      useAi
    })
  });
}

export function deleteInterviewSubmission(token, submissionId) {
  return authFetchJson(`/api/interview/history/${submissionId}`, token, {
    method: 'DELETE'
  });
}
