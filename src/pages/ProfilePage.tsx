import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Award,
  Bookmark,
  CheckCircle2,
  Flame,
  Loader2,
  Save,
  Trophy,
  User,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useAuth } from '../context/useAuth'
import { useDemoState } from '../context/useDemoState'
import { PREPARATION_KITS } from '../data/mockContent'

const PROFILE_TABS = ['Overview', 'Leaderboard', 'Submissions', 'Plans', 'Bookmarks', 'Settings'] as const

export function ProfilePage() {
  const { isAuthenticated } = useAuth()
  const {
    profile,
    updateProfile,
    interviewHistory,
    bookmarks,
    demoCertificates,
    completedKitTopics,
  } = useDemoState()

  const [activeTab, setActiveTab] = useState<(typeof PROFILE_TABS)[number]>('Overview')
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [draftName, setDraftName] = useState(profile.fullName)
  const [draftHeadline, setDraftHeadline] = useState(profile.headline)
  const [draftLocation, setDraftLocation] = useState(profile.location)
  const [draftRole, setDraftRole] = useState(profile.targetRole)
  const [draftBio, setDraftBio] = useState(profile.bio)
  const [savedMsg, setSavedMsg] = useState<string | null>(null)
  const [saveError, setSaveError] = useState<string | null>(null)

  const openOrToggleEdit = () => {
    setSaveError(null)
    setSavedMsg(null)
    if (!editing) {
      setDraftName(profile.fullName)
      setDraftHeadline(profile.headline)
      setDraftLocation(profile.location)
      setDraftRole(profile.targetRole)
      setDraftBio(profile.bio)
      setEditing(true)
    } else {
      setEditing(false)
    }
  }

  const totalKitTopics = PREPARATION_KITS.flatMap((k) => k.stages.flatMap((s) => s.topics)).length
  const kitPercent = Math.round((completedKitTopics.length / Math.max(1, totalKitTopics)) * 100)
  const avgScore =
    interviewHistory.length > 0
      ? Math.round(
          interviewHistory.reduce((acc, i) => acc + i.overallScore, 0) / interviewHistory.length,
        )
      : 0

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
          : 'Profile updated locally (local preview mode).',
      )
      setTimeout(() => setSavedMsg(null), 4000)
    } finally {
      setSaving(false)
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Profile"
          eyebrowColor="green"
          title="Personal Engineering Profile"
          subtitle="Edit your profile name and details, inspect submissions, track kit completion, and jump between profile sections."
        />

        <PhasePreviewNotice
          phaseLabel={isAuthenticated ? 'Supabase Synced Profile' : 'Local Profile Preview'}
          description={
            isAuthenticated
              ? 'Profile updates save directly to your verified Supabase profile and sync immediately across certificates and navigation.'
              : 'Profile edits persist in localStorage until signed in with Supabase.'
          }
        />

        <TiltCard glow="green" maxTilt={1} className="space-y-5 p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500 ring-1 ring-emerald-500/30">
                <User className="h-7 w-7" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-950 dark:text-white">
                    {profile.fullName}
                  </h2>
                  <Badge color={isAuthenticated ? 'green' : 'orange'}>
                    {isAuthenticated ? 'Verified Account' : 'Local Guest'}
                  </Badge>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{profile.headline}</p>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  {profile.targetRole} · {profile.location || 'Remote'} · {profile.email}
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
                <label className="mb-1 block text-xs font-semibold">Full Name</label>
                <input
                  type="text"
                  required
                  value={draftName}
                  onChange={(e) => {
                    setDraftName(e.target.value)
                    if (saveError) setSaveError(null)
                  }}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Target Role</label>
                <input
                  type="text"
                  value={draftRole}
                  onChange={(e) => setDraftRole(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Headline</label>
                <input
                  type="text"
                  value={draftHeadline}
                  onChange={(e) => setDraftHeadline(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Location</label>
                <input
                  type="text"
                  value={draftLocation}
                  onChange={(e) => setDraftLocation(e.target.value)}
                  className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-semibold">Bio</label>
                <textarea
                  rows={2}
                  value={draftBio}
                  onChange={(e) => setDraftBio(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a]"
                />
              </div>
              <div className="sm:col-span-2 flex justify-end gap-2">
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

          {/* Functional Profile Tabs */}
          <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4 dark:border-slate-800">
            {PROFILE_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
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
            <div className="space-y-4">
              <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                {profile.bio}
              </p>
              <div className="grid gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-[11px] text-slate-500">Avg Interview Score</p>
                  <p className="mt-1 font-mono text-xl font-extrabold text-emerald-500">
                    {avgScore}%
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-[11px] text-slate-500">Sessions Completed</p>
                  <p className="mt-1 font-mono text-xl font-extrabold text-blue-500">
                    {interviewHistory.length}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-[11px] text-slate-500">Kit Completion</p>
                  <p className="mt-1 font-mono text-xl font-extrabold text-orange-500">
                    {kitPercent}%
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-[11px] text-slate-500">Demo Certificates</p>
                  <p className="mt-1 font-mono text-xl font-extrabold text-emerald-500">
                    {demoCertificates.length}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
                <p className="text-xs font-bold uppercase tracking-wider text-orange-500">
                  Demo Achievements
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  <Badge color="green" dot>
                    <Flame className="h-3 w-3" /> 7-Day Demo Streak
                  </Badge>
                  {interviewHistory.length >= 4 && (
                    <Badge color="blue" dot>
                      Multi-Track Practitioner ({interviewHistory.length} Sessions)
                    </Badge>
                  )}
                  {demoCertificates.map((c) => (
                    <Badge key={c.id} color="orange" dot>
                      <Award className="h-3 w-3" /> {c.trackName} ({c.scorePercent}%)
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'Leaderboard' && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
              <div className="flex items-center gap-3">
                <Trophy className="h-6 w-6 text-orange-500" />
                <div>
                  <p className="text-sm font-bold text-slate-950 dark:text-white">
                    Demo Standing: {avgScore}% Avg · {interviewHistory.length} Interviews
                  </p>
                  <p className="text-xs text-slate-500">
                    Scores update dynamically in the demo leaderboard as you complete interviews.
                  </p>
                </div>
              </div>
              <Link to="/leaderboard">
                <Button variant="secondary" size="sm">
                  Open Full Leaderboard
                </Button>
              </Link>
            </div>
          )}

          {activeTab === 'Submissions' && (
            <div className="space-y-2.5">
              {interviewHistory.slice(0, 5).map((item) => (
                <Link
                  key={item.id}
                  to={`/history?id=${item.id}`}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs hover:border-emerald-500/40 dark:border-slate-800 dark:bg-[#090d14]"
                >
                  <span className="font-bold text-slate-900 dark:text-white">
                    {item.category} ({item.difficulty}) · {item.dateLabel}
                  </span>
                  <Badge color="green">{item.overallScore}%</Badge>
                </Link>
              ))}
            </div>
          )}

          {activeTab === 'Plans' && (
            <div className="grid gap-3 md:grid-cols-3">
              {PREPARATION_KITS.map((kit) => {
                const topics = kit.stages.flatMap((s) => s.topics)
                const done = topics.filter((t) => completedKitTopics.includes(t.id)).length
                return (
                  <Link
                    key={kit.id}
                    to={`/guides?tab=kits&kit=${kit.id}`}
                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 hover:border-blue-500/40 dark:border-slate-800 dark:bg-[#090d14]"
                  >
                    <p className="text-sm font-bold text-slate-950 dark:text-white">{kit.title}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {done}/{topics.length} topics completed
                    </p>
                  </Link>
                )
              })}
            </div>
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
              <span>Manage dark/light theme, study goals, and simulated notifications.</span>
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
