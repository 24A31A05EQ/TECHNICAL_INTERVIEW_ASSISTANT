import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Layers,
  Plus,
  Swords,
  Trophy,
  X,
} from 'lucide-react'
import { ContestRunner } from '../components/compete/ContestRunner'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useAuth } from '../context/useAuth'
import { useDemoState } from '../context/useDemoState'
import type { ContestItem } from '../data/mockAssessments'
import { DIFFICULTY_LEVELS, INTERVIEW_CATEGORIES } from '../data/navigation'
import type { DifficultyLevel } from '../data/navigation'
import {
  PLATFORM_HOSTED_CONTESTS,
  toPlatformContest,
} from '../data/platformContests'
import type { PlatformContest } from '../data/platformContests'
import { mapDifficultyBadgeColor } from '../lib/platformAnalytics'

type ContestTab = 'live' | 'upcoming' | 'archived'

export function CompetePage() {
  const { isAuthenticated } = useAuth()
  const {
    customContests,
    addCustomContest,
    registeredContestIds,
    toggleContestRegistration,
    contestSubmissions,
    recordContestSubmission,
  } = useDemoState()

  const allContests: PlatformContest[] = useMemo(
    () => [...customContests.map(toPlatformContest), ...PLATFORM_HOSTED_CONTESTS],
    [customContests],
  )

  const [tab, setTab] = useState<ContestTab>('live')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  // Custom hosted contest builder state
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<string>(INTERVIEW_CATEGORIES[3].name)
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate')
  const [durationMinutes, setDurationMinutes] = useState('45')
  const [scheduleLabel, setScheduleLabel] = useState('Open Now · Custom Timed Round')
  const [problemTitle, setProblemTitle] = useState('')
  const [problemSummary, setProblemSummary] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const visibleContests = allContests.filter((c) => c.status === tab)
  const selectedContest = allContests.find((c) => c.id === selectedId) ?? null

  const submissionsByContest = useMemo(() => {
    const map = new Map<string, typeof contestSubmissions>()
    for (const sub of contestSubmissions) {
      const list = map.get(sub.contestKey) ?? []
      list.push(sub)
      map.set(sub.contestKey, list)
    }
    return map
  }, [contestSubmissions])

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 3 || problemTitle.trim().length < 3) {
      setFormError('Enter both a contest title and at least one problem title (3+ characters).')
      return
    }
    const mins = Math.max(10, Math.min(180, Number.parseInt(durationMinutes, 10) || 45))
    const created: ContestItem = {
      id: `custom-contest-${Date.now()}`,
      title: title.trim(),
      category,
      difficulty,
      status: 'upcoming',
      scheduleLabel: scheduleLabel.trim() || 'Open Now · Custom Round',
      durationLabel: `${mins} mins`,
      participantsLabel: 'Platform Hosted',
      accent: 'orange',
      instructions: [
        'Solve all contest prompts within the timer and submit for grading.',
        isAuthenticated
          ? 'Results persist directly to your Supabase account.'
          : 'Sign in with Supabase to persist custom contests and scores to the cloud.',
      ],
      rules: ['Solutions scoring >= 60% count as solved toward contest points and rankings.'],
      sampleProblems: [
        {
          title: problemTitle.trim(),
          difficulty,
          summary:
            problemSummary.trim() ||
            'Explain your approach, edge cases, and optimal time/space complexity.',
        },
      ],
      isCustom: true,
    }
    addCustomContest(created)
    setTitle('')
    setProblemTitle('')
    setProblemSummary('')
    setFormError(null)
    setShowCreateForm(false)
    setTab('live')
    setSelectedId(created.id)
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Compete"
          eyebrowColor="orange"
          title="Platform Coding & Architecture Contests"
          subtitle="Participate in timed coding rounds sourced from the platform question bank, submit solutions, earn points, and track standings."
          actions={
            <div className="flex flex-wrap gap-2">
              <Link to="/leaderboard">
                <Button variant="outline" size="md" leftIcon={<Trophy className="h-4 w-4" />}>
                  Leaderboard
                </Button>
              </Link>
              <Button
                variant="accent"
                size="md"
                leftIcon={showCreateForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                onClick={() => setShowCreateForm((v) => !v)}
              >
                {showCreateForm ? 'Cancel Builder' : 'Host Custom Round'}
              </Button>
            </div>
          }
        />

        <PhasePreviewNotice
          phaseLabel={
            isAuthenticated
              ? 'Supabase-Persisted Platform Contests'
              : 'Local Practice Contest Arena'
          }
          description={
            isAuthenticated
              ? 'Platform-hosted timed contests use our curated coding & architecture question database and save your scored submissions to your Supabase account.'
              : 'Platform-hosted timed contests run locally until signed in with Supabase for cross-device cloud persistence.'
          }
        />

        {showCreateForm && (
          <TiltCard glow="orange" maxTilt={1} className="space-y-4 p-6 animate-fade-slide-up">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-950 dark:text-white">
                Host Custom Timed Contest
              </h2>
              <Badge color="blue">Platform Question Bank Ready</Badge>
            </div>

            <form onSubmit={handleCreateSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Contest Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Weekend System Design Challenge"
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Category
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-100"
                >
                  {INTERVIEW_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Difficulty
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-100"
                >
                  {DIFFICULTY_LEVELS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Schedule Note
                </label>
                <input
                  type="text"
                  value={scheduleLabel}
                  onChange={(e) => setScheduleLabel(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Duration (minutes)
                </label>
                <input
                  type="number"
                  min={10}
                  max={180}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-100"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Primary Problem Title
                </label>
                <input
                  type="text"
                  value={problemTitle}
                  onChange={(e) => setProblemTitle(e.target.value)}
                  placeholder="e.g. A. Distributed Rate Limiter Design"
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Problem Prompt / Constraints
                </label>
                <textarea
                  rows={3}
                  value={problemSummary}
                  onChange={(e) => setProblemSummary(e.target.value)}
                  placeholder="Describe requirements, expected complexity, or constraints..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>

              {formError && (
                <p className="flex items-center gap-1.5 text-xs text-orange-500 sm:col-span-2">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 sm:col-span-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Publish Contest Round
                </Button>
              </div>
            </form>
          </TiltCard>
        )}

        {selectedContest ? (
          <ContestRunner
            key={selectedContest.id}
            contest={selectedContest}
            isAuthenticated={isAuthenticated}
            isRegistered={registeredContestIds.includes(selectedContest.id)}
            pastSubmissions={submissionsByContest.get(selectedContest.id) ?? []}
            onToggleRegister={toggleContestRegistration}
            onSubmitContest={recordContestSubmission}
            onBack={() => setSelectedId(null)}
          />
        ) : (
          <>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'live', label: 'Live / Open Contests' },
                  { id: 'upcoming', label: 'Upcoming Contests' },
                  { id: 'archived', label: 'Archived Practice' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`cursor-pointer rounded-xl border px-4 py-2 text-xs font-bold transition-colors ${
                    tab === t.id
                      ? 'border-orange-500 bg-orange-500 text-slate-950'
                      : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-300'
                  }`}
                >
                  {t.label} ({allContests.filter((c) => c.status === t.id).length})
                </button>
              ))}
            </div>

            {visibleContests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0d121a]">
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  No contests in this view right now
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Switch tabs above or host a custom round using the platform coding question bank.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {visibleContests.map((contest) => {
                  const attempts = submissionsByContest.get(contest.id) ?? []
                  const bestAttempt = attempts[0]
                    ? attempts.reduce((b, c) => (c.scorePercent > b.scorePercent ? c : b))
                    : null
                  const isRegistered = registeredContestIds.includes(contest.id)

                  return (
                    <TiltCard
                      key={contest.id}
                      glow={contest.accent}
                      onClick={() => setSelectedId(contest.id)}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <Swords className="h-5 w-5 text-orange-500" />
                        <div className="flex flex-wrap items-center gap-1.5">
                          {bestAttempt ? (
                            <Badge color="green">
                              <span className="inline-flex items-center gap-1">
                                <CheckCircle2 className="h-3 w-3" /> Completed ({bestAttempt.scorePercent}%)
                              </span>
                            </Badge>
                          ) : isRegistered ? (
                            <Badge color="blue">Registered</Badge>
                          ) : null}
                          <Badge color={mapDifficultyBadgeColor(contest.difficulty)}>
                            {contest.difficulty}
                          </Badge>
                          <Badge color={contest.accent}>{contest.category}</Badge>
                        </div>
                      </div>

                      <h2 className="mt-3 text-base font-bold text-slate-950 dark:text-white">
                        {contest.title}
                      </h2>

                      <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" /> {contest.startsAtLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {contest.durationLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Layers className="h-3.5 w-3.5" /> {contest.problems.length} Questions
                        </span>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
                        <span className="text-xs text-slate-500">
                          {attempts.length > 0
                            ? `${attempts.length} recorded attempt(s)`
                            : contest.endsAtLabel}
                        </span>
                        <span className="text-xs font-semibold text-blue-500">
                          {bestAttempt ? 'View Results / Retake ->' : 'Open Contest ->'}
                        </span>
                      </div>
                    </TiltCard>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  )
}
