import { useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import {
  Award,
  Bookmark,
  CheckCircle2,
  Clock,
  Layers,
  Search,
  Sparkles,
  TrendingUp,
} from 'lucide-react'
import {
  CERT_CATALOG_CATEGORIES,
} from '../../data/certificationCatalog'
import type {
  CertCatalogCategory,
  CertificationCatalogTrack,
} from '../../data/certificationCatalog'
import { CERT_FORMAT_LABELS } from '../../lib/certificationExam'
import type { AssessmentHistoryRecord, DemoCertificate } from '../../context/useDemoState'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { TiltCard } from '../ui/TiltCard'

interface CertCatalogViewProps {
  tracks: CertificationCatalogTrack[]
  assessmentHistory: AssessmentHistoryRecord[]
  demoCertificates: DemoCertificate[]
  isBookmarked: (id: string) => boolean
  pendingBookmarkIds: string[]
  onToggleBookmark: (track: CertificationCatalogTrack) => void
  onSelectTrack: (track: CertificationCatalogTrack) => void
  onViewCertificate: (cert: DemoCertificate) => void
  readinessSection?: ReactNode
}

const DIFFICULTY_BADGE: Record<CertificationCatalogTrack['difficulty'], 'green' | 'blue' | 'orange'> = {
  Beginner: 'green',
  Intermediate: 'blue',
  Advanced: 'orange',
}

export function CertCatalogView({
  tracks,
  assessmentHistory,
  demoCertificates,
  isBookmarked,
  pendingBookmarkIds,
  onToggleBookmark,
  onSelectTrack,
  onViewCertificate,
  readinessSection,
}: CertCatalogViewProps) {
  const [selectedCategory, setSelectedCategory] = useState<'All' | CertCatalogCategory>('All')
  const [searchQuery, setSearchQuery] = useState('')

  const bestScoreByTrack = useMemo(() => {
    const map = new Map<string, AssessmentHistoryRecord>()
    for (const item of assessmentHistory) {
      const existing = map.get(item.trackId)
      if (!existing || item.scorePercent > existing.scorePercent) {
        map.set(item.trackId, item)
      }
    }
    return map
  }, [assessmentHistory])

  const certByTrackId = useMemo(() => {
    const map = new Map<string, DemoCertificate>()
    for (const cert of demoCertificates) {
      if (!map.has(cert.trackId)) {
        map.set(cert.trackId, cert)
      }
    }
    return map
  }, [demoCertificates])

  const filteredTracks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return tracks.filter((track) => {
      if (selectedCategory !== 'All' && track.catalogCategory !== selectedCategory) {
        return false
      }
      if (!query) return true
      const domainText = track.domains
        .map((d) => `${d.name} ${d.topics.join(' ')}`)
        .join(' ')
        .toLowerCase()
      return (
        track.name.toLowerCase().includes(query) ||
        track.category.toLowerCase().includes(query) ||
        track.catalogCategory.toLowerCase().includes(query) ||
        track.description.toLowerCase().includes(query) ||
        domainText.includes(query)
      )
    })
  }, [tracks, selectedCategory, searchQuery])

  const groupedSections = useMemo(() => {
    const categoriesToRender =
      selectedCategory === 'All' ? CERT_CATALOG_CATEGORIES : [selectedCategory]
    return categoriesToRender
      .map((cat) => ({
        category: cat,
        items: filteredTracks.filter((t) => t.catalogCategory === cat),
      }))
      .filter((section) => section.items.length > 0)
  }, [filteredTracks, selectedCategory])

  const stats = useMemo(() => {
    const attempts = assessmentHistory.length
    if (attempts === 0) {
      return { attempts: 0, avgScore: 0, bestScore: 0, passedCount: 0 }
    }
    const avgScore = Math.round(
      assessmentHistory.reduce((sum, r) => sum + r.scorePercent, 0) / attempts,
    )
    const bestScore = Math.max(...assessmentHistory.map((r) => r.scorePercent))
    const passedCount = assessmentHistory.filter((r) => r.passed).length
    return { attempts, avgScore, bestScore, passedCount }
  }, [assessmentHistory])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 rounded-2xl border border-blue-500/25 bg-blue-500/5 px-4 py-3.5 text-xs text-slate-700 dark:text-slate-300 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-blue-500" />
          <p className="leading-relaxed">
            <span className="font-semibold text-slate-900 dark:text-white">
              Practice Mock Exam Catalog ({tracks.length} Tracks):
            </span>{' '}
            Questions are AI-generated from certification-inspired topic blueprints for realistic mock
            exam preparation. These are original practice assessments, not official vendor exam banks.
          </p>
        </div>
        <Badge color="blue" className="shrink-0">
          10 / 12 / 15 Question Modes
        </Badge>
      </div>

      {/* Filter Toolbar */}
      <div className="space-y-3 rounded-2xl border border-slate-200/90 bg-white p-4 dark:border-slate-800/90 dark:bg-[#0d121a]">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search certifications, domains, AWS, Azure, Python, SQL, cybersecurity..."
              aria-label="Search certification tracks"
              className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-100 dark:focus:border-emerald-500"
            />
          </div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Showing <span className="font-bold text-slate-900 dark:text-white">{filteredTracks.length}</span>{' '}
            of {tracks.length} practice tracks
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
              selectedCategory === 'All'
                ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0a0f16] dark:text-slate-400'
            }`}
          >
            All ({tracks.length})
          </button>
          {CERT_CATALOG_CATEGORIES.map((category) => {
            const count = tracks.filter((t) => t.catalogCategory === category).length
            const active = selectedCategory === category
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0a0f16] dark:text-slate-400'
                }`}
              >
                {category} ({count})
              </button>
            )
          })}
        </div>
      </div>

      {/* Track Sections */}
      {groupedSections.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#0d121a]">
          <p className="text-sm font-semibold text-slate-900 dark:text-white">
            No certification tracks matched &ldquo;{searchQuery}&rdquo;.
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Clear your search or switch category filters to browse all 20 practice tracks.
          </p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setSelectedCategory('All')
              setSearchQuery('')
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="space-y-8">
          {groupedSections.map((section) => (
            <section key={section.category} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-emerald-500" />
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    {section.category}
                  </h2>
                </div>
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {section.items.length} practice {section.items.length === 1 ? 'track' : 'tracks'}
                </span>
              </div>

              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {section.items.map((track) => {
                  const earnedCert = certByTrackId.get(track.id)
                  const bestAttempt = bestScoreByTrack.get(track.id)
                  const bookmarked = isBookmarked(track.id)
                  const pending = pendingBookmarkIds.includes(track.id)

                  return (
                    <TiltCard
                      key={track.id}
                      glow={track.accent}
                      maxTilt={3}
                      className="flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <Badge color={DIFFICULTY_BADGE[track.difficulty]} dot>
                              {track.difficulty}
                            </Badge>
                            {earnedCert ? (
                              <Badge color="green">Certified ({earnedCert.scorePercent}%)</Badge>
                            ) : bestAttempt ? (
                              <Badge color={bestAttempt.passed ? 'green' : 'neutral'}>
                                Best {bestAttempt.scorePercent}%
                              </Badge>
                            ) : null}
                          </div>
                          <button
                            type="button"
                            disabled={pending}
                            aria-pressed={bookmarked}
                            aria-label={
                              bookmarked
                                ? `Remove ${track.name} from bookmarks`
                                : `Bookmark ${track.name}`
                            }
                            onClick={() => onToggleBookmark(track)}
                            className={`inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border transition-colors ${
                              bookmarked
                                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : 'border-slate-200 bg-slate-50 text-slate-500 hover:border-slate-300 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-400'
                            }`}
                          >
                            <Bookmark className={`h-4 w-4 ${bookmarked ? 'fill-current' : ''}`} />
                          </button>
                        </div>

                        <div>
                          <h3 className="text-base font-bold leading-snug text-slate-900 dark:text-white">
                            {track.name}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                            {track.description}
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                            Exam Domains ({track.domains.length})
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {track.domains.slice(0, 3).map((domain) => (
                              <span
                                key={domain.name}
                                className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700 dark:bg-white/5 dark:text-slate-300"
                              >
                                {domain.name}
                              </span>
                            ))}
                            {track.domains.length > 3 && (
                              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500 dark:bg-white/5 dark:text-slate-400">
                                +{track.domains.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                          {track.allowedFormats.map((fmt) => (
                            <span
                              key={fmt}
                              className="rounded-full border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:border-slate-800 dark:text-slate-400"
                            >
                              {CERT_FORMAT_LABELS[fmt]}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3 border-t border-slate-200/80 pt-3 dark:border-slate-800/80">
                        <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 dark:text-slate-400">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {track.durationMinutesByCount[10]}–{track.durationMinutesByCount[15]} min
                          </span>
                          <span>10 / 12 / 15 Questions</span>
                        </div>

                        <div className="flex gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            className="flex-1"
                            onClick={() => onSelectTrack(track)}
                          >
                            Configure Mock Exam
                          </Button>
                          {earnedCert && (
                            <Button
                              variant="outline"
                              size="sm"
                              leftIcon={<Award className="h-3.5 w-3.5" />}
                              onClick={() => onViewCertificate(earnedCert)}
                            >
                              Cert
                            </Button>
                          )}
                        </div>
                      </div>
                    </TiltCard>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Optional Interview Readiness Certificate Section */}
      {readinessSection}

      {/* Practice History & Earned Certificates */}
      <section className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-6 dark:border-slate-800/90 dark:bg-[#0d121a]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <TrendingUp className="h-5 w-5 text-blue-500" />
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Certification Practice History
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real scored mock exam attempts and platform certificates saved to your profile.
              </p>
            </div>
          </div>
          {stats.attempts > 0 && (
            <div className="flex flex-wrap gap-2">
              <Badge color="neutral">{stats.attempts} Attempts</Badge>
              <Badge color="blue">Avg {stats.avgScore}%</Badge>
              <Badge color="green">Best {stats.bestScore}%</Badge>
              <Badge color="orange">{stats.passedCount} Passed</Badge>
            </div>
          )}
        </div>

        {assessmentHistory.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-6 text-center dark:border-slate-800 dark:bg-[#090d14]">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">
              No certification mock exam attempts recorded yet
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Choose any certification track above, select 10, 12, or 15 questions, and complete a timed
              exam to record your score and domain analytics here.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 pr-4">Track</th>
                  <th className="py-2.5 pr-4">Category</th>
                  <th className="py-2.5 pr-4">Score</th>
                  <th className="py-2.5 pr-4">Questions</th>
                  <th className="py-2.5 pr-4">Outcome</th>
                  <th className="py-2.5">Completed</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                {assessmentHistory.slice(0, 12).map((item) => (
                  <tr key={item.id}>
                    <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">
                      {item.trackName}
                    </td>
                    <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">{item.category}</td>
                    <td className="py-3 pr-4 font-mono font-bold text-slate-900 dark:text-white">
                      {item.scorePercent}%
                    </td>
                    <td className="py-3 pr-4 font-mono text-slate-600 dark:text-slate-400">
                      {item.correctCount}/{item.totalQuestions}
                    </td>
                    <td className="py-3 pr-4">
                      <Badge color={item.passed ? 'green' : 'orange'}>
                        {item.passed ? 'Passed' : 'Needs Review'}
                      </Badge>
                    </td>
                    <td className="py-3 text-slate-500 dark:text-slate-400">
                      {item.dateLabel || new Date(item.completedAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {demoCertificates.length > 0 && (
          <div className="border-t border-slate-200 pt-4 dark:border-slate-800">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Generated Certificates ({demoCertificates.length})
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {demoCertificates.map((cert) => (
                <div
                  key={cert.certificateCode}
                  className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-slate-900 dark:text-white">
                      {cert.trackName}
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-emerald-700 dark:text-emerald-300">
                      {cert.scorePercent}% · {cert.certificateCode}
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onViewCertificate(cert)}
                  >
                    Open
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  )
}
