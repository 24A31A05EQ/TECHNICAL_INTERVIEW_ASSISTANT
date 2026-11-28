import { authenticateAndRateLimit } from '../_lib/authAndLimit.ts'
import { evaluateAnswerWithOllama, handleOllamaError } from '../_lib/ollama.ts'
import { HttpBodyError, readJsonBody, requirePost, sendJson } from '../_lib/http.ts'
import type { ApiRequest, ApiResponse } from '../_lib/http.ts'

interface EvaluateAnswerBody {
  category?: unknown
  difficulty?: unknown
  prompt?: unknown
  answer?: unknown
}

const ALLOWED_DIFFICULTIES = new Set(['Beginner', 'Intermediate', 'Advanced'])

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
  if (answer.length < 5 || answer.length > 6000) {
    sendJson(res, 400, {
      error: 'Please provide an answer between 5 and 6000 characters for AI evaluation.',
    })
    return
  }

  try {
    const evaluation = await evaluateAnswerWithOllama({
      category,
      difficulty,
      prompt,
      answer,
    })
    sendJson(res, 200, { evaluation })
  } catch (err) {
    handleOllamaError(res, err)
  }
}
