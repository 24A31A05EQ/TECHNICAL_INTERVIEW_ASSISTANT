import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Flag,
  HelpCircle,
  Loader2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react'
import {
  CERT_EXAM_LENGTHS,
  CERT_PASS_THRESHOLDS,
  DEFAULT_CERT_EXAM_LENGTH,
} from '../../data/certificationCatalog'
import type {
  CertExamLength,
  CertificationCatalogTrack,
} from '../../data/certificationCatalog'
import {
  requestAnswerEvaluation,
  requestCertificationMockExam,
} from '../../lib/aiClient'
import type { CertExamQuestion } from '../../lib/aiClient'
import {
  buildOpenEndedGrade,
  CERT_FORMAT_LABELS,
  formatExamTimer,
  gradeDeterministicCertQuestion,
  hasDeterministicOptions,
  isCertQuestionAnswered,
  mapCertFormatToAiEvalType,
  summarizeCertExamResults,
  validateGeneratedExamCount,
} from '../../lib/certificationExam'
import type {
  CertAnswerValue,
  CertExamEvaluationResult,
  CertQuestionGrade,
} from '../../lib/certificationExam'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

interface CertExamRunnerProps {
  track: CertificationCatalogTrack
  onBackToCatalog: () => void
  onExamEvaluated: (result: CertExamEvaluationResult) => Promise<void> | void
  onGenerateCertificate: (result: CertExamEvaluationResult) => Promise<void> | void
  isIssuingCertificate?: boolean
}

type RunnerStage = 'instructions' | 'exam' | 'result'
type ReviewFilter = 'all' | 'incorrect' | 'correct'

function buildMatchingChoices(question: CertExamQuestion): string[] {
  const pairs = question.matchingPairs ?? []
  const rights = pairs.map((p) => p.match)
  if (rights.length <= 1) return rights
  // Deterministic rotation based on question id so order doesn't match 1:1 with left items or reshuffle on re-render
  const shift =
    Math.max(1, question.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % rights.length)
  return [...rights.slice(shift), ...rights.slice(0, shift)]
}

