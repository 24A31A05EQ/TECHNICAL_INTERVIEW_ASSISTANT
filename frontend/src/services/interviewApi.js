const rawBaseUrl = import.meta.env?.VITE_API_BASE_URL ?? '';
const API_BASE_URL = rawBaseUrl.replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status = 0, details = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

function buildUrl(path) {
  return `${API_BASE_URL}${path}`;
}

async function parseJsonSafely(response) {
  const text = await response.text();
  if (!text) {
    return null;
  }
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function request(path, options = {}) {
  const headers = { ...(options.headers || {}) };
  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(buildUrl(path), {
      ...options,
      headers
    });
  } catch (networkError) {
    throw new ApiError(
      'Unable to connect to the backend server. Ensure Spring Boot is running on http://localhost:8080.',
      0,
      networkError
    );
  }

  const data = await parseJsonSafely(response);

  if (!response.ok) {
    const fallbackMessage =
      response.status === 503
        ? 'Backend AI service is not configured yet (check GEMINI_API_KEY).'
        : `Request failed with status ${response.status}.`;
    const message = data?.message || data?.error || fallbackMessage;
    throw new ApiError(message, response.status, data);
  }

  return data;
}

export function createSession({ topic, difficulty, questionCount }) {
  return request('/api/sessions', {
    method: 'POST',
    body: JSON.stringify({
      topic,
      difficulty,
      questionCount
    })
  });
}

export function listSessions() {
  return request('/api/sessions');
}

export function getSession(sessionId) {
  return request(`/api/sessions/${sessionId}`);
}

export function generateAdditionalQuestions(sessionId, count = 1) {
  return request(`/api/sessions/${sessionId}/questions`, {
    method: 'POST',
    body: JSON.stringify({ count })
  });
}

export function submitAnswer(questionId, answerText) {
  return request(`/api/questions/${questionId}/answer`, {
    method: 'POST',
    body: JSON.stringify({ answerText })
  });
}
