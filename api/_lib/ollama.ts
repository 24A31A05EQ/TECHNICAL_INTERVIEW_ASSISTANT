import { sendJson } from './http.ts'
import type { ApiResponse } from './http.ts'

const DEFAULT_OLLAMA_BASE_URL = 'http://127.0.0.1:11434'
const DEFAULT_OLLAMA_MODEL = 'qwen2.5:3b'

export class OllamaApiError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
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

function getOllamaConfig(): { baseUrl: string; model: string } {
  const baseUrl = (process.env.OLLAMA_BASE_URL || DEFAULT_OLLAMA_BASE_URL)
    .trim()
    .replace(/\/+$/, '')
  const model = (process.env.OLLAMA_MODEL || DEFAULT_OLLAMA_MODEL).trim()
  return { baseUrl, model }
}

function extractJsonObject<T>(rawContent: string | null | undefined): T {
  if (!rawContent || !rawContent.trim()) {
    throw new Error('Ollama returned an empty response.')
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
    throw new Error('Ollama returned non-JSON content.')
  }
}

async function callOllamaChatJson<T>(params: {
  systemPrompt: string
  userPrompt: string
  temperature: number
  maxTokens?: number
}): Promise<T> {
  const { baseUrl, model } = getOllamaConfig()

  const response = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model,
      stream: false,
      format: 'json',
      keep_alive: '30m',
      options: {
        temperature: params.temperature,
        num_ctx: 2048,
        num_predict: params.maxTokens ?? 550,
      },
      messages: [
        { role: 'system', content: params.systemPrompt },
        { role: 'user', content: params.userPrompt },
      ],
    }),
    signal: AbortSignal.timeout(180_000),
  })

  const rawText = await response.text()
  if (!response.ok) {
    let errMsg = rawText
    try {
      const parsed = JSON.parse(rawText) as { error?: string }
      if (parsed.error) errMsg = parsed.error
    } catch {
      // Keep raw text
    }
    throw new OllamaApiError(response.status, errMsg || 'Ollama API error.')
  }

  const data = JSON.parse(rawText) as {
    message?: { content?: string }
    response?: string
    error?: string
  }
  if (data.error) {
    throw new OllamaApiError(502, data.error)
  }

  const content = data.message?.content ?? data.response
  return extractJsonObject<T>(content)
}

export async function generateInterviewQuestionsWithOllama(params: {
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

Generate 1 sharp follow-up interview question that probes deeper into the candidate's answer, edge cases, or complexity trade-offs.
Return a JSON object with exact shape:
{
  "questions": [
    {
      "prompt": "string",
      "focusArea": "string",
      "expectedTopics": ["string", "string"]
    }
  ]
}`
      : `Design a ${params.difficulty} level technical interview on "${params.category}".
Generate ${params.count} distinct interview questions (keep each prompt concise: 1-2 sentences, and 2-3 short expectedTopics).
Return JSON:
{"questions":[{"prompt":"string","focusArea":"string","expectedTopics":["string"]}]}`

  const parsed = await callOllamaChatJson<{
    questions?: { prompt?: string; focusArea?: string; expectedTopics?: unknown[] }[]
  }>({
    systemPrompt:
      'You are an expert technical interviewer. Output concise, valid JSON only.',
    userPrompt,
    temperature: 0.6,
    maxTokens: 480,
  })

  const items = Array.isArray(parsed.questions)
    ? parsed.questions.filter((q) => typeof q?.prompt === 'string' && q.prompt.trim().length > 0)
    : []

  if (items.length === 0) {
    throw new Error('Ollama did not return any interview questions.')
  }

  return items.slice(0, params.count).map((q, idx) => ({
    id: `ollama-${Date.now()}-${idx + 1}`,
    prompt: String(q.prompt).trim(),
    focusArea: String(q.focusArea || params.category).trim(),
    expectedTopics: Array.isArray(q.expectedTopics)
      ? q.expectedTopics.map(String).slice(0, 6)
      : [],
  }))
}

export async function evaluateAnswerWithOllama(params: {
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
Return a JSON object with exact shape:
{
  "score": 0-100 integer,
  "feedback": "2-3 sentence overall evaluation",
  "strengths": ["string", "string"],
  "weaknesses": ["string", "string"],
  "idealAnswer": "clear suggested answer",
  "tips": ["string", "string"],
  "followUpPrompt": "1 deeper follow-up question"
}`

  const parsed = await callOllamaChatJson<Partial<AnswerEvaluationDTO>>({
    systemPrompt:
      'You are an expert technical interview evaluator. Respond ONLY with a valid JSON object matching the requested keys.',
    userPrompt: evalPrompt,
    temperature: 0.3,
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

export async function explainConceptWithOllama(params: {
  topic: string
  category?: string
  level?: string
}): Promise<ConceptExplanationDTO> {
  const conceptPrompt = `Explain the technical interview concept "${params.topic}"${
    params.category ? ` in the context of ${params.category}` : ''
  } at a ${params.level || 'Intermediate'} software engineering level.

Return a JSON object with exact shape:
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

  const parsed = await callOllamaChatJson<Partial<ConceptExplanationDTO>>({
    systemPrompt:
      'You are a staff software engineer mentoring interview candidates. Respond ONLY with a valid JSON object matching the requested keys.',
    userPrompt: conceptPrompt,
    temperature: 0.4,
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

export function handleOllamaError(res: ApiResponse, err: unknown): void {
  const { baseUrl, model } = getOllamaConfig()
  const rawMessage = err instanceof Error ? err.message : 'Unexpected local AI service error.'
  const lower = rawMessage.toLowerCase()
  const errStatus =
    err instanceof OllamaApiError
      ? err.status
      : typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : undefined

  console.error('[Ollama API Error]', {
    baseUrl,
    model,
    status: Number.isFinite(errStatus) ? errStatus : 500,
    message: rawMessage.slice(0, 300),
  })

  if (
    lower.includes('econnrefused') ||
    lower.includes('fetch failed') ||
    lower.includes('enotfound')
  ) {
    sendJson(res, 503, {
      error: `Local Ollama server is unavailable at ${baseUrl}. Make sure Ollama is running and "${model}" is pulled (ollama run ${model}).`,
    })
    return
  }

  if (lower.includes('timeout') || lower.includes('aborted')) {
    sendJson(res, 504, {
      error: `Local Ollama model "${model}" timed out while generating a response. Please retry.`,
    })
    return
  }

  if (errStatus === 404 || lower.includes('not found')) {
    sendJson(res, 502, {
      error: `Ollama model "${model}" was not found locally. Run "ollama run ${model}" in your terminal and retry.`,
    })
    return
  }

  if (errStatus === 400 || errStatus === 422) {
    sendJson(res, 400, {
      error: 'Ollama rejected the request payload. Please adjust your input and try again.',
    })
    return
  }

  sendJson(res, 500, {
    error: `AI request failed while communicating with local Ollama (${model}). Please try again.`,
  })
}
