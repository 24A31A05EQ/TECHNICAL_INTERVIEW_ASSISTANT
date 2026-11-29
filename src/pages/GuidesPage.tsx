import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  Circle,
  Compass,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Search,
  Sparkles,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { LearningChapterView } from '../components/guides/LearningChapterView'
import { LearningPathsBrowser } from '../components/guides/LearningPathsBrowser'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useDemoState } from '../context/useDemoState'
import {
  ALL_LEARNING_CHAPTERS,
  CHAPTERS_BY_PATH,
  LEARNING_PATHS,
  findLearningChapterById,
  formatEstimatedReadTime,
} from '../data/learningGuides'
import type { LearningPathId, PracticeDifficulty } from '../data/learningGuides'
import { PREPARATION_KITS } from '../data/mockContent'
import { DIFFICULTY_LEVELS } from '../data/navigation'
import type { DifficultyLevel } from '../data/navigation'
import { AiClientError, requestConceptExplanation } from '../lib/aiClient'
import type { AiConceptExplanation } from '../lib/aiClient'

const GUIDE_TABS = ['Learning Paths', 'Roadmaps', 'Practice Questions', 'Prep Kits'] as const

export function GuidesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const {
    isBookmarked,
    toggleBookmark,
    completedKitTopics,
    toggleKitTopic,
    completedGuideTopics,
    toggleGuideTopic,
  } = useDemoState()

  const tabParam = searchParams.get('tab')
  const topicParam = searchParams.get('topic')
  const kitParam = searchParams.get('kit')

  const initialTab: (typeof GUIDE_TABS)[number] =
    tabParam === 'kits'
      ? 'Prep Kits'
      : tabParam === 'roadmaps'
        ? 'Roadmaps'
        : tabParam === 'questions'
          ? 'Practice Questions'
          : 'Learning Paths'

  const [activeTab, setActiveTab] = useState<(typeof GUIDE_TABS)[number]>(initialTab)
  const [query, setQuery] = useState('')
  const [selectedPathFilter, setSelectedPathFilter] = useState<LearningPathId | 'all'>('all')
  const [practiceDifficulty, setPracticeDifficulty] = useState<'All' | PracticeDifficulty>('All')
  const [revealedAnswers, setRevealedAnswers] = useState<Record<string, boolean>>({})

  // AI Concept Explainer state
  const [conceptInput, setConceptInput] = useState('')
  const [conceptLevel, setConceptLevel] = useState<DifficultyLevel>('Intermediate')
  const [explaining, setExplaining] = useState(false)
  const [explainError, setExplainError] = useState<string | null>(null)
  const [aiExplanation, setAiExplanation] = useState<AiConceptExplanation | null>(null)

  const runConceptExplainer = async (topicText: string, category?: string) => {
    const trimmed = topicText.trim()
    if (trimmed.length < 2) {
      setExplainError('Enter a technical concept (at least 2 characters) to explain.')
      return
    }
    setConceptInput(trimmed)
    setExplainError(null)
    setExplaining(true)
    if (typeof window !== 'undefined') {
      document.getElementById('ai-concept-explainer')?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      })
    }
    try {
      const result = await requestConceptExplanation({
        topic: trimmed,
        category,
        level: conceptLevel,
      })
      setAiExplanation(result)
    } catch (err) {
      setExplainError(
        err instanceof AiClientError
          ? err.message
          : 'Failed to generate concept explanation with Cloud AI.',
      )
    } finally {
      setExplaining(false)
    }
  }

  const selectedChapter = findLearningChapterById(topicParam)
  const selectedKit = PREPARATION_KITS.find((k) => k.id === kitParam) ?? null

  const filteredPracticeItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    return ALL_LEARNING_CHAPTERS.filter(
      (ch) => selectedPathFilter === 'all' || ch.pathId === selectedPathFilter,
    ).flatMap((ch) =>
      ch.practiceQuestions
        .filter((pq) => practiceDifficulty === 'All' || pq.difficulty === practiceDifficulty)
        .filter(
          (pq) =>
            !q ||
            pq.question.toLowerCase().includes(q) ||
            ch.title.toLowerCase().includes(q) ||
            ch.category.toLowerCase().includes(q),
        )
        .map((pq) => ({ chapter: ch, pq })),
    )
  }, [query, selectedPathFilter, practiceDifficulty])

  const switchTab = (tab: (typeof GUIDE_TABS)[number]) => {
    setActiveTab(tab)
    const nextTabParam =
      tab === 'Prep Kits'
        ? 'kits'
        : tab === 'Roadmaps'
          ? 'roadmaps'
          : tab === 'Practice Questions'
            ? 'questions'
            : 'topics'
    setSearchParams({ tab: nextTabParam })
  }

  const toggleAnswer = (key: string) => {
    setRevealedAnswers((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const setAnswerGroup = (keys: string[], open: boolean) => {
    setRevealedAnswers((prev) => {
      const next = { ...prev }
      for (const k of keys) next[k] = open
      return next
    })
  }

  const openChapter = (chapterId: string) => {
    setSearchParams({ topic: chapterId })
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Structured Learning Platform"
          eyebrowColor="blue"
          title="Technical Learning Guides, Paths & Practice"
          subtitle="Master 75 structured chapters across Java & Spring Boot, React & JavaScript, DSA, SQL & PostgreSQL, and System Design — complete with exercises and AI concept explanations."
        />

        <PhasePreviewNotice
          phaseLabel="Structured Chapters · Local Progress & Bookmarks"
          description="Chapter completion progress and Preparation Kits persist in browser storage; Bookmarks sync with your Supabase account, and AI Concept Explainer runs server-side."
        />

        {/* AI Concept Explainer (integrated across Learning Guides & chapters) */}
        {!selectedKit && (
          <div id="ai-concept-explainer">
            <TiltCard glow="green" maxTilt={1} className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-emerald-500" />
                  <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                    AI Technical Concept Explainer
                  </h2>
                </div>
                <Badge color="green">Server-Side AI</Badge>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  void runConceptExplainer(conceptInput, selectedChapter?.category)
                }}
                className="flex flex-wrap gap-2.5"
              >
                <input
                  type="text"
                  value={conceptInput}
                  onChange={(e) => {
                    setConceptInput(e.target.value)
                    if (explainError) setExplainError(null)
                  }}
                  placeholder="Ask AI to explain any concept (e.g. MVCC, CAP theorem, React Fiber, Spring AOP)..."
                  className="h-10 min-w-[240px] flex-1 rounded-xl border border-slate-200 bg-white px-3.5 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14]"
                />
                <select
                  value={conceptLevel}
                  onChange={(e) => setConceptLevel(e.target.value as DifficultyLevel)}
                  aria-label="Explanation depth"
                  className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold dark:border-slate-800 dark:bg-[#090d14]"
                >
                  {DIFFICULTY_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={explaining}
                  leftIcon={
                    explaining ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )
                  }
                >
                  {explaining ? 'Explaining...' : 'Explain Concept'}
                </Button>
              </form>

              {explainError && (
                <div className="flex items-start gap-2 rounded-xl border border-orange-500/35 bg-orange-500/10 p-3 text-xs text-orange-700 dark:text-orange-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
                  <span>{explainError}</span>
                </div>
              )}

              {aiExplanation && (
                <div className="space-y-4 rounded-2xl border border-emerald-500/30 bg-slate-50 p-4 dark:bg-[#090d14] animate-fade-slide-up">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                    <div>
                      <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                        {aiExplanation.title}
                      </h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        {aiExplanation.summary}
                      </p>
                    </div>
                  {(() => {
                    const aiBookmarkId = `ai-concept-${aiExplanation.title
                      .toLowerCase()
                      .replace(/[^a-z0-9]+/g, '-')
                      .replace(/(^-|-$)/g, '')}`
                    const aiSaved = isBookmarked(aiBookmarkId)
                    return (
                      <Button
                        variant={aiSaved ? 'secondary' : 'outline'}
                        size="sm"
                        leftIcon={<Bookmark className={`h-3.5 w-3.5 ${aiSaved ? 'fill-current' : ''}`} />}
                        onClick={() =>
                          toggleBookmark({
                            id: aiBookmarkId,
                            type: 'resource',
                            title: `AI Concept: ${aiExplanation.title}`,
                            category: conceptLevel,
                            summary: aiExplanation.summary,
                            targetPath: '/guides',
                          })
                        }
                      >
                        {aiSaved ? 'Bookmarked' : 'Save to Bookmarks'}
                      </Button>
                    )
                  })()}
                  </div>

                  <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                    <span className="font-bold text-emerald-500">Intuition: </span>
                    {aiExplanation.intuition}
                  </p>

                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-[#0d121a]">
                      <p className="font-bold text-blue-500">Key Concepts</p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-300">
                        {aiExplanation.keyConcepts.map((c) => (
                          <li key={c}>{c}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-[#0d121a]">
                      <p className="font-bold text-orange-500">Common Pitfalls</p>
                      <ul className="mt-1.5 list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-300">
                        {aiExplanation.commonPitfalls.map((p) => (
                          <li key={p}>{p}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {aiExplanation.exampleCode && (
                    <div>
                      <p className="mb-1.5 text-xs font-bold text-emerald-500">
                        {aiExplanation.exampleTitle}
                      </p>
                      <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-emerald-300">
                        <code>{aiExplanation.exampleCode}</code>
                      </pre>
                    </div>
                  )}

                  <div className="rounded-xl border border-blue-500/25 bg-blue-500/5 p-3 text-xs">
                    <p className="font-bold text-blue-500">Interview Takeaways</p>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-slate-700 dark:text-slate-200">
                      {aiExplanation.interviewTakeaways.map((t) => (
                        <li key={t}>{t}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </TiltCard>
          </div>
        )}

        {/* Detailed Chapter Reader */}
        {selectedChapter ? (
          <LearningChapterView
            chapter={selectedChapter}
            isCompleted={completedGuideTopics.includes(selectedChapter.id)}
            isBookmarked={isBookmarked(selectedChapter.id)}
            explainingAi={explaining}
            revealedAnswers={revealedAnswers}
            onToggleAnswer={toggleAnswer}
            onRevealGroup={setAnswerGroup}
            onToggleComplete={() => toggleGuideTopic(selectedChapter.id)}
            onToggleBookmark={() =>
              toggleBookmark({
                id: selectedChapter.id,
                type: 'guide',
                title: selectedChapter.title,
                category: selectedChapter.category,
                summary: selectedChapter.summary,
                targetPath: `/guides?topic=${selectedChapter.id}`,
              })
            }
            onAskAi={(topic, cat) => void runConceptExplainer(topic, cat)}
            onBack={() => setSearchParams({ tab: 'topics' })}
            onNavigateChapter={openChapter}
          />
        ) : selectedKit ? (
          /* Detailed Preparation Kit View */
          <div className="space-y-5 animate-fade-slide-up">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => setSearchParams({ tab: 'kits' })}
            >
              Back to Preparation Kits
            </Button>

            {(() => {
              const allTopics = selectedKit.stages.flatMap((s) => s.topics)
              const completedCount = allTopics.filter((t) =>
                completedKitTopics.includes(t.id),
              ).length
              const pct = Math.round((completedCount / Math.max(1, allTopics.length)) * 100)

              return (
                <TiltCard glow={selectedKit.accent} maxTilt={1} className="space-y-6 p-6">
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
                    <div>
                      <Badge color={selectedKit.accent}>{selectedKit.level}</Badge>
                      <h2 className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">
                        {selectedKit.title}
                      </h2>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                        {selectedKit.summary}
                      </p>
                    </div>
                    <div className="min-w-[180px] rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-emerald-700 dark:text-emerald-300">Kit Progress</span>
                        <span className="font-mono text-emerald-500">{pct}%</span>
                      </div>
                      <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                        <div
                          style={{ width: `${pct}%` }}
                          className="h-full rounded-full bg-emerald-500 transition-all duration-300"
                        />
                      </div>
                      <p className="mt-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {completedCount} of {allTopics.length} topics completed
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    {selectedKit.stages.map((stage) => (
                      <div key={stage.id} className="space-y-3">
                        <h3 className="text-sm font-extrabold text-blue-600 dark:text-blue-400">
                          {stage.stageTitle}
                        </h3>
                        <div className="space-y-3">
                          {stage.topics.map((topic) => {
                            const done = completedKitTopics.includes(topic.id)
                            const ansKey = `${topic.id}-ans`
                            const showAns = Boolean(revealedAnswers[ansKey])
                            return (
                              <div
                                key={topic.id}
                                className={`rounded-2xl border p-4 transition-colors ${
                                  done
                                    ? 'border-emerald-500/40 bg-emerald-500/5'
                                    : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-[#090d14]'
                                }`}
                              >
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                  <button
                                    type="button"
                                    onClick={() => toggleKitTopic(topic.id)}
                                    className="flex items-center gap-2.5 text-left cursor-pointer"
                                  >
                                    {done ? (
                                      <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-500" />
                                    ) : (
                                      <Circle className="h-5 w-5 shrink-0 text-slate-400" />
                                    )}
                                    <span
                                      className={`text-sm font-bold ${
                                        done
                                          ? 'text-emerald-700 dark:text-emerald-300'
                                          : 'text-slate-950 dark:text-white'
                                      }`}
                                    >
                                      {topic.title}
                                    </span>
                                  </button>
                                  <Button
                                    variant={done ? 'primary' : 'outline'}
                                    size="sm"
                                    onClick={() => toggleKitTopic(topic.id)}
                                  >
                                    {done ? 'Completed' : 'Mark Completed'}
                                  </Button>
                                </div>

                                <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                                  <span className="font-semibold">Notes:</span> {topic.notes}
                                </p>

                                <div className="mt-3 rounded-xl border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-[#0d121a]">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                                      Practice: {topic.practiceQuestion}
                                    </p>
                                    <button
                                      type="button"
                                      onClick={() => toggleAnswer(ansKey)}
                                      className="text-xs font-semibold text-blue-500 hover:underline cursor-pointer"
                                    >
                                      {showAns ? 'Hide' : 'Show Answer'}
                                    </button>
                                  </div>
                                  {showAns && (
                                    <p className="mt-2 text-xs text-emerald-600 dark:text-emerald-400">
                                      {topic.sampleAnswer}
                                    </p>
                                  )}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </TiltCard>
              )
            })()}
          </div>
        ) : (
          /* List View */
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {GUIDE_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => switchTab(tab)}
                    className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                      activeTab === tab
                        ? 'border-blue-500 bg-blue-600 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-blue-500/40 dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {activeTab !== 'Prep Kits' && (
                <div className="relative min-w-[230px] flex-1 sm:flex-initial">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={
                      activeTab === 'Practice Questions'
                        ? 'Search questions or topics...'
                        : 'Search 75 chapters & subtopics...'
                    }
                    className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a]"
                  />
                </div>
              )}
            </div>

            {activeTab === 'Learning Paths' ? (
              <LearningPathsBrowser
                query={query}
                selectedPathFilter={selectedPathFilter}
                onSelectPathFilter={setSelectedPathFilter}
                onOpenChapter={openChapter}
                completedTopicIds={completedGuideTopics}
                onToggleComplete={toggleGuideTopic}
                isBookmarked={isBookmarked}
                onToggleBookmark={(chapter) =>
                  toggleBookmark({
                    id: chapter.id,
                    type: 'guide',
                    title: chapter.title,
                    category: chapter.category,
                    summary: chapter.summary,
                    targetPath: `/guides?topic=${chapter.id}`,
                  })
                }
              />
            ) : activeTab === 'Roadmaps' ? (
              <div className="space-y-4">
                {LEARNING_PATHS.map((pathMeta) => {
                  const chapters = CHAPTERS_BY_PATH[pathMeta.id].filter(
                    (c) =>
                      !query.trim() ||
                      c.title.toLowerCase().includes(query.trim().toLowerCase()) ||
                      pathMeta.title.toLowerCase().includes(query.trim().toLowerCase()),
                  )
                  if (query.trim() && chapters.length === 0) return null
                  const doneCount = CHAPTERS_BY_PATH[pathMeta.id].filter((c) =>
                    completedGuideTopics.includes(c.id),
                  ).length

                  return (
                    <TiltCard key={pathMeta.id} glow={pathMeta.accent} maxTilt={0.6} className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <Compass className="h-4 w-4 text-blue-500" />
                          <h3 className="text-base font-extrabold text-slate-950 dark:text-white">
                            {pathMeta.title} Roadmap
                          </h3>
                          <Badge color={pathMeta.accent}>{pathMeta.targetRoles}</Badge>
                        </div>
                        <span className="font-mono text-xs font-bold text-emerald-500">
                          {doneCount}/{CHAPTERS_BY_PATH[pathMeta.id].length} done
                        </span>
                      </div>

                      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                        {chapters.map((ch) => {
                          const done = completedGuideTopics.includes(ch.id)
                          return (
                            <button
                              key={ch.id}
                              type="button"
                              onClick={() => openChapter(ch.id)}
                              className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                                done
                                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
                                  : 'border-slate-200 bg-slate-50 hover:border-blue-500/40 dark:border-slate-800 dark:bg-[#090d14]'
                              }`}
                            >
                              <span className="flex min-w-0 items-center gap-2">
                                {done ? (
                                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-500" />
                                ) : (
                                  <span className="font-mono text-[10px] font-bold text-slate-400">
                                    {String(ch.order).padStart(2, '0')}
                                  </span>
                                )}
                                <span className="truncate font-semibold">{ch.title}</span>
                              </span>
                              <span className="shrink-0 font-mono text-[10px] text-slate-500">
                                {formatEstimatedReadTime(ch)}
                              </span>
                            </button>
                          )
                        })}
                      </div>
                    </TiltCard>
                  )
                })}
              </div>
            ) : activeTab === 'Practice Questions' ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d121a]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSelectedPathFilter('all')}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                        selectedPathFilter === 'all'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300'
                      }`}
                    >
                      All Tracks
                    </button>
                    {LEARNING_PATHS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setSelectedPathFilter(p.id)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                          selectedPathFilter === p.id
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-300'
                        }`}
                      >
                        {p.shortTitle}
                      </button>
                    ))}
                  </div>

                  <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-800 dark:bg-[#090d14]">
                    {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setPracticeDifficulty(lvl)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                          practiceDifficulty === lvl
                            ? 'bg-blue-600 text-white'
                            : 'text-slate-600 dark:text-slate-400'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Showing {filteredPracticeItems.length} practice question(s) across selected tracks and difficulty.
                </p>

                <div className="space-y-3">
                  {filteredPracticeItems.slice(0, 45).map(({ chapter, pq }) => {
                    const open = Boolean(revealedAnswers[pq.id])
                    return (
                      <div
                        key={pq.id}
                        className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#0d121a]"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1.5 flex-1 min-w-[220px]">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <Badge color={chapter.accent}>{chapter.category}</Badge>
                              <Badge
                                color={
                                  pq.difficulty === 'Beginner'
                                    ? 'green'
                                    : pq.difficulty === 'Intermediate'
                                      ? 'blue'
                                      : 'orange'
                                }
                              >
                                {pq.difficulty}
                              </Badge>
                              <Badge color="neutral">{pq.kind}</Badge>
                              <button
                                type="button"
                                onClick={() => openChapter(chapter.id)}
                                className="text-[11px] font-semibold text-blue-500 hover:underline cursor-pointer"
                              >
                                {chapter.title} →
                              </button>
                            </div>
                            <p className="text-xs sm:text-sm font-bold text-slate-950 dark:text-white">
                              {pq.question}
                            </p>
                          </div>

                          <Button
                            variant={open ? 'secondary' : 'outline'}
                            size="sm"
                            leftIcon={
                              open ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />
                            }
                            onClick={() => toggleAnswer(pq.id)}
                          >
                            {open ? 'Hide Answer' : 'Reveal Answer'}
                          </Button>
                        </div>

                        {open && (
                          <div className="mt-3 space-y-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                            <p className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-2.5 text-xs text-emerald-900 dark:text-emerald-200">
                              <span className="font-bold">Answer: </span>
                              {pq.answer}
                            </p>
                            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              <span className="font-bold text-blue-500">Explanation: </span>
                              {pq.explanation}
                            </p>
                            {pq.solutionCode && (
                              <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-emerald-300">
                                <code>{pq.solutionCode}</code>
                              </pre>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              /* Prep Kits */
              <div className="grid gap-5 md:grid-cols-3">
                {PREPARATION_KITS.map((kit) => {
                  const allTopics = kit.stages.flatMap((s) => s.topics)
                  const doneCount = allTopics.filter((t) =>
                    completedKitTopics.includes(t.id),
                  ).length
                  const pct = Math.round((doneCount / Math.max(1, allTopics.length)) * 100)
                  return (
                    <TiltCard
                      key={kit.id}
                      glow={kit.accent}
                      onClick={() => setSearchParams({ tab: 'kits', kit: kit.id })}
                      className="flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <Layers className="h-5 w-5 text-emerald-500" />
                          <Badge color={kit.accent}>{kit.level}</Badge>
                        </div>
                        <h3 className="mt-3 text-base font-bold text-slate-950 dark:text-white">
                          {kit.title}
                        </h3>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                          {kit.summary}
                        </p>
                      </div>
                      <div className="mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-slate-500">
                            {doneCount}/{allTopics.length} topics
                          </span>
                          <span className="font-mono text-emerald-500">{pct}%</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                          <div
                            style={{ width: `${pct}%` }}
                            className="h-full rounded-full bg-emerald-500"
                          />
                        </div>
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
