import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Eye,
  Flag,
  Layers,
  Loader2,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react'
import { evaluateAnswerSimulated } from '../../data/mockContent'
import type {
  ContestProblemSubmission,
  ContestSubmissionRecord,
  PlatformContest,
} from '../../data/platformContests'
import { requestAnswerEvaluation } from '../../lib/aiClient'
import { formatExamTimer } from '../../lib/certificationExam'
import { mapDifficultyBadgeColor } from '../../lib/platformAnalytics'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'
import { TiltCard } from '../ui/TiltCard'

interface ContestRunnerProps {
  contest: PlatformContest
  isAuthenticated: boolean
  isRegistered: boolean
  pastSubmissions: ContestSubmissionRecord[]
  onToggleRegister: (contestId: string) => void
  onSubmitContest: (record: Omit<ContestSubmissionRecord, 'id'>) => Promise<string>
  onBack: () => void
}

type RunnerStage = 'overview' | 'running' | 'result'

export function ContestRunner({
  contest,
  isAuthenticated,
  isRegistered,
  pastSubmissions,
  onToggleRegister,
  onSubmitContest,
  onBack,
}: ContestRunnerProps) {
  const [stage, setStage] = useState<RunnerStage>('overview')
  const [problemIdx, setProblemIdx] = useState(0)
  const [draftAnswers, setDraftAnswers] = useState<Record<string, string>>({})
  const [showHintIds, setShowHintIds] = useState<string[]>([])
  const [deadlineMs, setDeadlineMs] = useState<number | null>(null)
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null)
  const [remainingSeconds, setRemainingSeconds] = useState(contest.durationMinutes * 60)
  const [submitting, setSubmitting] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [latestResult, setLatestResult] = useState<ContestSubmissionRecord | null>(null)

  const submittedRef = useRef(false)
  const draftAnswersRef = useRef(draftAnswers)
  useEffect(() => {
    draftAnswersRef.current = draftAnswers
  }, [draftAnswers])

  const bestSubmission = useMemo(() => {
    if (pastSubmissions.length === 0) return null
    return pastSubmissions.reduce((best, cur) =>
      cur.pointsEarned > best.pointsEarned ? cur : best,
    )
  }, [pastSubmissions])

  const handleSubmit = useCallback(async () => {
    if (submittedRef.current) return
    submittedRef.current = true
    setShowConfirm(false)
    setSubmitting(true)

    const elapsedSeconds = startedAtMs
      ? Math.max(1, Math.round((Date.now() - startedAtMs) / 1000))
      : Math.max(1, contest.durationMinutes * 60 - remainingSeconds)

    try {
      const currentDrafts = draftAnswersRef.current
      const evaluatedAnswers: ContestProblemSubmission[] = await Promise.all(
        contest.problems.map(async (problem) => {
          const text = (currentDrafts[problem.id] ?? '').trim()
          if (!text) {
            return {
              problemId: problem.id,
              problemTitle: problem.title,
              difficulty: problem.difficulty,
              userAnswer: '',
              score: 0,
              passed: false,
              feedback: 'No solution was submitted for this problem.',
              strengths: [],
              weaknesses: ['Problem left unanswered before contest submission.'],
              idealAnswer: problem.idealAnswer,
              evaluationSource: 'rubric',
            }
          }

          if (isAuthenticated) {
            try {
              const aiEval = await requestAnswerEvaluation({
                category: contest.category,
                difficulty: problem.difficulty,
                prompt: problem.prompt,
                answer: text,
                questionType: contest.category === 'SQL' ? 'sql' : 'coding',
                questionDifficulty: problem.difficulty,
                expectedAnswerHint: problem.idealAnswer,
              })
              const bounded = Math.max(0, Math.min(100, Math.round(aiEval.score)))
              return {
                problemId: problem.id,
                problemTitle: problem.title,
                difficulty: problem.difficulty,
                userAnswer: text,
                score: bounded,
                passed: bounded >= 60,
                feedback: aiEval.feedback,
                strengths: aiEval.strengths,
                weaknesses: aiEval.weaknesses,
                idealAnswer: aiEval.idealAnswer || problem.idealAnswer,
                evaluationSource: 'ai',
              }
            } catch {
              // Fall back cleanly to deterministic rubric grading if AI endpoint is unavailable
            }
          }

          const sim = evaluateAnswerSimulated(
            {
              id: problem.id,
              category: problem.category,
              difficulty: problem.difficulty,
              prompt: problem.prompt,
              keyPoints: problem.keyPoints,
              idealAnswer: problem.idealAnswer,
              tips: problem.tips,
            },
            text,
          )
          return {
            problemId: problem.id,
            problemTitle: problem.title,
            difficulty: problem.difficulty,
            userAnswer: text,
            score: sim.score,
            passed: sim.score >= 60,
            feedback: sim.feedback,
            strengths: sim.strengths,
            weaknesses: sim.weaknesses,
            idealAnswer: sim.idealAnswer,
            evaluationSource: 'rubric',
          }
        }),
      )

      const totalQuestions = Math.max(1, contest.problems.length)
      const solvedCount = evaluatedAnswers.filter((a) => a.passed).length
      const scorePercent = Math.round(
        evaluatedAnswers.reduce((sum, a) => sum + a.score, 0) / totalQuestions,
      )
      const pointsEarned = evaluatedAnswers.reduce((sum, a, idx) => {
        const maxPts = contest.problems[idx]?.maxPoints ?? 100
        return sum + Math.round((a.score / 100) * maxPts)
      }, 0)

      const nowIso = new Date().toISOString()
      const recordPayload: Omit<ContestSubmissionRecord, 'id'> = {
        contestKey: contest.id,
        contestTitle: contest.title,
        category: contest.category,
        difficulty: contest.difficulty,
        totalQuestions,
        solvedCount,
        scorePercent,
        pointsEarned,
        durationSeconds: elapsedSeconds,
        submittedAt: nowIso,
        dateLabel: new Date(nowIso).toLocaleString([], {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        answers: evaluatedAnswers,
      }

      const savedId = await onSubmitContest(recordPayload)
      setLatestResult({ ...recordPayload, id: savedId })
      setStage('result')
    } finally {
      setSubmitting(false)
    }
  }, [contest, isAuthenticated, onSubmitContest, remainingSeconds, startedAtMs])

  const submitRef = useRef(handleSubmit)
  useEffect(() => {
    submitRef.current = handleSubmit
  }, [handleSubmit])

  useEffect(() => {
    if (stage !== 'running' || deadlineMs === null) return
    const timer = window.setInterval(() => {
      const secs = Math.max(0, Math.ceil((deadlineMs - Date.now()) / 1000))
      setRemainingSeconds(secs)
      if (secs <= 0 && !submittedRef.current) {
        window.clearInterval(timer)
        void submitRef.current()
      }
    }, 1000)
    return () => window.clearInterval(timer)
  }, [deadlineMs, stage])

  const startContest = () => {
    const durationSec = contest.durationMinutes * 60
    const now = Date.now()
    submittedRef.current = false
    setDraftAnswers({})
    setShowHintIds([])
    setProblemIdx(0)
    setLatestResult(null)
    setStartedAtMs(now)
    setDeadlineMs(now + durationSec * 1000)
    setRemainingSeconds(durationSec)
    setStage('running')
  }

  const activeProblem = contest.problems[problemIdx]
  const answeredCount = contest.problems.filter(
    (p) => (draftAnswers[p.id] ?? '').trim().length > 0,
  ).length

  if (stage === 'overview') {
    return (
      <div className="space-y-5 animate-fade-slide-up">
        <Button variant="outline" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={onBack}>
          Back to Contests
        </Button>

        <TiltCard glow={contest.accent} maxTilt={1} className="space-y-5 p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge color={contest.status === 'live' ? 'green' : contest.status === 'upcoming' ? 'orange' : 'neutral'} dot>
                  {contest.status === 'live'
                    ? 'Live · Open Now'
                    : contest.status === 'upcoming'
                      ? 'Upcoming Cohort'
                      : 'Archived Practice'}
                </Badge>
                <Badge color="blue">{contest.category}</Badge>
                <Badge color={mapDifficultyBadgeColor(contest.difficulty)}>{contest.difficulty}</Badge>
                {bestSubmission && (
                  <Badge color="green">
                    Completed · Best {bestSubmission.scorePercent}% ({bestSubmission.pointsEarned} pts)
                  </Badge>
                )}
              </div>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">
                {contest.title}
              </h2>
              <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" /> {contest.startsAtLabel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" /> {contest.durationLabel}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Layers className="h-3.5 w-3.5" /> {contest.problems.length} Questions
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {contest.status === 'upcoming' && (
                <Button
                  variant={isRegistered ? 'outline' : 'secondary'}
                  size="md"
                  leftIcon={<CheckCircle2 className="h-4 w-4" />}
                  onClick={() => onToggleRegister(contest.id)}
                >
                  {isRegistered ? 'Registered' : 'Register Interest'}
                </Button>
              )}
              <Button
                variant="primary"
                size="md"
                leftIcon={<Play className="h-4 w-4" />}
                onClick={startContest}
              >
                {bestSubmission
                  ? 'Retake Contest'
                  : contest.status === 'live'
                    ? 'Start Contest'
                    : 'Enter Practice Run'}
              </Button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-[#090d14]">
              <p className="font-bold uppercase tracking-wider text-blue-500">Instructions</p>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-700 dark:text-slate-300">
                {contest.instructions.map((inst) => (
                  <li key={inst}>{inst}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs dark:border-slate-800 dark:bg-[#090d14]">
              <p className="font-bold uppercase tracking-wider text-orange-500">Scoring Rules</p>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-slate-700 dark:text-slate-300">
                {contest.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-500">
              Contest Problems ({contest.problems.length})
            </p>
            <div className="grid gap-3 md:grid-cols-2">
              {contest.problems.map((prob) => (
                <div
                  key={prob.id}
                  className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-sm font-bold text-slate-950 dark:text-white">
                      {prob.title}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Badge color={mapDifficultyBadgeColor(prob.difficulty)}>
                        {prob.difficulty}
                      </Badge>
                      <Badge color="neutral">{prob.maxPoints} pts</Badge>
                    </div>
                  </div>
                  <p className="mt-1.5 line-clamp-2 text-xs text-slate-600 dark:text-slate-300">
                    {prob.prompt}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {pastSubmissions.length > 0 && (
            <div className="space-y-2.5 border-t border-slate-200 pt-4 dark:border-slate-800">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Your Previous Attempts ({pastSubmissions.length})
              </p>
              <div className="space-y-2">
                {pastSubmissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge color={sub.scorePercent >= 60 ? 'green' : 'orange'}>
                        {sub.scorePercent}%
                      </Badge>
                      <span className="font-mono font-bold text-slate-900 dark:text-white">
                        {sub.pointsEarned} pts
                      </span>
                      <span className="text-slate-600 dark:text-slate-300">
                        {sub.solvedCount}/{sub.totalQuestions} solved · {formatExamTimer(sub.durationSeconds)}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-slate-500">{sub.dateLabel}</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Eye className="h-3.5 w-3.5" />}
                        onClick={() => {
                          setLatestResult(sub)
                          setStage('result')
                        }}
                      >
                        Review
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </TiltCard>
      </div>
    )
  }

  if (stage === 'running' && activeProblem) {
    const showHint = showHintIds.includes(activeProblem.id)
    const lowTime = remainingSeconds <= 180

    return (
      <div className="space-y-5 animate-fade-slide-up">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 dark:border-slate-800 dark:bg-[#0d121a]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-bold text-slate-950 dark:text-white">{contest.title}</p>
              <Badge color="blue">
                Problem {problemIdx + 1} / {contest.problems.length}
              </Badge>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {answeredCount} of {contest.problems.length} problems drafted
            </p>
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
              variant="primary"
              size="sm"
              disabled={submitting}
              onClick={() => setShowConfirm(true)}
            >
              Submit Contest
            </Button>
          </div>
        </div>

        {/* Problem Tabs */}
        <div className="flex flex-wrap gap-2">
          {contest.problems.map((prob, idx) => {
            const hasDraft = (draftAnswers[prob.id] ?? '').trim().length > 0
            const active = idx === problemIdx
            return (
              <button
                key={prob.id}
                type="button"
                onClick={() => setProblemIdx(idx)}
                className={`cursor-pointer rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors ${
                  active
                    ? 'border-blue-500 bg-blue-500/15 text-blue-700 dark:text-blue-300'
                    : hasDraft
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-[#0d121a] dark:text-slate-400'
                }`}
              >
                P{idx + 1} · {prob.difficulty}
              </button>
            )
          })}
        </div>

        {/* Active Problem Workspace */}
        <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0d121a]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge color={mapDifficultyBadgeColor(activeProblem.difficulty)}>
                {activeProblem.difficulty}
              </Badge>
              <Badge color="neutral">Max {activeProblem.maxPoints} pts</Badge>
              <Badge color="blue">{activeProblem.category}</Badge>
            </div>
            <Button
              variant="ghost"
              size="sm"
              leftIcon={<Flag className="h-3.5 w-3.5" />}
              onClick={() =>
                setShowHintIds((prev) =>
                  prev.includes(activeProblem.id)
                    ? prev.filter((id) => id !== activeProblem.id)
                    : [...prev, activeProblem.id],
                )
              }
            >
              {showHint ? 'Hide Focus Areas' : 'Show Focus Areas'}
            </Button>
          </div>

          <div>
            <h3 className="text-lg font-extrabold text-slate-950 dark:text-white">
              {activeProblem.title}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {activeProblem.prompt}
            </p>
          </div>

          {showHint && activeProblem.keyPoints.length > 0 && (
            <div className="rounded-xl border border-blue-500/25 bg-blue-500/5 p-3.5 text-xs">
              <p className="font-bold text-blue-700 dark:text-blue-300">
                Expected Concepts &amp; Complexity Considerations:
              </p>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {activeProblem.keyPoints.map((kp) => (
                  <span
                    key={kp}
                    className="rounded-md border border-blue-500/30 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-800 dark:bg-[#090d14] dark:text-slate-200"
                  >
                    {kp}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>
                Write your solution, approach, edge cases, and Big-O / SQL query analysis:
              </span>
              <span className="font-mono">{(draftAnswers[activeProblem.id] ?? '').length} chars</span>
            </div>
            <textarea
              rows={9}
              value={draftAnswers[activeProblem.id] ?? ''}
              onChange={(e) =>
                setDraftAnswers((prev) => ({ ...prev, [activeProblem.id]: e.target.value }))
              }
              placeholder="Write your algorithm, code/SQL query, and complexity explanation..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed text-slate-900 caret-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:text-slate-950 focus:ring-2 focus:ring-blue-500/20 focus:outline-none dark:border-slate-700 dark:bg-[#090d14] dark:text-slate-100 dark:caret-emerald-400 dark:placeholder:text-slate-500 dark:focus:border-emerald-500 dark:focus:bg-[#0b111b] dark:focus:text-slate-100 dark:focus:ring-emerald-500/20"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
            <Button
              variant="outline"
              disabled={problemIdx === 0}
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => setProblemIdx((i) => Math.max(0, i - 1))}
            >
              Previous Problem
            </Button>

            {problemIdx < contest.problems.length - 1 ? (
              <Button
                variant="primary"
                rightIcon={<ArrowRight className="h-4 w-4" />}
                onClick={() =>
                  setProblemIdx((i) => Math.min(contest.problems.length - 1, i + 1))
                }
              >
                Next Problem
              </Button>
            ) : (
              <Button
                variant="secondary"
                disabled={submitting}
                onClick={() => setShowConfirm(true)}
              >
                Finish &amp; Submit Contest
              </Button>
            )}
          </div>
        </div>

        {submitting && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xl dark:border-slate-800 dark:bg-[#0d121a]">
              <Loader2 className="mx-auto h-8 w-8 animate-spin text-emerald-500" />
              <p className="mt-3 text-base font-bold text-slate-950 dark:text-white">
                Grading Contest Submissions
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Evaluating all solutions, calculating contest points, and saving your attempt...
              </p>
            </div>
          </div>
        )}

        {showConfirm && !submitting && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          >
            <div className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#0d121a]">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                <div>
                  <h3 className="text-base font-bold text-slate-950 dark:text-white">
                    Submit {contest.title}?
                  </h3>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                    You have drafted answers for {answeredCount} of {contest.problems.length}{' '}
                    problems with {formatExamTimer(remainingSeconds)} remaining.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <Button variant="outline" size="sm" onClick={() => setShowConfirm(false)}>
                  Keep Editing
                </Button>
                <Button variant="primary" size="sm" onClick={() => void handleSubmit()}>
                  Confirm &amp; Score
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    )
  }

  if (stage === 'result' && latestResult) {
    return (
      <div className="space-y-6 animate-fade-slide-up">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => setStage('overview')}
          >
            Back to Contest Details
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RotateCcw className="h-4 w-4" />}
              onClick={startContest}
            >
              Retake Contest
            </Button>
            <Link to="/leaderboard">
              <Button variant="secondary" size="sm" leftIcon={<Trophy className="h-4 w-4" />}>
                View Standings
              </Button>
            </Link>
          </div>
        </div>

        <TiltCard glow={latestResult.scorePercent >= 60 ? 'green' : 'orange'} maxTilt={1} className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <Badge color={latestResult.scorePercent >= 60 ? 'green' : 'orange'} dot>
                  {latestResult.scorePercent >= 60 ? 'Passed Contest' : 'Needs Review'}
                </Badge>
                <Badge color="blue">{latestResult.category}</Badge>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-950 dark:text-white">
                {latestResult.contestTitle} — Results
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Solved {latestResult.solvedCount}/{latestResult.totalQuestions} problems in{' '}
                {formatExamTimer(latestResult.durationSeconds)} · Recorded {latestResult.dateLabel}
              </p>
            </div>

            <div className="flex gap-3">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-center dark:border-slate-800 dark:bg-[#090d14]">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Score
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-emerald-500">
                  {latestResult.scorePercent}%
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 text-center dark:border-slate-800 dark:bg-[#090d14]">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  Points
                </p>
                <p className="mt-1 font-mono text-2xl font-extrabold text-blue-500">
                  +{latestResult.pointsEarned}
                </p>
              </div>
            </div>
          </div>
        </TiltCard>

        <div className="space-y-4">
          {latestResult.answers.map((ans, idx) => (
            <div
              key={`${ans.problemId}-${idx}`}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0d121a]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-slate-500">P{idx + 1}</span>
                  <h3 className="text-sm font-bold text-slate-950 dark:text-white">
                    {ans.problemTitle}
                  </h3>
                  <Badge color={mapDifficultyBadgeColor(ans.difficulty)}>{ans.difficulty}</Badge>
                  <Badge color="neutral">
                    {ans.evaluationSource === 'ai' ? 'AI Evaluated' : 'Rubric Evaluated'}
                  </Badge>
                </div>
                <Badge color={ans.passed ? 'green' : 'orange'}>
                  {ans.passed ? (
                    <span className="inline-flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3" /> {ans.score}%
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <XCircle className="h-3 w-3" /> {ans.score}%
                    </span>
                  )}
                </Badge>
              </div>

              <p className="text-xs text-slate-600 dark:text-slate-300">{ans.feedback}</p>

              <div className="grid gap-3 md:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="font-bold text-slate-500">Your Submission</p>
                  <p className="mt-1 whitespace-pre-wrap font-mono text-[11px] text-slate-800 dark:text-slate-200">
                    {ans.userAnswer || 'No answer submitted'}
                  </p>
                </div>
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 text-xs">
                  <p className="font-bold text-emerald-700 dark:text-emerald-300">
                    Reference Approach
                  </p>
                  <p className="mt-1 whitespace-pre-wrap text-slate-800 dark:text-slate-200">
                    {ans.idealAnswer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return null
}
