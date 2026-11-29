import { authenticateAndRateLimit } from '../_lib/authAndLimit.ts'
import { generateCertificationExamWithCloudAi, handleCloudAiError } from '../_lib/cloudAi.ts'
import type { CertDomainSpec, CertQuestionFormatType } from '../_lib/cloudAi.ts'
import { HttpBodyError, readJsonBody, requirePost, sendJson } from '../_lib/http.ts'
import type { ApiRequest, ApiResponse } from '../_lib/http.ts'

interface GenerateCertExamBody {
  trackName?: unknown
  category?: unknown
  difficulty?: unknown
  count?: unknown
  domains?: unknown
  allowedFormats?: unknown
  startIndex?: unknown
  totalCount?: unknown
  existingPrompts?: unknown
}

const ALLOWED_EXAM_COUNTS = new Set([10, 12, 15])
const ALLOWED_DIFFICULTIES = new Set(['Beginner', 'Intermediate', 'Advanced'])
const ALLOWED_FORMATS = new Set<CertQuestionFormatType>([
  'mcq',
  'multi_select',
  'descriptive',
  'programming',
  'matching',
  'scenario',
  'sql',
  'troubleshooting',
])

export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (!requirePost(req, res)) return

  const user = await authenticateAndRateLimit(req, res)
  if (!user) return

  let body: GenerateCertExamBody
  try {
    body = await readJsonBody<GenerateCertExamBody>(req, 65_536)
  } catch (err) {
    if (err instanceof HttpBodyError) {
      sendJson(res, err.status, { error: err.message })
      return
    }
    sendJson(res, 400, { error: 'Invalid request body.' })
    return
  }

  const trackName = typeof body.trackName === 'string' ? body.trackName.trim() : ''
  const category = typeof body.category === 'string' ? body.category.trim() : ''
  const difficulty = typeof body.difficulty === 'string' ? body.difficulty.trim() : 'Intermediate'
  const count = typeof body.count === 'number' ? Math.round(body.count) : 12
  const totalCount =
    typeof body.totalCount === 'number' ? Math.round(body.totalCount) : count

  if (trackName.length < 2 || trackName.length > 100 || category.length < 2 || category.length > 60) {
    sendJson(res, 400, { error: 'Valid certification trackName and category are required.' })
    return
  }

  if (!ALLOWED_DIFFICULTIES.has(difficulty)) {
    sendJson(res, 400, { error: 'Difficulty must be Beginner, Intermediate, or Advanced.' })
    return
  }

  if (!ALLOWED_EXAM_COUNTS.has(totalCount) || count < 1 || count > 15) {
    sendJson(res, 400, {
      error: 'Certification mock exams require an exam length of 10, 12, or 15 questions.',
    })
    return
  }

  const domains: CertDomainSpec[] = Array.isArray(body.domains)
    ? body.domains
        .map((d) => {
          const item = d as { name?: unknown; weightPercent?: unknown; topics?: unknown }
          return {
            name: String(item?.name ?? '').trim(),
            weightPercent: Math.max(5, Math.min(100, Math.round(Number(item?.weightPercent) || 25))),
            topics: Array.isArray(item?.topics)
              ? item.topics.map((t) => String(t ?? '').trim()).filter(Boolean).slice(0, 6)
              : [],
          }
        })
        .filter((d) => d.name.length > 0)
    : []

  const allowedFormats: CertQuestionFormatType[] = Array.isArray(body.allowedFormats)
    ? body.allowedFormats
        .map((f) => String(f ?? '').trim().toLowerCase())
        .filter((f): f is CertQuestionFormatType => ALLOWED_FORMATS.has(f as CertQuestionFormatType))
    : ['mcq', 'multi_select', 'matching', 'scenario']

  const startIndex =
    typeof body.startIndex === 'number' && Number.isFinite(body.startIndex)
      ? Math.max(0, Math.min(14, Math.round(body.startIndex)))
      : 0

  const existingPrompts = Array.isArray(body.existingPrompts)
    ? body.existingPrompts
        .map((p) => (typeof p === 'string' ? p.trim().slice(0, 200) : ''))
        .filter(Boolean)
        .slice(-20)
    : undefined

  try {
    const questions = await generateCertificationExamWithCloudAi({
      trackName,
      category,
      difficulty: difficulty as 'Beginner' | 'Intermediate' | 'Advanced',
      count,
      domains,
      allowedFormats,
      startIndex,
      totalCount,
      existingPrompts,
    })
    sendJson(res, 200, { questions })
  } catch (err) {
    handleCloudAiError(res, err)
  }
}
