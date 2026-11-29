import { useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Briefcase,
  Check,
  CheckCircle2,
  Circle,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Lightbulb,
  Loader2,
  Sparkles,
  Target,
} from 'lucide-react'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { TiltCard } from '../ui/TiltCard'
import {
  CHAPTERS_BY_PATH,
  formatEstimatedReadTime,
  getAdjacentChapters,
  getLearningPathMeta,
} from '../../data/learningGuides'
import type {
  ChapterPracticeQuestion,
  LearningChapter,
  PracticeDifficulty,
} from '../../data/learningGuides'

interface LearningChapterViewProps {
  chapter: LearningChapter
  isCompleted: boolean
  isBookmarked: boolean
  explainingAi: boolean
  revealedAnswers: Record<string, boolean>
  onToggleAnswer: (key: string) => void
  onRevealGroup: (keys: string[], open: boolean) => void
  onToggleComplete: () => void
  onToggleBookmark: () => void
  onAskAi: (topic: string, category?: string) => void
  onBack: () => void
  onNavigateChapter: (chapterId: string) => void
}

const DIFFICULTY_FILTERS: ('All' | PracticeDifficulty)[] = [
  'All',
  'Beginner',
  'Intermediate',
  'Advanced',
]

function difficultyColor(diff: PracticeDifficulty): 'green' | 'blue' | 'orange' {
  if (diff === 'Beginner') return 'green'
  if (diff === 'Intermediate') return 'blue'
  return 'orange'
}

