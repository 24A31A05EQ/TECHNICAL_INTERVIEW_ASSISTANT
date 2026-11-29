import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowLeft,
  Download,
  Printer,
  Sparkles,
} from 'lucide-react'
import { CertCatalogView } from '../components/certify/CertCatalogView'
import { CertExamRunner } from '../components/certify/CertExamRunner'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useAuth } from '../context/useAuth'
import { useDemoState } from '../context/useDemoState'
import type { DemoCertificate } from '../context/useDemoState'
import {
  EXPANDED_CERTIFICATION_CATALOG,
  findCatalogTrackById,
} from '../data/certificationCatalog'
import type { CertificationCatalogTrack } from '../data/certificationCatalog'
import { downloadCertificatePdf } from '../lib/certificatePdf'
import type { CertExamEvaluationResult } from '../lib/certificationExam'

type CertifyPhase = 'catalog' | 'runner' | 'certificate'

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
  const [searchParams, setSearchParams] = useSearchParams()
  const { isAuthenticated, user } = useAuth()
  const {
    profile,
    interviewHistory,
    assessmentHistory,
    demoCertificates,
    saveAssessmentOutcome,
    issueCertificate,
    isBookmarked,
    toggleBookmark,
    pendingBookmarkIds,
  } = useDemoState()

  const initialTrack = useMemo(
    () => findCatalogTrackById(searchParams.get('track')) ?? null,
    [searchParams],
  )
  const [selectedTrack, setSelectedTrack] = useState<CertificationCatalogTrack | null>(initialTrack)
  const [phase, setPhase] = useState<CertifyPhase>(initialTrack ? 'runner' : 'catalog')
  const [lastAssessmentResultId, setLastAssessmentResultId] = useState<string | null>(null)
  const [issuingCert, setIssuingCert] = useState(false)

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

  const handleSelectTrack = (track: CertificationCatalogTrack) => {
    setSelectedTrack(track)
    setLastAssessmentResultId(null)
    setActiveCertificate(null)
    setEligibilityError(null)
    setSearchParams({ track: track.id })
    setPhase('runner')
  }

  const handleBackToCatalog = () => {
    setSelectedTrack(null)
    setActiveCertificate(null)
    setEligibilityError(null)
    setSearchParams({})
    setPhase('catalog')
  }

  const handleToggleTrackBookmark = (track: CertificationCatalogTrack) => {
    void toggleBookmark({
      id: track.id,
      type: 'resource',
      title: track.name,
      category: track.catalogCategory,
      summary: `${track.difficulty} practice track (${track.domains.length} domains · 10/12/15 questions).`,
      targetPath: `/certify?track=${encodeURIComponent(track.id)}`,
    })
  }

  const handleExamEvaluated = async (result: CertExamEvaluationResult) => {
    const savedId = await saveAssessmentOutcome({
      trackId: result.trackId,
      trackName: result.trackName,
      category: result.category,
      scorePercent: result.scorePercent,
      correctCount: result.correctCount,
      totalQuestions: result.totalQuestions,
      passingPercent: result.passingPercent,
    })
    setLastAssessmentResultId(savedId)
  }

  const handleGenerateMockExamCertificate = async (result: CertExamEvaluationResult) => {
    if (result.scorePercent < 75) {
      setEligibilityError(
        `Your score (${result.scorePercent}%) is below the 75% passing threshold required to generate a certificate.`,
      )
      return
    }

    setEligibilityError(null)
    setIssuingCert(true)
    const issuedAt = new Date().toLocaleDateString()
    const existing = demoCertificates.find((c) => c.trackId === result.trackId)
    const certificateCode = existing?.certificateCode ?? generateCertificateId(result.category)

    try {
      await issueCertificate({
        assessmentResultId: lastAssessmentResultId,
        trackId: result.trackId,
        trackName: result.trackName,
        scorePercent: result.scorePercent,
        studentName: recipientName,
        certificateCode,
        issuedAt,
      })

      setActiveCertificate({
        trackId: result.trackId,
        certificateTitle: result.trackName,
        categoryLabel: result.category,
        scorePercent: result.scorePercent,
        scoreSummary: `${result.scorePercent}% Passing Score`,
        completionDate: issuedAt,
        certificateId: certificateCode,
        recipientName,
        projectDetails: `Completed the ${result.trackName} timed mock certification exam on PrepForge AI (Technical Interview Preparation Assistant) with a verified score of ${result.scorePercent}% (${result.correctCount} of ${result.totalQuestions} items met passing mastery).`,
      })
      setPhase('certificate')
    } finally {
      setIssuingCert(false)
    }
  }

  const handleViewEarnedCertificate = (cert: DemoCertificate) => {
    const catalogTrack = findCatalogTrackById(cert.trackId)
    setActiveCertificate({
      trackId: cert.trackId,
      certificateTitle: cert.trackName,
      categoryLabel: catalogTrack?.category ?? 'Technical Practice Track',
      scorePercent: cert.scorePercent,
      scoreSummary: `${cert.scorePercent}% Passing Score`,
      completionDate: cert.issuedAt,
      certificateId: cert.certificateCode || cert.id,
      recipientName: cert.recipientName || recipientName,
      projectDetails: `Completed the ${cert.trackName} assessment on PrepForge AI (Technical Interview Preparation Assistant) with a recorded score of ${cert.scorePercent}%.`,
    })
    setPhase('certificate')
  }

  const handleGenerateReadinessCertificate = async () => {
    if (!isReadinessEligible) {
      setEligibilityError(
        `Not eligible yet: You have ${evaluatedRealSessions.length} evaluated interview session(s) with an average score of ${readinessAvgScore}%. Complete at least ${READINESS_MIN_SESSIONS} evaluated interviews with an average score of ${READINESS_MIN_AVG}% or higher—or pass any certification mock exam below with 75%+—to generate a certificate.`,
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

  const readinessCard = (
    <TiltCard glow="blue" maxTilt={1} className="space-y-4 p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge color={isReadinessEligible ? 'green' : 'orange'} dot>
              {isReadinessEligible ? 'Eligible for Readiness Certificate' : 'Insufficient Progress'}
            </Badge>
            <Badge color="blue">Interview Progress</Badge>
          </div>
          <h2 className="mt-2 text-lg font-extrabold text-slate-950 dark:text-white">
            Technical Interview Readiness Certificate
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
            Requires at least {READINESS_MIN_SESSIONS} evaluated AI interview sessions with an
            average score of {READINESS_MIN_AVG}% or higher.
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

      <div className="grid gap-3 text-xs sm:grid-cols-3">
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
  )

  return (
    <AppShell>
      <div className="space-y-6">
        <div className="no-print">
          <SectionHeader
            eyebrow="Certify"
            eyebrowColor="orange"
            title="Certification Mock Exams & Practice Assessments"
            subtitle="Choose from 20 practice tracks, take timed 10–15 question mixed-format mock exams, review domain mastery, and generate certificates when you qualify."
          />
        </div>

        <div className="no-print">
          <PhasePreviewNotice
            phaseLabel={isAuthenticated ? 'Supabase-Persisted Assessments' : 'Local Assessment Preview'}
            description={
              isAuthenticated
                ? 'Mock exam results, practice history, and generated certificates (>= 75%) save to your Supabase account. Practice tracks simulate certification domains and are not official vendor exam banks.'
                : 'Assessment runs locally until Supabase is connected. Practice tracks simulate certification domains and are not official vendor exam banks.'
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
          <CertCatalogView
            tracks={EXPANDED_CERTIFICATION_CATALOG}
            assessmentHistory={assessmentHistory}
            demoCertificates={demoCertificates}
            isBookmarked={isBookmarked}
            pendingBookmarkIds={pendingBookmarkIds}
            onToggleBookmark={handleToggleTrackBookmark}
            onSelectTrack={handleSelectTrack}
            onViewCertificate={handleViewEarnedCertificate}
            readinessSection={readinessCard}
          />
        )}

        {phase === 'runner' && selectedTrack && (
          <CertExamRunner
            key={selectedTrack.id}
            track={selectedTrack}
            onBackToCatalog={handleBackToCatalog}
            onExamEvaluated={handleExamEvaluated}
            onGenerateCertificate={handleGenerateMockExamCertificate}
            isIssuingCertificate={issuingCert}
          />
        )}

        {/* Explicitly Generated Certificate View */}
        {phase === 'certificate' && activeCertificate && (
          <div className="space-y-6 animate-fade-slide-up">
            <div className="no-print flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<ArrowLeft className="h-4 w-4" />}
                onClick={handleBackToCatalog}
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
