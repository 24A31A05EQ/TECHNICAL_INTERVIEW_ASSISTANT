import {
  buildQuestionBlueprint,
  getProgressiveDifficultyLabel,
  isNearDuplicatePrompt,
} from './interviewPlan.ts'
import type { QuestionFormatType, QuestionSlotSpec } from './interviewPlan.ts'
import { sendJson } from './http.ts'
import type { ApiResponse } from './http.ts'

const DEFAULT_BASE_URL = 'https://api.groq.com/openai/v1'
const DEFAULT_MODEL_BY_HOST: Record<string, string> = {
  'api.groq.com': 'llama-3.3-70b-versatile',
  'openrouter.ai': 'meta-llama/llama-3.3-70b-instruct',
  'generativelanguage.googleapis.com': 'gemini-2.5-flash',
  'router.huggingface.co': 'Qwen/Qwen2.5-72B-Instruct',
  'api.openai.com': 'gpt-4o-mini',
}

export class MissingCloudAiConfigError extends Error {
  constructor() {
    super(
      'Cloud AI API key is not configured on the server. Set AI_API_KEY (along with AI_BASE_URL and AI_MODEL if needed) in .env locally or Vercel Environment Variables.',
    )
  }
}

export class CloudAiApiError extends Error {
  status: number
  retryAfterSeconds?: number

  constructor(status: number, message: string, retryAfterSeconds?: number) {
    super(message)
    this.status = status
    this.retryAfterSeconds = retryAfterSeconds
  }
}

export interface MatchingPairDTO {
  id: string
  prompt: string
  match: string
}

export interface GeneratedQuestionDTO {
  id: string
  prompt: string
  focusArea: string
  expectedTopics: string[]
  questionType: QuestionFormatType
  questionDifficulty: string
  options?: string[]
  correctOptionIndex?: number
  matchingPairs?: MatchingPairDTO[]
  codeSnippet?: string
  constraints?: string[]
  tableSchema?: string
  evaluationRubric?: string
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

export type CertQuestionFormatType =
  | 'mcq'
  | 'multi_select'
  | 'descriptive'
  | 'programming'
  | 'matching'
  | 'scenario'
  | 'sql'
  | 'troubleshooting'

export interface CertDomainSpec {
  name: string
  weightPercent: number
  topics: string[]
}

export interface CertExamQuestionDTO {
  id: string
  domain: string
  questionType: CertQuestionFormatType
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  prompt: string
  explanation: string
  options?: string[]
  correctOptionIndex?: number
  correctOptionIndices?: number[]
  matchingPairs?: MatchingPairDTO[]
  codeSnippet?: string
  tableSchema?: string
  constraints?: string[]
  idealAnswer?: string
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

interface CloudAiConfig {
  apiKey: string
  baseUrl: string
  model: string
}

function isPlaceholderValue(value: string): boolean {
  const lower = value.toLowerCase()
  return (
    !value ||
    lower.includes('your_') ||
    lower.includes('placeholder') ||
    lower.includes('replace_me') ||
    lower === 'changeme'
  )
}

function inferBaseUrlFromKey(apiKey: string): string {
  if (apiKey.startsWith('gsk_')) return 'https://api.groq.com/openai/v1'
  if (apiKey.startsWith('sk-or-')) return 'https://openrouter.ai/api/v1'
  if (apiKey.startsWith('AIza')) return 'https://generativelanguage.googleapis.com/v1beta/openai'
  if (apiKey.startsWith('hf_')) return 'https://router.huggingface.co/v1'
  if (apiKey.startsWith('sk-')) return 'https://api.openai.com/v1'
  return DEFAULT_BASE_URL
}

function defaultModelForBaseUrl(baseUrl: string): string {
  try {
    const host = new URL(baseUrl).hostname
    for (const [knownHost, defaultModel] of Object.entries(DEFAULT_MODEL_BY_HOST)) {
      if (host === knownHost || host.endsWith(`.${knownHost}`)) {
        return defaultModel
      }
    }
  } catch {
    // Fallback below
  }
  return 'llama-3.3-70b-versatile'
}

function normalizeChatCompletionsUrl(baseUrl: string): string {
  const trimmed = baseUrl.trim().replace(/\/+$/, '')
  if (trimmed.endsWith('/chat/completions')) {
    return trimmed
  }
  return `${trimmed}/chat/completions`
}

function getCloudAiConfig(): CloudAiConfig {
  const explicitKey = (process.env.AI_API_KEY || '').trim()
  const explicitBaseUrl = (process.env.AI_BASE_URL || '').trim()
  const explicitModel = (process.env.AI_MODEL || '').trim()

  if (!isPlaceholderValue(explicitKey)) {
    const baseUrl = explicitBaseUrl || inferBaseUrlFromKey(explicitKey)
    const model = explicitModel || defaultModelForBaseUrl(baseUrl)
    return { apiKey: explicitKey, baseUrl, model }
  }

  const fallbacks: { envVar: string; defaultBaseUrl: string; modelEnvVar?: string }[] = [
    { envVar: 'GROQ_API_KEY', defaultBaseUrl: 'https://api.groq.com/openai/v1' },
    { envVar: 'OPENROUTER_API_KEY', defaultBaseUrl: 'https://openrouter.ai/api/v1' },
    { envVar: 'OPENAI_API_KEY', defaultBaseUrl: 'https://api.openai.com/v1' },
    {
      envVar: 'GEMINI_API_KEY',
      defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta/openai',
      modelEnvVar: 'GEMINI_MODEL',
    },
    {
      envVar: 'HF_TOKEN',
      defaultBaseUrl: 'https://router.huggingface.co/v1',
      modelEnvVar: 'HF_MODEL',
    },
  ]

  for (const candidate of fallbacks) {
    const key = (process.env[candidate.envVar] || '').trim()
    if (!isPlaceholderValue(key)) {
      const baseUrl = explicitBaseUrl || candidate.defaultBaseUrl
      const candidateModel = candidate.modelEnvVar
        ? (process.env[candidate.modelEnvVar] || '').trim()
        : ''
      const model = explicitModel || candidateModel || defaultModelForBaseUrl(baseUrl)
      return { apiKey: key, baseUrl, model }
    }
  }

  throw new MissingCloudAiConfigError()
}

function getConfiguredSecretsForRedaction(): string[] {
  const vars = [
    'AI_API_KEY',
    'GROQ_API_KEY',
    'OPENROUTER_API_KEY',
    'OPENAI_API_KEY',
    'GEMINI_API_KEY',
    'HF_TOKEN',
  ]
  return vars.map((name) => (process.env[name] || '').trim()).filter((v) => v.length >= 6)
}

function extractJsonObject<T>(rawContent: string | null | undefined): T {
  if (!rawContent || !rawContent.trim()) {
    throw new Error('Cloud AI provider returned an empty response.')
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
    throw new Error('Cloud AI provider returned non-JSON content.')
  }
}

async function callCloudChatJson<T>(params: {
  systemPrompt: string
  userPrompt: string
  temperature: number
  maxTokens?: number
}): Promise<T> {
  const { apiKey, baseUrl, model } = getCloudAiConfig()
  const endpointUrl = normalizeChatCompletionsUrl(baseUrl)

  const sendRequest = async (useResponseFormat: boolean) => {
    const payload: Record<string, unknown> = {
      model,
      temperature: params.temperature,
      max_tokens: params.maxTokens ?? 1400,
      messages: [
        { role: 'system', content: params.systemPrompt },
        { role: 'user', content: params.userPrompt },
      ],
    }
    if (useResponseFormat) {
      payload.response_format = { type: 'json_object' }
    }

    const response = await fetch(endpointUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(45_000),
    })

    const text = await response.text()
    return { response, text }
  }

