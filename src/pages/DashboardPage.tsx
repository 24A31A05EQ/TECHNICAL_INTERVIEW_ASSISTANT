import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Bot,
  FileText,
  Flame,
  GraduationCap,
  Layers,
  Loader2,
  Play,
  RefreshCw,
  Swords,
  Target,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { SectionHeader } from '../components/ui/SectionHeader'
import { StatCard } from '../components/ui/StatCard'
import { TiltCard } from '../components/ui/TiltCard'
import { useAuth } from '../context/useAuth'
import { useDemoState } from '../context/useDemoState'
import { LEARNING_GUIDE_TOPICS, PREPARATION_KITS } from '../data/mockContent'
import {
  buildPracticeActivitySeries,
  computeDashboardMetrics,
  computeTopicPerformance,
  filterRealInterviews,
  isCompletedInterviewSession,
} from '../lib/dashboardAnalytics'

export function DashboardPage() {
  const [chartRange, setChartRange] = useState<'7d' | '30d'>('7d')
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const {
    syncingCloud,
    syncError,
    clearSyncError,
    refreshCloudData,
    interviewHistory,
    demoCertificates,
  } = useDemoState()

  // Refresh Supabase-backed data once per Dashboard visit after auth resolves
  const refreshedForUserRef = useRef<string | null>(null)
  useEffect(() => {
    if (!isAuthenticated || !user?.id) {
      refreshedForUserRef.current = null
      return
    }
    if (refreshedForUserRef.current === user.id) return
    refreshedForUserRef.current = user.id
    void refreshCloudData()
  }, [isAuthenticated, user?.id, refreshCloudData])

  const realInterviews = useMemo(
    () => filterRealInterviews(interviewHistory),
    [interviewHistory],
  )
  const metrics = useMemo(() => computeDashboardMetrics(realInterviews), [realInterviews])
  const activitySeries = useMemo(
    () => buildPracticeActivitySeries(realInterviews, chartRange),
    [realInterviews, chartRange],
  )
  const topicStats = useMemo(() => computeTopicPerformance(realInterviews), [realInterviews])

  const hasActivityInRange = activitySeries.some((bucket) => bucket.sessionsCount > 0)

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Home Dashboard"
          eyebrowColor="green"
          title="Engineering Readiness Command Center"
          subtitle="Live interview progress, verified evaluation averages, and recent practice sessions from your account."
          actions={
            <>
              {isAuthenticated && (
                <Button
                  variant="outline"
                  size="md"
                  disabled={syncingCloud}
                  onClick={() => void refreshCloudData()}
                  leftIcon={
                    <RefreshCw
                      className={`h-4 w-4 ${syncingCloud ? 'animate-spin' : ''}`}
                    />
                  }
                >
                  {syncingCloud ? 'Syncing...' : 'Refresh'}
                </Button>
              )}
              <Link to="/guides">
                <Button variant="outline" size="md" leftIcon={<BookOpen className="h-4 w-4" />}>
                  Learning Guides
                </Button>
              </Link>
              <Link to="/practice">
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<Play className="h-4 w-4" />}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Quick-Start Interview
                </Button>
              </Link>
            </>
          }
        />

        {syncError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-500/40 bg-orange-500/10 px-4 py-3 text-xs text-orange-800 dark:text-orange-200">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
              <span>{syncError}</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void refreshCloudData()}
                disabled={syncingCloud}
              >
                Retry Sync
              </Button>
              <Button variant="ghost" size="sm" onClick={clearSyncError}>
                Dismiss
              </Button>
            </div>
          </div>
        )}

        {/* Real User Performance Stats */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Completed Interviews"
            value={syncingCloud ? '...' : String(metrics.completedSessionsCount)}
            hint={
              metrics.totalSessionsCount > metrics.completedSessionsCount
                ? `${metrics.totalSessionsCount} total sessions started`
                : metrics.completedSessionsCount > 0
                  ? 'Click History to review all'
                  : 'Complete a session in AI Practice'
            }
            trend={isAuthenticated ? 'Supabase' : 'Local'}
            icon={Bot}
            accent="green"
          />
          <StatCard
            label="Average Score"
            value={
              syncingCloud
                ? '...'
                : metrics.averageScore !== null
                  ? `${metrics.averageScore}%`
                  : '—'
            }
            hint={
              metrics.averageScore !== null
                ? `Across ${metrics.evaluatedAnswersCount} evaluated answer(s)`
                : 'Appears after first AI evaluation'
            }
            trend={
              metrics.averageScore !== null
                ? metrics.averageScore >= 80
                  ? 'On Target'
                  : 'Evaluated'
                : 'No Evals'
            }
            icon={Target}
            accent="blue"
          />
          <StatCard
            label="Practice Streak"
            value={
              syncingCloud
                ? '...'
                : `${metrics.practiceStreakDays} ${metrics.practiceStreakDays === 1 ? 'Day' : 'Days'}`
            }
            hint={
              metrics.practiceStreakDays > 0
                ? 'Consecutive active practice days'
                : 'Start a session today to build a streak'
            }
            trend={metrics.practiceStreakDays > 0 ? 'Active' : 'Inactive'}
            icon={Flame}
            accent="orange"
          />
          <StatCard
            label="Certificates Earned"
            value={syncingCloud ? '...' : String(demoCertificates.length)}
            hint="Earn in Certify (≥75%)"
            trend={isAuthenticated ? 'Supabase' : 'Local'}
            icon={Award}
            accent="green"
          />
        </section>

        {/* Real Practice Activity + Topic Performance */}
        <section className="grid gap-6 lg:grid-cols-12">
          <TiltCard glow="blue" maxTilt={2} className="lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-blue-500" />
                  <h2 className="text-base font-bold text-slate-950 dark:text-white">
                    Practice Activity
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Real session counts and evaluated scores based on your interview timestamps
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#090d14]">
                <button
                  type="button"
                  onClick={() => {
                    setChartRange('7d')
                    setHoveredIdx(null)
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    chartRange === '7d'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  7 Days
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChartRange('30d')
                    setHoveredIdx(null)
                  }}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    chartRange === '30d'
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                  }`}
                >
                  30 Days
                </button>
              </div>
            </div>

            {syncingCloud ? (
              <div className="mt-6 flex h-52 items-center justify-center rounded-2xl border border-slate-200/80 bg-slate-50/70 dark:border-slate-800/80 dark:bg-[#090d14]">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                  Loading practice activity from Supabase...
                </div>
              </div>
            ) : !hasActivityInRange ? (
              <div className="mt-6 flex h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 p-6 text-center dark:border-slate-800 dark:bg-[#090d14]">
                <Activity className="h-6 w-6 text-slate-400" />
                <p className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  No practice activity in the last {chartRange === '7d' ? '7 days' : '30 days'}
                </p>
                <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
                  Start an AI mock interview to track daily sessions and evaluated score trends.
                </p>
                <Link to="/practice" className="mt-3">
                  <Button variant="primary" size="sm" leftIcon={<Play className="h-3.5 w-3.5" />}>
                    Start Practicing
                  </Button>
                </Link>
              </div>
            ) : (
              <div
                className="mt-6 grid h-52 items-end gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-[#090d14]"
                style={{ gridTemplateColumns: `repeat(${activitySeries.length}, minmax(0, 1fr))` }}
              >
                {activitySeries.map((point, index) => {
                  const isHovered = hoveredIdx === index
                  const hasSessions = point.sessionsCount > 0
                  const barHeight =
                    point.averageScore !== null
                      ? Math.max(12, point.averageScore)
                      : hasSessions
                        ? 18
                        : 0

                  return (
                    <div
                      key={point.key}
                      onMouseEnter={() => setHoveredIdx(index)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      className="group flex h-full flex-col items-center justify-end gap-2"
                    >
                      <div className="relative flex w-full flex-1 items-end justify-center">
                        {isHovered && (
                          <div className="absolute -top-9 z-10 whitespace-nowrap rounded-lg bg-slate-950 px-2 py-1 font-mono text-[10px] font-semibold text-emerald-300 shadow-lg dark:bg-white dark:text-slate-950">
                            {point.detailLabel}:{' '}
                            {point.averageScore !== null
                              ? `${point.averageScore}% · `
                              : hasSessions
                                ? 'Pending eval · '
                                : ''}
                            {point.sessionsCount} session{point.sessionsCount === 1 ? '' : 's'}
                          </div>
                        )}
                        {hasSessions ? (
                          <div
                            style={{ height: `${barHeight}%` }}
                            className={`w-full max-w-[44px] rounded-t-xl transition-all duration-300 group-hover:brightness-110 ${
                              point.averageScore !== null
                                ? 'bg-gradient-to-t from-blue-600 via-emerald-500 to-emerald-400'
                                : 'border border-dashed border-blue-500/60 bg-blue-500/20'
                            }`}
                          />
                        ) : (
                          <div className="h-1 w-full max-w-[32px] rounded-full bg-slate-200 dark:bg-slate-800" />
                        )}
                      </div>
                      <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {point.label}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </TiltCard>

          {/* Topic Performance (Only backed by real evaluations) */}
          <TiltCard glow="orange" maxTilt={2} className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-orange-500" />
                  <h2 className="text-base font-bold text-slate-950 dark:text-white">
                    Topic Performance
                  </h2>
                </div>
                {topicStats.length > 0 && (
                  <Badge color="orange">{topicStats.length} Track{topicStats.length === 1 ? '' : 's'}</Badge>
                )}
              </div>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Calculated exclusively from your evaluated interview answers
              </p>

              {syncingCloud ? (
                <div className="mt-5 flex h-40 items-center justify-center rounded-xl border border-slate-200/70 bg-slate-50/70 dark:border-slate-800 dark:bg-[#090d14]">
                  <Loader2 className="h-4 w-4 animate-spin text-orange-500" />
                </div>
              ) : topicStats.length === 0 ? (
                <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-5 text-center dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    No evaluated topic scores yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Submit answers for AI evaluation in any track to unlock per-topic accuracy and progress.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-3">
                  {topicStats.slice(0, 5).map((topic) => (
                    <div
                      key={topic.category}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#090d14]"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {topic.category}
                        </span>
                        <span className="font-mono text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                          {topic.averageScore}%
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          style={{ width: `${topic.averageScore}%` }}
                          className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-500"
                        />
                      </div>
                      <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {topic.sessionsCount} session{topic.sessionsCount === 1 ? '' : 's'} ·{' '}
                        {topic.evaluatedAnswersCount} evaluated answer
                        {topic.evaluatedAnswersCount === 1 ? '' : 's'} · {topic.latestDifficulty}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/practice"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-orange-500 hover:underline"
            >
              Practice another topic
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </TiltCard>
        </section>

        {/* Recent Interviews + Quick Shortcuts */}
        <section className="grid gap-6 lg:grid-cols-12">
          <TiltCard glow="green" maxTilt={2} className="lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                Recent Interviews
              </h2>
              <Link
                to="/history"
                className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 hover:underline dark:text-emerald-400"
              >
                Full History
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            {syncingCloud ? (
              <div className="mt-4 flex items-center justify-center rounded-xl border border-slate-200/70 p-8 text-xs text-slate-500 dark:border-slate-800">
                <Loader2 className="mr-2 h-4 w-4 animate-spin text-emerald-500" />
                Loading your interview history...
              </div>
            ) : realInterviews.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  No interview sessions recorded yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Start an AI mock interview to generate questions, receive structured feedback, and track your score here.
                </p>
                <Link to="/practice" className="mt-3 inline-block">
                  <Button variant="primary" size="sm" leftIcon={<Play className="h-3.5 w-3.5" />}>
                    Start First Interview
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-slate-200/80 dark:divide-slate-800">
                {realInterviews.slice(0, 5).map((item) => {
                  const completed = isCompletedInterviewSession(item)
                  return (
                    <div
                      key={item.id}
                      onClick={() => navigate(`/history?id=${item.id}`)}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer"
                    >
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-slate-950 dark:text-white">
                            {item.category}
                          </span>
                          <Badge
                            color={
                              item.difficulty === 'Advanced'
                                ? 'orange'
                                : item.difficulty === 'Intermediate'
                                  ? 'blue'
                                  : 'green'
                            }
                          >
                            {item.difficulty}
                          </Badge>
                          {!completed && <Badge color="neutral">In Progress</Badge>}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          {item.answers.length} question(s) · {item.dateLabel}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                          {completed ? `${item.overallScore}%` : '—'}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation()
                            navigate(`/history?id=${item.id}`)
                          }}
                        >
                          Review
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </TiltCard>

          {/* Practice, Contest & Resume Shortcuts */}
          <div className="lg:col-span-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <TiltCard glow="green" maxTilt={4} onClick={() => navigate('/practice')}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <Badge color="green">Practice Shortcut</Badge>
                  <h3 className="mt-2 text-sm font-bold text-slate-950 dark:text-white">
                    Start AI Mock Interview
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    Pick from Java, Python, C++, DSA, SQL, Spring Boot, React &amp; System Design.
                  </p>
                </div>
                <Bot className="h-6 w-6 shrink-0 text-emerald-500" />
              </div>
              <div className="mt-3">
                <Button variant="primary" size="sm" rightIcon={<ArrowRight className="h-3.5 w-3.5" />}>
                  Open AI Practice
                </Button>
              </div>
            </TiltCard>

            <div className="grid gap-4 sm:grid-cols-2">
              <TiltCard glow="orange" maxTilt={4} onClick={() => navigate('/compete')}>
                <Swords className="h-5 w-5 text-orange-500" />
                <h3 className="mt-2 text-sm font-bold text-slate-950 dark:text-white">Contests</h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Upcoming &amp; archived rounds
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-orange-500">
                  Compete <ArrowRight className="h-3 w-3" />
                </span>
              </TiltCard>

              <TiltCard glow="blue" maxTilt={4} onClick={() => navigate('/resume')}>
                <FileText className="h-5 w-5 text-blue-500" />
                <h3 className="mt-2 text-sm font-bold text-slate-950 dark:text-white">
                  Resume Builder
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  4 templates &amp; PDF print
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-blue-500">
                  Build Resume <ArrowRight className="h-3 w-3" />
                </span>
              </TiltCard>
            </div>
          </div>
        </section>

        {/* Clickable Learning Guides & Preparation Kits */}
        <section className="grid gap-6 lg:grid-cols-2">
          <TiltCard glow="blue" maxTilt={2}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-blue-500" />
                <h2 className="text-base font-bold text-slate-950 dark:text-white">
                  Technical Courses &amp; Learning Guides
                </h2>
              </div>
              <Link to="/guides" className="text-xs font-semibold text-blue-500 hover:underline">
                Browse All
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {LEARNING_GUIDE_TOPICS.slice(0, 3).map((guide) => (
                <Link
                  key={guide.id}
                  to={`/guides?topic=${guide.id}`}
                  className="block rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 transition-all hover:border-blue-500/40 dark:border-slate-800 dark:bg-[#090d14]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-950 dark:text-white">
                      {guide.title}
                    </span>
                    <Badge color={guide.accent}>{guide.category}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {guide.summary}
                  </p>
                </Link>
              ))}
            </div>
          </TiltCard>

          <TiltCard glow="green" maxTilt={2}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-emerald-500" />
                <h2 className="text-base font-bold text-slate-950 dark:text-white">
                  Preparation Kits
                </h2>
              </div>
              <Link
                to="/guides?tab=kits"
                className="text-xs font-semibold text-emerald-500 hover:underline"
              >
                Open Kits
              </Link>
            </div>
            <div className="mt-4 space-y-3">
              {PREPARATION_KITS.map((kit) => (
                <Link
                  key={kit.id}
                  to={`/guides?tab=kits&kit=${kit.id}`}
                  className="block rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 transition-all hover:border-emerald-500/40 dark:border-slate-800 dark:bg-[#090d14]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-950 dark:text-white">
                      {kit.title}
                    </span>
                    <Badge color={kit.accent}>{kit.level}</Badge>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    {kit.summary}
                  </p>
                </Link>
              ))}
            </div>
          </TiltCard>
        </section>
      </div>
    </AppShell>
  )
}
