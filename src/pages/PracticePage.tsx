import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  Bot,
  CheckCircle2,
  ChevronRight,
  Flag,
  Lightbulb,
  Loader2,
  MessageSquarePlus,
  Play,
  RotateCcw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { QuestionAnswerWorkspace } from '../components/practice/QuestionAnswerWorkspace'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useAuth } from '../context/useAuth'
import { useDemoState } from '../context/useDemoState'
import {
  AiClientError,
  difficultyBadgeColor,
  formatQuestionTypeLabel,
  requestAnswerEvaluation,
  requestGeneratedQuestions,
  requestInterviewQuestionSet,
} from '../lib/aiClient'
import type { AiAnswerEvaluation, GeneratedQuestion } from '../lib/aiClient'
import { DIFFICULTY_LEVELS, INTERVIEW_CATEGORIES } from '../data/navigation'
import type { DifficultyLevel } from '../data/navigation'
import type { InterviewAnswerRecord } from '../data/mockAssessments'

export function PracticePage() {
  const [searchParams] = useSearchParams()
  const { isAuthenticated } = useAuth()
  const {
    preferences,
    isBookmarked,
    toggleBookmark,
    addInterviewRecord,
    recordInterviewAnswer,
    finalizeInterviewSummary,
  } = useDemoState()

  const paramCat = searchParams.get('category')
  const paramDiff = searchParams.get('difficulty') as DifficultyLevel | null

  const validCat = INTERVIEW_CATEGORIES.some((c) => c.name === paramCat)
    ? (paramCat as string)
    : 'System Design'
  const validDiff = DIFFICULTY_LEVELS.includes(paramDiff as DifficultyLevel)
    ? (paramDiff as DifficultyLevel)
    : preferences.defaultDifficulty

  const [selectedCategory, setSelectedCategory] = useState<string>(validCat)
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(validDiff)
  const [questionCount, setQuestionCount] = useState<number>(5)
  const [questionCountInput, setQuestionCountInput] = useState<string>('5')
  const [countError, setCountError] = useState<string | null>(null)
  const [generationProgress, setGenerationProgress] = useState<{ loaded: number; total: number } | null>(null)

  const [questions, setQuestions] = useState<GeneratedQuestion[]>([])
  const [activeInterviewId, setActiveInterviewId] = useState<string | null>(null)
  const [questionIdx, setQuestionIdx] = useState(0)
  const [answersById, setAnswersById] = useState<Record<string, string>>({})
  const [mcqSelectionById, setMcqSelectionById] = useState<Record<string, number>>({})
  const [matchingById, setMatchingById] = useState<Record<string, Record<string, string>>>({})
  const [evalsById, setEvalsById] = useState<Record<string, AiAnswerEvaluation>>({})

  const [generating, setGenerating] = useState(false)
  const [generatingFollowUp, setGeneratingFollowUp] = useState(false)
  const [evaluating, setEvaluating] = useState(false)
  const [aiError, setAiError] = useState<string | null>(null)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const [sessionSummary, setSessionSummary] = useState<{
    interviewId: string
    overallScore: number
    records: InterviewAnswerRecord[]
  } | null>(null)

  const currentQuestion = questions[questionIdx] ?? null
  const currentAnswer = currentQuestion ? answersById[currentQuestion.id] ?? '' : ''
  const currentMcqSelection = currentQuestion ? mcqSelectionById[currentQuestion.id] : undefined
  const currentMatchingSelection = currentQuestion ? matchingById[currentQuestion.id] ?? {} : {}
  const currentEval = currentQuestion ? evalsById[currentQuestion.id] : undefined

  const answeredCount = questions.filter((q) => Boolean(evalsById[q.id])).length
  const progressPercent =
    questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0

  const handleQuestionCountChange = (raw: string) => {
    setQuestionCountInput(raw)
    if (!raw.trim()) {
      setCountError('Enter a question count between 1 and 50.')
      return
    }
    const parsed = Number(raw)
    if (!Number.isInteger(parsed) || parsed < 1 || parsed > 50) {
      setCountError('Question count must be a whole number from 1 to 50.')
      return
    }
    setCountError(null)
    setQuestionCount(parsed)
  }

  const selectPresetCount = (cnt: number) => {
    setQuestionCount(cnt)
    setQuestionCountInput(String(cnt))
    setCountError(null)
  }

  const startAiSession = async (cat = selectedCategory, diff = difficulty) => {
    if (countError || questionCount < 1 || questionCount > 50) {
      setCountError('Question count must be a whole number from 1 to 50.')
      return
    }
    setAiError(null)
    setSubmitError(null)
    setSessionSummary(null)
    setGenerating(true)
    setGenerationProgress({ loaded: 0, total: questionCount })

    try {
      const generated = await requestInterviewQuestionSet({
        category: cat,
        difficulty: diff,
        count: questionCount,
        onProgress: (loaded, total) => setGenerationProgress({ loaded, total }),
      })
      setQuestions(generated)
      setQuestionIdx(0)
      setAnswersById({})
      setMcqSelectionById({})
      setMatchingById({})
      setEvalsById({})

      const initialRecords: InterviewAnswerRecord[] = generated.map((q) => ({
        questionId: q.id,
        prompt: q.prompt,
        userAnswer: '',
        score: 0,
        feedback: 'Generated question — awaiting answer.',
        strengths: [],
        weaknesses: [],
        idealAnswer: '',
        tips: [],
      }))

      const createdId = await addInterviewRecord({
        id: `hist-${Date.now()}`,
        category: cat,
        difficulty: diff,
        overallScore: 0,
        dateLabel: `Cloud AI · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        createdAt: new Date().toISOString(),
        durationLabel: `${Math.max(2, generated.length * 4)} mins`,
        answers: initialRecords,
      })
      setActiveInterviewId(createdId)
    } catch (err) {
      const message =
        err instanceof AiClientError
          ? err.message
          : 'Failed to generate interview questions with Cloud AI.'
      setAiError(message)
    } finally {
      setGenerating(false)
      setGenerationProgress(null)
    }
  }

  const handleSelectConfig = (nextCategory: string, nextDifficulty: DifficultyLevel) => {
    setSelectedCategory(nextCategory)
    setDifficulty(nextDifficulty)
    setAiError(null)
    setSubmitError(null)
    setSessionSummary(null)
    setActiveInterviewId(null)
    setQuestions([])
    setQuestionIdx(0)
    setAnswersById({})
    setMcqSelectionById({})
    setMatchingById({})
    setEvalsById({})
  }

  const buildSubmittedAnswerText = (q: GeneratedQuestion): string | null => {
    const qType = q.questionType ?? 'descriptive'
    if (qType === 'mcq' && q.options && q.options.length > 0) {
      const selectedIdx = mcqSelectionById[q.id]
      if (selectedIdx === undefined || selectedIdx < 0 || selectedIdx >= q.options.length) {
        setSubmitError('Please select an MCQ option before submitting.')
        return null
      }
      const letter = String.fromCharCode(65 + selectedIdx)
      const note = (answersById[q.id] ?? '').trim()
      return note
        ? `Selected Option ${letter}: ${q.options[selectedIdx]}\nReasoning: ${note}`
        : `Selected Option ${letter}: ${q.options[selectedIdx]}`
    }
    if (qType === 'matching' && q.matchingPairs && q.matchingPairs.length > 0) {
      const picks = matchingById[q.id] ?? {}
      const missing = q.matchingPairs.some((p) => !(picks[p.id] ?? '').trim())
      if (missing) {
        setSubmitError('Please select a match for every item before submitting.')
        return null
      }
      return q.matchingPairs.map((p, i) => `${i + 1}. ${p.prompt} -> ${picks[p.id]}`).join('; ')
    }
    const text = (answersById[q.id] ?? '').trim()
    if (text.length < 5) {
      setSubmitError('Please write a meaningful answer before submitting (at least 5 characters).')
      return null
    }
    return text
  }

  const handleSubmitAnswer = async () => {
    if (!currentQuestion) return
    const submittedAnswer = buildSubmittedAnswerText(currentQuestion)
    if (!submittedAnswer) return
    setSubmitError(null)
    setAiError(null)
    setEvaluating(true)

    try {
      const matchingRubric =
        currentQuestion.questionType === 'matching' && currentQuestion.matchingPairs
          ? currentQuestion.matchingPairs.map((p) => `${p.prompt} -> ${p.match}`).join('; ')
          : currentQuestion.evaluationRubric

      const evaluation = await requestAnswerEvaluation({
        category: selectedCategory,
        difficulty,
        prompt: currentQuestion.prompt,
        answer: submittedAnswer,
        questionType: currentQuestion.questionType,
        questionDifficulty: currentQuestion.questionDifficulty,
        expectedAnswerHint: matchingRubric,
        selectedOptionIndex:
          currentQuestion.questionType === 'mcq'
            ? mcqSelectionById[currentQuestion.id]
            : undefined,
        correctOptionIndex: currentQuestion.correctOptionIndex,
        options: currentQuestion.options,
      })
      const nextEvals = { ...evalsById, [currentQuestion.id]: evaluation }
      setEvalsById(nextEvals)

      if (activeInterviewId) {
        const evaluatedScores = Object.values(nextEvals).map((ev) => ev.score)
        const overallScore =
          evaluatedScores.length > 0
            ? Math.round(
                evaluatedScores.reduce((acc, s) => acc + s, 0) / evaluatedScores.length,
              )
            : 0
        await recordInterviewAnswer(
          activeInterviewId,
          {
            questionId: currentQuestion.id,
            prompt: currentQuestion.prompt,
            userAnswer: submittedAnswer,
            score: evaluation.score,
            feedback: evaluation.feedback,
            strengths: evaluation.strengths,
            weaknesses: evaluation.weaknesses,
            idealAnswer: evaluation.idealAnswer,
            tips: evaluation.tips,
          },
          {
            overallScore,
            questionCount: questions.length,
            durationLabel: `${Math.max(2, evaluatedScores.length * 4)} mins`,
          },
        )
      }
    } catch (err) {
      const message =
        err instanceof AiClientError
          ? err.message
          : 'Failed to evaluate your answer with Cloud AI.'
      setAiError(message)
    } finally {
      setEvaluating(false)
    }
  }

  const handleAskFollowUp = async () => {
    if (!currentQuestion || !currentEval) return
    setAiError(null)
    setGeneratingFollowUp(true)

    try {
      const followUps = await requestGeneratedQuestions({
        category: selectedCategory,
        difficulty,
        count: 1,
        mode: 'followup',
        previousPrompt: currentQuestion.prompt,
        previousAnswer: currentAnswer,
      })
      const followUp = followUps[0]
      if (followUp) {
        const enrichedFollowUp = {
          ...followUp,
          focusArea: `Follow-up · ${followUp.focusArea}`,
        }
        const nextList = [...questions]
        nextList.splice(questionIdx + 1, 0, enrichedFollowUp)
        setQuestions(nextList)
        setQuestionIdx(questionIdx + 1)
        setSubmitError(null)

        if (activeInterviewId) {
          const evaluatedScores = Object.values(evalsById).map((ev) => ev.score)
          const overallScore =
            evaluatedScores.length > 0
              ? Math.round(
                  evaluatedScores.reduce((acc, s) => acc + s, 0) / evaluatedScores.length,
                )
              : 0
          await recordInterviewAnswer(
            activeInterviewId,
            {
              questionId: enrichedFollowUp.id,
              prompt: enrichedFollowUp.prompt,
              userAnswer: '',
              score: 0,
              feedback: 'Generated follow-up question — awaiting answer.',
              strengths: [],
              weaknesses: [],
              idealAnswer: '',
              tips: [],
            },
            {
              overallScore,
              questionCount: nextList.length,
              durationLabel: `${Math.max(2, evaluatedScores.length * 4)} mins`,
            },
          )
        }
      }
    } catch (err) {
      const message =
        err instanceof AiClientError
          ? err.message
          : 'Failed to generate follow-up question.'
      setAiError(message)
    } finally {
      setGeneratingFollowUp(false)
    }
  }

  const handleEndInterview = async () => {
    if (questions.length === 0) return
    const records: InterviewAnswerRecord[] = questions.map((q) => {
      const ev = evalsById[q.id]
      const ans = answersById[q.id] ?? ''
      if (ev) {
        return {
          questionId: q.id,
          prompt: q.prompt,
          userAnswer: ans,
          score: ev.score,
          feedback: ev.feedback,
          strengths: ev.strengths,
          weaknesses: ev.weaknesses,
          idealAnswer: ev.idealAnswer,
          tips: ev.tips,
        }
      }
      return {
        questionId: q.id,
        prompt: q.prompt,
        userAnswer: ans.trim() || '(Skipped / Not submitted)',
        score: 0,
        feedback: 'Question was not submitted before ending the session.',
        strengths: [],
        weaknesses: ['No answer submitted for AI evaluation.'],
        idealAnswer: '',
        tips: [],
      }
    })

    const evaluatedRecords = records.filter((r) => r.score > 0)
    const overallScore =
      evaluatedRecords.length > 0
        ? Math.round(
            evaluatedRecords.reduce((acc, r) => acc + r.score, 0) / evaluatedRecords.length,
          )
        : 0
    const durationLabel = `${Math.max(2, evaluatedRecords.length * 4)} mins`

    let persistedId = activeInterviewId
    if (persistedId) {
      await finalizeInterviewSummary(persistedId, {
        overallScore,
        questionCount: records.length,
        durationLabel,
      })
    } else {
      persistedId = await addInterviewRecord({
        id: `hist-${Date.now()}`,
        category: selectedCategory,
        difficulty,
        overallScore,
        dateLabel: `Cloud AI · ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`,
        createdAt: new Date().toISOString(),
        durationLabel,
        answers: records,
      })
    }

    setSessionSummary({
      interviewId: persistedId,
      overallScore,
      records,
    })
  }

  const handleNextQuestion = () => {
    setSubmitError(null)
    if (questionIdx < questions.length - 1) {
      setQuestionIdx((idx) => idx + 1)
    } else {
      handleEndInterview()
    }
  }

  const bookmarked = currentQuestion ? isBookmarked(currentQuestion.id) : false

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="AI Interview Studio"
          eyebrowColor="green"
          title="AI-Powered Mock Interview Practice"
          subtitle="Generate live technical interview questions, submit written answers for structured AI evaluation, and practice adaptive follow-up questions."
          actions={
            sessionSummary ? (
              <Button
                variant="primary"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={() => void startAiSession()}
                disabled={generating}
              >
                New AI Session
              </Button>
            ) : questions.length > 0 ? (
              <Button
                variant="accent"
                leftIcon={<Flag className="h-4 w-4" />}
                onClick={() => void handleEndInterview()}
              >
                End & Save Interview
              </Button>
            ) : (
              <Button
                variant="primary"
                leftIcon={
                  generating ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )
                }
                onClick={() => void startAiSession()}
                disabled={generating}
              >
                {generating ? 'Generating...' : 'Start AI Interview'}
              </Button>
            )
          }
        />

        <PhasePreviewNotice
          phaseLabel={isAuthenticated ? 'Cloud AI Studio · Server-Side' : 'Sign In Required for AI'}
          description="Questions, evaluations, and follow-up probes are generated server-side via the configured Cloud AI provider through /api/ai/* and saved to your Supabase account."
        />

        {aiError && (
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-500/40 bg-orange-500/10 px-4 py-3 text-xs text-orange-800 dark:text-orange-200">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
              <span>{aiError}</span>
            </div>
            {!isAuthenticated ? (
              <Link to="/auth">
                <Button variant="accent" size="sm">
                  Sign In
                </Button>
              </Link>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => void startAiSession()}
                disabled={generating}
              >
                Retry
              </Button>
            )}
          </div>
        )}

        {sessionSummary ? (
          <TiltCard glow="green" maxTilt={2} className="space-y-6 p-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
              <div>
                <Badge color="green" dot>
                  Interview Completed
                </Badge>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">
                  {selectedCategory} · {difficulty} Summary
                </h2>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Saved to History & Submissions ({isAuthenticated ? 'Supabase' : 'Local'}).
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-5 py-3 text-center">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Overall Score
                </p>
                <p className="font-mono text-3xl font-extrabold text-emerald-500">
                  {sessionSummary.overallScore}%
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {sessionSummary.records.map((rec, idx) => {
                const metaQ = questions[idx]
                return (
                  <div
                    key={rec.questionId}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-500">
                          Question {idx + 1} of {sessionSummary.records.length}
                        </span>
                        {metaQ?.questionType && (
                          <Badge color="blue">{formatQuestionTypeLabel(metaQ.questionType)}</Badge>
                        )}
                        {metaQ?.questionDifficulty && (
                          <Badge
                            color={difficultyBadgeColor(metaQ.questionDifficulty, difficulty)}
                          >
                            {metaQ.questionDifficulty}
                          </Badge>
                        )}
                      </div>
                      <Badge color={rec.score >= 75 ? 'green' : rec.score > 0 ? 'orange' : 'neutral'}>
                        {rec.score > 0 ? `${rec.score}% AI Score` : 'Skipped'}
                      </Badge>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-950 dark:text-white">
                      {rec.prompt}
                    </p>
                    <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                      <span className="font-semibold">Your Answer:</span> {rec.userAnswer}
                    </p>
                    <p className="mt-1.5 text-xs text-emerald-700 dark:text-emerald-300">
                      <span className="font-semibold">Feedback:</span> {rec.feedback}
                    </p>
                  </div>
                )
              })}
            </div>

            <div className="flex flex-wrap gap-3">
              <Button
                variant="primary"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={() => void startAiSession()}
              >
                Start New Session
              </Button>
              <Link to={`/history?id=${encodeURIComponent(sessionSummary.interviewId)}`}>
                <Button variant="outline" rightIcon={<ArrowRight className="h-4 w-4" />}>
                  View in History
                </Button>
              </Link>
            </div>
          </TiltCard>
        ) : (
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left Configuration Panel */}
            <div className="space-y-5 lg:col-span-4">
              <TiltCard glow="blue" maxTilt={2}>
                <h2 className="text-sm font-bold text-slate-950 dark:text-white">
                  1. Interview Category
                </h2>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {INTERVIEW_CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat.name
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => handleSelectConfig(cat.name, difficulty)}
                        className={`rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-all cursor-pointer ${
                          active
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-blue-500/40 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-300'
                        }`}
                      >
                        {cat.name}
                      </button>
                    )
                  })}
                </div>

                <h2 className="mt-5 text-sm font-bold text-slate-950 dark:text-white">
                  2. Difficulty Level
                </h2>
                <div className="mt-2.5 grid grid-cols-3 gap-2">
                  {DIFFICULTY_LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => handleSelectConfig(selectedCategory, lvl)}
                      className={`rounded-xl border py-2 text-xs font-semibold transition-all cursor-pointer ${
                        difficulty === lvl
                          ? 'border-orange-500 bg-orange-500/15 text-orange-700 dark:text-orange-300'
                          : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-400'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>

                <div className="mt-5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="question-count-input"
                      className="text-xs font-bold text-slate-700 dark:text-slate-300"
                    >
                      3. Questions per Session (1–50)
                    </label>
                    <span className="font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                      {questionCount} Qs
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      aria-label="Question count slider"
                      type="range"
                      min={1}
                      max={50}
                      value={questionCount}
                      onChange={(e) => selectPresetCount(Number(e.target.value))}
                      className="h-2 flex-1 accent-blue-600 cursor-pointer"
                    />
                    <input
                      id="question-count-input"
                      aria-label="Question count"
                      type="number"
                      min={1}
                      max={50}
                      value={questionCountInput}
                      onChange={(e) => handleQuestionCountChange(e.target.value)}
                      className="h-9 w-20 rounded-xl border border-slate-200 bg-white px-2.5 text-center font-mono text-xs font-bold focus:border-blue-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14]"
                    />
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {[3, 5, 10, 20, 35, 50].map((cnt) => (
                      <button
                        key={cnt}
                        type="button"
                        onClick={() => selectPresetCount(cnt)}
                        className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-bold cursor-pointer ${
                          questionCount === cnt && !countError
                            ? 'border-blue-500 bg-blue-600 text-white'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-blue-500/40 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-300'
                        }`}
                      >
                        {cnt}
                      </button>
                    ))}
                  </div>

                  {countError ? (
                    <p className="text-[11px] font-medium text-orange-600 dark:text-orange-400">
                      {countError}
                    </p>
                  ) : (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Progressive curve:{' '}
                      {difficulty === 'Beginner'
                        ? 'Very Easy → Easy → Upper-Easy'
                        : difficulty === 'Intermediate'
                          ? 'Lower-Medium → Medium → Upper-Medium'
                          : 'Medium-Hard → Hard → Advanced'}{' '}
                      with mixed question formats.
                    </p>
                  )}
                </div>

                {questions.length > 0 && (
                  <div className="mt-5 border-t border-slate-200 pt-4 dark:border-slate-800">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700 dark:text-slate-300">
                        Session Progress
                      </span>
                      <span className="font-mono text-emerald-500">
                        {answeredCount}/{questions.length} Evaluated
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        style={{ width: `${progressPercent}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-500 transition-all duration-300"
                      />
                    </div>
                    <div className="mt-3 grid max-h-44 grid-cols-5 gap-1.5 overflow-y-auto pr-1">
                      {questions.map((q, idx) => {
                        const done = Boolean(evalsById[q.id])
                        const active = idx === questionIdx
                        return (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => {
                              setQuestionIdx(idx)
                              setSubmitError(null)
                            }}
                            className={`rounded-lg border py-1.5 font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                              active
                                ? 'border-blue-500 bg-blue-600 text-white'
                                : done
                                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
                                  : 'border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-[#090d14]'
                            }`}
                          >
                            Q{idx + 1}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </TiltCard>
            </div>

            {/* Right Active Question & Evaluation Workspace */}
            <div className="space-y-5 lg:col-span-8">
              {questions.length === 0 ? (
                <TiltCard glow="green" maxTilt={2} className="flex flex-col items-center justify-center py-14 text-center">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-500">
                    {generating ? (
                      <Loader2 className="h-7 w-7 animate-spin" />
                    ) : (
                      <Bot className="h-7 w-7" />
                    )}
                  </div>
                  <h2 className="mt-4 text-xl font-extrabold text-slate-950 dark:text-white">
                    {generating
                      ? `Generating ${selectedCategory} (${difficulty}) Questions...`
                      : `Ready for ${selectedCategory} (${difficulty})`}
                  </h2>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    {generating && generationProgress
                      ? `Generating questions (${generationProgress.loaded} of ${generationProgress.total}) with progressive difficulty and varied formats...`
                      : `Click below to generate ${questionCount} progressive technical interview question(s) using Cloud AI across tailored formats.`}
                  </p>
                  <div className="mt-6">
                    <Button
                      variant="primary"
                      size="lg"
                      disabled={generating || Boolean(countError)}
                      onClick={() => void startAiSession()}
                      leftIcon={
                        generating ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Sparkles className="h-4 w-4" />
                        )
                      }
                    >
                      {generating ? 'Generating with AI...' : 'Generate Questions & Start'}
                    </Button>
                  </div>
                </TiltCard>
              ) : (
                currentQuestion && (
                  <>
                    <TiltCard glow="green" maxTilt={1} className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                        <div className="flex items-center gap-2">
                          <Bot className="h-4 w-4 text-emerald-500" />
                          <span className="text-sm font-bold text-slate-950 dark:text-white">
                            {selectedCategory} · Question {questionIdx + 1} of {questions.length}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge color="neutral">Session: {difficulty}</Badge>
                          <button
                            type="button"
                            onClick={() =>
                              toggleBookmark({
                                id: currentQuestion.id,
                                type: 'question',
                                title: `${selectedCategory} (${difficulty}): ${currentQuestion.prompt.slice(0, 64)}...`,
                                category: selectedCategory,
                                summary: currentQuestion.prompt,
                                targetPath: `/practice?category=${encodeURIComponent(selectedCategory)}&difficulty=${encodeURIComponent(difficulty)}`,
                              })
                            }
                            className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                              bookmarked
                                ? 'border-blue-500 bg-blue-500/15 text-blue-600 dark:text-blue-300'
                                : 'border-slate-200 text-slate-600 hover:border-blue-500/40 dark:border-slate-800 dark:text-slate-300'
                            }`}
                          >
                            <Bookmark
                              className={`h-3.5 w-3.5 ${bookmarked ? 'fill-current' : ''}`}
                            />
                            {bookmarked ? 'Bookmarked' : 'Bookmark'}
                          </button>
                        </div>
                      </div>

                      <QuestionAnswerWorkspace
                        question={currentQuestion}
                        overallDifficulty={difficulty}
                        answerValue={currentAnswer}
                        selectedMcqIndex={currentMcqSelection}
                        matchingSelections={currentMatchingSelection}
                        submitError={submitError}
                        onChangeTextAnswer={(val) => {
                          setAnswersById((prev) => ({ ...prev, [currentQuestion.id]: val }))
                          if (submitError) setSubmitError(null)
                        }}
                        onSelectMcqOption={(optIdx, note) => {
                          setMcqSelectionById((prev) => ({
                            ...prev,
                            [currentQuestion.id]: optIdx,
                          }))
                          if (note) {
                            setAnswersById((prev) => ({ ...prev, [currentQuestion.id]: note }))
                          }
                          if (submitError) setSubmitError(null)
                        }}
                        onSelectMatch={(pairId, chosenMatch) => {
                          setMatchingById((prev) => ({
                            ...prev,
                            [currentQuestion.id]: {
                              ...(prev[currentQuestion.id] ?? {}),
                              [pairId]: chosenMatch,
                            },
                          }))
                          if (submitError) setSubmitError(null)
                        }}
                      />

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void handleEndInterview()}
                          leftIcon={<Flag className="h-3.5 w-3.5" />}
                        >
                          End & Save Interview
                        </Button>

                        <div className="flex flex-wrap items-center gap-2">
                          <Button
                            variant="primary"
                            size="sm"
                            disabled={evaluating}
                            onClick={() => void handleSubmitAnswer()}
                            leftIcon={
                              evaluating ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <CheckCircle2 className="h-3.5 w-3.5" />
                              )
                            }
                          >
                            {evaluating
                              ? 'Evaluating with AI...'
                              : currentEval
                                ? 'Re-Evaluate Answer'
                                : 'Submit Answer'}
                          </Button>
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={handleNextQuestion}
                            rightIcon={<ChevronRight className="h-3.5 w-3.5" />}
                          >
                            {questionIdx < questions.length - 1
                              ? 'Next Question'
                              : 'Finish & Summary'}
                          </Button>
                        </div>
                      </div>
                    </TiltCard>

                    {currentEval && (
                      <TiltCard glow="blue" maxTilt={1} className="space-y-4 animate-fade-slide-up">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3 dark:border-slate-800">
                          <div className="flex items-center gap-2">
                            <Sparkles className="h-4 w-4 text-emerald-500" />
                            <h3 className="text-base font-bold text-slate-950 dark:text-white">
                              AI Evaluation
                            </h3>
                            <Badge color="green">Live AI</Badge>
                          </div>
                          <span className="font-mono text-xl font-extrabold text-emerald-500">
                            {currentEval.score} / 100
                          </span>
                        </div>

                        <p className="text-sm text-slate-700 dark:text-slate-200">
                          {currentEval.feedback}
                        </p>

                        <div className="grid gap-4 md:grid-cols-2">
                          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                              <ThumbsUp className="h-3.5 w-3.5" /> Strengths
                            </p>
                            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                              {currentEval.strengths.map((s) => (
                                <li key={s}>{s}</li>
                              ))}
                            </ul>
                          </div>

                          <div className="rounded-xl border border-orange-500/25 bg-orange-500/5 p-3.5">
                            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-orange-600 dark:text-orange-400">
                              <ThumbsDown className="h-3.5 w-3.5" /> Areas for Improvement
                            </p>
                            <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-700 dark:text-slate-300">
                              {currentEval.weaknesses.map((w) => (
                                <li key={w}>{w}</li>
                              ))}
                            </ul>
                          </div>
                        </div>

                        <div className="rounded-xl border border-blue-500/25 bg-blue-500/5 p-3.5">
                          <p className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                            Suggested Answer
                          </p>
                          <p className="mt-1.5 text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                            {currentEval.idealAnswer}
                          </p>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#090d14]">
                          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                            <Lightbulb className="h-3.5 w-3.5 text-orange-500" /> Improvement Tips
                          </p>
                          <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-400">
                            {currentEval.tips.map((t) => (
                              <li key={t}>{t}</li>
                            ))}
                          </ul>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-3.5">
                          <div className="text-xs">
                            <p className="font-bold text-emerald-700 dark:text-emerald-300">
                              Interactive Follow-Up Probe
                            </p>
                            <p className="text-slate-600 dark:text-slate-300">
                              {currentEval.followUpPrompt ||
                                'Ask AI to generate a deeper follow-up question based on your answer.'}
                            </p>
                          </div>
                          <Button
                            variant="accent"
                            size="sm"
                            disabled={generatingFollowUp}
                            onClick={() => void handleAskFollowUp()}
                            leftIcon={
                              generatingFollowUp ? (
                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              ) : (
                                <MessageSquarePlus className="h-3.5 w-3.5" />
                              )
                            }
                          >
                            {generatingFollowUp ? 'Generating Follow-Up...' : 'Ask Follow-Up'}
                          </Button>
                        </div>
                      </TiltCard>
                    )}
                  </>
                )
              )}
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
