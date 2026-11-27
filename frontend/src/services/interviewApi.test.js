import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  createSession,
  generateAdditionalQuestions,
  getSession,
  listSessions,
  submitAnswer
} from './interviewApi';

function mockJsonResponse(body, status = 200) {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => (body === null ? '' : JSON.stringify(body))
  };
}

describe('interviewApi', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('creates an interview session via POST /api/sessions', async () => {
    const sessionPayload = { id: 1, topic: 'Java', difficulty: 'MEDIUM', questions: [] };
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse(sessionPayload, 201));
    vi.stubGlobal('fetch', fetchMock);

    const result = await createSession({ topic: 'Java', difficulty: 'MEDIUM', questionCount: 3 });

    expect(result).toEqual(sessionPayload);
    expect(fetchMock).toHaveBeenCalledWith('/api/sessions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ topic: 'Java', difficulty: 'MEDIUM', questionCount: 3 })
    });
  });

  it('retrieves session history via GET /api/sessions', async () => {
    const history = [{ id: 1, topic: 'Java', questionCount: 3 }];
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse(history));
    vi.stubGlobal('fetch', fetchMock);

    const result = await listSessions();

    expect(result).toEqual(history);
    expect(fetchMock).toHaveBeenCalledWith('/api/sessions', { headers: {} });
  });

  it('retrieves a single session via GET /api/sessions/{sessionId}', async () => {
    const detail = { id: 42, topic: 'SQL', questions: [] };
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse(detail));
    vi.stubGlobal('fetch', fetchMock);

    const result = await getSession(42);

    expect(result).toEqual(detail);
    expect(fetchMock).toHaveBeenCalledWith('/api/sessions/42', { headers: {} });
  });

  it('generates additional questions via POST /api/sessions/{sessionId}/questions', async () => {
    const questions = [{ id: 9, questionOrder: 4, questionText: 'Explain indexing.' }];
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse(questions, 201));
    vi.stubGlobal('fetch', fetchMock);

    const result = await generateAdditionalQuestions(42, 1);

    expect(result).toEqual(questions);
    expect(fetchMock).toHaveBeenCalledWith('/api/sessions/42/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ count: 1 })
    });
  });

  it('submits an answer via POST /api/questions/{questionId}/answer', async () => {
    const feedback = { answerId: 5, questionId: 9, score: 8, aiFeedback: 'Good answer.' };
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse(feedback, 201));
    vi.stubGlobal('fetch', fetchMock);

    const result = await submitAnswer(9, 'Indexes use B-trees for fast lookups.');

    expect(result).toEqual(feedback);
    expect(fetchMock).toHaveBeenCalledWith('/api/questions/9/answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answerText: 'Indexes use B-trees for fast lookups.' })
    });
  });

  it('surfaces backend error message and HTTP status on failure', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockJsonResponse(
        { status: 503, error: 'Service Unavailable', message: 'GEMINI_API_KEY environment variable is not configured.' },
        503
      )
    );
    vi.stubGlobal('fetch', fetchMock);

    await expect(createSession({ topic: 'Java', difficulty: 'EASY', questionCount: 1 }))
      .rejects.toMatchObject({
        name: 'ApiError',
        status: 503,
        message: 'GEMINI_API_KEY environment variable is not configured.'
      });
  });

  it('surfaces helpful network error when backend is unreachable', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));

    await expect(listSessions()).rejects.toBeInstanceOf(ApiError);
  });
});
