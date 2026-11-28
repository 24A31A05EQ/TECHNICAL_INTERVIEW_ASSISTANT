import { sendJson } from './http.ts'
import type { ApiResponse } from './http.ts'

const HF_ROUTER_CHAT_URL = 'https://router.huggingface.co/v1/chat/completions'
const DEFAULT_HF_MODEL = 'Qwen/Qwen2.5-72B-Instruct'

export class MissingHfTokenError extends Error {
  constructor() {
    super(
      'HF_TOKEN is not configured on the server. Add HF_TOKEN to .env locally or Vercel Environment Variables.',
    )
  }
}

export class HuggingFaceApiError extends Error {
  status: number
  retryAfterSeconds?: number

  constructor(status: number, message: string, retryAfterSeconds?: number) {
    super(message)
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
  }
}

export interface GeneratedQuestionDTO {
  id: string
  prompt: string
  focusArea: string
  expectedTopics: string[]
}

export interface AnswerEvaluationDTO {
  score: number
  feedback: string
  strengths: string[]
  weaknesses: string[]
  idealAnswer: string
  tips: string[]
  followUpPrompt: string
}

export interface ConceptExplanationDTO {
  title: string
  summary: string
  intuition: string
  keyConcepts: string[]
  exampleTitle: string
  exampleCode: string
  commonPitfalls: string[]
  interviewTakeaways: string[]
}

function getHfConfig(): { token: string; model: string } {
  const token = (process.env.HF_TOKEN || '').trim()
  if (!token || token.includes('your_huggingface_token')) {
    throw new MissingHfTokenError()
  }
  const model = (process.env.HF_MODEL || DEFAULT_HF_MODEL).trim()
  return { token, model }
}

function extractJsonObject<T>(rawContent: string | null | undefined): T {
  if (!rawContent || !rawContent.trim()) {
    throw new Error('Hugging Face returned an empty response.')
  }
  const stripped = rawContent
    .trim()
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')

  try {
    return JSON.parse(stripped) as T
  } catch {
    const firstBrace = stripped.indexOf('{')
    const lastBrace = stripped.lastIndexOf('}')
    if (firstBrace >= 0 && lastBrace > firstBrace) {
      return JSON.parse(stripped.slice(firstBrace, lastBrace + 1)) as T
    }
    throw new Error('Hugging Face returned non-JSON content.')
  }
}

async function callHuggingFaceChatJson<T>(params: {
  systemPrompt: string
  userPrompt: string
  temperature: number
}): Promise<T> {
  const { token, model } = getHfConfig()

  const sendRequest = async (useResponseFormat: boolean) => {
    const payload: Record<string, unknown> = {
      model,
      temperature: params.temperature,
      max_tokens: 1800,
      messages: [
        { role: 'system', content: params.systemPrompt },
        { role: 'user', content: params.userPrompt },
      ],
    }
    if (useResponseFormat) {
      payload.response_format = { type: 'json_object' }
    }

    const response = await fetch(HF_ROUTER_CHAT_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45_000),
    })

    const text = await response.text()
    return { response, text }
  }

  let { response, text } = await sendRequest(true)

  // Some Hugging Face provider backends reject response_format; retry once with prompt-enforced JSON
  if (
    !response.ok &&
    (response.status === 400 || response.status === 422) &&
    text.toLowerCase().includes('response_format')
  ) {
    ;({ response, text } = await sendRequest(false))
  }

  if (!response.ok) {
    let parsedErr = text
    try {
      const errJson = JSON.parse(text) as { error?: string | { message?: string }; message?: string }
      if (typeof errJson.error === 'string') parsedErr = errJson.error
      else if (errJson.error?.message) parsedErr = errJson.error.message
      else if (errJson.message) parsedErr = errJson.message
    } catch {
      // Keep plain text error
    }
    const retryHeader = response.headers.get('retry-after')
    const retrySeconds = retryHeader ? Math.max(1, Math.round(Number(retryHeader) || 15)) : undefined
    throw new HuggingFaceApiError(response.status, parsedErr || 'Hugging Face API error.', retrySeconds)
  }

  const data = JSON.parse(text) as {
    choices?: { message?: { content?: string | null } }[]
  }
  const content = data.choices?.[0]?.message?.content
  return extractJsonObject<T>(content)
}

