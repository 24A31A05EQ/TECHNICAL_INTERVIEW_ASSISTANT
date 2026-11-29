import { authenticateAndRateLimit } from '../_lib/authAndLimit.ts'
import { explainConceptWithCloudAi, handleCloudAiError } from '../_lib/cloudAi.ts'
import { HttpBodyError, readJsonBody, requirePost, sendJson } from '../_lib/http.ts'
import type { ApiRequest, ApiResponse } from '../_lib/http.ts'

interface ExplainConceptBody {
  topic?: unknown
  category?: unknown
  level?: unknown
}

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (!requirePost(req, res)) return

  const user = await authenticateAndRateLimit(req, res)
  if (!user) return

  let body: ExplainConceptBody
  try {
    body = await readJsonBody<ExplainConceptBody>(req)
  } catch (err) {
    if (err instanceof HttpBodyError) {
      sendJson(res, err.status, { error: err.message })
      return
    }
    sendJson(res, 400, { error: 'Invalid request body.' })
    return
  }

  const topic = typeof body.topic === 'string' ? body.topic.trim() : ''
  const category = typeof body.category === 'string' ? body.category.trim().slice(0, 60) : undefined
  const level = typeof body.level === 'string' ? body.level.trim().slice(0, 30) : undefined

  if (topic.length < 2 || topic.length > 160) {
    sendJson(res, 400, { error: 'Please enter a concept or topic between 2 and 160 characters.' })
    return
  }

  try {
    const explanation = await explainConceptWithCloudAi({
      topic,
      category,
      level,
    })
    sendJson(res, 200, { explanation })
  } catch (err) {
    handleCloudAiError(res, err)
  }
}
