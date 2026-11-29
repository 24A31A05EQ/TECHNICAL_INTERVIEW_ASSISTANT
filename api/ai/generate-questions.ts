import { authenticateAndRateLimit } from '../_lib/authAndLimit.ts'
import { generateInterviewQuestionsWithCloudAi, handleCloudAiError } from '../_lib/cloudAi.ts'
import { HttpBodyError, readJsonBody, requirePost, sendJson } from '../_lib/http.ts'
import type { ApiRequest, ApiResponse } from '../_lib/http.ts'

interface GenerateQuestionsBody {
  category?: unknown
  difficulty?: unknown
  count?: unknown
  mode?: unknown
  previousPrompt?: unknown
  previousAnswer?: unknown
  startIndex?: unknown
  totalCount?: unknown
  existingPrompts?: unknown
}

const ALLOWED_DIFFICULTIES = new Set(['Beginner', 'Intermediate', 'Advanced'])
const MAX_QUESTION_COUNT = 50

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (!requirePost(req, res)) return

  const user = await authenticateAndRateLimit(req, res)
  if (!user) return

  let body: GenerateQuestionsBody
  try {
    body = await readJsonBody<GenerateQuestionsBody>(req, 65_536)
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
  const mode = body.mode === 'followup' ? 'followup' : 'initial'
  const rawCount = typeof body.count === 'number' ? Math.round(body.count) : 3

  if (mode === 'initial' && (!Number.isFinite(rawCount) || rawCount < 1 || rawCount > MAX_QUESTION_COUNT)) {
    sendJson(res, 400, {
      error: `Question count must be an integer between 1 and ${MAX_QUESTION_COUNT}.`,
    })
    return
  }
  const count = mode === 'followup' ? 1 : rawCount

  if (category.length < 2 || category.length > 60) {
    sendJson(res, 400, { error: 'A valid technical category (2–60 characters) is required.' })
    return
  }

  if (!ALLOWED_DIFFICULTIES.has(difficulty)) {
    sendJson(res, 400, { error: 'Difficulty must be Beginner, Intermediate, or Advanced.' })
    return
  }

  const previousPrompt =
    typeof body.previousPrompt === 'string' ? body.previousPrompt.trim().slice(0, 1500) : undefined
  const previousAnswer =
    typeof body.previousAnswer === 'string' ? body.previousAnswer.trim().slice(0, 4000) : undefined

  if (mode === 'followup' && (!previousPrompt || !previousAnswer)) {
    sendJson(res, 400, {
      error: 'previousPrompt and previousAnswer are required to generate a follow-up question.',
    })
    return
  }

  const startIndex =
    typeof body.startIndex === 'number' && Number.isFinite(body.startIndex)
      ? Math.max(0, Math.min(MAX_QUESTION_COUNT - 1, Math.round(body.startIndex)))
      : 0
  const totalCount =
    typeof body.totalCount === 'number' && Number.isFinite(body.totalCount)
      ? Math.max(count, Math.min(MAX_QUESTION_COUNT, Math.round(body.totalCount)))
      : count
  const existingPrompts = Array.isArray(body.existingPrompts)
    ? body.existingPrompts
        .map((p) => (typeof p === 'string' ? p.trim().slice(0, 200) : ''))
        .filter(Boolean)
        .slice(-30)
    : undefined

  try {
    const questions = await generateInterviewQuestionsWithCloudAi({
      category,
      difficulty: difficulty as 'Beginner' | 'Intermediate' | 'Advanced',
      count,
      mode,
      previousPrompt,
      previousAnswer,
      startIndex,
      totalCount,
      existingPrompts,
    })
    sendJson(res, 200, { questions })
  } catch (err) {
    handleCloudAiError(res, err)
  }
}
