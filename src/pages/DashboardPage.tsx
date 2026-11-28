import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Award,
  Bell,
  BookOpen,
  Bot,
  FileText,
  Flame,
  GraduationCap,
  Layers,
  Play,
  Swords,
  Target,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { StatCard } from '../components/ui/StatCard'
import { TiltCard } from '../components/ui/TiltCard'
import { useAuth } from '../context/useAuth'
import { useDemoState } from '../context/useDemoState'
import { LEARNING_GUIDE_TOPICS, PREPARATION_KITS } from '../data/mockContent'
import {
  PREVIEW_PROGRESS_30D,
  PREVIEW_PROGRESS_7D,
} from '../data/previewData'

const DASHBOARD_NOTIFICATIONS = [
  {
    id: 'n-1',
    title: 'Weekly Algo Sprint #14',
    detail: 'Simulated schedule: Saturday 8:00 PM IST · 90 mins',
    time: 'Upcoming',
    tone: 'orange' as const,
    to: '/compete',
  },
  {
    id: 'n-2',
    title: 'Local Demo Mode Active',
    detail: 'Adjust study goals or simulated notification preferences.',
    time: 'Settings',
    tone: 'blue' as const,
    to: '/settings',
  },
  {
    id: 'n-3',
    title: 'System Design Guide Ready',
    detail: 'Consistent hashing, sharding & caching notes available.',
    time: 'Guide',
    tone: 'green' as const,
    to: '/guides?topic=guide-system-design',
  },
]

