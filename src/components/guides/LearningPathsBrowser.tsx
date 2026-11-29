import { useState } from 'react'
import {
  Bookmark,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Clock,
  ListChecks,
} from 'lucide-react'
import { Badge } from '../ui/Badge'
import { TiltCard } from '../ui/TiltCard'
import {
  CHAPTERS_BY_PATH,
  LEARNING_PATHS,
  formatEstimatedReadTime,
} from '../../data/learningGuides'
import type { LearningChapter, LearningPathId } from '../../data/learningGuides'

interface LearningPathsBrowserProps {
  query: string
  selectedPathFilter: LearningPathId | 'all'
  onSelectPathFilter: (pathId: LearningPathId | 'all') => void
  onOpenChapter: (chapterId: string) => void
  completedTopicIds: string[]
  onToggleComplete: (chapterId: string) => void
  isBookmarked: (id: string) => boolean
  onToggleBookmark: (chapter: LearningChapter) => void
}

export function LearningPathsBrowser({
  query,
  selectedPathFilter,
  onSelectPathFilter,
  onOpenChapter,
  completedTopicIds,
  onToggleComplete,
  isBookmarked,
  onToggleBookmark,
}: LearningPathsBrowserProps) {
  const [expandedPaths, setExpandedPaths] = useState<Record<LearningPathId, boolean>>({
    'java-spring': true,
    'react-js': true,
    dsa: false,
    'sql-postgres': false,
    'system-design': false,
  })

  const normalizedQuery = query.trim().toLowerCase()
  const isSearching = normalizedQuery.length > 0

  const togglePath = (pathId: LearningPathId) => {
    setExpandedPaths((prev) => ({ ...prev, [pathId]: !prev[pathId] }))
  }

  const visiblePaths = LEARNING_PATHS.filter(
    (p) => selectedPathFilter === 'all' || p.id === selectedPathFilter,
  )

  const totalChapters = LEARNING_PATHS.reduce(
    (sum, p) => sum + CHAPTERS_BY_PATH[p.id].length,
    0,
  )
  const completedTotal = LEARNING_PATHS.reduce(
    (sum, p) =>
      sum + CHAPTERS_BY_PATH[p.id].filter((c) => completedTopicIds.includes(c.id)).length,
    0,
  )
  const overallPct = Math.round((completedTotal / Math.max(1, totalChapters)) * 100)

  const pathSections = visiblePaths
    .map((pathMeta) => {
      const allInPath = CHAPTERS_BY_PATH[pathMeta.id]
      const filteredChapters = isSearching
        ? allInPath.filter(
            (c) =>
              c.title.toLowerCase().includes(normalizedQuery) ||
              c.summary.toLowerCase().includes(normalizedQuery) ||
              c.subtopics.some((s) => s.title.toLowerCase().includes(normalizedQuery)) ||
              c.keyTakeaways.some((k) => k.toLowerCase().includes(normalizedQuery)),
          )
        : allInPath

      return { pathMeta, allInPath, filteredChapters }
    })
    .filter((section) => !isSearching || section.filteredChapters.length > 0)

  const matchedAcrossAll = pathSections.reduce(
    (sum, s) => sum + s.filteredChapters.length,
    0,
  )

  const pathCards = pathSections.map(({ pathMeta, allInPath, filteredChapters }) => {
    const doneInPath = allInPath.filter((c) => completedTopicIds.includes(c.id)).length
    const pathPct = Math.round((doneInPath / Math.max(1, allInPath.length)) * 100)
    const isExpanded = isSearching || selectedPathFilter !== 'all' || expandedPaths[pathMeta.id]

    return (
      <div
        key={pathMeta.id}
        className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-[#0d121a]"
      >
        <button
          type="button"
          onClick={() => togglePath(pathMeta.id)}
          aria-expanded={isExpanded}
          className="flex w-full flex-wrap items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.02] cursor-pointer"
        >
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              {isExpanded ? (
                <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
              ) : (
                <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
              )}
              <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                {pathMeta.title}
              </h3>
              <Badge color={pathMeta.accent}>
                {allInPath.length} Chapters
              </Badge>
              {isSearching && (
                <Badge color="neutral">{filteredChapters.length} match(es)</Badge>
              )}
            </div>
            <p className="pl-6 text-xs text-slate-600 dark:text-slate-400">
              {pathMeta.description}
            </p>
          </div>

          <div className="min-w-[170px] pl-6 sm:pl-0">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="text-slate-500 dark:text-slate-400">
                {doneInPath}/{allInPath.length} completed
              </span>
              <span className="font-mono text-emerald-600 dark:text-emerald-400">
                {pathPct}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                style={{ width: `${pathPct}%` }}
                className="h-full rounded-full bg-emerald-500 transition-all duration-300"
              />
            </div>
          </div>
        </button>

        {isExpanded && (
          <div className="border-t border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#090d14]/60">
            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredChapters.map((chapter) => {
                const done = completedTopicIds.includes(chapter.id)
                const saved = isBookmarked(chapter.id)
                return (
                  <TiltCard
                    key={chapter.id}
                    glow={done ? 'green' : chapter.accent}
                    maxTilt={1.5}
                    onClick={() => onOpenChapter(chapter.id)}
                    className={`flex flex-col justify-between p-4 ${
                      done ? 'border-emerald-500/40' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[11px] font-bold text-slate-400 dark:text-slate-500">
                          CH {String(chapter.order).padStart(2, '0')}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-label={done ? 'Mark chapter incomplete' : 'Mark chapter completed'}
                            onClick={(e) => {
                              e.stopPropagation()
                              onToggleComplete(chapter.id)
                            }}
                            className={`rounded-lg p-1 transition-colors cursor-pointer ${
                              done
                                ? 'text-emerald-500'
                                : 'text-slate-400 hover:text-emerald-500'
                            }`}
                            title={done ? 'Completed' : 'Mark completed'}
                          >
                            {done ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              <Circle className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            aria-label={saved ? 'Remove bookmark' : 'Bookmark chapter'}
                            onClick={(e) => {
                              e.stopPropagation()
                              onToggleBookmark(chapter)
                            }}
                            className={`rounded-lg p-1 transition-colors cursor-pointer ${
                              saved ? 'text-blue-500' : 'text-slate-400 hover:text-blue-500'
                            }`}
                            title={saved ? 'Bookmarked' : 'Bookmark chapter'}
                          >
                            <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                          </button>
                        </div>
                      </div>

                      <h4 className="mt-2 text-sm font-bold text-slate-950 dark:text-white">
                        {chapter.title}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                        {chapter.summary}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 pt-3 text-[11px] dark:border-slate-800">
                      <div className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatEstimatedReadTime(chapter)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <ListChecks className="h-3 w-3" />
                          {chapter.practiceQuestions.length} Qs
                        </span>
                      </div>
                      <span className="font-semibold text-blue-600 dark:text-blue-400">
                        Read →
                      </span>
                    </div>
                  </TiltCard>
                )
              })}
            </div>
          </div>
        )}
      </div>
    )
  })

  return (
    <div className="space-y-4">
      {/* Overall Track Filter & Progress Summary Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d121a]">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectPathFilter('all')}
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              selectedPathFilter === 'all'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            All Tracks ({totalChapters})
          </button>
          {LEARNING_PATHS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onSelectPathFilter(p.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                selectedPathFilter === p.id
                  ? 'bg-emerald-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {p.shortTitle} ({CHAPTERS_BY_PATH[p.id].length})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
          <BookOpen className="h-3.5 w-3.5 text-emerald-500" />
          <span>
            Overall Progress: {completedTotal}/{totalChapters} ({overallPct}%)
          </span>
        </div>
      </div>

      {isSearching && matchedAcrossAll === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-200 p-8 text-center dark:border-slate-800">
          <p className="text-sm font-bold text-slate-900 dark:text-white">
            No learning chapters match "{query}"
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Try another keyword or ask the AI Technical Concept Explainer above for an instant breakdown.
          </p>
        </div>
      ) : (
        <div className="space-y-4">{pathCards}</div>
      )}
    </div>
  )
}
