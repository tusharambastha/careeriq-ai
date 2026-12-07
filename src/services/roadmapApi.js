import { apiFetchJson } from './authApi';

export function fetchRoadmap(token = null) {
  return apiFetchJson('/api/roadmap', token);
}

export function createRoadmapApi(token = null, payload) {
  return apiFetchJson('/api/roadmap', token, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function updateRoadmapGoalsApi(token = null, payload) {
  return apiFetchJson('/api/roadmap/goals', token, {
    method: 'PUT',
    body: JSON.stringify(payload)
  });
}

export function addMilestoneApi(token = null, payload) {
  return apiFetchJson('/api/roadmap/milestones', token, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function updateMilestoneApi(token = null, milestoneId, payload) {
  return apiFetchJson(`/api/roadmap/milestones/${milestoneId}`, token, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

export function deleteMilestoneApi(token = null, milestoneId) {
  return apiFetchJson(`/api/roadmap/milestones/${milestoneId}`, token, {
    method: 'DELETE'
  });
}

export function addRoadmapTaskApi(token = null, milestoneId, payload) {
  return apiFetchJson(`/api/roadmap/milestones/${milestoneId}/tasks`, token, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export function updateRoadmapTaskApi(token = null, taskId, payload) {
  return apiFetchJson(`/api/roadmap/tasks/${taskId}`, token, {
    method: 'PATCH',
    body: JSON.stringify(payload)
  });
}

export function deleteRoadmapTaskApi(token = null, taskId) {
  return apiFetchJson(`/api/roadmap/tasks/${taskId}`, token, {
    method: 'DELETE'
  });
}
