import { apiFetchJson } from './authApi';

export function fetchInterviewOverview(token = null) {
  return apiFetchJson('/api/interview/overview', token);
}

export function fetchInterviewHistory(token = null, questionId = null) {
  const query = questionId ? `?questionId=${encodeURIComponent(questionId)}` : '';
  return apiFetchJson(`/api/interview/history${query}`, token);
}

export function submitInterviewAnswer(
  token = null,
  { questionId, answerText, practiceDurationSeconds = 0, useAi = true }
) {
  return apiFetchJson('/api/interview/answers', token, {
    method: 'POST',
    body: JSON.stringify({
      questionId,
      answerText,
      practiceDurationSeconds,
      useAi
    })
  });
}

export function deleteInterviewSubmission(token = null, submissionId) {
  return apiFetchJson(`/api/interview/history/${submissionId}`, token, {
    method: 'DELETE'
  });
}
