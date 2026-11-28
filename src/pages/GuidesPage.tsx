import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookOpen,
  CheckCircle2,
  Circle,
  Compass,
  Layers,
  ListChecks,
  Loader2,
  Search,
  Sparkles,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useDemoState } from '../context/useDemoState'
import { AiClientError, requestConceptExplanation } from '../lib/aiClient'
import type { AiConceptExplanation } from '../lib/aiClient'
import { LEARNING_GUIDE_TOPICS, PREPARATION_KITS } from '../data/mockContent'
import { DIFFICULTY_LEVELS } from '../data/navigation'
import type { DifficultyLevel } from '../data/navigation'

const GUIDE_TABS = ['Topics & Notes', 'Roadmaps', 'Practice Questions', 'Prep Kits'] as const

export function GuidesPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { isBookmarked, toggleBookmark, completedKitTopics, toggleKitTopic } = useDemoState()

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
          : 'Topics & Notes'

  const [activeTab, setActiveTab] = useState<(typeof GUIDE_TABS)[number]>(initialTab)
  const [query, setQuery] = useState('')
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
    setExplainError(null)
    setExplaining(true)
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
          : 'Failed to generate concept explanation with local Ollama.',
      )
    } finally {
      setExplaining(false)
    }
  }

  const selectedTopic = LEARNING_GUIDE_TOPICS.find((t) => t.id === topicParam) ?? null
  const selectedKit = PREPARATION_KITS.find((k) => k.id === kitParam) ?? null

  const filteredTopics = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return LEARNING_GUIDE_TOPICS
    return LEARNING_GUIDE_TOPICS.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q) ||
        t.summary.toLowerCase().includes(q),
    )
  }, [query])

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

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Learning Guides & Kits"
          eyebrowColor="blue"
          title="Notes, Roadmaps, Practice Questions & Prep Kits"
          subtitle="Open any guide for curated study notes and code examples, or track topic completion inside Preparation Kits."
        />

        <PhasePreviewNotice
          phaseLabel="Interactive Local Guides & Kits"
          description="Topic bookmarks and Preparation Kit completion progress persist locally in browser storage."
        />

        {/* AI Concept Explainer (available across Learning Guides) */}
        {!selectedKit && (
          <TiltCard glow="green" maxTilt={1} className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-500" />
                <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                  AI Technical Concept Explainer (Ollama · qwen2.5:3b)
                </h2>
              </div>
              <Badge color="green">Server-Side AI</Badge>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                void runConceptExplainer(conceptInput)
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
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Bookmark className="h-3.5 w-3.5" />}
                    onClick={() =>
                      toggleBookmark({
                        id: `ai-concept-${aiExplanation.title.toLowerCase().replace(/\s+/g, '-')}`,
                        type: 'resource',
                        title: `AI Concept: ${aiExplanation.title}`,
                        category: conceptLevel,
                        summary: aiExplanation.summary,
                        targetPath: '/guides',
                      })
                    }
                  >
                    Save to Bookmarks
                  </Button>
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
        )}

        {/* Detailed Guide Topic View */}
        {selectedTopic ? (
          <div className="space-y-5 animate-fade-slide-up">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ArrowLeft className="h-4 w-4" />}
                onClick={() => setSearchParams({ tab: 'topics' })}
              >
                Back to Guides
              </Button>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="primary"
                  size="sm"
                  disabled={explaining}
                  leftIcon={
                    explaining ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Sparkles className="h-4 w-4" />
                    )
                  }
                  onClick={() => void runConceptExplainer(selectedTopic.title, selectedTopic.category)}
                >
                  {explaining ? 'Explaining...' : 'Explain Deeper with AI'}
                </Button>
                <Button
                  variant={isBookmarked(selectedTopic.id) ? 'secondary' : 'outline'}
                  size="sm"
                  leftIcon={
                    <Bookmark
                      className={`h-4 w-4 ${isBookmarked(selectedTopic.id) ? 'fill-current' : ''}`}
                    />
                  }
                  onClick={() =>
                    toggleBookmark({
                      id: selectedTopic.id,
                      type: 'guide',
                      title: selectedTopic.title,
                      category: selectedTopic.category,
                      summary: selectedTopic.summary,
                      targetPath: `/guides?topic=${selectedTopic.id}`,
                    })
                  }
                >
                  {isBookmarked(selectedTopic.id) ? 'Bookmarked' : 'Bookmark Guide'}
                </Button>
              </div>
            </div>

            <TiltCard glow={selectedTopic.accent} maxTilt={1} className="space-y-6 p-6">
              <div className="border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge color={selectedTopic.accent}>{selectedTopic.category}</Badge>
                  <Badge color="neutral">{selectedTopic.readTime}</Badge>
                </div>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">
                  {selectedTopic.title}
                </h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  {selectedTopic.summary}
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                    Topic Notes
                  </h3>
                  <ul className="mt-2.5 list-disc space-y-2 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {selectedTopic.notes.map((n) => (
                      <li key={n}>{n}</li>
                    ))}
                  </ul>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-blue-500">
                    Key Concepts
                  </h3>
                  <ul className="mt-2.5 list-disc space-y-2 pl-4 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                    {selectedTopic.keyConcepts.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ul>
                </div>
              </div>

              <div>
                <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-orange-500">
                  {selectedTopic.exampleTitle}
                </h3>
                <pre className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950 p-4 font-mono text-xs leading-relaxed text-emerald-300">
                  <code>{selectedTopic.exampleCode}</code>
                </pre>
              </div>

              <div className="space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Practice Questions
                </h3>
                {selectedTopic.practiceQuestions.map((pq, idx) => {
                  const key = `${selectedTopic.id}-pq-${idx}`
                  const open = Boolean(revealedAnswers[key])
                  return (
                    <div
                      key={key}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#090d14]"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs font-bold text-slate-900 dark:text-white">
                          {pq.question}
                        </p>
                        <Button variant="outline" size="sm" onClick={() => toggleAnswer(key)}>
                          {open ? 'Hide Answer' : 'Reveal Answer'}
                        </Button>
                      </div>
                      {open && (
                        <p className="mt-2 border-t border-slate-200 pt-2 text-xs text-emerald-700 dark:border-slate-800 dark:text-emerald-300">
                          {pq.answer}
                        </p>
                      )}
                    </div>
                  )
                })}
              </div>
            </TiltCard>
          </div>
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
                <div className="relative min-w-[220px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Filter guides..."
                    className="h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 text-xs focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#0d121a]"
                  />
                </div>
              )}
            </div>

            {activeTab === 'Prep Kits' ? (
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
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredTopics.map((topic) => {
                  const saved = isBookmarked(topic.id)
                  return (
                    <TiltCard
                      key={topic.id}
                      glow={topic.accent}
                      onClick={() => setSearchParams({ topic: topic.id })}
                      className="flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          {activeTab === 'Roadmaps' ? (
                            <Compass className="h-5 w-5 text-blue-500" />
                          ) : activeTab === 'Practice Questions' ? (
                            <ListChecks className="h-5 w-5 text-orange-500" />
                          ) : (
                            <BookOpen className="h-5 w-5 text-emerald-500" />
                          )}
                          <div className="flex items-center gap-2">
                            <Badge color={topic.accent}>{topic.category}</Badge>
                            <button
                              type="button"
                              aria-label={saved ? 'Remove bookmark' : 'Bookmark guide'}
                              onClick={(e) => {
                                e.stopPropagation()
                                toggleBookmark({
                                  id: topic.id,
                                  type: 'guide',
                                  title: topic.title,
                                  category: topic.category,
                                  summary: topic.summary,
                                  targetPath: `/guides?topic=${topic.id}`,
                                })
                              }}
                              className={`rounded-lg p-1 transition-colors cursor-pointer ${
                                saved
                                  ? 'text-blue-500'
                                  : 'text-slate-400 hover:text-blue-500'
                              }`}
                            >
                              <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
                            </button>
                          </div>
                        </div>
                        <h3 className="mt-3 text-base font-bold text-slate-950 dark:text-white">
                          {topic.title}
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {topic.summary}
                        </p>
                      </div>
                      <div className="mt-4 flex items-center justify-between border-t border-slate-200/80 pt-3 text-xs dark:border-slate-800">
                        <span className="text-slate-500">{topic.readTime}</span>
                        <span className="font-semibold text-blue-500">Open Module →</span>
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
