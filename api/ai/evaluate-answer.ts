import { authenticateAndRateLimit } from '../_lib/authAndLimit.ts'
import { evaluateAnswerWithCloudAi, handleCloudAiError } from '../_lib/cloudAi.ts'
import { HttpBodyError, readJsonBody, requirePost, sendJson } from '../_lib/http.ts'
import type { QuestionFormatType } from '../_lib/interviewPlan.ts'
import type { ApiRequest, ApiResponse } from '../_lib/http.ts'

interface EvaluateAnswerBody {
  category?: unknown
  difficulty?: unknown
  prompt?: unknown
  answer?: unknown
  questionType?: unknown
  questionDifficulty?: unknown
  expectedAnswerHint?: unknown
  selectedOptionIndex?: unknown
  correctOptionIndex?: unknown
  options?: unknown
}

const ALLOWED_DIFFICULTIES = new Set(['Beginner', 'Intermediate', 'Advanced'])
const ALLOWED_TYPES = new Set<QuestionFormatType>([
  'mcq',
  'descriptive',
  'coding',
  'matching',
  'scenario',
  'debugging',
  'sql',
])

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (!requirePost(req, res)) return

  const user = await authenticateAndRateLimit(req, res)
  if (!user) return

  let body: EvaluateAnswerBody
  try {
    body = await readJsonBody<EvaluateAnswerBody>(req)
  } catch (err) {
    if (err instanceof HttpBodyError) {
      sendJson(res, err.status, { error: err.message })
      return
    }
    sendJson(res, 400, { error: 'Invalid request body.' })
    return
  }

  const category = typeof body.category === 'string' ? body.category.trim() : ''
  const difficulty = typeof body.difficulty === 'string' ? body.difficulty.trim() : ''
  const prompt = typeof body.prompt === 'string' ? body.prompt.trim() : ''
  const answer = typeof body.answer === 'string' ? body.answer.trim() : ''

  if (category.length < 2 || category.length > 60) {
    sendJson(res, 400, { error: 'A valid technical category is required.' })
    return
  }
  if (!ALLOWED_DIFFICULTIES.has(difficulty)) {
    sendJson(res, 400, { error: 'Difficulty must be Beginner, Intermediate, or Advanced.' })
    return
  }
  if (prompt.length < 10 || prompt.length > 2000) {
    sendJson(res, 400, { error: 'Interview question prompt is invalid or too long.' })
    return
  }
  if (answer.length < 1 || answer.length > 6000) {
    sendJson(res, 400, {
      error: 'Please provide an answer between 1 and 6000 characters for AI evaluation.',
    })
    return
  }

  const rawType = typeof body.questionType === 'string' ? body.questionType.trim().toLowerCase() : ''
  const questionType = ALLOWED_TYPES.has(rawType as QuestionFormatType)
    ? (rawType as QuestionFormatType)
    : undefined
  const questionDifficulty =
    typeof body.questionDifficulty === 'string'
      ? body.questionDifficulty.trim().slice(0, 60)
      : undefined
  const expectedAnswerHint =
    typeof body.expectedAnswerHint === 'string'
      ? body.expectedAnswerHint.trim().slice(0, 800)
      : undefined
  const selectedOptionIndex =
    typeof body.selectedOptionIndex === 'number' && Number.isFinite(body.selectedOptionIndex)
      ? Math.round(body.selectedOptionIndex)
      : undefined
  const correctOptionIndex =
    typeof body.correctOptionIndex === 'number' && Number.isFinite(body.correctOptionIndex)
      ? Math.round(body.correctOptionIndex)
      : undefined
  const options = Array.isArray(body.options)
    ? body.options.map((o) => String(o ?? '').trim()).filter(Boolean).slice(0, 6)
    : undefined

  try {
    const evaluation = await evaluateAnswerWithCloudAi({
      category,
      difficulty,
      prompt,
      answer,
      questionType,
      questionDifficulty,
      expectedAnswerHint,
      selectedOptionIndex,
      correctOptionIndex,
      options,
    })
    sendJson(res, 200, { evaluation })
  } catch (err) {
    handleCloudAiError(res, err)
  }
}
