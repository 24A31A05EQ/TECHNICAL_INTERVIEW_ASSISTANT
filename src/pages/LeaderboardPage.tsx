import { useMemo, useState } from 'react'
import { Flame, Search, Trophy } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useDemoState } from '../context/useDemoState'
import { DEMO_LEADERBOARD } from '../data/mockAssessments'

export function LeaderboardPage() {
  const { profile, interviewHistory, demoCertificates } = useDemoState()
  const [trackFilter, setTrackFilter] = useState('All')
  const [sortBy, setSortBy] = useState<'score' | 'accuracy' | 'streak'>('score')
  const [search, setSearch] = useState('')

  const userAvg =
    interviewHistory.length > 0
      ? Math.round(
          interviewHistory.reduce((acc, item) => acc + item.overallScore, 0) /
            interviewHistory.length,
        )
      : 80

  const combinedRows = useMemo(() => {
    const userRow = {
      id: 'demo-you',
      name: `${profile.fullName} (You · Demo)`,
      handle: '@you_demo',
      track: 'All Tracks',
      score: Math.min(990, 700 + interviewHistory.length * 25 + demoCertificates.length * 30),
      accuracy: userAvg,
      streak: 7,
      interviews: interviewHistory.length,
      isYou: true,
    }

    const base = [
      ...DEMO_LEADERBOARD.map((r) => ({ ...r, isYou: false })),
      userRow,
    ]

    return base
      .filter((row) => {
        if (trackFilter !== 'All' && !row.track.toLowerCase().includes(trackFilter.toLowerCase())) {
          return false
        }
        if (search.trim()) {
          const q = search.toLowerCase()
          return row.name.toLowerCase().includes(q) || row.track.toLowerCase().includes(q)
        }
        return true
      })
      .sort((a, b) => b[sortBy] - a[sortBy])
  }, [profile.fullName, interviewHistory.length, demoCertificates.length, userAvg, trackFilter, search, sortBy])

  const trackOptions = ['All', 'System Design', 'DSA', 'Java', 'SQL', 'React', 'Computer Networks']

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Leaderboard"
          eyebrowColor="blue"
          title="Demo Rankings & Performance Standings"
          subtitle="Filter by technical focus, sort by score/accuracy/streak, and compare your local demo progress."
        />

        <PhasePreviewNotice
          phaseLabel="Demo Leaderboard Data"
          description="Entries below are simulated sample profiles combined with your local demo interview & certificate count."
        />

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search candidate or track..."
              className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a]"
            />
          </div>

          <select
            value={trackFilter}
            onChange={(e) => setTrackFilter(e.target.value)}
            aria-label="Filter leaderboard by track"
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold dark:border-slate-800 dark:bg-[#0d121a]"
          >
            {trackOptions.map((t) => (
              <option key={t} value={t}>
                Track: {t}
              </option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as 'score' | 'accuracy' | 'streak')}
            aria-label="Sort leaderboard"
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold dark:border-slate-800 dark:bg-[#0d121a]"
          >
            <option value="score">Sort: Score</option>
            <option value="accuracy">Sort: Accuracy</option>
            <option value="streak">Sort: Streak</option>
          </select>
        </div>

        <TiltCard glow="blue" maxTilt={1} className="overflow-x-auto p-0">
          <table className="w-full min-w-[600px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-400">
              <tr>
                <th className="px-5 py-3.5">Rank</th>
                <th className="px-5 py-3.5">Candidate (Demo)</th>
                <th className="px-5 py-3.5">Primary Track</th>
                <th className="px-5 py-3.5">Score</th>
                <th className="px-5 py-3.5">Accuracy</th>
                <th className="px-5 py-3.5">Streak</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80 dark:divide-slate-800">
              {combinedRows.map((row, idx) => (
                <tr
                  key={row.id}
                  className={
                    row.isYou
                      ? 'bg-emerald-500/8'
                      : 'hover:bg-slate-50/70 dark:hover:bg-white/[0.02]'
                  }
                >
                  <td className="px-5 py-3.5 font-mono font-bold">
                    <span className="inline-flex items-center gap-1.5">
                      {idx === 0 && <Trophy className="h-4 w-4 text-orange-500" />}#{idx + 1}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-slate-950 dark:text-white">{row.name}</p>
                    <p className="font-mono text-[11px] text-slate-500">
                      {row.handle} · {row.interviews} sessions
                    </p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                    {row.track}
                  </td>
                  <td className="px-5 py-3.5 font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {row.score}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge color="blue">{row.accuracy}%</Badge>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-orange-500">
                      <Flame className="h-3.5 w-3.5" /> {row.streak}d
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </TiltCard>
      </div>
    </AppShell>
  )
}
