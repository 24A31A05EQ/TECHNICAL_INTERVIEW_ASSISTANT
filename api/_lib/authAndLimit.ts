import { createClient } from '@supabase/supabase-js'
import { sendJson } from './http.ts'
import type { ApiRequest, ApiResponse } from './http.ts'

export interface VerifiedUserContext {
  userId: string
  email: string
}

const WINDOW_MS = 60_000
const USER_MAX_REQUESTS = 15
const IP_MAX_REQUESTS = 30

const userHitBuckets = new Map<string, number[]>()
const ipHitBuckets = new Map<string, number[]>()

function consumeRateSlot(
  store: Map<string, number[]>,
  key: string,
  limit: number,
  now: number,
): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const cutoff = now - WINDOW_MS
  const existing = (store.get(key) ?? []).filter((ts) => ts > cutoff)

  if (existing.length >= limit) {
    const oldest = existing[0] ?? now
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000))
    store.set(key, existing)
    return { allowed: false, remaining: 0, retryAfterSeconds }
  }

  existing.push(now)
  store.set(key, existing)
  return {
    allowed: true,
    remaining: Math.max(0, limit - existing.length),
    retryAfterSeconds: 0,
  }
}

function getClientIp(req: ApiRequest): string {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0]?.trim() || 'unknown'
  }
  return req.socket?.remoteAddress ?? 'unknown'
}

export async function authenticateAndRateLimit(
  req: ApiRequest,
  res: ApiResponse,
): Promise<VerifiedUserContext | null> {
  const supabaseUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim()
  const supabaseAnonKey = (
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim()

  if (!supabaseUrl || !supabaseAnonKey) {
    sendJson(res, 503, {
      error:
        'Supabase environment variables are not configured on the server. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
    })
    return null
  }

  const authHeader = req.headers.authorization
  const token =
    typeof authHeader === 'string' && authHeader.startsWith('Bearer ')
      ? authHeader.slice('Bearer '.length).trim()
      : ''

  if (!token) {
    sendJson(res, 401, {
      error: 'Authentication required. Please sign in with a verified account to use AI features.',
    })
    return null
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  })

  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) {
    sendJson(res, 401, {
      error: 'Your session is invalid or expired. Please sign in again.',
    })
    return null
  }

  const isVerified = Boolean(data.user.email_confirmed_at || data.user.confirmed_at)
  if (!isVerified) {
    sendJson(res, 403, {
      error: 'Email verification is required before using AI interview features.',
    })
    return null
  }

  const now = Date.now()
  const userSlot = consumeRateSlot(userHitBuckets, data.user.id, USER_MAX_REQUESTS, now)
  const ipSlot = consumeRateSlot(ipHitBuckets, getClientIp(req), IP_MAX_REQUESTS, now)

  if (!userSlot.allowed || !ipSlot.allowed) {
    const retryAfter = Math.max(userSlot.retryAfterSeconds, ipSlot.retryAfterSeconds)
    sendJson(
      res,
      429,
      {
        error: `AI request limit reached (${USER_MAX_REQUESTS} requests/minute). Please wait ${retryAfter}s and try again.`,
        retryAfterSeconds: retryAfter,
      },
      {
        'Retry-After': String(retryAfter),
        'X-RateLimit-Limit': String(USER_MAX_REQUESTS),
        'X-RateLimit-Remaining': '0',
      },
    )
    return null
  }

  res.setHeader('X-RateLimit-Limit', String(USER_MAX_REQUESTS))
  res.setHeader('X-RateLimit-Remaining', String(userSlot.remaining))

  return {
    userId: data.user.id,
    email: data.user.email ?? '',
  }
}
