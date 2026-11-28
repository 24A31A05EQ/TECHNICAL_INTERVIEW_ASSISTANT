import { supabase } from './supabase'

export class AiClientError extends Error {
  status: number
  retryAfterSeconds?: number

  constructor(status: number, message: string, retryAfterSeconds?: number) {
    super(message)
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
  }
}

export interface GeneratedQuestion {
  id: string
  prompt: string
  focusArea: string
  expectedTopics: string[]
}

export interface AiAnswerEvaluation {
  score: number
  feedback: string
  strengths: string[]
  weaknesses: string[]
  idealAnswer: string
  tips: string[]
  followUpPrompt: string
}

export interface AiConceptExplanation {
  title: string
  summary: string
  intuition: string
  keyConcepts: string[]
  exampleTitle: string
  exampleCode: string
  commonPitfalls: string[]
  interviewTakeaways: string[]
}

async function postAiEndpoint<TResponse>(
  path: string,
  payload: Record<string, unknown>,
): Promise<TResponse> {
  if (!supabase) {
    throw new AiClientError(
      503,
      'Supabase is not configured. Sign in with a verified Supabase account to call AI endpoints.',
    )
  }

  const { data: sessionData, error: sessionErr } = await supabase.auth.getSession()
  const accessToken = sessionData.session?.access_token
  if (sessionErr || !accessToken) {
    throw new AiClientError(
      401,
      'Please sign in with a verified account to use AI features.',
    )
  }

  let response: Response
  try {
    response = await fetch(path, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new AiClientError(
      0,
      'Network error while contacting the AI service. Check that your server is running and try again.',
    )
  }

  let body: { error?: string; retryAfterSeconds?: number } & TResponse
  try {
    body = (await response.json()) as { error?: string; retryAfterSeconds?: number } & TResponse
  } catch {
    throw new AiClientError(response.status, 'AI endpoint returned an invalid response.')
  }

  if (!response.ok) {
    throw new AiClientError(
      response.status,
      body.error || `AI request failed with status ${response.status}.`,
      body.retryAfterSeconds,
    )
  }

  return body
}

export async function requestGeneratedQuestions(params: {
  category: string
  difficulty: string
  count?: number
  mode?: 'initial' | 'followup'
  previousPrompt?: string
  previousAnswer?: string
}): Promise<GeneratedQuestion[]> {
  const data = await postAiEndpoint<{ questions: GeneratedQuestion[] }>(
    '/api/ai/generate-questions',
    params,
  )
  return data.questions
}

export async function requestAnswerEvaluation(params: {
  category: string
  difficulty: string
  prompt: string
  answer: string
}): Promise<AiAnswerEvaluation> {
  const data = await postAiEndpoint<{ evaluation: AiAnswerEvaluation }>(
    '/api/ai/evaluate-answer',
    params,
  )
  return data.evaluation
}

export async function requestConceptExplanation(params: {
  topic: string
  category?: string
  level?: string
}): Promise<AiConceptExplanation> {
  const data = await postAiEndpoint<{ explanation: AiConceptExplanation }>(
    '/api/ai/explain-concept',
    params,
  )
  return data.explanation
}