export async function generateInterviewQuestionsWithHF(params: {
  category: string
  difficulty: string
  count: number
  mode: 'initial' | 'followup'
  previousPrompt?: string
  previousAnswer?: string
}): Promise<GeneratedQuestionDTO[]> {
  const userPrompt =
    params.mode === 'followup'
      ? `You are a senior technical interviewer conducting a ${params.difficulty} level interview on "${params.category}".
Previous question: ${params.previousPrompt ?? ''}
Candidate's answer: ${params.previousAnswer ?? ''}

Generate 1 sharp, realistic follow-up interview question that probes deeper into the candidate's answer, checks an edge case, or tests architectural/complexity trade-offs.
Return ONLY a JSON object matching:
{
  "questions": [
    {
      "prompt": "string",
      "focusArea": "string",
      "expectedTopics": ["string", "string"]
    }
  ]
}`
      : `You are a senior technical interviewer designing a ${params.difficulty} level mock interview on "${params.category}".
Generate ${params.count} distinct, high-signal technical interview questions suitable for a written interview workspace.
Vary the angles (core concepts, debugging/edge cases, and design or complexity trade-offs).
Return ONLY a JSON object matching:
{
  "questions": [
    {
      "prompt": "string",
      "focusArea": "string",
      "expectedTopics": ["string", "string", "string"]
    }
  ]
}`

  const parsed = await callHuggingFaceChatJson<{
    questions: { prompt: string; focusArea: string; expectedTopics: string[] }[]
  }>({
    systemPrompt:
      'You are an expert technical interviewer. Output strictly valid JSON with no markdown commentary outside the JSON object.',
    userPrompt,
    temperature: 0.7,
  })

  const items = Array.isArray(parsed.questions) ? parsed.questions : []
  if (items.length === 0) {
    throw new Error('Hugging Face did not return any interview questions.')
  }

  return items.slice(0, params.count).map((q, idx) => ({
    id: `hf-${Date.now()}-${idx + 1}`,
    prompt: String(q.prompt ?? '').trim(),
    focusArea: String(q.focusArea || params.category).trim(),
    expectedTopics: Array.isArray(q.expectedTopics)
      ? q.expectedTopics.map(String).slice(0, 6)
      : [],
  }))
}

export async function evaluateAnswerWithHF(params: {
  category: string
  difficulty: string
  prompt: string
  answer: string
}): Promise<AnswerEvaluationDTO> {
  const evalPrompt = `You are a strict yet constructive senior technical interviewer evaluating a ${params.difficulty} level answer in "${params.category}".

Question:
${params.prompt}

Candidate Answer:
${params.answer}

Evaluate fairly on technical correctness, depth, clarity, edge cases, and complexity/trade-offs.
Return ONLY a JSON object matching:
{
  "score": 0-100 integer,
  "feedback": "2-3 sentence overall evaluation",
  "strengths": ["string", "string"],
  "weaknesses": ["string", "string"],
  "idealAnswer": "clear suggested answer",
  "tips": ["string", "string"],
  "followUpPrompt": "1 deeper follow-up question"
}`

  const parsed = await callHuggingFaceChatJson<AnswerEvaluationDTO>({
    systemPrompt:
      'You are an expert technical interview evaluator. Output strictly valid JSON matching the requested keys.',
    userPrompt: evalPrompt,
    temperature: 0.35,
  })

  const boundedScore = Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0)))

  return {
    score: boundedScore,
    feedback: parsed.feedback?.trim() || 'Evaluation completed.',
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(String).slice(0, 5) : [],
    weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses.map(String).slice(0, 5) : [],
    idealAnswer: parsed.idealAnswer?.trim() || '',
    tips: Array.isArray(parsed.tips) ? parsed.tips.map(String).slice(0, 5) : [],
    followUpPrompt: parsed.followUpPrompt?.trim() || '',
  }
}

