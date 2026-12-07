import { apiFetchJson } from './authApi';

export function fetchJobs(token = null) {
  return apiFetchJson('/api/jobs', token);
}

export function runJobMatching(token = null, { skills = [], useAi = true } = {}) {
  return apiFetchJson('/api/jobs/match', token, {
    method: 'POST',
    body: JSON.stringify({ skills, useAi })
  });
}

export function toggleSaveJobApi(token = null, jobId) {
  return apiFetchJson(`/api/jobs/${jobId}/save`, token, {
    method: 'POST'
  });
}

export function applyToJobApi(token = null, jobId, coverNote = '') {
  return apiFetchJson(`/api/jobs/${jobId}/apply`, token, {
    method: 'POST',
    body: JSON.stringify({ coverNote })
  });
}
