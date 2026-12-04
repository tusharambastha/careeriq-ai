import { API_BASE_URL, ApiError } from './authApi';

export function analyzeResumePdf({ file, jobDescription, token, onUploadProgress }) {
  return new Promise((resolve, reject) => {
    if (!token) {
      reject(new ApiError('Please sign in to analyze your resume.', { status: 401 }));
      return;
    }

    const formData = new FormData();
    formData.append('file', file);
    if (jobDescription && jobDescription.trim()) {
      formData.append('jobDescription', jobDescription.trim());
    }

    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${API_BASE_URL}/api/resumes/analyze`);
    xhr.setRequestHeader('Authorization', `Bearer ${token}`);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onUploadProgress === 'function') {
        const percent = Math.round((event.loaded / event.total) * 100);
        onUploadProgress(percent);
      }
    };

    xhr.onload = () => {
      let data = null;
      try {
        data = xhr.responseText ? JSON.parse(xhr.responseText) : null;
      } catch {
        data = null;
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
        return;
      }

      const message =
        (data && data.message) ||
        (xhr.status === 401
          ? 'Your session has expired or you are not signed in. Please sign in again.'
          : `Resume analysis failed (HTTP ${xhr.status}).`);

      reject(new ApiError(message, { status: xhr.status, fieldErrors: data?.fieldErrors || null }));
    };

    xhr.onerror = () => {
      reject(
        new ApiError(
          `Unable to reach CareerIQ backend at ${API_BASE_URL}. Please ensure the server is running.`
        )
      );
    };

    xhr.send(formData);
  });
}

export async function fetchResumeHistory(token) {
  if (!token) return [];

  let response;
  try {
    response = await fetch(`${API_BASE_URL}/api/resumes/history`, {
      headers: {
        Authorization: `Bearer ${token}`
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
      (data && data.message) || `Failed to load resume history (HTTP ${response.status}).`,
      { status: response.status }
    );
  }

  return Array.isArray(data) ? data : [];
}
