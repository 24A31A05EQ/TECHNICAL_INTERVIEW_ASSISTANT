import type { IncomingMessage, ServerResponse } from 'node:http'

export type ApiRequest = IncomingMessage & {
  body?: unknown
}

export type ApiResponse = ServerResponse

export class HttpBodyError extends Error {
  status: number

  constructor(status: number, message: string) {
    super(message)
    this.status = status
  }
}

export function sendJson(
  res: ApiResponse,
  status: number,
  payload: unknown,
  headers: Record<string, string> = {},
): void {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  for (const [k, v] of Object.entries(headers)) {
    res.setHeader(k, v)
  }
  res.end(JSON.stringify(payload))
}

export function requirePost(req: ApiRequest, res: ApiResponse): boolean {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204
    res.setHeader('Allow', 'POST, OPTIONS')
    res.end()
    return false
  }
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed. Use POST.' }, { Allow: 'POST, OPTIONS' })
    return false
  }
  return true
}

export async function readJsonBody<T extends object>(
  req: ApiRequest,
  maxBytes = 32_768,
): Promise<T> {
  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > maxBytes) {
        throw new HttpBodyError(413, 'Request payload exceeds maximum allowed size.')
      }
      try {
        return JSON.parse(req.body) as T
      } catch {
        throw new HttpBodyError(400, 'Invalid JSON request body.')
      }
    }
    if (typeof req.body === 'object') {
      return req.body as T
    }
  }

  const chunks: Buffer[] = []
  let totalBytes = 0

  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk, 'utf8') : (chunk as Buffer)
    totalBytes += buf.length
    if (totalBytes > maxBytes) {
      throw new HttpBodyError(413, 'Request payload exceeds maximum allowed size.')
    }
    chunks.push(buf)
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim()
  if (!raw) {
    throw new HttpBodyError(400, 'Request body is required.')
  }

  try {
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new HttpBodyError(400, 'JSON request body must be an object.')
    }
    return parsed as T
  } catch (err) {
    if (err instanceof HttpBodyError) throw err
    throw new HttpBodyError(400, 'Invalid JSON request body.')
  }
}
