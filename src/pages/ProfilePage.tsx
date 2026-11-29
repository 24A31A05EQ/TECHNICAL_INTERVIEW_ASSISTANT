import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Award,
  Bookmark,
  CheckCircle2,
  Flame,
  Loader2,
  Save,
  Search,
  Sparkles,
  Trophy,
  User,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { ProfilePlansPanel } from '../components/profile/ProfilePlansPanel'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useAuth } from '../context/useAuth'
import { useDemoState } from '../context/useDemoState'
import {
  buildUnifiedSubmissions,
  computeLearningPlanSummary,
  computeUserSkillProfile,
  mapDifficultyBadgeColor,
} from '../lib/platformAnalytics'
import type { SkillLevelTier } from '../lib/platformAnalytics'

const PROFILE_TABS = ['Overview', 'Submissions', 'Learning Plans', 'Bookmarks', 'Settings'] as const
type SubmissionFilter = 'all' | 'contest' | 'interview' | 'assessment'

const LEVEL_BADGE_TONE: Record<SkillLevelTier, 'green' | 'blue' | 'orange' | 'neutral'> = {
  Expert: 'orange',
  Advanced: 'green',
  Intermediate: 'blue',
  Beginner: 'neutral',
}

export function ProfilePage() {
  const { isAuthenticated, user } = useAuth()
  const {
    profile,
    updateProfile,
    interviewHistory,
    assessmentHistory,
    contestSubmissions,
    bookmarks,
    demoCertificates,
    completedKitTopics,
    toggleKitTopic,
    completedGuideTopics,
    enrolledPlanIds,
    togglePlanEnrollment,
  } = useDemoState()

  const [activeTab, setActiveTab] = useState<(typeof PROFILE_TABS)[number]>('Overview')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [draftName, setDraftName] = useState(profile.fullName)
  const [draftHeadline, setDraftHeadline] = useState(profile.headline)
  const [draftLocation, setDraftLocation] = useState(profile.location)
  const [draftRole, setDraftRole] = useState(profile.targetRole)
  const [draftGithub, setDraftGithub] = useState(profile.github)
  const [draftBio, setDraftBio] = useState(profile.bio)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [subFilter, setSubFilter] = useState<SubmissionFilter>('all')
  const [subSearch, setSubSearch] = useState('')

  const skill = useMemo(
    () =>
      computeUserSkillProfile({
        interviewHistory,
        contestSubmissions,
        assessmentHistory,
        targetRole: profile.targetRole,
      }),
    [assessmentHistory, contestSubmissions, interviewHistory, profile.targetRole],
  )

  const planSummary = useMemo(
    () =>
      computeLearningPlanSummary({
        enrolledPlanIds,
        completedKitTopics,
        completedGuideTopics,
      }),
    [completedGuideTopics, completedKitTopics, enrolledPlanIds],
  )

  const unifiedSubmissions = useMemo(
    () =>
      buildUnifiedSubmissions({
        interviewHistory,
        contestSubmissions,
        assessmentHistory,
      }),
    [assessmentHistory, contestSubmissions, interviewHistory],
  )

  const filteredSubmissions = useMemo(() => {
    const q = subSearch.trim().toLowerCase()
    return unifiedSubmissions.filter((sub) => {
      if (subFilter !== 'all' && sub.source !== subFilter) return false
      if (!q) return true
      return (
        sub.title.toLowerCase().includes(q) ||
        sub.category.toLowerCase().includes(q) ||
        sub.difficulty.toLowerCase().includes(q)
      )
    })
  }, [subFilter, subSearch, unifiedSubmissions])

  const openOrToggleEdit = () => {
    setSaveError(null)
    setSavedMsg(null)
    if (!editing) {
      setDraftName(profile.fullName)
      setDraftHeadline(profile.headline)
      setDraftLocation(profile.location)
      setDraftRole(profile.targetRole)
      setDraftGithub(profile.github)
      setDraftBio(profile.bio)
      setEditing(true)
    } else {
      setEditing(false)
    }
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaveError(null)
    setSavedMsg(null)

    const trimmedName = draftName.trim()
    if (trimmedName.length < 2) {
      setSaveError('Full name must be at least 2 characters.')
      return
    }

    setSaving(true)
    try {
      const { error } = await updateProfile({
        fullName: trimmedName,
        headline: draftHeadline.trim(),
        location: draftLocation.trim(),
        targetRole: draftRole.trim(),
        github: draftGithub.trim(),
        bio: draftBio.trim(),
      })

      if (error) {
        setSaveError(`Failed to save profile: ${error}`)
        return
      }

      setEditing(false)
      setSavedMsg(
        isAuthenticated
          ? 'Profile updated and saved to Supabase.'
          : 'Profile updated locally (sign in for cloud persistence).',
      )
      setTimeout(() => setSavedMsg(null), 4000)
    } finally {
      setSaving(false)
    }
  }

  const displayEmail = user?.email || profile.email

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Profile"
          eyebrowColor="green"
          title="Engineering Profile & Progress Analytics"
          subtitle="Track verifiable solved problems, computed Skill Level, contest results, submission history, and learning plans."
          actions={
            <Link to="/leaderboard">
              <Button variant="outline" size="md" leftIcon={<Trophy className="h-4 w-4" />}>
                View Leaderboard
              </Button>
            </Link>
          }
        />

        <PhasePreviewNotice
          phaseLabel={isAuthenticated ? 'Supabase-Persisted Profile & Analytics' : 'Local Activity Profile'}
          description={
            isAuthenticated
              ? 'All profile details, private submissions, contest scores, and learning plans sync cleanly with Supabase under row-level security.'
              : 'All metrics below reflect your recorded activity in browser storage. Sign in with Supabase to persist private submissions and plans across devices.'
          }
        />

        <TiltCard glow="green" maxTilt={1} className="space-y-5 p-6">
          {/* Header Row */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500 ring-1 ring-emerald-500/30">
                <User className="h-7 w-7" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-950 dark:text-white">
                    {profile.fullName}
                  </h2>
                  <Badge color={LEVEL_BADGE_TONE[skill.level]} dot>
                    {skill.level}
                  </Badge>
                  <Badge color={isAuthenticated ? 'green' : 'orange'}>
                    {isAuthenticated ? 'Verified Account' : 'Local Session'}
                  </Badge>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{profile.headline}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {profile.targetRole} · {profile.location || 'Remote'} · {displayEmail}
                  {profile.github ? ` · ${profile.github}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={openOrToggleEdit}>
                {editing ? 'Cancel Edit' : 'Edit Profile'}
              </Button>
              {!isAuthenticated && (
                <Link to="/auth">
                  <Button variant="primary" size="sm">
                    Sign In
                  </Button>
                </Link>
              )}
            </div>
          </div>

          {savedMsg && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4" />
              {savedMsg}
            </div>
          )}

          {saveError && (
            <div className="flex items-center gap-2 rounded-xl border border-orange-500/35 bg-orange-500/10 px-3 py-2 text-xs font-semibold text-orange-700 dark:text-orange-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-orange-500" />
              {saveError}
            </div>
          )}

          {editing && (
            <form
              onSubmit={(e) => void handleSaveProfile(e)}
              className="grid gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-2 dark:border-slate-800 dark:bg-[#090d14]"
            >
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={draftName}
                  onChange={(e) => {
                    setDraftName(e.target.value)
                    if (saveError) setSaveError(null)
                  }}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Role
                </label>
                <input
                  type="text"
                  value={draftRole}
                  onChange={(e) => setDraftRole(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Headline
                </label>
                <input
                  type="text"
                  value={draftHeadline}
                  onChange={(e) => setDraftHeadline(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Location
                </label>
                <input
                  type="text"
                  value={draftLocation}
                  onChange={(e) => setDraftLocation(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  GitHub Profile
                </label>
                <input
                  type="text"
                  value={draftGithub}
                  onChange={(e) => setDraftGithub(e.target.value)}
                  placeholder="github.com/username"
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100 dark:placeholder:text-slate-500"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Bio
                </label>
                <textarea
                  rows={2}
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100"
                />
              </div>
              <div className="flex justify-end gap-2 sm:col-span-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditing(false)}
                  disabled={saving}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={saving}
                  leftIcon={
                    saving ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Save className="h-3.5 w-3.5" />
                    )
                  }
                >
                  {saving ? 'Saving...' : 'Save Profile'}
                </Button>
              </div>
            </form>
          )}

          {/* Profile Navigation Tabs */}
          <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            {PROFILE_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`cursor-pointer rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  activeTab === tab
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-slate-100 text-slate-600 hover:text-slate-950 dark:bg-white/5 dark:text-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeTab === 'Overview' && (
            <div className="space-y-5">
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {profile.bio}
              </p>

              {/* Progress Dashboard (6 Real Statistics) */}
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Total Problems Solved
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-emerald-500">
                    {skill.problemsSolved}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {skill.interviewSolved} interview · {skill.contestProblemsSolved} contest
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Total Submissions
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-blue-500">
                    {skill.totalSubmissions}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {skill.totalPoints} total platform points
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Success Rate
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-emerald-500">
                    {skill.successRatePercent !== null ? `${skill.successRatePercent}%` : '—'}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {skill.passedSubmissions} of {skill.totalSubmissions} submissions passed (&ge; 60%)
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Contest Participation
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-orange-500">
                    {skill.uniqueContestsParticipated}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {skill.contestsCompleted} attempt(s) · {skill.contestPointsEarned} pts
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Current Skill Level
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-950 dark:text-white">
                    {skill.level}
                  </p>
                  <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                    Activity index {skill.ratingIndex} / 100
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Learning Plan Completion
                  </p>
                  <p className="mt-1 font-mono text-2xl font-extrabold text-blue-500">
                    {planSummary.completionPercent}%
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {planSummary.completedEnrolledTasks}/{planSummary.totalEnrolledTasks} active tasks done
                  </p>
                </div>
              </div>

              {/* Skill Level Breakdown & Transparency Card */}
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-500" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      How Your Skill Level ({skill.level}) Is Determined
                    </h3>
                  </div>
                  <Badge color={LEVEL_BADGE_TONE[skill.level]}>
                    Rating Index {skill.ratingIndex}/100
                  </Badge>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {skill.explanation}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {skill.practiceStreakDays > 0 && (
                    <Badge color="green" dot>
                      <Flame className="h-3 w-3" /> {skill.practiceStreakDays}-Day Verified Streak
                    </Badge>
                  )}
                  <Badge color="blue">Advanced Solved: {skill.advancedSolved}</Badge>
                  <Badge color="neutral">Intermediate Solved: {skill.intermediateSolved}</Badge>
                  {demoCertificates.map((c) => (
                    <Badge key={c.id} color="orange" dot>
                      <Award className="h-3 w-3" /> {c.trackName} ({c.scorePercent}%)
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Submissions' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'all', label: `All (${unifiedSubmissions.length})` },
                      {
                        id: 'contest',
                        label: `Contests (${unifiedSubmissions.filter((s) => s.source === 'contest').length})`,
                      },
                      {
                        id: 'interview',
                        label: `Interviews (${unifiedSubmissions.filter((s) => s.source === 'interview').length})`,
                      },
                      {
                        id: 'assessment',
                        label: `Assessments (${unifiedSubmissions.filter((s) => s.source === 'assessment').length})`,
                      },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSubFilter(f.id)}
                      className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                        subFilter === f.id
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-400'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                <div className="relative min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={subSearch}
                    onChange={(e) => setSubSearch(e.target.value)}
                    placeholder="Filter submissions..."
                    className="h-8 w-full rounded-xl border border-slate-200 bg-white pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-100"
                  />
                </div>
              </div>

              {filteredSubmissions.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    No submission history recorded yet
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Solve coding contest challenges, practice interview prompts, or certification
                    mock exams to see your scored submissions here.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2">
                    <Link to="/compete">
                      <Button variant="primary" size="sm">
                        Enter a Contest
                      </Button>
                    </Link>
                    <Link to="/practice">
                      <Button variant="outline" size="sm">
                        Practice Interviews
                      </Button>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[660px] text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <th className="py-2.5 pr-4">Problem / Assessment</th>
                        <th className="py-2.5 pr-4">Source</th>
                        <th className="py-2.5 pr-4">Difficulty</th>
                        <th className="py-2.5 pr-4">Status</th>
                        <th className="py-2.5 pr-4">Score</th>
                        <th className="py-2.5">Submitted</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800">
                      {filteredSubmissions.slice(0, 40).map((sub) => (
                        <tr key={sub.id} className="hover:bg-slate-50/80 dark:hover:bg-white/[0.02]">
                          <td className="py-3 pr-4">
                            {sub.href ? (
                              <Link
                                to={sub.href}
                                className="font-semibold text-slate-900 hover:text-blue-600 dark:text-white dark:hover:text-emerald-400"
                              >
                                {sub.title}
                              </Link>
                            ) : (
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {sub.title}
                              </span>
                            )}
                            <p className="mt-0.5 text-[11px] text-slate-500">{sub.category}</p>
                          </td>
                          <td className="py-3 pr-4 capitalize text-slate-600 dark:text-slate-300">
                            {sub.source}
                          </td>
                          <td className="py-3 pr-4">
                            <Badge color={mapDifficultyBadgeColor(sub.difficulty)}>
                              {sub.difficulty}
                            </Badge>
                          </td>
                          <td className="py-3 pr-4">
                            <Badge color={sub.passed ? 'green' : 'orange'}>{sub.statusLabel}</Badge>
                          </td>
                          <td className="py-3 pr-4 font-mono font-bold text-slate-900 dark:text-white">
                            {sub.score}%
                          </td>
                          <td className="py-3 text-slate-500 dark:text-slate-400">
                            {sub.dateLabel}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'Learning Plans' && (
            <ProfilePlansPanel
              summary={planSummary}
              onTogglePlanEnrollment={togglePlanEnrollment}
              onToggleTask={toggleKitTopic}
            />
          )}

          {activeTab === 'Bookmarks' && (
            <div className="space-y-2.5">
              {bookmarks.length === 0 ? (
                <p className="text-xs text-slate-500">No bookmarks saved yet.</p>
              ) : (
                bookmarks.map((b) => (
                  <Link
                    key={b.id}
                    to={b.targetPath}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs hover:border-blue-500/40 dark:border-slate-800 dark:bg-[#090d14]"
                  >
                    <span className="inline-flex items-center gap-2 font-semibold text-slate-900 dark:text-white">
                      <Bookmark className="h-3.5 w-3.5 text-blue-500" />
                      {b.title}
                    </span>
                    <Badge color="neutral">{b.category}</Badge>
                  </Link>
                ))
              )}
            </div>
          )}

          {activeTab === 'Settings' && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-[#090d14]">
              <span>Manage dark/light theme, study goals, and workspace preferences.</span>
              <Link to="/settings">
                <Button variant="outline" size="sm">
                  Open Settings Page
                </Button>
              </Link>
            </div>
          )}
        </TiltCard>
      </div>
    </AppShell>
  )
}
