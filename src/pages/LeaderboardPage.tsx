import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  Loader2,
  RefreshCw,
  Search,
  Swords,
  Trophy,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useAuth } from '../context/useAuth'
import { useDemoState } from '../context/useDemoState'
import {
  buildLocalLeaderboardRow,
  computeUserSkillProfile,
} from '../lib/platformAnalytics'
import type { PlatformLeaderboardRow } from '../lib/platformAnalytics'
import { fetchSupabaseLeaderboard } from '../lib/supabaseData'

type SortField = 'totalPoints' | 'solvedCount' | 'contestsCompleted' | 'accuracyPercent'

const LEVEL_BADGE_COLOR: Record<PlatformLeaderboardRow['skillLevel'], 'green' | 'blue' | 'orange' | 'neutral'> = {
  Expert: 'orange',
  Advanced: 'green',
  Intermediate: 'blue',
  Beginner: 'neutral',
}

export function LeaderboardPage() {
  const { isConfigured, isAuthenticated, user } = useAuth()
  const {
    profile,
    interviewHistory,
    contestSubmissions,
    assessmentHistory,
  } = useDemoState()

  const [trackFilter, setTrackFilter] = useState('All')
  const [sortBy, setSortBy] = useState<SortField>('totalPoints')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(false)
  const [rpcRows, setRpcRows] = useState<PlatformLeaderboardRow[]>([])
  const [rpcAvailable, setRpcAvailable] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(null)

  const userId = user?.id ?? null
  const userEmail = user?.email ?? ''
  const currentUserId = userId ?? 'local-user'

  const localSkill = useMemo(
    () =>
      computeUserSkillProfile({
        interviewHistory,
        contestSubmissions,
        assessmentHistory,
        targetRole: profile.targetRole,
      }),
    [assessmentHistory, contestSubmissions, interviewHistory, profile.targetRole],
  )

  const localUserRow = useMemo(
    () =>
      buildLocalLeaderboardRow({
        userId: currentUserId,
        displayName:
          profile.fullName.trim() || (userEmail ? userEmail.split('@')[0] : '') || 'You',
        skill: localSkill,
      }),
    [currentUserId, localSkill, profile.fullName, userEmail],
  )

  const loadLeaderboard = useCallback(async () => {
    if (!isConfigured) {
      setRpcRows([])
      setRpcAvailable(false)
      setLoadError(null)
      return
    }
    setLoading(true)
    setLoadError(null)
    try {
      const res = await fetchSupabaseLeaderboard(userId)
      setRpcRows(res.rows)
      setRpcAvailable(res.rpcAvailable)
      if (res.error) {
        setLoadError(res.error)
      }
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load leaderboard standings.')
    } finally {
      setLoading(false)
    }
  }, [isConfigured, userId])

  useEffect(() => {
    if (!isConfigured) return
    let cancelled = false
    fetchSupabaseLeaderboard(userId)
      .then((res) => {
        if (cancelled) return
        setRpcRows(res.rows)
        setRpcAvailable(res.rpcAvailable)
        setLoadError(res.error)
      })
      .catch((err) => {
        if (cancelled) return
        setLoadError(
          err instanceof Error ? err.message : 'Failed to load leaderboard standings.',
        )
      })
    return () => {
      cancelled = true
    }
  }, [isConfigured, userId])

  const mergedRows = useMemo(() => {
    const byUser = new Map<string, PlatformLeaderboardRow>()
    for (const row of rpcRows) {
      byUser.set(row.userId, row)
    }
    if (localUserRow) {
      byUser.set(localUserRow.userId, localUserRow)
    }

    const q = search.trim().toLowerCase()
    return Array.from(byUser.values())
      .filter((row) => {
        if (
          trackFilter !== 'All' &&
          !row.primaryTrack.toLowerCase().includes(trackFilter.toLowerCase())
        ) {
          return false
        }
        if (!q) return true
        return (
          row.displayName.toLowerCase().includes(q) ||
          row.primaryTrack.toLowerCase().includes(q) ||
          row.skillLevel.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => {
        const valA = a[sortBy] ?? -1
        const valB = b[sortBy] ?? -1
        if (valB !== valA) return valB - valA
        return b.totalPoints - a.totalPoints
      })
  }, [localUserRow, rpcRows, search, sortBy, trackFilter])

  const availableTracks = useMemo(() => {
    const set = new Set<string>(['All'])
    for (const row of rpcRows) {
      if (row.primaryTrack) set.add(row.primaryTrack)
    }
    if (localUserRow?.primaryTrack) {
      set.add(localUserRow.primaryTrack)
    }
    return Array.from(set)
  }, [localUserRow, rpcRows])

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Leaderboard"
          eyebrowColor="blue"
          title="Platform Standings & Verified Scores"
          subtitle="Live rankings computed exclusively from real contest points, solved problems, and passed certification assessments."
          actions={
            <Button
              variant="outline"
              size="md"
              disabled={loading}
              leftIcon={
                loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <RefreshCw className="h-4 w-4" />
                )
              }
              onClick={() => void loadLeaderboard()}
            >
              Refresh Standings
            </Button>
          }
        />

        <PhasePreviewNotice
          phaseLabel={
            isConfigured && rpcAvailable
              ? 'Supabase Live Leaderboard Aggregation'
              : isAuthenticated
                ? 'Verified Activity Standings'
                : 'Local Activity Standings'
          }
          description={
            isConfigured && rpcAvailable
              ? 'Standings query real points across authenticated users (Contest points + 25 pts/solved practice problem + 60 pts/passed assessment).'
              : 'Displaying only verified user activity with zero fabricated profiles or sample scores. Complete contests, practice interviews, or assessments to earn points.'
          }
        />

        {loadError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-500/40 bg-orange-500/10 px-4 py-3 text-xs text-orange-800 dark:text-orange-200">
            <span className="inline-flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-orange-500" />
              {loadError}
            </span>
            <Button variant="outline" size="sm" onClick={() => void loadLeaderboard()}>
              Retry
            </Button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative min-w-[210px] flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user, track, or skill tier..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100 dark:placeholder:text-slate-500"
            />
          </div>

          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            aria-label="Filter leaderboard by track"
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100"
          >
            {availableTracks.map((t) => (
              <option key={t} value={t}>
                Track: {t}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortField)}
            aria-label="Sort leaderboard"
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-100"
          >
            <option value="totalPoints">Sort: Total Points</option>
            <option value="solvedCount">Sort: Problems Solved</option>
            <option value="contestsCompleted">Sort: Contests</option>
            <option value="accuracyPercent">Sort: Avg Accuracy</option>
          </select>
        </div>

        {loading && mergedRows.length === 0 ? (
          <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white p-12 dark:border-slate-800 dark:bg-[#0d121a]">
            <div className="flex items-center gap-2.5 text-sm font-medium text-slate-500">
              <Loader2 className="h-5 w-5 animate-spin text-blue-500" />
              Loading verified leaderboard standings...
            </div>
          </div>
        ) : mergedRows.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0d121a]">
            <Trophy className="mx-auto h-8 w-8 text-slate-400" />
            <h2 className="mt-3 text-base font-bold text-slate-950 dark:text-white">
              No Leaderboard Activity Recorded Yet
            </h2>
            <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Standings appear once users complete coding contests, solve practice interview
              problems, or pass certification mock exams. No sample or synthetic rankings are shown.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <Link to="/compete">
                <Button variant="primary" size="sm" leftIcon={<Swords className="h-3.5 w-3.5" />}>
                  Join a Coding Contest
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
          <TiltCard glow="blue" maxTilt={1} className="overflow-x-auto p-0">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3.5">Rank</th>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Focus Track</th>
                  <th className="px-5 py-3.5">Points</th>
                  <th className="px-5 py-3.5">Solved</th>
                  <th className="px-5 py-3.5">Contests</th>
                  <th className="px-5 py-3.5">Accuracy</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
                {mergedRows.map((row, idx) => (
                  <tr
                    key={row.userId}
                    className={
                      row.isYou
                        ? 'bg-emerald-500/8'
                        : 'hover:bg-slate-50/70 dark:hover:bg-white/[0.02]'
                    }
                  >
                    <td className="px-5 py-3.5 font-mono font-bold">
                      <span className="inline-flex items-center gap-1.5 text-slate-900 dark:text-white">
                        {idx === 0 && <Trophy className="h-4 w-4 text-orange-500" />}#{idx + 1}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-slate-950 dark:text-white">
                          {row.displayName}
                        </span>
                        {row.isYou && <Badge color="green">You</Badge>}
                        <Badge color={LEVEL_BADGE_COLOR[row.skillLevel]}>{row.skillLevel}</Badge>
                      </div>
                      <p className="mt-0.5 font-mono text-[11px] text-slate-500">
                        {row.interviewsCompleted} interview(s) · {row.assessmentsPassed} passed cert(s)
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                      {row.primaryTrack}
                    </td>
                    <td className="px-5 py-3.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                      {row.totalPoints}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {row.solvedCount}
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-600 dark:text-slate-300">
                      {row.contestsCompleted}
                    </td>
                    <td className="px-5 py-3.5">
                      {row.accuracyPercent !== null ? (
                        <Badge color={row.accuracyPercent >= 80 ? 'green' : 'blue'}>
                          {row.accuracyPercent}%
                        </Badge>
                      ) : (
                        <span className="font-mono text-xs text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </TiltCard>
        )}
      </div>
    </AppShell>
  )
}
