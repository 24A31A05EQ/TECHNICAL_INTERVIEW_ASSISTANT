import { authenticateAndRateLimit } from '../_lib/authAndLimit.ts'
import { generateInterviewQuestionsWithOllama, handleOllamaError } from '../_lib/ollama.ts'
import { HttpBodyError, readJsonBody, requirePost, sendJson } from '../_lib/http.ts'
import type { ApiRequest, ApiResponse } from '../_lib/http.ts'

interface GenerateQuestionsBody {
  category?: unknown
  difficulty?: unknown
  count?: unknown
  mode?: unknown
  previousPrompt?: unknown
  previousAnswer?: unknown
}

const ALLOWED_DIFFICULTIES = new Set(['Beginner', 'Intermediate', 'Advanced'])

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (!requirePost(req, res)) return

  const user = await authenticateAndRateLimit(req, res)
  if (!user) return

  let body: GenerateQuestionsBody
  try {
    body = await readJsonBody<GenerateQuestionsBody>(req)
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
  const count = mode === 'followup' ? 1 : Math.max(1, Math.min(5, rawCount))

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

  try {
    const questions = await generateInterviewQuestionsWithOllama({
      category,
      difficulty,
      count,
      mode,
      previousPrompt,
      previousAnswer,
    })
    sendJson(res, 200, { questions })
  } catch (err) {
    handleOllamaError(res, err)
  }
}
