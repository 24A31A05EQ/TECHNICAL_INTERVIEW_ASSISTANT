import type { InterviewAnswerRecord, InterviewHistoryRecord } from '../data/mockAssessments'
import type { DifficultyLevel } from '../data/navigation'

export interface DashboardMetrics {
  totalSessionsCount: number
  completedSessionsCount: number
  averageScore: number | null
  evaluatedAnswersCount: number
  practiceStreakDays: number
}

export interface ActivityBucket {
  key: string
  label: string
  detailLabel: string
  sessionsCount: number
  evaluatedSessionsCount: number
  averageScore: number | null
}

export interface TopicPerformanceItem {
  category: string
  sessionsCount: number
  evaluatedAnswersCount: number
  averageScore: number
  latestDifficulty: DifficultyLevel
}

export function isEvaluatedAnswer(answer: InterviewAnswerRecord): boolean {
  const feedback = (answer.feedback || '').trim()
  if (answer.score > 0) return true
  if (!feedback) return false
  return (
    !feedback.startsWith('Generated question') &&
    feedback !== 'Question was not submitted before ending the session.'
  )
}

export function isCompletedInterviewSession(record: InterviewHistoryRecord): boolean {
  if (record.isDemoSeed) return false
  if (record.overallScore > 0) return true
  return record.answers.some((ans) => isEvaluatedAnswer(ans))
}

export function filterRealInterviews(records: InterviewHistoryRecord[]): InterviewHistoryRecord[] {
  return records.filter((item) => !item.isDemoSeed)
}

function toLocalDayKey(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function startOfLocalDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function parseSessionDate(record: InterviewHistoryRecord): Date | null {
  if (!record.createdAt) return null
  const parsed = new Date(record.createdAt)
  return Number.isNaN(parsed.getTime()) ? null : parsed
}

export function computePracticeStreakDays(
  realInterviews: InterviewHistoryRecord[],
  now: Date = new Date(),
): number {
  const activeDays = new Set<string>()
  for (const session of realInterviews) {
    const dt = parseSessionDate(session)
    if (dt) {
      activeDays.add(toLocalDayKey(dt))
    }
  }
  if (activeDays.size === 0) return 0

  const cursor = startOfLocalDay(now)
  const todayKey = toLocalDayKey(cursor)
  if (!activeDays.has(todayKey)) {
    cursor.setDate(cursor.getDate() - 1)
    if (!activeDays.has(toLocalDayKey(cursor))) {
      return 0
    }
  }

  let streak = 0
  while (activeDays.has(toLocalDayKey(cursor))) {
    streak += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

export function computeDashboardMetrics(
  records: InterviewHistoryRecord[],
  now: Date = new Date(),
): DashboardMetrics {
  const realInterviews = filterRealInterviews(records)
  const completed = realInterviews.filter(isCompletedInterviewSession)

  const evaluatedAnswersCount = realInterviews.reduce(
    (sum, session) => sum + session.answers.filter(isEvaluatedAnswer).length,
    0,
  )

  const averageScore =
    completed.length > 0
      ? Math.round(completed.reduce((sum, item) => sum + item.overallScore, 0) / completed.length)
      : null

  return {
    totalSessionsCount: realInterviews.length,
    completedSessionsCount: completed.length,
    averageScore,
    evaluatedAnswersCount,
    practiceStreakDays: computePracticeStreakDays(realInterviews, now),
  }
}

export function buildPracticeActivitySeries(
  records: InterviewHistoryRecord[],
  range: '7d' | '30d',
  now: Date = new Date(),
): ActivityBucket[] {
  const realInterviews = filterRealInterviews(records)
  const today = startOfLocalDay(now)

  if (range === '7d') {
    const buckets: ActivityBucket[] = []
    for (let offset = 6; offset >= 0; offset--) {
      const day = new Date(today)
      day.setDate(today.getDate() - offset)
      const key = toLocalDayKey(day)

      const daySessions = realInterviews.filter((s) => {
        const dt = parseSessionDate(s)
        return dt ? toLocalDayKey(dt) === key : false
      })
      const evaluated = daySessions.filter(isCompletedInterviewSession)
      const avg =
        evaluated.length > 0
          ? Math.round(evaluated.reduce((sum, s) => sum + s.overallScore, 0) / evaluated.length)
          : null

      buckets.push({
        key,
        label: day.toLocaleDateString([], { weekday: 'short' }),
        detailLabel: day.toLocaleDateString([], { month: 'short', day: 'numeric' }),
        sessionsCount: daySessions.length,
        evaluatedSessionsCount: evaluated.length,
        averageScore: avg,
      })
    }
    return buckets
  }

  // 30d: 4 chronological windows covering the past 28 days ending today (oldest -> newest)
  const windows: { startOffset: number; endOffset: number; label: string }[] = [
    { startOffset: 29, endOffset: 21, label: 'Wk 1' },
    { startOffset: 20, endOffset: 14, label: 'Wk 2' },
    { startOffset: 13, endOffset: 7, label: 'Wk 3' },
    { startOffset: 6, endOffset: 0, label: 'Wk 4' },
  ]

  return windows.map((w) => {
    const start = new Date(today)
    start.setDate(today.getDate() - w.startOffset)
    const end = new Date(today)
    end.setDate(today.getDate() - w.endOffset)
    end.setHours(23, 59, 59, 999)

    const matching = realInterviews.filter((s) => {
      const dt = parseSessionDate(s)
      return dt ? dt >= start && dt <= end : false
    })
    const evaluated = matching.filter(isCompletedInterviewSession)
    const avg =
      evaluated.length > 0
        ? Math.round(evaluated.reduce((sum, s) => sum + s.overallScore, 0) / evaluated.length)
        : null

    const rangeLabel = `${start.toLocaleDateString([], { month: 'short', day: 'numeric' })} – ${end.toLocaleDateString([], { month: 'short', day: 'numeric' })}`

    return {
      key: `${toLocalDayKey(start)}_${toLocalDayKey(end)}`,
      label: w.label,
      detailLabel: rangeLabel,
      sessionsCount: matching.length,
      evaluatedSessionsCount: evaluated.length,
      averageScore: avg,
    }
  })
}

export function computeTopicPerformance(records: InterviewHistoryRecord[]): TopicPerformanceItem[] {
  const completed = filterRealInterviews(records).filter(isCompletedInterviewSession)
  if (completed.length === 0) return []

  const byCategory = new Map<
    string,
    {
      sessions: InterviewHistoryRecord[]
      evaluatedAnswersCount: number
    }
  >()

  for (const session of completed) {
    const entry = byCategory.get(session.category) ?? {
      sessions: [],
      evaluatedAnswersCount: 0,
    }
    entry.sessions.push(session)
    entry.evaluatedAnswersCount += session.answers.filter(isEvaluatedAnswer).length
    byCategory.set(session.category, entry)
  }

  return Array.from(byCategory.entries())
    .map(([category, group]) => ({
      category,
      sessionsCount: group.sessions.length,
      evaluatedAnswersCount: group.evaluatedAnswersCount,
      averageScore: Math.round(
        group.sessions.reduce((sum, s) => sum + s.overallScore, 0) / group.sessions.length,
      ),
      latestDifficulty: group.sessions[0].difficulty,
    }))
    .sort((a, b) => b.sessionsCount - a.sessionsCount || b.averageScore - a.averageScore)
}