  let { response, text } = await sendRequest(true)

  // Retry without response_format if the configured model/provider rejects JSON mode
  if (
    !response.ok &&
    (response.status === 400 || response.status === 422) &&
    (text.toLowerCase().includes('response_format') || text.toLowerCase().includes('json_object'))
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
    throw new CloudAiApiError(response.status, parsedErr || 'Cloud AI API error.', retrySeconds)
  }

  const data = JSON.parse(text) as {
    choices?: { message?: { content?: string | null } }[]
  }
  const content = data.choices?.[0]?.message?.content
  return extractJsonObject<T>(content)
}

interface RawGeneratedQuestion {
  prompt?: unknown
  focusArea?: unknown
  expectedTopics?: unknown
  questionType?: unknown
  questionDifficulty?: unknown
  options?: unknown
  correctOptionIndex?: unknown
  matchingPairs?: unknown
  codeSnippet?: unknown
  constraints?: unknown
  tableSchema?: unknown
  evaluationRubric?: unknown
}

const VALID_QUESTION_TYPES = new Set<QuestionFormatType>([
  'mcq',
  'descriptive',
  'coding',
  'matching',
  'scenario',
  'debugging',
  'sql',
])

function normalizeGeneratedQuestion(
  raw: RawGeneratedQuestion,
  slot: QuestionSlotSpec,
  category: string,
  uniqueIndex: number,
): GeneratedQuestionDTO | null {
  const prompt = typeof raw.prompt === 'string' ? raw.prompt.trim() : ''
  if (prompt.length < 10) return null

  const rawType = typeof raw.questionType === 'string' ? raw.questionType.trim().toLowerCase() : ''
  let questionType: QuestionFormatType = VALID_QUESTION_TYPES.has(rawType as QuestionFormatType)
    ? (rawType as QuestionFormatType)
    : slot.questionType

  let options: string[] | undefined
  let correctOptionIndex: number | undefined
  if (questionType === 'mcq') {
    const cleaned = Array.isArray(raw.options)
      ? Array.from(new Set(raw.options.map((o) => String(o ?? '').trim()).filter(Boolean)))
      : []
    if (cleaned.length >= 2) {
      options = cleaned.slice(0, 4)
      const rawIdx =
        typeof raw.correctOptionIndex === 'number'
          ? Math.round(raw.correctOptionIndex)
          : Number.parseInt(String(raw.correctOptionIndex ?? '0'), 10)
      correctOptionIndex =
        Number.isFinite(rawIdx) && rawIdx >= 0 && rawIdx < options.length ? rawIdx : 0
    } else {
      questionType = 'descriptive'
    }
  }

  let matchingPairs: MatchingPairDTO[] | undefined
  if (questionType === 'matching') {
    const rawPairs = Array.isArray(raw.matchingPairs) ? raw.matchingPairs : []
    const cleanedPairs: MatchingPairDTO[] = []
    for (let i = 0; i < rawPairs.length && cleanedPairs.length < 5; i++) {
      const p = rawPairs[i] as { prompt?: unknown; match?: unknown; left?: unknown; right?: unknown }
      const leftText = String(p?.prompt ?? p?.left ?? '').trim()
      const rightText = String(p?.match ?? p?.right ?? '').trim()
      if (leftText && rightText) {
        cleanedPairs.push({ id: `pair-${i + 1}`, prompt: leftText, match: rightText })
      }
    }
    if (cleanedPairs.length >= 2) {
      matchingPairs = cleanedPairs
    } else {
      questionType = 'descriptive'
    }
  }

  const codeSnippet =
    typeof raw.codeSnippet === 'string' && raw.codeSnippet.trim()
      ? raw.codeSnippet.trim()
      : undefined
  const tableSchema =
    typeof raw.tableSchema === 'string' && raw.tableSchema.trim()
      ? raw.tableSchema.trim()
      : undefined
  const constraints = Array.isArray(raw.constraints)
    ? raw.constraints.map((c) => String(c ?? '').trim()).filter(Boolean).slice(0, 5)
    : undefined
  const evaluationRubric =
    typeof raw.evaluationRubric === 'string' && raw.evaluationRubric.trim()
      ? raw.evaluationRubric.trim().slice(0, 600)
      : undefined

  return {
    id: `q-${Date.now()}-${uniqueIndex}`,
    prompt,
    focusArea: String(raw.focusArea || category).trim(),
    expectedTopics: Array.isArray(raw.expectedTopics)
      ? raw.expectedTopics.map((t) => String(t ?? '').trim()).filter(Boolean).slice(0, 6)
      : [],
    questionType,
    questionDifficulty: slot.questionDifficulty,
    ...(options ? { options, correctOptionIndex } : {}),
    ...(matchingPairs ? { matchingPairs } : {}),
    ...(codeSnippet ? { codeSnippet } : {}),
    ...(constraints && constraints.length > 0 ? { constraints } : {}),
    ...(tableSchema ? { tableSchema } : {}),
    ...(evaluationRubric ? { evaluationRubric } : {}),
  }
}

async function generateSlotBatch(params: {
  category: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  slots: QuestionSlotSpec[]
  avoidPrompts: string[]
}): Promise<GeneratedQuestionDTO[]> {
  const slotLines = params.slots
    .map(
      (s) =>
        `- Item #${s.slotNumber} (of ${s.totalCount}): questionType="${s.questionType}", questionDifficulty="${s.questionDifficulty}"`,
    )
    .join('\n')

  const avoidSection =
    params.avoidPrompts.length > 0
      ? `\nDo NOT repeat or closely paraphrase any of these already-generated questions:\n${params.avoidPrompts
          .slice(-25)
          .map((p) => `- ${p.slice(0, 120)}`)
          .join('\n')}\n`
      : ''

  const userPrompt = `You are a senior technical interviewer designing an interactive "${params.category}" interview at overall "${params.difficulty}" difficulty.
Generate EXACTLY ${params.slots.length} distinct, subject-relevant questions matching these exact slots in order (progressive difficulty from earlier to later items):
${slotLines}
${avoidSection}
Format rules per questionType:
- "mcq": Provide 4 plausible, non-trivial "options" strings with exactly 1 correct answer at "correctOptionIndex" (0-3) and a brief "evaluationRubric" explaining why.
- "matching": Provide 3 to 4 clearly defined "matchingPairs": [{"prompt":"left term","match":"right definition/behavior"}].
- "coding": Clear problem statement + "constraints" array (inputs, bounds, target complexity) + optional "codeSnippet" starter signature + "evaluationRubric".
- "debugging": Provide buggy code in "codeSnippet" + ask candidate to identify the bug & fix it + "evaluationRubric".
- "sql": Provide relevant "tableSchema" (CREATE TABLE or table columns) + SQL query exercise in "prompt" + "evaluationRubric".
- "scenario" or "descriptive": Realistic engineering question + concise "evaluationRubric".

Return ONLY valid JSON:
{
  "questions": [
    {
      "questionType": "mcq|descriptive|coding|matching|scenario|debugging|sql",
      "questionDifficulty": "string",
      "prompt": "string",
      "focusArea": "string",
      "expectedTopics": ["string", "string"],
      "options": ["string", "string", "string", "string"],
      "correctOptionIndex": 0,
      "matchingPairs": [{"prompt": "string", "match": "string"}],
      "codeSnippet": "string",
      "constraints": ["string"],
      "tableSchema": "string",
      "evaluationRubric": "string"
    }
  ]
}
Omit fields irrelevant to a questionType (e.g. omit "options" for descriptive/coding).`

  const parsed = await callCloudChatJson<{ questions?: RawGeneratedQuestion[] }>({
    systemPrompt:
      'You are an expert technical interviewer. Output strictly valid JSON with exact slot count, progressive difficulty, varied formats, and zero duplicate questions.',
    userPrompt,
    temperature: 0.65,
    maxTokens: Math.min(4096, Math.max(1400, params.slots.length * 420)),
  })

  const rawItems = Array.isArray(parsed.questions) ? parsed.questions : []
  const accepted: GeneratedQuestionDTO[] = []
  const seenLocal = [...params.avoidPrompts]

  for (let i = 0; i < rawItems.length && accepted.length < params.slots.length; i++) {
    const slot = params.slots[accepted.length]
    const normalized = normalizeGeneratedQuestion(rawItems[i], slot, params.category, slot.slotNumber)
    if (!normalized) continue
    if (isNearDuplicatePrompt(normalized.prompt, seenLocal)) continue
    seenLocal.push(normalized.prompt)
    accepted.push(normalized)
  }

  return accepted
}

export async function generateInterviewQuestionsWithCloudAi(params: {
  category: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  count: number
  mode: 'initial' | 'followup'
  previousPrompt?: string
  previousAnswer?: string
  startIndex?: number
  totalCount?: number
  existingPrompts?: string[]
}): Promise<GeneratedQuestionDTO[]> {
  if (params.mode === 'followup') {
    const followSlot: QuestionSlotSpec = {
      slotNumber: 1,
      totalCount: 1,
      questionType: 'scenario',
      questionDifficulty: getProgressiveDifficultyLabel(params.difficulty, 2, 3),
    }
    const userPrompt = `You are a senior technical interviewer conducting a ${params.difficulty} level interview on "${params.category}".
Previous question: ${params.previousPrompt ?? ''}
Candidate's answer: ${params.previousAnswer ?? ''}

Generate 1 sharp, realistic follow-up interview question that probes deeper into the candidate's answer, checks an edge case, or tests architectural/complexity trade-offs.
Return ONLY a JSON object matching:
{
  "questions": [
    {
      "questionType": "scenario",
      "prompt": "string",
      "focusArea": "string",
      "expectedTopics": ["string", "string"],
      "evaluationRubric": "string"
    }
  ]
}`

    const parsed = await callCloudChatJson<{ questions?: RawGeneratedQuestion[] }>({
      systemPrompt:
        'You are an expert technical interviewer. Output strictly valid JSON with no markdown commentary outside the JSON object.',
      userPrompt,
      temperature: 0.65,
      maxTokens: 900,
    })

    const rawFirst = Array.isArray(parsed.questions) ? parsed.questions[0] : undefined
    const normalized = rawFirst
      ? normalizeGeneratedQuestion(rawFirst, followSlot, params.category, 1)
      : null
    if (!normalized) {
      throw new Error('Cloud AI provider did not return a follow-up interview question.')
    }
    return [normalized]
  }

  const startIndex = Math.max(0, Math.round(params.startIndex ?? 0))
  const totalCount = Math.max(params.count, Math.round(params.totalCount ?? params.count))
  const blueprint = buildQuestionBlueprint({
    category: params.category,
    difficulty: params.difficulty,
    startIndex,
    batchCount: params.count,
    totalCount,
  })

  const collected: GeneratedQuestionDTO[] = []
  const avoidPrompts = [...(params.existingPrompts ?? [])]
  const CHUNK_SIZE = 6

  for (let offset = 0; offset < blueprint.length; offset += CHUNK_SIZE) {
    let remainingSlots = blueprint.slice(offset, offset + CHUNK_SIZE)
    for (let attempt = 0; attempt < 3 && remainingSlots.length > 0; attempt++) {
      const batch = await generateSlotBatch({
        category: params.category,
        difficulty: params.difficulty,
        slots: remainingSlots,
        avoidPrompts,
      })
      for (const q of batch) {
        collected.push(q)
        avoidPrompts.push(q.prompt)
      }
      remainingSlots = remainingSlots.slice(batch.length)
    }
  }

  if (collected.length === 0) {
    throw new Error('Cloud AI provider did not return any interview questions.')
  }
  return collected.slice(0, params.count)
}

export async function evaluateAnswerWithCloudAi(params: {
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
}): Promise<AnswerEvaluationDTO> {
  const isMcqChecked =
    params.questionType === 'mcq' &&
    typeof params.selectedOptionIndex === 'number' &&
    typeof params.correctOptionIndex === 'number' &&
    Array.isArray(params.options) &&
    params.options.length > 0

  const mcqGroundTruth = isMcqChecked
    ? `\nMCQ Verification:
Selected option (${params.selectedOptionIndex}): "${params.options?.[params.selectedOptionIndex ?? 0] ?? ''}"
Correct option (${params.correctOptionIndex}): "${params.options?.[params.correctOptionIndex ?? 0] ?? ''}"
Candidate picked correct option: ${params.selectedOptionIndex === params.correctOptionIndex ? 'YES' : 'NO'}.`
    : ''

  const formatNote = params.questionType
    ? `Question Format: ${params.questionType.toUpperCase()}${params.questionDifficulty ? ` (${params.questionDifficulty})` : ''}`
    : ''

  const rubricNote = params.expectedAnswerHint
    ? `\nReference Answer / Rubric: ${params.expectedAnswerHint}`
    : ''

  const evalPrompt = `You are a strict yet constructive senior technical interviewer evaluating a ${params.difficulty} level answer in "${params.category}".
${formatNote}

Question:
${params.prompt}
${rubricNote}
${mcqGroundTruth}

Candidate Answer:
${params.answer}

Evaluate fairly based on the question type (for coding check correctness & complexity; for SQL check clauses/joins/null handling; for debugging check bug root cause & fix; for matching check pair accuracy; for MCQ honor the verified selection correctness plus any explanation).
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

  const parsed = await callCloudChatJson<Partial<AnswerEvaluationDTO>>({
    systemPrompt:
      'You are an expert technical interview evaluator. Output strictly valid JSON matching the requested keys.',
    userPrompt: evalPrompt,
    temperature: 0.35,
    maxTokens: 1200,
  })

  let boundedScore = Math.max(0, Math.min(100, Math.round(Number(parsed.score) || 0)))
  if (isMcqChecked) {
    if (params.selectedOptionIndex === params.correctOptionIndex) {
      boundedScore = Math.max(85, boundedScore)
    } else {
      boundedScore = Math.min(30, boundedScore)
    }
  }

  return {
    score: boundedScore,
    feedback: typeof parsed.feedback === 'string' && parsed.feedback.trim()
      ? parsed.feedback.trim()
      : 'Evaluation completed.',
    strengths: Array.isArray(parsed.strengths) ? parsed.strengths.map(String).slice(0, 5) : [],
    weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses.map(String).slice(0, 5) : [],
    idealAnswer: typeof parsed.idealAnswer === 'string' ? parsed.idealAnswer.trim() : '',
    tips: Array.isArray(parsed.tips) ? parsed.tips.map(String).slice(0, 5) : [],
    followUpPrompt: typeof parsed.followUpPrompt === 'string' ? parsed.followUpPrompt.trim() : '',
  }
}

export async function explainConceptWithCloudAi(params: {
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

  const parsed = await callCloudChatJson<Partial<ConceptExplanationDTO>>({
    systemPrompt:
      'You are a staff software engineer mentoring interview candidates. Output strictly valid JSON matching the requested keys.',
    userPrompt: conceptPrompt,
    temperature: 0.45,
    maxTokens: 1400,
  })

  return {
    title: typeof parsed.title === 'string' && parsed.title.trim() ? parsed.title.trim() : params.topic,
    summary: typeof parsed.summary === 'string' ? parsed.summary.trim() : '',
    intuition: typeof parsed.intuition === 'string' ? parsed.intuition.trim() : '',
    keyConcepts: Array.isArray(parsed.keyConcepts) ? parsed.keyConcepts.map(String).slice(0, 6) : [],
    exampleTitle:
      typeof parsed.exampleTitle === 'string' && parsed.exampleTitle.trim()
        ? parsed.exampleTitle.trim()
        : 'Example',
    exampleCode: typeof parsed.exampleCode === 'string' ? parsed.exampleCode.trim() : '',
    commonPitfalls: Array.isArray(parsed.commonPitfalls)
      ? parsed.commonPitfalls.map(String).slice(0, 5)
      : [],
    interviewTakeaways: Array.isArray(parsed.interviewTakeaways)
      ? parsed.interviewTakeaways.map(String).slice(0, 5)
      : [],
  }
}

export function handleCloudAiError(res: ApiResponse, err: unknown): void {
  if (err instanceof MissingCloudAiConfigError) {
    sendJson(res, 503, { error: err.message })
    return
  }

  let safeMessage = err instanceof Error ? err.message : 'Unexpected Cloud AI service error.'
  for (const secret of getConfiguredSecretsForRedaction()) {
    safeMessage = safeMessage.split(secret).join('[REDACTED]')
  }

  const lower = safeMessage.toLowerCase()
  const errStatus =
    err instanceof CloudAiApiError
      ? err.status
      : typeof err === 'object' && err !== null && 'status' in err
        ? Number((err as { status?: unknown }).status)
        : undefined
  const retryAfter = err instanceof CloudAiApiError ? err.retryAfterSeconds : undefined

  let activeModel = process.env.AI_MODEL || 'default'
  try {
    activeModel = getCloudAiConfig().model
  } catch {
    // Ignore when config is missing
  }

  console.error('[Cloud AI API Error]', {
    model: activeModel,
    status: Number.isFinite(errStatus) ? errStatus : 500,
    message: safeMessage.slice(0, 300),
  })

  if (
    errStatus === 401 ||
    errStatus === 403 ||
    lower.includes('unauthorized') ||
    lower.includes('invalid api key') ||
    lower.includes('incorrect api key') ||
    lower.includes('invalid token')
  ) {
    sendJson(res, 503, {
      error:
        'Cloud AI API key was rejected or lacks access. Verify AI_API_KEY (and AI_BASE_URL / AI_MODEL) in server configuration.',
    })
    return
  }

  if (errStatus === 402 || lower.includes('credit') || lower.includes('billing') || lower.includes('payment')) {
    sendJson(res, 429, {
      error:
        'Cloud AI provider credit or billing quota limit reached. Check your provider account quota or switch AI_API_KEY.',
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
        error: `Cloud AI rate limit reached. Please wait ${wait}s and try again.`,
        retryAfterSeconds: wait,
      },
      { 'Retry-After': String(wait) },
    )
    return
  }

  if (errStatus === 404 || lower.includes('model_not_found') || lower.includes('does not exist')) {
    sendJson(res, 502, {
      error: `Configured Cloud AI model ("${activeModel}") was not found or is unsupported by the provider. Check AI_MODEL and AI_BASE_URL.`,
    })
    return
  }

  if (errStatus === 503 || lower.includes('currently loading') || lower.includes('service unavailable')) {
    sendJson(res, 503, {
      error: 'Cloud AI provider is temporarily busy or unavailable. Please retry in a few seconds.',
    })
    return
  }

  if (errStatus === 400 || errStatus === 422) {
    sendJson(res, 400, {
      error: 'Cloud AI provider rejected the request payload. Please adjust your input and try again.',
    })
    return
  }

  if (lower.includes('timeout') || lower.includes('aborted')) {
    sendJson(res, 504, {
      error: 'Cloud AI request timed out while waiting for a response. Please try again.',
    })
    return
  }

  if (lower.includes('fetch failed') || lower.includes('econnrefused') || lower.includes('enotfound')) {
    sendJson(res, 502, {
      error: 'Unable to reach the configured Cloud AI endpoint. Verify AI_BASE_URL and network connectivity.',
    })
    return
  }

  sendJson(res, 500, {
    error: 'AI request failed while communicating with the Cloud AI provider. Please try again.',
  })
}

const VALID_CERT_FORMATS = new Set<CertQuestionFormatType>([
  'mcq',
  'multi_select',
  'descriptive',
  'programming',
  'matching',
  'scenario',
  'sql',
  'troubleshooting',
])

interface RawCertQuestion {
  domain?: unknown
  questionType?: unknown
  difficulty?: unknown
  prompt?: unknown
  explanation?: unknown
  options?: unknown
  correctOptionIndex?: unknown
  correctOptionIndices?: unknown
  matchingPairs?: unknown
  codeSnippet?: unknown
  tableSchema?: unknown
  constraints?: unknown
  idealAnswer?: unknown
}

function normalizeCertQuestion(
  raw: RawCertQuestion,
  targetDomain: string,
  targetFormat: CertQuestionFormatType,
  fallbackDiff: 'Beginner' | 'Intermediate' | 'Advanced',
  seqNumber: number,
): CertExamQuestionDTO | null {
  const prompt = typeof raw.prompt === 'string' ? raw.prompt.trim() : ''
  if (prompt.length < 12) return null

  const rawFormat = typeof raw.questionType === 'string' ? raw.questionType.trim().toLowerCase() : ''
  let questionType: CertQuestionFormatType = VALID_CERT_FORMATS.has(
    rawFormat as CertQuestionFormatType,
  )
    ? (rawFormat as CertQuestionFormatType)
    : targetFormat

  let options: string[] | undefined
  let correctOptionIndex: number | undefined
  let correctOptionIndices: number[] | undefined

  if (questionType === 'mcq' || questionType === 'multi_select') {
    const cleanedOpts = Array.isArray(raw.options)
      ? Array.from(new Set(raw.options.map((o) => String(o ?? '').trim()).filter(Boolean)))
      : []

    if (cleanedOpts.length >= 2) {
      options = cleanedOpts.slice(0, 5)
      if (questionType === 'multi_select') {
        const rawIndices = Array.isArray(raw.correctOptionIndices)
          ? raw.correctOptionIndices
              .map((v) => Math.round(Number(v)))
              .filter((n) => Number.isFinite(n) && n >= 0 && n < options!.length)
          : []
        const uniqueIndices = Array.from(new Set(rawIndices))
        if (uniqueIndices.length >= 2) {
          correctOptionIndices = uniqueIndices.sort((a, b) => a - b)
        } else {
          // Downgrade to single MCQ cleanly if model produced only 1 correct choice
          questionType = 'mcq'
          correctOptionIndex = uniqueIndices[0] ?? 0
        }
      }
      if (questionType === 'mcq') {
        options = options.slice(0, 4)
        const idxVal = Math.round(Number(raw.correctOptionIndex ?? 0))
        correctOptionIndex =
          Number.isFinite(idxVal) && idxVal >= 0 && idxVal < options.length ? idxVal : 0
      }
    } else {
      questionType = 'descriptive'
    }
  }

  let matchingPairs: MatchingPairDTO[] | undefined
  if (questionType === 'matching') {
    const rawPairs = Array.isArray(raw.matchingPairs) ? raw.matchingPairs : []
    const cleanedPairs: MatchingPairDTO[] = []
    for (let i = 0; i < rawPairs.length && cleanedPairs.length < 4; i++) {
      const p = rawPairs[i] as { prompt?: unknown; match?: unknown; left?: unknown; right?: unknown }
      const left = String(p?.prompt ?? p?.left ?? '').trim()
      const right = String(p?.match ?? p?.right ?? '').trim()
      if (left && right) {
        cleanedPairs.push({ id: `cert-pair-${seqNumber}-${i + 1}`, prompt: left, match: right })
      }
    }
    if (cleanedPairs.length >= 2) {
      matchingPairs = cleanedPairs
    } else {
      questionType = 'descriptive'
    }
  }

  const rawDiff = typeof raw.difficulty === 'string' ? raw.difficulty.trim() : ''
  const difficulty: 'Beginner' | 'Intermediate' | 'Advanced' =
    rawDiff === 'Beginner' || rawDiff === 'Intermediate' || rawDiff === 'Advanced'
      ? rawDiff
      : fallbackDiff

  const explanation =
    typeof raw.explanation === 'string' && raw.explanation.trim()
      ? raw.explanation.trim()
      : 'Review the core certification domain objective for this topic.'
  const idealAnswer =
    typeof raw.idealAnswer === 'string' && raw.idealAnswer.trim() ? raw.idealAnswer.trim() : undefined
  const codeSnippet =
    typeof raw.codeSnippet === 'string' && raw.codeSnippet.trim() ? raw.codeSnippet.trim() : undefined
  const tableSchema =
    typeof raw.tableSchema === 'string' && raw.tableSchema.trim() ? raw.tableSchema.trim() : undefined
  const constraints = Array.isArray(raw.constraints)
    ? raw.constraints.map((c) => String(c ?? '').trim()).filter(Boolean).slice(0, 4)
    : undefined

  return {
    id: `cq-${Date.now()}-${seqNumber}`,
    domain: typeof raw.domain === 'string' && raw.domain.trim() ? raw.domain.trim() : targetDomain,
    questionType,
    difficulty,
    prompt,
    explanation,
    ...(options ? { options } : {}),
    ...(correctOptionIndex !== undefined ? { correctOptionIndex } : {}),
    ...(correctOptionIndices ? { correctOptionIndices } : {}),
    ...(matchingPairs ? { matchingPairs } : {}),
    ...(codeSnippet ? { codeSnippet } : {}),
    ...(tableSchema ? { tableSchema } : {}),
    ...(constraints && constraints.length > 0 ? { constraints } : {}),
    ...(idealAnswer ? { idealAnswer } : {}),
  }
}

export function buildCertificationExamBlueprint(params: {
  domains: CertDomainSpec[]
  allowedFormats: CertQuestionFormatType[]
  count: number
  startIndex?: number
  totalCount?: number
}): { slotNumber: number; domain: CertDomainSpec; format: CertQuestionFormatType }[] {
  const safeDomains =
    params.domains.length > 0
      ? params.domains
      : [{ name: 'Core Concepts', weightPercent: 100, topics: ['Fundamentals'] }]
  const safeFormats: CertQuestionFormatType[] =
    params.allowedFormats.length > 0 ? params.allowedFormats : ['mcq', 'scenario', 'descriptive']

  const totalCount = Math.max(params.count, params.totalCount ?? params.count)
  const startIndex = Math.max(0, params.startIndex ?? 0)

  // Build weighted domain cycle across totalCount slots
  const weightedDomains: CertDomainSpec[] = []
  for (const dom of safeDomains) {
    const share = Math.max(1, Math.round((dom.weightPercent / 100) * totalCount))
    for (let i = 0; i < share; i++) weightedDomains.push(dom)
  }

  const slots: { slotNumber: number; domain: CertDomainSpec; format: CertQuestionFormatType }[] = []
  for (let i = 0; i < params.count; i++) {
    const globalIdx = startIndex + i
    const domain = weightedDomains[globalIdx % weightedDomains.length]
    const format = safeFormats[globalIdx % safeFormats.length]
    slots.push({ slotNumber: globalIdx + 1, domain, format })
  }
  return slots
}

export async function generateCertificationExamWithCloudAi(params: {
  trackName: string
  category: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  count: number
  domains: CertDomainSpec[]
  allowedFormats: CertQuestionFormatType[]
  startIndex?: number
  totalCount?: number
  existingPrompts?: string[]
}): Promise<CertExamQuestionDTO[]> {
  const blueprint = buildCertificationExamBlueprint({
    domains: params.domains,
    allowedFormats: params.allowedFormats,
    count: params.count,
    startIndex: params.startIndex,
    totalCount: params.totalCount,
  })

  const collected: CertExamQuestionDTO[] = []
  const avoidPrompts = [...(params.existingPrompts ?? [])]
  const CHUNK_SIZE = 6

  for (let offset = 0; offset < blueprint.length; offset += CHUNK_SIZE) {
    let remaining = blueprint.slice(offset, offset + CHUNK_SIZE)
    for (let attempt = 0; attempt < 3 && remaining.length > 0; attempt++) {
      const slotLines = remaining
        .map(
          (s) =>
            `- Item #${s.slotNumber}: domain="${s.domain.name}" (topics: ${s.domain.topics.join(', ')}), questionType="${s.format}"`,
        )
        .join('\n')