export async function explainConceptWithHF(params: {
  topic: string
  category?: string
  level?: string
}): Promise<ConceptExplanationDTO> {
  const conceptPrompt = `Explain the technical interview concept "${params.topic}"${
    params.category ? ` in the context of ${params.category}` : ''
  } at a ${params.level || 'Intermediate'} software engineering level.

Return ONLY a JSON object matching:
{
  "title": "clean title",
  "summary": "1-2 sentence overview",
  "intuition": "clear mental model and how it works under the hood (3-5 sentences)",
  "keyConcepts": ["string", "string", "string"],
  "exampleTitle": "short title for practical snippet",
  "exampleCode": "concise realistic code or pseudocode (plain text)",
  "commonPitfalls": ["string", "string"],
  "interviewTakeaways": ["string", "string"]
}`

  const parsed = await callHuggingFaceChatJson<ConceptExplanationDTO>({
    systemPrompt:
      'You are a staff software engineer mentoring interview candidates. Output strictly valid JSON matching the requested keys.',
    userPrompt: conceptPrompt,
    temperature: 0.45,
  })

  return {
    title: parsed.title?.trim() || params.topic,
    summary: parsed.summary?.trim() || '',
    intuition: parsed.intuition?.trim() || '',
    keyConcepts: Array.isArray(parsed.keyConcepts) ? parsed.keyConcepts.map(String).slice(0, 6) : [],
    exampleTitle: parsed.exampleTitle?.trim() || 'Example',
    exampleCode: parsed.exampleCode?.trim() || '',
    commonPitfalls: Array.isArray(parsed.commonPitfalls)
      ? parsed.commonPitfalls.map(String).slice(0, 5)
      : [],
    interviewTakeaways: Array.isArray(parsed.interviewTakeaways)
      ? parsed.interviewTakeaways.map(String).slice(0, 5)
      : [],
  }
}

export function handleHuggingFaceError(res: ApiResponse, err: unknown): void {
  if (err instanceof MissingHfTokenError) {
    sendJson(res, 503, { error: err.message })
    return
  }

  const rawToken = (process.env.HF_TOKEN || '').trim()
  const rawMessage = err instanceof Error ? err.message : 'Unexpected AI service error.'
  const safeMessage = rawToken ? rawMessage.split(rawToken).join('[REDACTED]') : rawMessage
  const lower = safeMessage.toLowerCase()
  const errStatus =
    err instanceof HuggingFaceApiError
      ? err.status
      : typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : undefined
  const retryAfter = err instanceof HuggingFaceApiError ? err.retryAfterSeconds : undefined
  const activeModel = (process.env.HF_MODEL || DEFAULT_HF_MODEL).trim()

  console.error('[Hugging Face API Error]', {
    model: activeModel,
    status: Number.isFinite(errStatus) ? errStatus : 500,
    message: safeMessage.slice(0, 300),
  })

  if (errStatus === 401 || errStatus === 403 || lower.includes('unauthorized') || lower.includes('invalid token')) {
    sendJson(res, 503, {
      error:
        'Hugging Face token was rejected or lacks Inference Providers permission. Verify HF_TOKEN in server configuration.',
    })
    return
  }

  if (errStatus === 402 || lower.includes('credit') || lower.includes('payment')) {
    sendJson(res, 429, {
      error:
        'Hugging Face Inference Providers monthly credit or quota limit reached. Check your Hugging Face account usage.',
      retryAfterSeconds: 60,
    })
    return
  }

  if (errStatus === 429 || lower.includes('rate limit') || lower.includes('too many requests')) {
    const wait = retryAfter ?? 15
    sendJson(
      res,
      429,
      {
        error: `Hugging Face rate limit reached. Please wait ${wait}s and try again.`,
        retryAfterSeconds: wait,
      },
      { 'Retry-After': String(wait) },
    )
    return
  }

  if (errStatus === 404 || lower.includes('model_not_found') || lower.includes('does not exist')) {
    sendJson(res, 502, {
      error: `Configured Hugging Face model ("${activeModel}") is unavailable or not supported by Inference Providers. Check HF_MODEL.`,
    })
    return
  }

  if (errStatus === 503 || lower.includes('currently loading') || lower.includes('service unavailable')) {
    sendJson(res, 503, {
      error: 'Hugging Face model provider is temporarily busy or warming up. Please retry in a few seconds.',
    })
    return
  }

  if (errStatus === 400 || errStatus === 422) {
    sendJson(res, 400, {
      error: 'Hugging Face rejected the request payload. Please adjust your input and try again.',
    })
    return
  }

  if (
    lower.includes('fetch failed') ||
    lower.includes('timeout') ||
    lower.includes('aborted') ||
    lower.includes('econnrefused')
  ) {
    sendJson(res, 502, {
      error: 'Unable to reach Hugging Face Inference Providers over the network. Please try again.',
    })
    return
  }

  sendJson(res, 500, {
    error: 'AI request failed while communicating with Hugging Face. Please try again.',
  })
}