export function LearningChapterView({
  chapter,
  isCompleted,
  isBookmarked,
  explainingAi,
  revealedAnswers,
  onToggleAnswer,
  onRevealGroup,
  onToggleComplete,
  onToggleBookmark,
  onAskAi,
  onBack,
  onNavigateChapter,
}: LearningChapterViewProps) {
  const [difficultyFilter, setDifficultyFilter] = useState<'All' | PracticeDifficulty>('All')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  const pathMeta = getLearningPathMeta(chapter.pathId)
  const totalInPath = CHAPTERS_BY_PATH[chapter.pathId].length
  const { prev, next } = getAdjacentChapters(chapter.id)

  const visibleQuestions: ChapterPracticeQuestion[] = chapter.practiceQuestions.filter(
    (q) => difficultyFilter === 'All' || q.difficulty === difficultyFilter,
  )
  const visibleKeys = visibleQuestions.map((q) => q.id)
  const allVisibleRevealed =
    visibleKeys.length > 0 && visibleKeys.every((k) => Boolean(revealedAnswers[k]))

  const handleCopyCode = (id: string, text: string) => {
    void navigator.clipboard?.writeText(text)
    setCopiedId(id)
    window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1500)
  }

  return (
    <div className="space-y-5 animate-fade-slide-up">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="outline"
          size="sm"
          leftIcon={<ArrowLeft className="h-4 w-4" />}
          onClick={onBack}
        >
          All Learning Paths
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            size="sm"
            disabled={explainingAi}
            leftIcon={
              explainingAi ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )
            }
            onClick={() => onAskAi(chapter.title, chapter.category)}
          >
            {explainingAi ? 'Explaining...' : 'Explain with AI'}
          </Button>
          <Button
            variant={isCompleted ? 'accent' : 'outline'}
            size="sm"
            leftIcon={
              isCompleted ? (
                <CheckCircle2 className="h-4 w-4" />
              ) : (
                <Circle className="h-4 w-4" />
              )
            }
            onClick={onToggleComplete}
          >
            {isCompleted ? 'Completed' : 'Mark Complete'}
          </Button>
          <Button
            variant={isBookmarked ? 'secondary' : 'outline'}
            size="sm"
            leftIcon={<Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />}
            onClick={onToggleBookmark}
          >
            {isBookmarked ? 'Bookmarked' : 'Bookmark'}
          </Button>
        </div>
      </div>

      {/* Main Chapter Container */}
      <TiltCard glow={chapter.accent} maxTilt={0.6} className="space-y-6 p-5 sm:p-7">
        {/* Chapter Header */}
        <header className="border-b border-slate-200 pb-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-2">
            <Badge color={pathMeta.accent}>{pathMeta.title}</Badge>
            <Badge color="neutral">
              Chapter {chapter.order} of {totalInPath}
            </Badge>
            <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-300">
              <Clock className="h-3 w-3 text-emerald-500" />
              {formatEstimatedReadTime(chapter)}
            </span>
          </div>

          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white sm:text-3xl">
            {chapter.title}
          </h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {chapter.summary}
          </p>
        </header>

        {/* Introduction */}
        <section className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 sm:p-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
            Introduction
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
            {chapter.introduction}
          </p>
        </section>

        {/* Progressive Subtopics */}
        <section className="space-y-5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Deep Dive &amp; Core Concepts ({chapter.subtopics.length} Sections)
          </h3>

          {chapter.subtopics.map((sub, idx) => (
            <article
              key={sub.title}
              className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 dark:border-slate-800 dark:bg-[#090d14]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-base font-bold text-slate-950 dark:text-white">
                  {sub.title}
                </h4>
                <button
                  type="button"
                  disabled={explainingAi}
                  onClick={() => onAskAi(`${chapter.title}: ${sub.title}`, chapter.category)}
                  className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 disabled:opacity-50 dark:text-emerald-300 cursor-pointer"
                >
                  <Sparkles className="h-3 w-3" />
                  Ask AI to clarify
                </button>
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {sub.explanation}
              </p>

              {sub.table && (
                <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0d121a]">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/70">
                        {sub.table.headers.map((head) => (
                          <th
                            key={head}
                            className="px-3 py-2 font-bold text-slate-800 dark:text-slate-200"
                          >
                            {head}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/70">
                      {sub.table.rows.map((row, rIdx) => (
                        <tr key={`${idx}-r-${rIdx}`}>
                          {row.map((cell, cIdx) => (
                            <td
                              key={`${idx}-r-${rIdx}-c-${cIdx}`}
                              className="px-3 py-2 text-slate-700 dark:text-slate-300"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sub.diagram && (
                <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-900 p-3.5 font-mono text-[11px] leading-relaxed text-sky-300 dark:border-slate-800">
                  <code>{sub.diagram}</code>
                </pre>
              )}

              {sub.code && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-orange-500">
                      {sub.codeTitle || 'Code Example'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyCode(`sub-${idx}`, sub.code!)}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-semibold text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-300 cursor-pointer"
                    >
                      {copiedId === `sub-${idx}` ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-500" /> Copied
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" /> Copy
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-300">
                    <code>{sub.code}</code>
                  </pre>
                </div>
              )}
            </article>
          ))}
        </section>

        {/* Real-World Applications & Interview Relevance */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <Briefcase className="h-3.5 w-3.5" /> Real-World Applications
            </h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {chapter.realWorldApplications.map((app) => (
                <li key={app}>{app}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-blue-500/25 bg-blue-500/5 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
              <Target className="h-3.5 w-3.5" /> Interview Relevance
            </h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {chapter.interviewRelevance.map((ir) => (
                <li key={ir}>{ir}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Key Takeaways & Common Mistakes */}
        <section className="grid gap-4 md:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              <Lightbulb className="h-3.5 w-3.5" /> Key Takeaways
            </h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {chapter.keyTakeaways.map((kt) => (
                <li key={kt}>{kt}</li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-orange-500/25 bg-orange-500/5 p-4">
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
              <AlertTriangle className="h-3.5 w-3.5" /> Common Mistakes to Avoid
            </h3>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
              {chapter.commonMistakes.map((cm) => (
                <li key={cm}>{cm}</li>
              ))}
            </ul>
          </div>
        </section>

        {/* Interactive Difficulty-Tiered Practice Questions */}
        <section className="space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                Practice Questions &amp; Solutions
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Attempt each problem first, then reveal the solution and explanation.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#090d14]">
                {DIFFICULTY_FILTERS.map((diff) => {
                  const count =
                    diff === 'All'
                      ? chapter.practiceQuestions.length
                      : chapter.practiceQuestions.filter((q) => q.difficulty === diff).length
                  return (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setDifficultyFilter(diff)}
                      className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors cursor-pointer ${
                        difficultyFilter === diff
                          ? 'bg-blue-600 text-white'
                          : 'text-slate-600 hover:text-slate-950 dark:text-slate-400 dark:hover:text-white'
                      }`}
                    >
                      {diff} ({count})
                    </button>
                  )
                })}
              </div>

              {visibleKeys.length > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={
                    allVisibleRevealed ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )
                  }
                  onClick={() => onRevealGroup(visibleKeys, !allVisibleRevealed)}
                >
                  {allVisibleRevealed ? 'Hide All' : 'Reveal All'}
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-3">
            {visibleQuestions.map((pq, idx) => {
              const open = Boolean(revealedAnswers[pq.id])
              return (
                <div
                  key={pq.id}
                  className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1 min-w-[220px]">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge color={difficultyColor(pq.difficulty)}>{pq.difficulty}</Badge>
                        <Badge color="neutral">{pq.kind}</Badge>
                        <span className="font-mono text-[11px] text-slate-400">
                          Q{idx + 1}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm font-bold leading-relaxed text-slate-900 dark:text-white">
                        {pq.question}
                      </p>
                    </div>

                    <Button
                      variant={open ? 'secondary' : 'outline'}
                      size="sm"
                      leftIcon={open ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      onClick={() => onToggleAnswer(pq.id)}
                    >
                      {open ? 'Hide Answer' : 'Reveal Answer'}
                    </Button>
                  </div>

                  {open && (
                    <div className="mt-3 space-y-2.5 border-t border-slate-200 pt-3 dark:border-slate-800 animate-fade-slide-up">
                      <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/8 p-3 text-xs leading-relaxed text-emerald-900 dark:text-emerald-200">
                        <span className="font-bold">Answer: </span>
                        {pq.answer}
                      </div>
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                        <span className="font-bold text-blue-600 dark:text-blue-400">
                          Why this works:{' '}
                        </span>
                        {pq.explanation}
                      </p>
                      {pq.solutionCode && (
                        <div>
                          <div className="mb-1 flex items-center justify-between">
                            <span className="font-mono text-[11px] font-semibold text-slate-500">
                              Reference Solution ({pq.solutionLanguage || 'code'})
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyCode(`sol-${pq.id}`, pq.solutionCode!)}
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                            >
                              {copiedId === `sol-${pq.id}` ? (
                                <>
                                  <Check className="h-3 w-3 text-emerald-500" /> Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" /> Copy
                                </>
                              )}
                            </button>
                          </div>
                          <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-300">
                            <code>{pq.solutionCode}</code>
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* Bottom Prev / Next Chapter Navigation */}
        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5 dark:border-slate-800">
          <div>
            {prev ? (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ArrowLeft className="h-3.5 w-3.5" />}
                onClick={() => onNavigateChapter(prev.id)}
              >
                Prev: {prev.title}
              </Button>
            ) : (
              <Button variant="ghost" size="sm" onClick={onBack}>
                Back to Learning Paths
              </Button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!isCompleted && (
              <Button
                variant="primary"
                size="sm"
                leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                onClick={onToggleComplete}
              >
                Mark Chapter Completed
              </Button>
            )}
            {next && (
              <Button
                variant="secondary"
                size="sm"
                rightIcon={<ArrowRight className="h-3.5 w-3.5" />}
                onClick={() => onNavigateChapter(next.id)}
              >
                Next: {next.title}
              </Button>
            )}
          </div>
        </footer>
      </TiltCard>
    </div>
  )
}