      const avoidNote =
        avoidPrompts.length > 0
          ? `\nDo NOT repeat or closely paraphrase any of these already generated prompts:\n${avoidPrompts
              .slice(-25)
              .map((p) => `- ${p.slice(0, 120)}`)
              .join('\n')}\n`
          : ''

      const userPrompt = `You are authoring original certification practice mock-exam questions inspired by "${params.trackName}" (${params.category}) domain objectives at "${params.difficulty}" level.
Do NOT claim these are official exam bank questions. Generate original, accurate practice items covering these exact ${remaining.length} slot(s):
${slotLines}
${avoidNote}
Rules by questionType:
- "mcq": 4 plausible, realistic options + 1 "correctOptionIndex" (0-3) + concise "explanation".
- "multi_select": Prompt must state "(Select TWO)" or "(Select all that apply)" with 4-5 options and "correctOptionIndices" (2+ indices) + "explanation".
- "matching": 3-4 "matchingPairs": [{"prompt":"left term","match":"right description"}] + "explanation".
- "programming": Coding prompt + "constraints" array + optional "codeSnippet" starter + "idealAnswer" + "explanation".
- "sql": Provide "tableSchema" + SQL query task + "idealAnswer" + "explanation".
- "scenario" or "troubleshooting" or "descriptive": Practical domain scenario/troubleshooting/conceptual question (prefer MCQ with 4 options OR open-ended with "idealAnswer" — if open-ended, omit "options") + "explanation".

Return ONLY valid JSON:
{
  "questions": [
    {
      "domain": "string",
      "questionType": "mcq|multi_select|descriptive|programming|matching|scenario|sql|troubleshooting",
      "difficulty": "Beginner|Intermediate|Advanced",
      "prompt": "string",
      "options": ["string"],
      "correctOptionIndex": 0,
      "correctOptionIndices": [0, 2],
      "matchingPairs": [{"prompt": "string", "match": "string"}],
      "codeSnippet": "string",
      "tableSchema": "string",
      "constraints": ["string"],
      "idealAnswer": "string",
      "explanation": "clear explanation of why the correct answer works"
    }
  ]
}`

      const parsed = await callCloudChatJson<{ questions?: RawCertQuestion[] }>({
        systemPrompt:
          'You are an expert technical certification trainer. Output strictly valid JSON with exact slot count, zero duplicates, accurate technical facts, and meaningful explanations.',
        userPrompt,
        temperature: 0.6,
        maxTokens: Math.min(4096, Math.max(1600, remaining.length * 460)),
      })

      const rawList = Array.isArray(parsed.questions) ? parsed.questions : []
      let acceptedInPass = 0
      for (let i = 0; i < rawList.length && acceptedInPass < remaining.length; i++) {
        const slot = remaining[acceptedInPass]
        const normalized = normalizeCertQuestion(
          rawList[i],
          slot.domain.name,
          slot.format,
          params.difficulty,
          slot.slotNumber,
        )
        if (!normalized) continue
        if (isNearDuplicatePrompt(normalized.prompt, avoidPrompts)) continue
        avoidPrompts.push(normalized.prompt)
        collected.push(normalized)
        acceptedInPass++
      }
      remaining = remaining.slice(acceptedInPass)
    }
  }

  if (collected.length === 0) {
    throw new Error('Cloud AI provider did not return certification practice questions.')
  }
  return collected.slice(0, params.count)
}
