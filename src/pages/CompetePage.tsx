import { useState } from 'react'
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Plus,
  Swords,
  Users,
  X,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useDemoState } from '../context/useDemoState'
import { INITIAL_CONTESTS } from '../data/mockAssessments'
import type { ContestItem } from '../data/mockAssessments'
import { DIFFICULTY_LEVELS, INTERVIEW_CATEGORIES } from '../data/navigation'
import type { DifficultyLevel } from '../data/navigation'

export function CompetePage() {
  const {
    customContests,
    addCustomContest,
    registeredContestIds,
    toggleContestRegistration,
  } = useDemoState()

  const allContests = [...customContests, ...INITIAL_CONTESTS]

  const [tab, setTab] = useState<'upcoming' | 'archived'>('upcoming')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [showCreateForm, setShowCreateForm] = useState(false)

  // Create simulated contest form state
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState<string>(INTERVIEW_CATEGORIES[3].name)
  const [difficulty, setDifficulty] = useState<DifficultyLevel>('Intermediate')
  const [durationLabel, setDurationLabel] = useState('60 mins')
  const [scheduleLabel, setScheduleLabel] = useState('Upcoming · Custom Schedule')
  const [problemTitle, setProblemTitle] = useState('')
  const [problemSummary, setProblemSummary] = useState('')
  const [formError, setFormError] = useState<string | null>(null)

  const visible = allContests.filter((c) => c.status === tab)
  const selectedContest = allContests.find((c) => c.id === selectedId) ?? null

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (title.trim().length < 3 || problemTitle.trim().length < 3) {
      setFormError('Please enter a contest title and at least one sample problem title.')
      return
    }
    const created: ContestItem = {
      id: `custom-contest-${Date.now()}`,
      title: `${title.trim()} (Simulated)`,
      category,
      difficulty,
      status: 'upcoming',
      scheduleLabel: scheduleLabel.trim() || 'Upcoming · Simulated',
      durationLabel: durationLabel.trim() || '60 mins',
      participantsLabel: '1 Local Entry (You)',
      accent: 'orange',
      instructions: [
        'User-created simulated contest stored locally in browser state.',
      ],
      rules: [
        'Simulated round for practice and timing.',
      ],
      sampleProblems: [
        {
          title: problemTitle.trim(),
          difficulty,
          summary: problemSummary.trim() || 'Practice problem created in simulated contest builder.',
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
    setTab('upcoming')
    setSelectedId(created.id)
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Compete"
          eyebrowColor="orange"
          title="Simulated Coding & Architecture Contests"
          subtitle="Explore upcoming and archived contests, inspect sample problems and rules, or create a simulated local contest."
          actions={
            <Button
              variant="accent"
              size="md"
              leftIcon={showCreateForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              onClick={() => setShowCreateForm((v) => !v)}
            >
              {showCreateForm ? 'Cancel Form' : 'Create Contest (Simulated)'}
            </Button>
          }
        />

        <PhasePreviewNotice
          phaseLabel="Simulated Contest Arena"
          description="Contests, registrations, and user-created rounds are simulated locally in browser storage without a live multiplayer judge."
        />

        {showCreateForm && (
          <TiltCard glow="orange" maxTilt={1} className="space-y-4 p-6 animate-fade-slide-up">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-slate-950 dark:text-white">
                Create Simulated Contest
              </h2>
              <Badge color="orange">Local Preview</Badge>
            </div>

            <form onSubmit={handleCreateSubmit} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Contest Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Weekend System Design Challenge"
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-[#090d14]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-[#090d14]"
                >
                  {INTERVIEW_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Difficulty</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as DifficultyLevel)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-[#090d14]"
                >
                  {DIFFICULTY_LEVELS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Schedule Label</label>
                <input
                  type="text"
                  value={scheduleLabel}
                  onChange={(e) => setScheduleLabel(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-[#090d14]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold">Duration</label>
                <input
                  type="text"
                  value={durationLabel}
                  onChange={(e) => setDurationLabel(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-[#090d14]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Sample Problem Title</label>
                <input
                  type="text"
                  value={problemTitle}
                  onChange={(e) => setProblemTitle(e.target.value)}
                  placeholder="e.g. A. Distributed Lock Manager"
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-800 dark:bg-[#090d14]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Problem Summary</label>
                <textarea
                  rows={2}
                  value={problemSummary}
                  onChange={(e) => setProblemSummary(e.target.value)}
                  placeholder="Brief problem statement or constraints..."
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm dark:border-slate-800 dark:bg-[#090d14]"
                />
              </div>

              {formError && (
                <p className="sm:col-span-2 flex items-center gap-1.5 text-xs text-orange-500">
                  <AlertCircle className="h-3.5 w-3.5" />
                  {formError}
                </p>
              )}

              <div className="sm:col-span-2 flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => setShowCreateForm(false)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm">
                  Publish Simulated Contest
                </Button>
              </div>
            </form>
          </TiltCard>
        )}

        {selectedContest ? (
          <div className="space-y-4 animate-fade-slide-up">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => setSelectedId(null)}
            >
              Back to Contests
            </Button>

            <TiltCard glow={selectedContest.accent} maxTilt={1} className="space-y-5 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge color={selectedContest.accent}>{selectedContest.status}</Badge>
                    <Badge color="blue">{selectedContest.category}</Badge>
                    <Badge color="neutral">{selectedContest.difficulty}</Badge>
                    {selectedContest.isCustom && <Badge color="orange">Created Locally</Badge>}
                  </div>
                  <h2 className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">
                    {selectedContest.title}
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" /> {selectedContest.scheduleLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" /> {selectedContest.durationLabel}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" /> {selectedContest.participantsLabel}
                    </span>
                  </div>
                </div>

                {selectedContest.status === 'upcoming' && (
                  <Button
                    variant={
                      registeredContestIds.includes(selectedContest.id) ? 'outline' : 'primary'
                    }
                    size="md"
                    leftIcon={<CheckCircle2 className="h-4 w-4" />}
                    onClick={() => toggleContestRegistration(selectedContest.id)}
                  >
                    {registeredContestIds.includes(selectedContest.id)
                      ? 'Registered (Demo)'
                      : 'Register (Simulated)'}
                  </Button>
                )}
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="font-bold uppercase tracking-wider text-blue-500">Instructions</p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-700 dark:text-slate-300">
                    {selectedContest.instructions.map((inst) => (
                      <li key={inst}>{inst}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="font-bold uppercase tracking-wider text-orange-500">Rules</p>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-700 dark:text-slate-300">
                    {selectedContest.rules.map((r) => (
                      <li key={r}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                  Sample Problems
                </p>
                {selectedContest.sampleProblems.map((prob) => (
                  <div
                    key={prob.title}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-950 dark:text-white">
                        {prob.title}
                      </span>
                      <Badge color="orange">{prob.difficulty}</Badge>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{prob.summary}</p>
                  </div>
                ))}
              </div>
            </TiltCard>
          </div>
        ) : (
          <>
            <div className="flex gap-2">
              {(['upcoming', 'archived'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className={`rounded-xl border px-4 py-2 text-xs font-bold capitalize transition-colors cursor-pointer ${
                    tab === t
                      ? 'border-orange-500 bg-orange-500 text-slate-950'
                      : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-300'
                  }`}
                >
                  {t} Contests ({allContests.filter((c) => c.status === t).length})
                </button>
              ))}
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              {visible.map((contest) => {
                const isRegistered = registeredContestIds.includes(contest.id)
                return (
                  <TiltCard
                    key={contest.id}
                    glow={contest.accent}
                    onClick={() => setSelectedId(contest.id)}
                  >
                    <div className="flex items-center justify-between">
                      <Swords className="h-5 w-5 text-orange-500" />
                      <div className="flex items-center gap-2">
                        {isRegistered && <Badge color="green">Registered</Badge>}
                        <Badge color={contest.accent}>{contest.category}</Badge>
                      </div>
                    </div>
                    <h2 className="mt-3 text-base font-bold text-slate-950 dark:text-white">
                      {contest.title}
                    </h2>
                    <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" /> {contest.scheduleLabel}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3.5 w-3.5" /> {contest.participantsLabel}
                      </span>
                    </div>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-3 dark:border-slate-800">
                      <span className="text-xs text-slate-500">
                        {contest.sampleProblems.length} sample problem(s)
                      </span>
                      <span className="text-xs font-semibold text-blue-500">View Details →</span>
                    </div>
                  </TiltCard>
                )
              })}
            </div>
          </>
        )}
      </div>
    </AppShell>
  )
}