export function DashboardPage() {
  const [chartRange, setChartRange] = useState<'7d' | '30d'>('7d')
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)
  const navigate = useNavigate()
  const { isAuthenticated } = useAuth()
  const {
    syncingCloud,
    interviewHistory,
    demoCertificates,
    bookmarks,
    readNotificationIds,
    markNotificationRead,
  } = useDemoState()

  const progressData = chartRange === '7d' ? PREVIEW_PROGRESS_7D : PREVIEW_PROGRESS_30D
  const avgScore =
    interviewHistory.length > 0
      ? Math.round(
          interviewHistory.reduce((sum, item) => sum + item.overallScore, 0) /
            interviewHistory.length,
        )
      : 0

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Home Dashboard"
          eyebrowColor="green"
          title="Engineering Readiness Command Center"
          subtitle="Track mock interview momentum, jump into AI practice, or open learning kits, contests, and your resume builder."
          actions={
            <>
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

        <PhasePreviewNotice
          phaseLabel={
            isAuthenticated
              ? syncingCloud
                ? 'Syncing Supabase Data...'
                : 'Supabase Connected Dashboard'
              : 'Interactive Local Preview'
          }
          description={
            isAuthenticated
              ? `Live account stats loaded from Supabase (${interviewHistory.length} saved interviews, ${bookmarks.length} bookmarks, ${demoCertificates.length} certificates). Chart trend remains a visual preview.`
              : 'Metrics and charts run locally until Supabase keys are configured in .env.'
          }
        />

        {/* Performance Tracker Stats */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Mock Interviews (Demo)"
            value={String(interviewHistory.length)}
            hint="Click History to inspect all"
            trend="Local State"
            icon={Bot}
            accent="green"
          />
          <StatCard
            label="Average Score (Demo)"
            value={`${avgScore}%`}
            hint="Target benchmark: 80%"
            trend="Live Avg"
            icon={Target}
            accent="blue"
          />
          <StatCard
            label="Prep Streak (Demo)"
            value="7 Days"
            hint="Daily consistency tracker"
            trend="Active"
            icon={Flame}
            accent="orange"
          />
          <StatCard
            label="Demo Certificates"
            value={String(demoCertificates.length)}
            hint="Earn in Certify (≥75%)"
            trend="Local"
            icon={Award}
            accent="green"
          />
        </section>

        {/* Progress Chart + Notifications */}
        <section className="grid gap-6 lg:grid-cols-12">
          <TiltCard glow="blue" maxTilt={2} className="lg:col-span-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Activity className="h-4 w-4 text-blue-500" />
                  <h2 className="text-base font-bold text-slate-950 dark:text-white">
                    Performance Progress Chart (Sample Trend)
                  </h2>
                </div>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Switch between 7 Days and 30 Days or hover bars to inspect scores
                </p>
              </div>

              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#090d14]">
                <button
                  type="button"
                  onClick={() => setChartRange('7d')}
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
                  onClick={() => setChartRange('30d')}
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

            <div
              className="mt-6 grid h-52 items-end gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-[#090d14]"
              style={{ gridTemplateColumns: `repeat(${progressData.length}, minmax(0, 1fr))` }}
            >
              {progressData.map((point, index) => {
                const isHovered = hoveredIdx === index
                return (
                  <div
                    key={point.label}
                    onMouseEnter={() => setHoveredIdx(index)}
                    onMouseLeave={() => setHoveredIdx(null)}
                    className="group flex h-full flex-col items-center justify-end gap-2"
                  >
                    <div className="relative flex w-full flex-1 items-end justify-center">
                      {isHovered && (
                        <div className="absolute -top-8 z-10 whitespace-nowrap rounded-lg bg-slate-950 px-2 py-1 font-mono text-[10px] font-semibold text-emerald-300 shadow-lg dark:bg-white dark:text-slate-950">
                          {point.score}% · {point.sessions}x
                        </div>
                      )}
                      <div
                        style={{ height: `${point.score}%` }}
                        className="w-full max-w-[44px] rounded-t-xl bg-gradient-to-t from-blue-600 via-emerald-500 to-emerald-400 transition-all duration-300 group-hover:brightness-110"
                      />
                    </div>
                    <span className="font-mono text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      {point.label}
                    </span>
                  </div>
                )
              })}
            </div>
          </TiltCard>

          {/* Clickable Notifications Panel */}
          <TiltCard glow="orange" maxTilt={2} className="lg:col-span-4 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-orange-500" />
                  <h2 className="text-base font-bold text-slate-950 dark:text-white">
                    Notifications
                  </h2>
                </div>
                <Badge color="orange">
                  {
                    DASHBOARD_NOTIFICATIONS.filter(
                      (n) => !readNotificationIds.includes(n.id),
                    ).length
                  }{' '}
                  New
                </Badge>
              </div>
              <div className="mt-4 space-y-3">
                {DASHBOARD_NOTIFICATIONS.map((item) => {
                  const isRead = readNotificationIds.includes(item.id)
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(item.id)
                        navigate(item.to)
                      }}
                      className={`w-full rounded-xl border p-3 text-left transition-colors hover:border-blue-500/40 cursor-pointer ${
                        isRead
                          ? 'border-slate-200/60 bg-slate-50/50 opacity-75 dark:border-slate-800/60 dark:bg-[#090d14]/70'
                          : 'border-slate-200/90 bg-slate-50 dark:border-slate-800 dark:bg-[#090d14]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {item.title}
                        </p>
                        <Badge color={item.tone}>{item.time}</Badge>
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                        {item.detail}
                      </p>
                    </button>
                  )
                })}
              </div>
            </div>
            <Link
              to="/compete"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-orange-500 hover:underline"
            >
              View contest schedule
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </TiltCard>
        </section>

        {/* Clickable Recent Interviews + Quick Shortcuts */}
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

            {interviewHistory.length === 0 ? (
              <div className="mt-4 rounded-xl border border-dashed border-slate-200 p-6 text-center dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  No saved interviews yet
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Complete your first practice session to record your score and feedback here.
                </p>
                <Link to="/practice" className="mt-3 inline-block">
                  <Button variant="primary" size="sm">
                    Start First Interview
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="mt-4 divide-y divide-slate-200/80 dark:divide-slate-800">
                {interviewHistory.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    onClick={() => navigate(`/history?id=${item.id}`)}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-3 transition-colors hover:bg-slate-50 dark:hover:bg-white/[0.03] cursor-pointer"
                  >
                    <div>
                      <div className="flex items-center gap-2">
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
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {item.answers.length} question(s) · {item.dateLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                        {item.overallScore}%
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
                ))}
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
                    Pick from Java, Python, C++, DSA, SQL, Spring Boot, React & System Design.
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
                  Upcoming & archived rounds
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
                  Live preview & PDF print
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
                  Technical Courses & Learning Guides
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
