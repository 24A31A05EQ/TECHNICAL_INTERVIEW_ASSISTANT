import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useAuth } from '../context/useAuth'
import { useDemoState } from '../context/useDemoState'
import { CERTIFICATION_TRACKS } from '../data/mockAssessments'
import type { CertificationTrack } from '../data/mockAssessments'
import { downloadCertificatePdf } from '../lib/certificatePdf'

type CertifyPhase = 'catalog' | 'instructions' | 'quiz' | 'result' | 'certificate'

interface GeneratedCertificateView {
  trackId: string
  certificateTitle: string
  categoryLabel: string
  scorePercent: number
  scoreSummary: string
  completionDate: string
  certificateId: string
  recipientName: string
  projectDetails: string
}

const READINESS_MIN_SESSIONS = 3
const READINESS_MIN_AVG = 75

function generateCertificateId(category: string): string {
  const prefix = category.replace(/[^A-Z]/gi, '').slice(0, 4).toUpperCase() || 'TECH'
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase()
  return `PF-${prefix}-${new Date().getFullYear()}-${rand}`
}

export function CertifyPage() {
  const { isAuthenticated, user } = useAuth()
  const {
    profile,
    interviewHistory,
    demoCertificates,
    saveAssessmentOutcome,
    issueCertificate,
  } = useDemoState()

  const [selectedTrack, setSelectedTrack] = useState<CertificationTrack | null>(null)
  const [phase, setPhase] = useState<CertifyPhase>('catalog')
  const [qIndex, setQIndex] = useState(0)
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({})
  const [secondsLeft, setSecondsLeft] = useState(0)

  const [resultSummary, setResultSummary] = useState<{
    assessmentResultId: string | null
    correctCount: number
    total: number
    percent: number
    passed: boolean
    issuedAt: string
    certificateCode: string
  } | null>(null)

  const [activeCertificate, setActiveCertificate] = useState<GeneratedCertificateView | null>(null)
  const [eligibilityError, setEligibilityError] = useState<string | null>(null)

  const recipientName = useMemo(() => {
    const trimmed = profile.fullName.trim()
    if (trimmed) return trimmed
    if (user?.email) return user.email.split('@')[0]
    return 'PrepForge Candidate'
  }, [profile.fullName, user])

  // Real evaluated interview sessions (excludes unsubmitted 0-score and pre-seeded demo rows)
  const evaluatedRealSessions = useMemo(
    () => interviewHistory.filter((item) => !item.isDemoSeed && item.overallScore > 0),
    [interviewHistory],
  )

  const readinessAvgScore = useMemo(() => {
    if (evaluatedRealSessions.length === 0) return 0
    return Math.round(
      evaluatedRealSessions.reduce((sum, s) => sum + s.overallScore, 0) /
        evaluatedRealSessions.length,
    )
  }, [evaluatedRealSessions])

  const readinessTracksCovered = useMemo(
    () => Array.from(new Set(evaluatedRealSessions.map((s) => s.category))),
    [evaluatedRealSessions],
  )

  const isReadinessEligible =
    evaluatedRealSessions.length >= READINESS_MIN_SESSIONS &&
    readinessAvgScore >= READINESS_MIN_AVG

  const handleSubmitQuiz = useCallback(async () => {
    if (!selectedTrack) return
    const total = selectedTrack.questions.length
    const correctCount = selectedTrack.questions.filter(
      (q) => selectedAnswers[q.id] === q.correctIndex,
    ).length
    const percent = Math.round((correctCount / total) * 100)
    const passed = percent >= selectedTrack.passingPercent
    const issuedAt = new Date().toLocaleDateString()
    const certificateCode = generateCertificateId(selectedTrack.category)

    const assessmentResultId = await saveAssessmentOutcome({
      trackId: selectedTrack.id,
      trackName: selectedTrack.name,
      category: selectedTrack.category,
      scorePercent: percent,
      correctCount,
      totalQuestions: total,
    })

    setActiveCertificate(null)
    setEligibilityError(null)
    setResultSummary({
      assessmentResultId,
      correctCount,
      total,
      percent,
      passed,
      issuedAt,
      certificateCode,
    })
    setPhase('result')
  }, [selectedTrack, selectedAnswers, saveAssessmentOutcome])

  useEffect(() => {
    if (phase !== 'quiz') return
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer)
          window.setTimeout(() => void handleSubmitQuiz(), 0)
          return 0
        }
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(timer)
  }, [phase, handleSubmitQuiz])

  const openInstructions = (track: CertificationTrack) => {
    setSelectedTrack(track)
    setSelectedAnswers({})
    setQIndex(0)
    setResultSummary(null)
    setActiveCertificate(null)
    setEligibilityError(null)
    setPhase('instructions')
  }

  const startQuiz = () => {
    if (!selectedTrack) return
    setSecondsLeft(selectedTrack.durationMinutes * 60)
    setQIndex(0)
    setSelectedAnswers({})
    setActiveCertificate(null)
    setEligibilityError(null)
    setPhase('quiz')
  }

  const handleGenerateAssessmentCertificate = async (params: {
    trackId: string
    trackName: string
    category: string
    scorePercent: number
    correctCount?: number
    totalQuestions?: number
    certificateCode: string
    issuedAt: string
    assessmentResultId?: string | null
  }) => {
    if (params.scorePercent < 75) {
      setEligibilityError(
        `Your score (${params.scorePercent}%) is below the 75% passing threshold required to generate a certificate.`,
      )
      return
    }

    setEligibilityError(null)
    await issueCertificate({
      assessmentResultId: params.assessmentResultId,
      trackId: params.trackId,
      trackName: params.trackName,
      scorePercent: params.scorePercent,
      studentName: recipientName,
      certificateCode: params.certificateCode,
      issuedAt: params.issuedAt,
    })

    const detailCountText =
      params.correctCount !== undefined && params.totalQuestions !== undefined
        ? ` (${params.correctCount} of ${params.totalQuestions} questions correct)`
        : ''

    setActiveCertificate({
      trackId: params.trackId,
      certificateTitle: params.trackName,
      categoryLabel: params.category,
      scorePercent: params.scorePercent,
      scoreSummary: `${params.scorePercent}% Passing Score`,
      completionDate: params.issuedAt,
      certificateId: params.certificateCode,
      recipientName,
      projectDetails: `Completed the ${params.trackName} timed technical assessment on PrepForge AI (Technical Interview Preparation Assistant) with a verified score of ${params.scorePercent}%${detailCountText}.`,
    })
    setPhase('certificate')
  }

  const handleGenerateReadinessCertificate = async () => {
    if (!isReadinessEligible) {
      setEligibilityError(
        `Not eligible yet: You have ${evaluatedRealSessions.length} evaluated interview session(s) with an average score of ${readinessAvgScore}%. Complete at least ${READINESS_MIN_SESSIONS} evaluated interviews with an average score of ${READINESS_MIN_AVG}% or higher—or pass any timed assessment below with 75%+—to generate a certificate.`,
      )
      return
    }

    setEligibilityError(null)
    const issuedAt = new Date().toLocaleDateString()
    const existing = demoCertificates.find((c) => c.trackId === 'cert-interview-readiness')
    const certificateCode = existing?.certificateCode ?? generateCertificateId('READINESS')
    const tracksText =
      readinessTracksCovered.length > 0 ? readinessTracksCovered.join(', ') : 'Technical Tracks'

    await issueCertificate({
      trackId: 'cert-interview-readiness',
      trackName: 'Technical Interview Readiness Certificate',
      scorePercent: readinessAvgScore,
      studentName: recipientName,
      certificateCode,
      issuedAt,
    })

    setActiveCertificate({
      trackId: 'cert-interview-readiness',
      certificateTitle: 'Technical Interview Readiness Certificate',
      categoryLabel: tracksText,
      scorePercent: readinessAvgScore,
      scoreSummary: `${readinessAvgScore}% Avg (${evaluatedRealSessions.length} Sessions)`,
      completionDate: issuedAt,
      certificateId: certificateCode,
      recipientName,
      projectDetails: `Completed ${evaluatedRealSessions.length} evaluated AI technical interview sessions on PrepForge AI (Technical Interview Preparation Assistant) across ${tracksText} with an average evaluation score of ${readinessAvgScore}%.`,
    })
    setPhase('certificate')
  }

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60)
    const s = sec % 60
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="no-print">
          <SectionHeader
            eyebrow="Certify"
            eyebrowColor="orange"
            title="Technical Assessments & Platform Certificates"
            subtitle="Certificates are generated only when you qualify and explicitly click Generate Certificate."
          />
        </div>

        <div className="no-print">
          <PhasePreviewNotice
            phaseLabel={isAuthenticated ? 'Supabase-Persisted Assessments' : 'Local Assessment Preview'}
            description={
              isAuthenticated
                ? 'Assessment scores and generated certificates (>= 75%) save to your Supabase account. Certificates are platform-issued assessment certificates, not external accreditation.'
                : 'Assessment runs locally until Supabase is connected. Certificates are platform-issued assessment certificates, not external accreditation.'
            }
          />
        </div>

        {eligibilityError && (
          <div className="no-print flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-500/40 bg-orange-500/10 px-4 py-3 text-xs text-orange-800 dark:text-orange-200">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-500" />
              <span>{eligibilityError}</span>
            </div>
            <Link to="/practice">
              <Button variant="accent" size="sm">
                Practice More Interviews
              </Button>
            </Link>
          </div>
        )}

        {phase === 'catalog' && (
          <div className="space-y-6">
            {/* Interview Readiness Certificate Card (Explicit Generate Action, Never Auto-Shown) */}
            <TiltCard glow="blue" maxTilt={1} className="space-y-4 p-6">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge color={isReadinessEligible ? 'green' : 'orange'} dot>
                      {isReadinessEligible
                        ? 'Eligible for Readiness Certificate'
                        : 'Insufficient Progress'}
                    </Badge>
                    <Badge color="blue">Interview Progress</Badge>
                  </div>
                  <h2 className="mt-2 text-lg font-extrabold text-slate-950 dark:text-white">
                    Technical Interview Readiness Certificate
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Requires at least {READINESS_MIN_SESSIONS} evaluated AI interview sessions with
                    an average score of {READINESS_MIN_AVG}% or higher.
                  </p>
                </div>

                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<Sparkles className="h-4 w-4" />}
                  onClick={() => void handleGenerateReadinessCertificate()}
                >
                  Generate Certificate
                </Button>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-slate-500">Evaluated Interviews</p>
                  <p className="mt-1 font-mono text-base font-extrabold text-slate-950 dark:text-white">
                    {evaluatedRealSessions.length} / {READINESS_MIN_SESSIONS}
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-slate-500">Recorded Average Score</p>
                  <p className="mt-1 font-mono text-base font-extrabold text-emerald-500">
                    {readinessAvgScore}% (Min {READINESS_MIN_AVG}%)
                  </p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-slate-500">Tracks Practiced</p>
                  <p className="mt-1 truncate font-semibold text-slate-800 dark:text-slate-200">
                    {readinessTracksCovered.length > 0
                      ? readinessTracksCovered.join(', ')
                      : 'None recorded yet'}
                  </p>
                </div>
              </div>
            </TiltCard>

            {/* Timed Assessment Tracks */}
            <div className="grid gap-5 md:grid-cols-2">
              {CERTIFICATION_TRACKS.map((track) => {
                const earned = demoCertificates.find((c) => c.trackId === track.id)
                return (
                  <TiltCard
                    key={track.id}
                    glow={track.accent}
                    className="flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <Award className="h-5 w-5 text-orange-500" />
                        <div className="flex items-center gap-2">
                          {earned && <Badge color="green">Passed ({earned.scorePercent}%)</Badge>}
                          <Badge color={track.accent}>Pass ≥ {track.passingPercent}%</Badge>
                        </div>
                      </div>
                      <h2 className="mt-3 text-base font-bold text-slate-950 dark:text-white">
                        {track.name}
                      </h2>
                      <div className="mt-2 flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5" /> {track.durationMinutes} mins ·{' '}
                          {track.questions.length} MCQs
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" /> Platform Certificate
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openInstructions(track)}
                      >
                        {earned ? 'Retake Assessment' : 'View Instructions & Start'}
                      </Button>
                      {earned && (
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<Award className="h-3.5 w-3.5" />}
                          onClick={() =>
                            void handleGenerateAssessmentCertificate({
                              trackId: track.id,
                              trackName: track.name,
                              category: track.category,
                              scorePercent: earned.scorePercent,
                              certificateCode:
                                earned.certificateCode ?? generateCertificateId(track.category),
                              issuedAt: earned.issuedAt,
                            })
                          }
                        >
                          Generate Certificate
                        </Button>
                      )}
                    </div>
                  </TiltCard>
                )
              })}
            </div>
          </div>
        )}

        {phase === 'instructions' && selectedTrack && (
          <div className="space-y-4">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="h-4 w-4" />}
              onClick={() => setPhase('catalog')}
            >
              Back to Certifications
            </Button>
            <TiltCard glow={selectedTrack.accent} maxTilt={2} className="space-y-5 p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div>
                  <Badge color={selectedTrack.accent}>{selectedTrack.category}</Badge>
                  <h2 className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">
                    {selectedTrack.name}
                  </h2>
                </div>
                <Badge color="orange">Timed Assessment</Badge>
              </div>

              <div className="grid gap-3 sm:grid-cols-3 text-xs">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-slate-500">Duration</p>
                  <p className="mt-1 font-mono text-sm font-bold">{selectedTrack.durationMinutes} Minutes</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-slate-500">Questions</p>
                  <p className="mt-1 font-mono text-sm font-bold">{selectedTrack.questions.length} MCQs</p>
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]">
                  <p className="text-slate-500">Passing Threshold</p>
                  <p className="mt-1 font-mono text-sm font-bold text-emerald-500">
                    {selectedTrack.passingPercent}%
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Assessment Instructions
                </h3>
                <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs text-slate-600 dark:text-slate-300">
                  {selectedTrack.instructions.map((inst) => (
                    <li key={inst}>{inst}</li>
                  ))}
                </ul>
              </div>

              <Button variant="primary" size="lg" onClick={startQuiz}>
                Start Timed Assessment
              </Button>
            </TiltCard>
          </div>
        )}

        {phase === 'quiz' && selectedTrack && (
          <TiltCard glow="blue" maxTilt={1} className="space-y-5 p-6">
            {(() => {
              const q = selectedTrack.questions[qIndex]
              const chosen = selectedAnswers[q.id]
              return (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
                    <span className="text-xs font-bold uppercase tracking-wider text-blue-500">
                      {selectedTrack.name} · Question {qIndex + 1} of {selectedTrack.questions.length}
                    </span>
                    <div className="inline-flex items-center gap-2 rounded-xl border border-orange-500/35 bg-orange-500/10 px-3 py-1.5 font-mono text-sm font-bold text-orange-500">
                      <Clock className="h-4 w-4" />
                      {formatTimer(secondsLeft)}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {selectedTrack.questions.map((item, idx) => {
                      const answered = selectedAnswers[item.id] !== undefined
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setQIndex(idx)}
                          className={`h-8 w-10 rounded-lg border font-mono text-xs font-bold cursor-pointer ${
                            idx === qIndex
                              ? 'border-blue-500 bg-blue-600 text-white'
                              : answered
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-500'
                                : 'border-slate-200 dark:border-slate-800 text-slate-500'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      )
                    })}
                  </div>

                  <p className="text-base font-bold text-slate-950 dark:text-white">{q.prompt}</p>

                  <div className="space-y-2.5">
                    {q.options.map((opt, idx) => {
                      const selected = chosen === idx
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setSelectedAnswers((prev) => ({ ...prev, [q.id]: idx }))
                          }
                          className={`flex w-full items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition-all cursor-pointer ${
                            selected
                              ? 'border-emerald-500 bg-emerald-500/15 font-semibold text-emerald-800 dark:text-emerald-200'
                              : 'border-slate-200 bg-slate-50 hover:border-blue-500/40 dark:border-slate-800 dark:bg-[#090d14]'
                          }`}
                        >
                          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current font-mono text-xs">
                            {String.fromCharCode(65 + idx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      )
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={qIndex === 0}
                      onClick={() => setQIndex((i) => i - 1)}
                      leftIcon={<ChevronLeft className="h-4 w-4" />}
                    >
                      Previous
                    </Button>
                    <div className="flex gap-2">
                      {qIndex < selectedTrack.questions.length - 1 ? (
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => setQIndex((i) => i + 1)}
                          rightIcon={<ChevronRight className="h-4 w-4" />}
                        >
                          Next Question
                        </Button>
                      ) : null}
                      <Button variant="primary" size="sm" onClick={() => void handleSubmitQuiz()}>
                        Submit Assessment
                      </Button>
                    </div>
                  </div>
                </>
              )
            })()}
          </TiltCard>
        )}

        {phase === 'result' && selectedTrack && resultSummary && (
          <div className="space-y-6">
            <div className="no-print flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ArrowLeft className="h-4 w-4" />}
                onClick={() => setPhase('catalog')}
              >
                Back to Certifications
              </Button>
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                  onClick={startQuiz}
                >
                  Retake Assessment
                </Button>
                {resultSummary.passed && (
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Award className="h-4 w-4" />}
                    onClick={() =>
                      void handleGenerateAssessmentCertificate({
                        trackId: selectedTrack.id,
                        trackName: selectedTrack.name,
                        category: selectedTrack.category,
                        scorePercent: resultSummary.percent,
                        correctCount: resultSummary.correctCount,
                        totalQuestions: resultSummary.total,
                        certificateCode: resultSummary.certificateCode,
                        issuedAt: resultSummary.issuedAt,
                        assessmentResultId: resultSummary.assessmentResultId,
                      })
                    }
                  >
                    Generate Certificate
                  </Button>
                )}
              </div>
            </div>

            <TiltCard
              glow={resultSummary.passed ? 'green' : 'orange'}
              maxTilt={1}
              className="no-print space-y-4 p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <Badge color={resultSummary.passed ? 'green' : 'orange'}>
                    {resultSummary.passed
                      ? 'Certificate Eligible (Passed >= 75%)'
                      : 'Not Eligible Yet (Score Below 75%)'}
                  </Badge>
                  <h2 className="mt-2 text-2xl font-extrabold text-slate-950 dark:text-white">
                    {selectedTrack.name} Result: {resultSummary.percent}%
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Answered {resultSummary.correctCount} of {resultSummary.total} correctly.{' '}
                    {resultSummary.passed
                      ? 'You qualified! Click Generate Certificate to create and view your certificate.'
                      : 'You need at least 75% to qualify for a certificate. Review the explanations below and retake the assessment anytime.'}
                  </p>
                </div>
              </div>

              <div className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                {selectedTrack.questions.map((q) => {
                  const chosen = selectedAnswers[q.id]
                  const correct = chosen === q.correctIndex
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs dark:border-slate-800 dark:bg-[#090d14]"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="font-bold text-slate-950 dark:text-white">{q.prompt}</p>
                        {correct ? (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                        ) : (
                          <XCircle className="h-4 w-4 shrink-0 text-orange-500" />
                        )}
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-slate-300">
                        Your choice:{' '}
                        <span className="font-semibold">
                          {chosen !== undefined ? q.options[chosen] : 'Unanswered'}
                        </span>
                      </p>
                      <p className="mt-0.5 text-emerald-600 dark:text-emerald-400">
                        Correct answer: {q.options[q.correctIndex]} — {q.explanation}
                      </p>
                    </div>
                  )
                })}
              </div>
            </TiltCard>
          </div>
        )}

        {/* Explicitly Generated Certificate View */}
        {phase === 'certificate' && activeCertificate && (
          <div className="space-y-6 animate-fade-slide-up">
            <div className="no-print flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ArrowLeft className="h-4 w-4" />}
                onClick={() => {
                  setActiveCertificate(null)
                  setPhase('catalog')
                }}
              >
                Back to Certifications
              </Button>

              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="secondary"
                  size="md"
                  leftIcon={<Download className="h-4 w-4" />}
                  onClick={() =>
                    downloadCertificatePdf({
                      recipientName: activeCertificate.recipientName,
                      certificateTitle: activeCertificate.certificateTitle,
                      categoryLabel: activeCertificate.categoryLabel,
                      scoreSummary: activeCertificate.scoreSummary,
                      completionDate: activeCertificate.completionDate,
                      certificateId: activeCertificate.certificateId,
                      projectDetails: activeCertificate.projectDetails,
                    })
                  }
                >
                  Download Certificate (PDF)
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={<Printer className="h-4 w-4" />}
                  onClick={() => window.print()}
                >
                  Print Certificate
                </Button>
              </div>
            </div>

            <div className="print-only-sheet overflow-hidden rounded-3xl border-2 border-slate-900 bg-white text-slate-950 shadow-2xl dark:border-emerald-500/40">
              {/* Top Obsidian Header */}
              <div className="bg-slate-950 px-8 py-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-base font-extrabold tracking-tight">
                      Prep<span className="text-emerald-400">Forge</span>{' '}
                      <span className="text-blue-400">AI</span>
                    </p>
                    <p className="text-[11px] text-slate-300">
                      Technical Interview Preparation Assistant
                    </p>
                  </div>
                  <span className="rounded-full border border-orange-500/50 bg-orange-500/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-300">
                    Platform Assessment Certificate
                  </span>
                </div>
              </div>

              {/* Tri-color accent stripe */}
              <div className="grid h-1.5 grid-cols-3">
                <div className="bg-emerald-500" />
                <div className="bg-blue-600" />
                <div className="bg-orange-500" />
              </div>

              {/* Certificate Body */}
              <div className="space-y-6 px-8 py-10 sm:px-12">
                <div className="space-y-2 text-center">
                  <p className="text-xs font-bold uppercase tracking-[0.25em] text-slate-500">
                    Certificate of Achievement
                  </p>
                  <h2 className="text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                    {activeCertificate.certificateTitle}
                  </h2>
                </div>

                <div className="mx-auto max-w-2xl border-y border-slate-200 py-6 text-center">
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-500">
                    Proudly Presented To
                  </p>
                  <p className="mt-2 text-3xl font-extrabold text-blue-600">
                    {activeCertificate.recipientName}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-slate-700">
                    {activeCertificate.projectDetails}
                  </p>
                </div>

                <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Domain / Track
                    </p>
                    <p className="mt-1 text-xs font-bold text-slate-900">
                      {activeCertificate.categoryLabel}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Verified Result
                    </p>
                    <p className="mt-1 font-mono text-xs font-extrabold text-emerald-600">
                      {activeCertificate.scoreSummary}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Completion Date
                    </p>
                    <p className="mt-1 font-mono text-xs font-bold text-slate-900">
                      {activeCertificate.completionDate}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                      Certificate ID
                    </p>
                    <p className="mt-1 font-mono text-xs font-bold text-blue-600">
                      {activeCertificate.certificateId}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 text-[11px] text-slate-500">
                  <span>
                    Issued by PrepForge AI Platform · Generated from recorded user performance
                  </span>
                  <span>Platform-issued assessment certificate (not external accreditation)</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  )
}
