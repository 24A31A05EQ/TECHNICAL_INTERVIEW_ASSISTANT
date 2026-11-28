import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ArrowLeft, History, Loader2, MessageSquareText, Search } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useAuth } from '../context/useAuth'
import { useDemoState } from '../context/useDemoState'
import { DIFFICULTY_LEVELS } from '../data/navigation'

export function HistoryPage() {
  const { isAuthenticated } = useAuth()
  const { interviewHistory, syncingCloud } = useDemoState()
  const [searchParams, setSearchParams] = useSearchParams()
  const selectedId = searchParams.get('id')

  const [categoryFilter, setCategoryFilter] = useState('All')
  const [difficultyFilter, setDifficultyFilter] = useState('All')
  const [query, setQuery] = useState('')

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(interviewHistory.map((item) => item.category)))],
    [interviewHistory],
  )

  const filtered = useMemo(
    () =>
      interviewHistory.filter((item) => {
        if (categoryFilter !== 'All' && item.category !== categoryFilter) return false
        if (difficultyFilter !== 'All' && item.difficulty !== difficultyFilter) return false
        if (query.trim()) {
          const q = query.toLowerCase()
          const matchesCat = item.category.toLowerCase().includes(q)
          const matchesPrompt = item.answers.some((a) => a.prompt.toLowerCase().includes(q))
          if (!matchesCat && !matchesPrompt) return false
        }
        return true
      }),
    [interviewHistory, categoryFilter, difficultyFilter, query],
  )

  const selectedRecord = interviewHistory.find((r) => r.id === selectedId) ?? null

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="History & Submissions"
          eyebrowColor="blue"
          title="Previous Interviews & Evaluation Feedback"
          subtitle="Click any session to inspect individual questions, submitted answers, scores, strengths, weaknesses, and ideal answers."
        />

        <PhasePreviewNotice
          phaseLabel={
            isAuthenticated
              ? syncingCloud
                ? 'Syncing Supabase History...'
                : 'Supabase Interview History'
              : 'Local History & Submissions'
          }
          description={
            isAuthenticated
              ? 'Your generated questions, submitted answers, scores, and AI feedback are persisted in Supabase and protected by Row-Level Security.'
              : 'Includes pre-seeded sample sessions plus any local interviews (stored in browser storage until signed into Supabase).'
          }
        />

        {selectedRecord ? (
          <div className="space-y-5">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => setSearchParams({})}
            >
              Back to All Sessions
            </Button>

            <TiltCard glow="green" maxTilt={1} className="space-y-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-extrabold text-slate-950 dark:text-white">
                      {selectedRecord.category} Interview
                    </h2>
                    <Badge color="orange">{selectedRecord.difficulty}</Badge>
                    {selectedRecord.isDemoSeed && <Badge color="neutral">Sample Record</Badge>}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {selectedRecord.dateLabel} · {selectedRecord.durationLabel} ·{' '}
                    {selectedRecord.answers.length} question(s)
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2 text-center">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    Overall Score
                  </p>
                  <p className="font-mono text-2xl font-extrabold text-emerald-500">
                    {selectedRecord.overallScore}%
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {selectedRecord.answers.map((ans, idx) => (
                  <div
                    key={ans.questionId}
                    className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-blue-500">
                        Question {idx + 1}
                      </span>
                      <Badge color={ans.score >= 75 ? 'green' : ans.score > 0 ? 'orange' : 'neutral'}>
                        Score: {ans.score}%
                      </Badge>
                    </div>

                    <p className="text-sm font-bold text-slate-950 dark:text-white">{ans.prompt}</p>

                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-[#0d121a]">
                      <p className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                        Submitted Answer
                      </p>
                      <p className="mt-1 text-slate-800 dark:text-slate-200">
                        {ans.userAnswer || '(Not answered yet)'}
                      </p>
                    </div>

                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      <span className="font-bold text-emerald-500">Feedback:</span> {ans.feedback}
                    </p>

                    <div className="grid gap-3 md:grid-cols-2">
                      <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs">
                        <p className="font-bold text-emerald-600 dark:text-emerald-400">Strengths</p>
                        <ul className="mt-1 list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                          {(ans.strengths.length ? ans.strengths : ['Recorded attempt']).map((s) => (
                            <li key={s}>{s}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-xl border border-orange-500/20 bg-orange-500/5 p-3 text-xs">
                        <p className="font-bold text-orange-600 dark:text-orange-400">Weaknesses</p>
                        <ul className="mt-1 list-disc pl-4 space-y-0.5 text-slate-600 dark:text-slate-300">
                          {(ans.weaknesses.length ? ans.weaknesses : ['None noted']).map((w) => (
                            <li key={w}>{w}</li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="rounded-xl border border-blue-500/20 bg-blue-500/5 p-3 text-xs">
                      <p className="font-bold text-blue-600 dark:text-blue-400">Ideal Answer</p>
                      <p className="mt-1 text-slate-700 dark:text-slate-200">{ans.idealAnswer}</p>
                    </div>
                  </div>
                ))}
              </div>
            </TiltCard>
          </div>
        ) : (
          <>
            {/* Filter Controls */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by track or question..."
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a]"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold dark:border-slate-800 dark:bg-[#0d121a]"
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    Category: {cat}
                  </option>
                ))}
              </select>

              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                aria-label="Filter by difficulty"
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold dark:border-slate-800 dark:bg-[#0d121a]"
              >
                <option value="All">Difficulty: All</option>
                {DIFFICULTY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
            </div>

            {syncingCloud && filtered.length === 0 ? (
              <TiltCard glow="none" className="flex items-center justify-center gap-2 py-12 text-xs text-slate-500">
                <Loader2 className="h-4 w-4 animate-spin text-emerald-500" />
                <span>Loading your interview history from Supabase...</span>
              </TiltCard>
            ) : filtered.length === 0 ? (
              <TiltCard glow="none" className="py-12 text-center">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {interviewHistory.length === 0
                    ? 'No saved interview sessions yet'
                    : 'No interview records match your filters'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {interviewHistory.length === 0
                    ? 'Start an AI Practice session to save generated questions, answers, and evaluations here.'
                    : 'Try clearing filters or complete another session in AI Practice.'}
                </p>
                {interviewHistory.length === 0 && (
                  <Link to="/practice" className="mt-4 inline-block">
                    <Button variant="primary" size="sm">
                      Start AI Practice
                    </Button>
                  </Link>
                )}
              </TiltCard>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {filtered.map((item) => (
                  <TiltCard
                    key={item.id}
                    glow="green"
                    onClick={() => setSearchParams({ id: item.id })}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <History className="h-4 w-4 text-blue-500" />
                        <span className="text-base font-bold text-slate-950 dark:text-white">
                          {item.category}
                        </span>
                      </div>
                      <Badge color={item.overallScore >= 80 ? 'green' : 'orange'}>
                        {item.overallScore}% Score
                      </Badge>
                    </div>
                    <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      Difficulty: {item.difficulty} · {item.answers.length} question(s) ·{' '}
                      {item.dateLabel}
                    </p>
                    <div className="mt-3 flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-300">
                      <span className="inline-flex items-center gap-2 truncate">
                        <MessageSquareText className="h-4 w-4 shrink-0 text-emerald-500" />
                        <span className="truncate">
                          {item.answers[0]?.prompt ?? 'Open submission details'}
                        </span>
                      </span>
                      <span className="ml-2 shrink-0 font-semibold text-blue-500">Inspect →</span>
                    </div>
                  </TiltCard>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  )
}