export function CertExamRunner({
  track,
  onBackToCatalog,
  onExamEvaluated,
  onGenerateCertificate,
  isIssuingCertificate = false,
}: CertExamRunnerProps) {
  const [stage, setStage] = useState<RunnerStage>('instructions')
  const [examLength, setExamLength] = useState<CertExamLength>(DEFAULT_CERT_EXAM_LENGTH)
  const [passingPercent, setPassingPercent] = useState<number>(track.defaultPassingPercent || 75)

  const [generating, setGenerating] = useState(false)
  const [genProgress, setGenProgress] = useState<{ loaded: number; total: number } | null>(null)
  const [genError, setGenError] = useState<string | null>(null)

  const [questions, setQuestions] = useState<CertExamQuestion[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, CertAnswerValue>>({})
  const [flaggedIds, setFlaggedIds] = useState<string[]>([])

  const [deadlineMs, setDeadlineMs] = useState<number | null>(null)
  const [examStartedAtMs, setExamStartedAtMs] = useState<number | null>(null)
  const [remainingSeconds, setRemainingSeconds] = useState(0)

  const [showSubmitModal, setShowSubmitModal] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitNotice, setSubmitNotice] = useState<string | null>(null)
  const [evalResult, setEvalResult] = useState<CertExamEvaluationResult | null>(null)
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all')

  const submittedRef = useRef(false)
  const answersRef = useRef<Record<string, CertAnswerValue>>({})

  useEffect(() => {
    answersRef.current = answers
  }, [answers])

  const handleSubmitExam = useCallback(async () => {
    if (submittedRef.current || questions.length === 0) return
    submittedRef.current = true
    setShowSubmitModal(false)
    setSubmitting(true)
    setSubmitNotice(null)

    const elapsedSeconds = examStartedAtMs
      ? Math.max(1, Math.round((Date.now() - examStartedAtMs) / 1000))
      : track.durationMinutesByCount[examLength] * 60 - remainingSeconds

    try {
      const currentAnswers = answersRef.current
      let hadEvalFallback = false

      const grades: CertQuestionGrade[] = await Promise.all(
        questions.map(async (question) => {
          const answer = currentAnswers[question.id]
          if (hasDeterministicOptions(question)) {
            return gradeDeterministicCertQuestion(question, answer)
          }

          const rawText = (answer?.textAnswer ?? '').trim()
          if (!rawText) {
            return buildOpenEndedGrade(question, answer, null)
          }

          try {
            const evaluation = await requestAnswerEvaluation({
              category: `${track.name} (${question.domain})`,
              difficulty: question.difficulty,
              prompt: question.prompt,
              answer: rawText,
              questionType: mapCertFormatToAiEvalType(question.questionType),
              questionDifficulty: question.difficulty,
              expectedAnswerHint: question.idealAnswer || question.explanation,
            })
            return buildOpenEndedGrade(question, answer, evaluation)
          } catch {
            hadEvalFallback = true
            return buildOpenEndedGrade(question, answer, null)
          }
        }),
      )

      if (hadEvalFallback) {
        setSubmitNotice(
          'One or more open-ended items could not reach the AI evaluator and were scored conservatively. Review full ideal explanations below.',
        )
      }

      const result = summarizeCertExamResults({
        trackId: track.id,
        trackName: track.name,
        category: track.category,
        passingPercent,
        durationUsedSeconds: elapsedSeconds,
        questions,
        grades,
      })

      setEvalResult(result)
      setStage('result')
      setReviewFilter('all')
      await onExamEvaluated(result)
    } finally {
      setSubmitting(false)
    }
  }, [
    examLength,
    examStartedAtMs,
    onExamEvaluated,
    passingPercent,
    questions,
    remainingSeconds,
    track.category,
    track.durationMinutesByCount,
    track.id,
    track.name,
  ])

  const submitExamRef = useRef(handleSubmitExam)

  useEffect(() => {
    submitExamRef.current = handleSubmitExam
  }, [handleSubmitExam])

  useEffect(() => {
    if (stage !== 'exam' || deadlineMs === null) return
    const timer = window.setInterval(() => {
      const secs = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000))
      setRemainingSeconds(secs)
      if (secs <= 0 && !submittedRef.current) {
        window.clearInterval(timer)
        void submitExamRef.current()
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [deadlineMs, stage])

  const handleStartExam = async () => {
    setGenError(null)
    setGenerating(true)
    setGenProgress({ loaded: 0, total: examLength })

    try {
      const generated = await requestCertificationMockExam({
        trackName: track.name,
        category: track.catalogCategory,
        difficulty: track.difficulty,
        count: examLength,
        domains: track.domains,
        allowedFormats: track.allowedFormats,
        onProgress: (loaded, total) => setGenProgress({ loaded, total }),
      })

      validateGeneratedExamCount(examLength, generated.length)

      const durationSeconds = track.durationMinutesByCount[examLength] * 60
      const now = Date.now()
      submittedRef.current = false
      setQuestions(generated)
      setCurrentIndex(0)
      setAnswers({})
      setFlaggedIds([])
      setEvalResult(null)
      setSubmitNotice(null)
      setExamStartedAtMs(now)
      setDeadlineMs(now + durationSeconds * 1000)
      setRemainingSeconds(durationSeconds)
      setStage('exam')
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Failed to generate mock exam questions. Verify AI API configuration and retry.'
      setGenError(message)
    } finally {
      setGenerating(false)
      setGenProgress(null)
    }
  }

  const toggleFlag = (questionId: string) => {
    setFlaggedIds((prev) =>
      prev.includes(questionId) ? prev.filter((id) => id !== questionId) : [...prev, questionId],
    )
  }

  const updateAnswer = (questionId: string, patch: Partial<CertAnswerValue>) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] ?? {}),
        ...patch,
      },
    }))
  }

  const answeredCount = useMemo(
    () => questions.filter((q) => isCertQuestionAnswered(q, answers[q.id])).length,
    [answers, questions],
  )

  const unansweredIndices = useMemo(
    () =>
      questions
        .map((q, idx) => (isCertQuestionAnswered(q, answers[q.id]) ? null : idx))
        .filter((idx): idx is number => idx !== null),
    [answers, questions],
  )

  const flaggedIndices = useMemo(
    () =>
      questions
        .map((q, idx) => (flaggedIds.includes(q.id) ? idx : null))
        .filter((idx): idx is number => idx !== null),
    [flaggedIds, questions],
  )

  const activeQuestion = questions[currentIndex]
  const activeMatchingChoices = useMemo(
    () => (activeQuestion ? buildMatchingChoices(activeQuestion) : []),
    [activeQuestion],
  )

  const filteredReviewItems = useMemo(() => {
    if (!evalResult) return []
    return questions
      .map((q, index) => ({
        index,
        question: q,
        grade: evalResult.questionGrades.find((g) => g.questionId === q.id),
      }))
      .filter((item) => {
        if (!item.grade) return false
        if (reviewFilter === 'correct') return item.grade.isCorrect
        if (reviewFilter === 'incorrect') return !item.grade.isCorrect
        return true
      })
  }, [evalResult, questions, reviewFilter])

  // ---------------------------------------------------------------------------
  // STAGE 1: EXAM INSTRUCTIONS & CONFIGURATION
  // ---------------------------------------------------------------------------
  if (stage === 'instructions') {
    const durationMin = track.durationMinutesByCount[examLength]
    return (
      <div className="mx-auto max-w-4xl space-y-6 rounded-2xl border border-slate-200/90 bg-white p-6 dark:border-slate-800/90 dark:bg-[#0d121a]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={onBackToCatalog}
          >
            Back to Catalog
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            <Badge color="blue">{track.catalogCategory}</Badge>
            <Badge color="neutral">{track.difficulty}</Badge>
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">{track.name}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
            {track.description}
          </p>
        </div>

        <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-xs text-slate-700 dark:text-slate-300">
          <span className="font-semibold text-amber-700 dark:text-amber-300">
            Practice Exam Notice:
          </span>{' '}
          This mock assessment is dynamically authored to simulate {track.name} topic domains and
          practical engineering workflows. It is study practice material, not an official vendor exam.
        </div>

        {/* Configuration Controls */}
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#090d14]">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              1. Mock Exam Length
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Choose 10, 12, or 15 domain-weighted questions (never 2 or 4).
            </p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {CERT_EXAM_LENGTHS.map((len) => {
                const selected = examLength === len
                return (
                  <button
                    key={len}
                    type="button"
                    disabled={generating}
                    aria-pressed={selected}
                    onClick={() => setExamLength(len)}
                    className={`cursor-pointer rounded-xl border px-3 py-2.5 text-left transition-all ${
                      selected
                        ? 'border-emerald-500 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-300'
                    }`}
                  >
                    <p className="font-mono text-sm font-bold">{len} Qs</p>
                    <p className="text-[11px] opacity-80">{track.durationMinutesByCount[len]} min</p>
                  </button>
                )
              })}
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#090d14]">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              2. Target Practice Pass Threshold
            </p>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Certificate generation requires 75% or higher regardless of practice target.
            </p>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {CERT_PASS_THRESHOLDS.map((threshold) => {
                const selected = passingPercent === threshold
                return (
                  <button
                    key={threshold}
                    type="button"
                    disabled={generating}
                    aria-pressed={selected}
                    onClick={() => setPassingPercent(threshold)}
                    className={`cursor-pointer rounded-xl border px-2 py-2.5 text-center font-mono text-xs font-bold transition-all ${
                      selected
                        ? 'border-blue-500 bg-blue-500/12 text-blue-700 dark:text-blue-300'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-300'
                    }`}
                  >
                    {threshold}%
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Blueprint Table */}
        <div className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Domain Weight Blueprint & Mixed Question Formats
            </h3>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {examLength} Questions · {durationMin} Minutes
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {track.domains.map((domain) => (
              <div
                key={domain.name}
                className="rounded-lg border border-slate-200/80 bg-white p-3 dark:border-slate-800 dark:bg-[#0d121a]"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">{domain.name}</p>
                  <Badge color="green">{domain.weightPercent}%</Badge>
                </div>
                <p className="mt-1.5 text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {domain.topics.join(' · ')}
                </p>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Question formats in this track:
            </span>
            {track.allowedFormats.map((fmt) => (
              <Badge key={fmt} color="neutral">
                {CERT_FORMAT_LABELS[fmt]}
              </Badge>
            ))}
          </div>
        </div>

        {genError && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-800 dark:text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
            <div>
              <p className="font-bold">Could not prepare full {examLength}-question mock exam</p>
              <p className="mt-0.5">{genError}</p>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-4 dark:border-slate-800">
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {generating && genProgress ? (
              <span className="inline-flex items-center gap-2 font-medium text-blue-600 dark:text-blue-300">
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating {examLength} domain-weighted questions ({genProgress.loaded}/{genProgress.total}
                )...
              </span>
            ) : (
              <span>
                You can flag questions for review and jump between items anytime before submitting.
              </span>
            )}
          </div>
          <Button
            variant="primary"
            size="lg"
            disabled={generating}
            leftIcon={
              generating ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />
            }
            onClick={() => void handleStartExam()}
          >
            {generating ? 'Building Mock Exam...' : `Start ${examLength}-Question Timed Exam`}
          </Button>
        </div>
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // STAGE 2: LIVE TIMED MOCK EXAM
  // ---------------------------------------------------------------------------
  if (stage === 'exam' && activeQuestion) {
    const isFlagged = flaggedIds.includes(activeQuestion.id)
    const activeAnswer = answers[activeQuestion.id] ?? {}
    const lowTime = remainingSeconds <= 180
    const progressPercent = Math.round((answeredCount / questions.length) * 100)

    return (
      <div className="space-y-5">
        {/* Top Live Exam Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200/90 bg-white px-5 py-3.5 dark:border-slate-800/90 dark:bg-[#0d121a]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold text-slate-900 dark:text-white">{track.name}</p>
              <Badge color="blue">
                Question {currentIndex + 1} / {questions.length}
              </Badge>
            </div>
            <div className="mt-1.5 flex items-center gap-3">
              <div className="h-1.5 w-36 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                <div
                  className="h-full rounded-full bg-emerald-500 transition-all"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {answeredCount} of {questions.length} answered
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 font-mono text-sm font-bold ${
                lowTime
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-300'
                  : 'border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-200'
              }`}
            >
              <Clock className="h-4 w-4" />
              <span>{formatExamTimer(remainingSeconds)}</span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              disabled={submitting}
              onClick={() => setShowSubmitModal(true)}
            >
              Review &amp; Submit
            </Button>
          </div>
        </div>

        {/* Main 2-Column Exam Workspace */}
        <div className="grid gap-5 lg:grid-cols-[1fr_290px]">
          {/* Active Question Panel */}
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200/90 bg-white p-6 dark:border-slate-800/90 dark:bg-[#0d121a]">
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge color="green">{activeQuestion.domain}</Badge>
                  <Badge color="blue">{CERT_FORMAT_LABELS[activeQuestion.questionType]}</Badge>
                  <Badge color="neutral">{activeQuestion.difficulty}</Badge>
                </div>
                <button
                  type="button"
                  aria-pressed={isFlagged}
                  onClick={() => toggleFlag(activeQuestion.id)}
                  className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                    isFlagged
                      ? 'border-amber-500/50 bg-amber-500/12 text-amber-700 dark:text-amber-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-400'
                  }`}
                >
                  <Flag className={`h-3.5 w-3.5 ${isFlagged ? 'fill-current' : ''}`} />
                  {isFlagged ? 'Flagged' : 'Flag for Review'}
                </button>
              </div>

              <h3 className="text-base font-bold leading-relaxed text-slate-900 dark:text-white">
                {activeQuestion.prompt}
              </h3>

              {activeQuestion.codeSnippet && (
                <pre className="overflow-x-auto rounded-xl border border-slate-200 bg-slate-950 p-3.5 font-mono text-xs leading-relaxed text-emerald-300 dark:border-slate-800">
                  <code>{activeQuestion.codeSnippet}</code>
                </pre>
              )}

              {activeQuestion.tableSchema && (
                <div className="rounded-xl border border-blue-500/25 bg-blue-500/5 p-3.5">
                  <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-600 dark:text-blue-300">
                    Table Schema Context
                  </p>
                  <pre className="overflow-x-auto font-mono text-xs text-slate-800 dark:text-slate-200">
                    {activeQuestion.tableSchema}
                  </pre>
                </div>
              )}

              {activeQuestion.constraints && activeQuestion.constraints.length > 0 && (
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="font-bold text-slate-700 dark:text-slate-300">Constraints &amp; Notes:</p>
                  <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-600 dark:text-slate-400">
                    {activeQuestion.constraints.map((c, idx) => (
                      <li key={idx}>{c}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Adaptive Input Area */}
              {activeQuestion.questionType === 'multi_select' && activeQuestion.options ? (
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-300">
                    Select all matching answers:
                  </p>
                  {activeQuestion.options.map((option, optIndex) => {
                    const selectedList = activeAnswer.selectedOptionIndices ?? []
                    const checked = selectedList.includes(optIndex)
                    return (
                      <label
                        key={optIndex}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-sm transition-colors ${
                          checked
                            ? 'border-emerald-500 bg-emerald-500/10 text-slate-900 dark:text-white'
                            : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-300'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {
                            const next = checked
                              ? selectedList.filter((i) => i !== optIndex)
                              : [...selectedList, optIndex]
                            updateAnswer(activeQuestion.id, { selectedOptionIndices: next })
                          }}
                          className="mt-0.5 h-4 w-4 accent-emerald-500"
                        />
                        <span>{option}</span>
                      </label>
                    )
                  })}
                </div>
              ) : activeQuestion.questionType === 'matching' && activeQuestion.matchingPairs ? (
                <div className="space-y-3">
                  <p className="text-xs font-semibold text-blue-600 dark:text-blue-300">
                    Match each concept on the left with the correct item on the right:
                  </p>
                  {activeQuestion.matchingPairs.map((pair, pairIndex) => {
                    const currentMatch = activeAnswer.matchedPairs?.[pair.prompt] ?? ''
                    return (
                      <div
                        key={pair.id || pair.prompt}
                        className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 sm:grid-cols-[1fr_1fr] sm:items-center dark:border-slate-800 dark:bg-[#090d14]"
                      >
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {pairIndex + 1}. {pair.prompt}
                        </p>
                        <select
                          value={currentMatch}
                          aria-label={`Match for ${pair.prompt}`}
                          onChange={(e) =>
                            updateAnswer(activeQuestion.id, {
                              matchedPairs: {
                                ...(activeAnswer.matchedPairs ?? {}),
                                [pair.prompt]: e.target.value,
                              },
                            })
                          }
                          className="h-9 rounded-lg border border-slate-300 bg-white px-2.5 text-xs text-slate-900 focus:border-blue-500 focus:outline-none dark:border-slate-700 dark:bg-[#0d121a] dark:text-slate-100"
                        >
                          <option value="">-- Select match --</option>
                          {activeMatchingChoices.map((choice) => (
                            <option key={choice} value={choice}>
                              {choice}
                            </option>
                          ))}
                        </select>
                      </div>
                    )
                  })}
                </div>
              ) : hasDeterministicOptions(activeQuestion) && activeQuestion.options ? (
                <div className="space-y-2.5">
                  {activeQuestion.options.map((option, optIndex) => {
                    const selected = activeAnswer.selectedOptionIndex === optIndex
                    return (
                      <button
                        key={optIndex}
                        type="button"
                        onClick={() =>
                          updateAnswer(activeQuestion.id, { selectedOptionIndex: optIndex })
                        }
                        className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left text-sm transition-colors ${
                          selected
                            ? 'border-emerald-500 bg-emerald-500/10 text-slate-900 dark:text-white'
                            : 'border-slate-200 bg-slate-50/70 text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-300'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border font-mono text-xs font-bold ${
                            selected
                              ? 'border-emerald-500 bg-emerald-500 text-slate-950'
                              : 'border-slate-300 text-slate-500 dark:border-slate-700'
                          }`}
                        >
                          {String.fromCharCode(65 + optIndex)}
                        </span>
                        <span>{option}</span>
                      </button>
                    )
                  })}
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                    <span>
                      {activeQuestion.questionType === 'programming'
                        ? 'Write clean code with time/space reasoning:'
                        : activeQuestion.questionType === 'sql'
                          ? 'Write your SQL query clearly:'
                          : 'Provide a clear, structured response covering root cause or architecture:'}
                    </span>
                    <span className="font-mono">
                      {(activeAnswer.textAnswer ?? '').length} chars
                    </span>
                  </div>
                  <textarea
                    rows={activeQuestion.questionType === 'programming' || activeQuestion.questionType === 'sql' ? 8 : 6}
                    value={activeAnswer.textAnswer ?? ''}
                    onChange={(e) =>
                      updateAnswer(activeQuestion.id, { textAnswer: e.target.value })
                    }
                    placeholder={
                      activeQuestion.questionType === 'sql'
                        ? 'SELECT ... FROM ... WHERE ...;'
                        : activeQuestion.questionType === 'programming'
                          ? '// Write your implementation or pseudocode here...'
                          : 'Explain your reasoning step by step...'
                    }
                    className={`w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-sm text-slate-900 caret-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-500 focus:bg-white focus:text-slate-950 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-slate-700 dark:bg-[#090d14] dark:text-slate-100 dark:caret-emerald-400 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:bg-[#0b111b] dark:focus:text-slate-100 dark:focus:ring-emerald-500/20 ${
                      activeQuestion.questionType === 'programming' ||
                      activeQuestion.questionType === 'sql'
                        ? 'font-mono text-xs leading-relaxed'
                        : ''
                    }`}
                  />
                </div>
              )}
            </div>

            {/* Question Navigation Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <Button
                variant="outline"
                disabled={currentIndex === 0}
                leftIcon={<ArrowLeft className="h-4 w-4" />}
                onClick={() => setCurrentIndex((idx) => Math.max(0, idx - 1))}
              >
                Previous
              </Button>

              <div className="flex items-center gap-2">
                {currentIndex < questions.length - 1 ? (
                  <Button
                    variant="primary"
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                    onClick={() =>
                      setCurrentIndex((idx) => Math.min(questions.length - 1, idx + 1))
                    }
                  >
                    Next Question
                  </Button>
                ) : (
                  <Button
                    variant="secondary"
                    disabled={submitting}
                    onClick={() => setShowSubmitModal(true)}
                  >
                    Review &amp; Submit Exam
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Right Navigator Palette */}
          <aside className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800/90 dark:bg-[#0d121a]">
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Question Navigator
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Jump directly to any item in this {questions.length}-question mock exam.
              </p>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const answered = isCertQuestionAnswered(q, answers[q.id])
                const flagged = flaggedIds.includes(q.id)
                const active = idx === currentIndex
                return (
                  <button
                    key={q.id}
                    type="button"
                    aria-label={`Jump to question ${idx + 1}${flagged ? ' (flagged)' : ''}`}
                    onClick={() => setCurrentIndex(idx)}
                    className={`relative flex h-9 cursor-pointer items-center justify-center rounded-lg border font-mono text-xs font-bold transition-all ${
                      active
                        ? 'border-blue-500 bg-blue-500/15 text-blue-700 ring-2 ring-blue-500/30 dark:text-blue-300'
                        : answered
                          ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-400'
                    }`}
                  >
                    {idx + 1}
                    {flagged && (
                      <span
                        aria-hidden="true"
                        className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-500 ring-2 ring-white dark:ring-[#0d121a]"
                      />
                    )}
                  </button>
                )
              })}
            </div>

            <div className="space-y-1.5 border-t border-slate-200 pt-3 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-400">
              <div className="flex items-center justify-between">
                <span>Answered</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  {answeredCount}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Unanswered</span>
                <span className="font-mono font-bold">{unansweredIndices.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span>Flagged for Review</span>
                <span className="font-mono font-bold text-amber-600 dark:text-amber-400">
                  {flaggedIndices.length}
                </span>
              </div>
            </div>

            <Button
              variant="secondary"
              className="w-full"
              disabled={submitting}
              onClick={() => setShowSubmitModal(true)}
            >
              {submitting ? 'Grading Exam...' : 'Submit Mock Exam'}
            </Button>
          </aside>
        </div>

        {/* Grading Overlay while open-ended answers evaluate */}
        {submitting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl dark:border-slate-800 dark:bg-[#0d121a]">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-emerald-500" />
              <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                Scoring Mock Exam
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Evaluating deterministic items and open-ended responses, computing your domain
                breakdown...
              </p>
            </div>
          </div>
        )}

        {/* Submit Confirmation Modal */}
        {showSubmitModal && !submitting && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cert-submit-dialog-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#0d121a]">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <div>
                  <h3
                    id="cert-submit-dialog-title"
                    className="text-base font-bold text-slate-900 dark:text-white"
                  >
                    Submit {track.name} Mock Exam?
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    You have answered {answeredCount} of {questions.length} questions with{' '}
                    {formatExamTimer(remainingSeconds)} remaining. Once submitted, answers lock and
                    final grading runs.
                  </p>
                </div>
              </div>

              {(unansweredIndices.length > 0 || flaggedIndices.length > 0) && (
                <div className="space-y-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs">
                  {unansweredIndices.length > 0 && (
                    <div>
                      <p className="font-semibold text-amber-800 dark:text-amber-300">
                        Unanswered Questions ({unansweredIndices.length}):
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {unansweredIndices.map((idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setCurrentIndex(idx)
                              setShowSubmitModal(false)
                            }}
                            className="cursor-pointer rounded-md border border-amber-500/40 bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-amber-700 dark:bg-[#0d121a] dark:text-amber-300"
                          >
                            Q{idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {flaggedIndices.length > 0 && (
                    <div>
                      <p className="font-semibold text-amber-800 dark:text-amber-300">
                        Flagged Questions ({flaggedIndices.length}):
                      </p>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {flaggedIndices.map((idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setCurrentIndex(idx)
                              setShowSubmitModal(false)
                            }}
                            className="cursor-pointer rounded-md border border-blue-500/40 bg-white px-2 py-0.5 font-mono text-[11px] font-bold text-blue-700 dark:bg-[#0d121a] dark:text-blue-300"
                          >
                            Q{idx + 1}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <Button variant="outline" size="sm" onClick={() => setShowSubmitModal(false)}>
                  Continue Reviewing
                </Button>
                <Button variant="primary" size="sm" onClick={() => void handleSubmitExam()}>
                  Confirm &amp; Grade Exam
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  // ---------------------------------------------------------------------------
  // STAGE 3: RESULTS, DOMAIN BREAKDOWN & QUESTION REVIEW
  // ---------------------------------------------------------------------------
  if (stage === 'result' && evalResult) {
    const canGenerateCertificate = evalResult.scorePercent >= 75

    return (
      <div className="space-y-6">
        {submitNotice && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-amber-800 dark:text-amber-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <span>{submitNotice}</span>
          </div>
        )}

        {/* Outcome Summary Banner */}
        <div className="rounded-2xl border border-slate-200/90 bg-white p-6 dark:border-slate-800/90 dark:bg-[#0d121a]">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <Badge color={evalResult.passed ? 'green' : 'orange'} dot>
                  {evalResult.passed
                    ? `Passed Target (${evalResult.passingPercent}%)`
                    : `Below Target (${evalResult.passingPercent}%)`}
                </Badge>
                <Badge color="blue">{evalResult.category}</Badge>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                {evalResult.trackName} — Exam Report
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Completed {evalResult.totalQuestions} questions in{' '}
                {formatExamTimer(evalResult.durationUsedSeconds)} · {evalResult.correctCount} questions
                met passing mastery
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-6 py-4 text-center dark:border-slate-800 dark:bg-[#090d14]">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Final Score
              </p>
              <p
                className={`mt-1 font-mono text-4xl font-extrabold ${
                  evalResult.passed ? 'text-emerald-500' : 'text-orange-500'
                }`}
              >
                {evalResult.scorePercent}%
              </p>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={() => setStage('instructions')}
              >
                Retake Mock Exam
              </Button>
              <Button
                variant="ghost"
                size="sm"
                leftIcon={<ArrowLeft className="h-4 w-4" />}
                onClick={onBackToCatalog}
              >
                All Certifications
              </Button>
            </div>

            {canGenerateCertificate ? (
              <Button
                variant="primary"
                disabled={isIssuingCertificate}
                leftIcon={
                  isIssuingCertificate ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Award className="h-4 w-4" />
                  )
                }
                onClick={() => void onGenerateCertificate(evalResult)}
              >
                {isIssuingCertificate ? 'Generating...' : 'Generate Certificate'}
              </Button>
            ) : (
              <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <ShieldCheck className="h-4 w-4 text-orange-500" />
                Score 75% or higher to unlock Generate Certificate.
              </p>
            )}
          </div>
        </div>

        {/* Domain Breakdown + Strengths / Improvements */}
        <div className="grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800/90 dark:bg-[#0d121a]">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Domain-by-Domain Performance Breakdown
            </h3>
            <div className="space-y-3">
              {evalResult.domainBreakdown.map((domain) => (
                <div key={domain.domain} className="space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {domain.domain}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-slate-500 dark:text-slate-400">
                        {domain.correctCount}/{domain.total} items · {domain.averageScorePercent}%
                      </span>
                      <Badge color={domain.status === 'Strong' ? 'green' : 'orange'}>
                        {domain.status}
                      </Badge>
                    </div>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                    <div
                      className={`h-full rounded-full ${
                        domain.status === 'Strong' ? 'bg-emerald-500' : 'bg-orange-500'
                      }`}
                      style={{ width: `${domain.averageScorePercent}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800/90 dark:bg-[#0d121a]">
            <div>
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Strong Areas (&ge; 75%)
              </h3>
              {evalResult.strengths.length > 0 ? (
                <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {evalResult.strengths.map((s) => (
                    <li key={s}>• {s}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  No domains reached 75% in this attempt yet.
                </p>
              )}
            </div>

            <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-orange-600 dark:text-orange-400">
                <HelpCircle className="h-4 w-4" />
                Areas to Improve (&lt; 75%)
              </h3>
              {evalResult.improvements.length > 0 ? (
                <ul className="mt-2 space-y-1 text-xs text-slate-700 dark:text-slate-300">
                  {evalResult.improvements.map((item) => (
                    <li key={item}>• {item}</li>
                  ))}
                </ul>
              ) : (
                <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                  Every domain scored 75% or above in this attempt.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Full Answer Review & Explanations */}
        <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5 dark:border-slate-800/90 dark:bg-[#0d121a]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Detailed Question Review &amp; Explanations
            </h3>
            <div className="flex gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${questions.length})` },
                  {
                    id: 'incorrect',
                    label: `Needs Review (${evalResult.questionGrades.filter((g) => !g.isCorrect).length})`,
                  },
                  {
                    id: 'correct',
                    label: `Correct (${evalResult.correctCount})`,
                  },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setReviewFilter(tab.id)}
                  className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    reviewFilter === tab.id
                      ? 'border-blue-500 bg-blue-500/12 text-blue-700 dark:text-blue-300'
                      : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-400'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            {filteredReviewItems.map(({ index, question, grade }) => {
              if (!grade) return null
              return (
                <div
                  key={question.id}
                  className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-[#090d14]"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-slate-500">
                        Q{index + 1}
                      </span>
                      <Badge color="neutral">{question.domain}</Badge>
                      <Badge color="blue">{CERT_FORMAT_LABELS[question.questionType]}</Badge>
                    </div>
                    <Badge color={grade.isCorrect ? 'green' : 'orange'}>
                      {grade.isCorrect ? (
                        <span className="inline-flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" /> {grade.scorePercent}%
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1">
                          <XCircle className="h-3 w-3" /> {grade.scorePercent}%
                        </span>
                      )}
                    </Badge>
                  </div>

                  <p className="text-sm font-semibold text-slate-900 dark:text-white">
                    {question.prompt}
                  </p>

                  <div className="grid gap-3 md:grid-cols-2">
                    <div className="rounded-lg border border-slate-200 bg-white p-3 text-xs dark:border-slate-800 dark:bg-[#0d121a]">
                      <p className="font-bold text-slate-500">Your Answer</p>
                      <p className="mt-1 whitespace-pre-wrap text-slate-800 dark:text-slate-200">
                        {grade.userSummary}
                      </p>
                    </div>
                    <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 p-3 text-xs">
                      <p className="font-bold text-emerald-700 dark:text-emerald-300">
                        Reference / Expected Answer
                      </p>
                      <p className="mt-1 whitespace-pre-wrap text-slate-800 dark:text-slate-200">
                        {grade.correctSummary}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-3 text-xs text-slate-700 dark:text-slate-300">
                    <p className="font-bold text-blue-700 dark:text-blue-300">Explanation</p>
                    <p className="mt-1 leading-relaxed">{question.explanation}</p>
                    {grade.feedback && (
                      <p className="mt-1.5 text-[11px] opacity-90">
                        <span className="font-semibold">Grading Note:</span> {grade.feedback}
                      </p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  return null
}
