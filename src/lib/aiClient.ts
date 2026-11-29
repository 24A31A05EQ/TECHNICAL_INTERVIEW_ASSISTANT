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

export type QuestionFormatType =
  | 'mcq'
  | 'descriptive'
  | 'coding'
  | 'matching'
  | 'scenario'
  | 'debugging'
  | 'sql'

export function formatQuestionTypeLabel(qType?: QuestionFormatType): string {
  switch (qType) {
    case 'mcq':
      return 'Multiple Choice'
    case 'coding':
      return 'Coding Problem'
    case 'debugging':
      return 'Debugging'
    case 'sql':
      return 'SQL Query'
    case 'matching':
      return 'Matching'
    case 'scenario':
      return 'Scenario'
    default:
      return 'Descriptive'
  }
}

export function difficultyBadgeColor(
  questionDifficulty?: string,
  fallback?: string,
): 'green' | 'blue' | 'orange' {
  const text = (questionDifficulty || fallback || '').toLowerCase()
  if (text.includes('advanced') || text.includes('hard')) return 'orange'
  if (text.includes('medium')) return 'blue'
  return 'green'
}

export interface MatchingPair {
  id: string
  prompt: string
  match: string
}

export interface GeneratedQuestion {
  id: string
  prompt: string
  focusArea: string
  expectedTopics: string[]
  questionType?: QuestionFormatType
  questionDifficulty?: string
  options?: string[]
  correctOptionIndex?: number
  matchingPairs?: MatchingPair[]
  codeSnippet?: string
  constraints?: string[]
  tableSchema?: string
  evaluationRubric?: string
}

export type CertQuestionFormat =
  | 'mcq'
  | 'multi_select'
  | 'descriptive'
  | 'programming'
  | 'matching'
  | 'scenario'
  | 'sql'
  | 'troubleshooting'

export interface CertExamQuestion {
  id: string
  domain: string
  questionType: CertQuestionFormat
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  prompt: string
  explanation: string
  options?: string[]
  correctOptionIndex?: number
  correctOptionIndices?: number[]
  matchingPairs?: MatchingPair[]
  codeSnippet?: string
  tableSchema?: string
  constraints?: string[]
  idealAnswer?: string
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
  startIndex?: number
  totalCount?: number
  existingPrompts?: string[]
}): Promise<GeneratedQuestion[]> {
  const data = await postAiEndpoint<{ questions: GeneratedQuestion[] }>(
    '/api/ai/generate-questions',
    params,
  )
  return data.questions
}

/**
 * Generates an exact requested set of 1-50 progressive interview questions,
 * batching safely (<= 8 per request) to stay well within serverless execution limits.
 */
export async function requestInterviewQuestionSet(params: {
  category: string
  difficulty: string
  count: number
  onProgress?: (loaded: number, total: number) => void
}): Promise<GeneratedQuestion[]> {
  const totalCount = Math.max(1, Math.min(50, Math.round(params.count)))
  const BATCH_SIZE = 8
  const allQuestions: GeneratedQuestion[] = []

  for (let startIndex = 0; startIndex < totalCount; startIndex += BATCH_SIZE) {
    const batchCount = Math.min(BATCH_SIZE, totalCount - startIndex)
    const batch = await requestGeneratedQuestions({
      category: params.category,
      difficulty: params.difficulty,
      count: batchCount,
      mode: 'initial',
      startIndex,
      totalCount,
      existingPrompts: allQuestions.map((q) => q.prompt),
    })
    for (const q of batch) {
      allQuestions.push({
        ...q,
        id: `${q.id}-${allQuestions.length + 1}`,
      })
    }
    params.onProgress?.(Math.min(totalCount, allQuestions.length), totalCount)
  }

  return allQuestions.slice(0, totalCount)
}

export async function requestAnswerEvaluation(params: {
  category: string
  difficulty: string
  prompt: string
  answer: string
  questionType?: QuestionFormatType
  questionDifficulty?: string
  expectedAnswerHint?: string
  selectedOptionIndex?: number
  correctOptionIndex?: number
  options?: string[]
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

export async function requestCertificationMockExam(params: {
  trackName: string
  category: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  count: 10 | 12 | 15
  domains: { name: string; weightPercent: number; topics: string[] }[]
  allowedFormats: CertQuestionFormat[]
  onProgress?: (loaded: number, total: number) => void
}): Promise<CertExamQuestion[]> {
  const totalCount = params.count
  const BATCH_SIZE = 8
  const collected: CertExamQuestion[] = []

  for (let startIndex = 0; startIndex < totalCount; startIndex += BATCH_SIZE) {
    const batchCount = Math.min(BATCH_SIZE, totalCount - startIndex)
    const data = await postAiEndpoint<{ questions: CertExamQuestion[] }>(
      '/api/ai/generate-certification-exam',
      {
        trackName: params.trackName,
        category: params.category,
        difficulty: params.difficulty,
        count: batchCount,
        domains: params.domains,
        allowedFormats: params.allowedFormats,
        startIndex,
        totalCount,
        existingPrompts: collected.map((q) => q.prompt),
      },
    )
    for (const q of data.questions ?? []) {
      collected.push({
        ...q,
        id: `${q.id}-${collected.length + 1}`,
      })
    }
    params.onProgress?.(Math.min(totalCount, collected.length), totalCount)
  }

  return collected.slice(0, totalCount)
}
