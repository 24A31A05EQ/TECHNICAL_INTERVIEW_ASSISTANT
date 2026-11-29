import { useCallback, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  DEFAULT_RESUME_DATA,
  INITIAL_INTERVIEW_HISTORY,
} from '../data/mockAssessments'
import { isResumeTemplateId } from '../components/resume/resumeTemplates'
import type { ResumeTemplateId } from '../components/resume/resumeTemplates'
import type {
  ContestItem,
  InterviewAnswerRecord,
  InterviewHistoryRecord,
  ResumeData,
} from '../data/mockAssessments'
import type { ContestSubmissionRecord } from '../data/platformContests'
import {
  createSupabaseContest,
  deleteSupabaseBookmark,
  fetchSupabaseAssessmentResults,
  fetchSupabaseBookmarks,
  fetchSupabaseCertificates,
  fetchSupabaseContestSubmissions,
  fetchSupabaseContests,
  fetchSupabaseInterviews,
  fetchSupabaseLearningPlanProgress,
  fetchSupabaseProfile,
  issueSupabaseCertificate,
  saveSupabaseAssessmentResult,
  saveSupabaseContestSubmission,
  saveSupabaseInterview,
  saveSupabaseInterviewAnswer,
  toggleSupabaseContestRegistration,
  updateSupabaseInterviewSummary,
  upsertSupabaseBookmark,
  upsertSupabaseLearningPlanProgress,
  upsertSupabaseProfile,
} from '../lib/supabaseData'
import { useAuth } from './useAuth'
import { DemoStateContext } from './useDemoState'
import type {
  AssessmentHistoryRecord,
  AssessmentSaveInput,
  BookmarkItem,
  DemoCertificate,
  DemoPreferences,
  DemoProfile,
  IssueCertificateInput,
} from './useDemoState'

const STORAGE_KEY = 'prepforge-demo-state-v1'

const DEFAULT_ENROLLED_PLANS = ['kit-faang-30', 'kit-fullstack', 'kit-cs-sprint']

interface PersistedDemoState {
  bookmarks: BookmarkItem[]
  completedKitTopics: string[]
  completedGuideTopics: string[]
  enrolledPlanIds: string[]
  interviewHistory: InterviewHistoryRecord[]
  assessmentHistory: AssessmentHistoryRecord[]
  contestSubmissions: ContestSubmissionRecord[]
  demoCertificates: DemoCertificate[]
  customContests: ContestItem[]
  registeredContestIds: string[]
  readNotificationIds: string[]
  profile: DemoProfile
  preferences: DemoPreferences
  resumeData: ResumeData
  resumeTemplate: ResumeTemplateId
}

const DEFAULT_PROFILE: DemoProfile = {
  fullName: 'Jordan Patel',
  headline: 'Full-Stack & Backend Interview Candidate (Demo Profile)',
  email: 'jordan.patel@example.dev',
  location: 'Bengaluru / Remote',
  targetRole: 'Software Engineer II',
  github: 'github.com/jordanpatel',
  bio: 'Preparing for backend, DSA, and distributed system design interviews.',
  demoSignedIn: false,
}

const DEFAULT_PREFERENCES: DemoPreferences = {
  dailyGoalMinutes: 45,
  defaultDifficulty: 'Intermediate',
  compactCards: false,
  contestReminders: true,
  weeklyDigest: true,
  aiFeedbackTips: true,
}

function getDefaultState(): PersistedDemoState {
  return {
    bookmarks: [],
    completedKitTopics: [],
    completedGuideTopics: [],
    enrolledPlanIds: DEFAULT_ENROLLED_PLANS,
    interviewHistory: INITIAL_INTERVIEW_HISTORY,
    assessmentHistory: [],
    contestSubmissions: [],
    demoCertificates: [],
    customContests: [],
    registeredContestIds: [],
    readNotificationIds: [],
    profile: DEFAULT_PROFILE,
    preferences: DEFAULT_PREFERENCES,
    resumeData: DEFAULT_RESUME_DATA,
    resumeTemplate: 'classic',
  }
}

function deduplicateBookmarks(items: BookmarkItem[]): BookmarkItem[] {
  const seen = new Map<string, BookmarkItem>()
  for (const item of items) {
    if (!seen.has(item.id)) {
      seen.set(item.id, item)
    }
  }
  return Array.from(seen.values())
}

function loadInitialState(): PersistedDemoState {
  const fallback = getDefaultState()
  if (typeof window === 'undefined') return fallback
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY)
    if (!raw) return fallback
    const parsed = JSON.parse(raw) as Partial<PersistedDemoState>
    return {
      ...fallback,
      ...parsed,
      bookmarks: deduplicateBookmarks(
        (parsed.bookmarks ?? fallback.bookmarks).filter(
          (item) => item.savedAt !== 'Sample Bookmark',
        ),
      ),
      completedGuideTopics: Array.isArray(parsed.completedGuideTopics)
        ? parsed.completedGuideTopics
        : fallback.completedGuideTopics,
      enrolledPlanIds: Array.isArray(parsed.enrolledPlanIds)
        ? parsed.enrolledPlanIds
        : fallback.enrolledPlanIds,
      assessmentHistory: Array.isArray(parsed.assessmentHistory)
        ? parsed.assessmentHistory
        : fallback.assessmentHistory,
      contestSubmissions: Array.isArray(parsed.contestSubmissions)
        ? parsed.contestSubmissions
        : fallback.contestSubmissions,
      profile: { ...fallback.profile, ...(parsed.profile ?? {}) },
      preferences: { ...fallback.preferences, ...(parsed.preferences ?? {}) },
      resumeData: { ...fallback.resumeData, ...(parsed.resumeData ?? {}) },
      resumeTemplate: isResumeTemplateId(parsed.resumeTemplate)
        ? parsed.resumeTemplate
        : fallback.resumeTemplate,
    }
  } catch {
    return fallback
  }
}

async function fetchCloudBundle(userId: string) {
  const [
    remoteProfile,
    remoteBookmarks,
    remoteInterviews,
    remoteCerts,
    remoteContests,
    remoteAssessments,
    remoteContestSubmissions,
    remoteLearningProgress,
  ] = await Promise.all([
    fetchSupabaseProfile(userId),
    fetchSupabaseBookmarks(userId),
    fetchSupabaseInterviews(userId),
    fetchSupabaseCertificates(userId),
    fetchSupabaseContests(userId),
    fetchSupabaseAssessmentResults(userId),
    fetchSupabaseContestSubmissions(userId),
    fetchSupabaseLearningPlanProgress(userId),
  ])
  return {
    remoteProfile,
    remoteBookmarks,
    remoteInterviews,
    remoteCerts,
    remoteContests,
    remoteAssessments,
    remoteContestSubmissions,
    remoteLearningProgress,
  }
}

export function DemoStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedDemoState>(loadInitialState)
  const [hydratedUserId, setHydratedUserId] = useState<string | null>(null)
  const [manualSyncing, setManualSyncing] = useState(false)
  const [pendingBookmarkIds, setPendingBookmarkIds] = useState<string[]>([])
  const [syncError, setSyncError] = useState<string | null>(null)

  const { isConfigured, isAuthenticated, user } = useAuth()
  const cloudUserId = isConfigured && isAuthenticated && user ? user.id : null
  const cloudUserEmail = isConfigured && isAuthenticated && user ? user.email ?? '' : ''
  const cloudFullName =
    isConfigured && isAuthenticated && user
      ? ((user.user_metadata?.full_name as string | undefined) ?? '').trim()
      : ''
  const syncingCloud = Boolean(cloudUserId && (hydratedUserId !== cloudUserId || manualSyncing))

  // Persist local preferences / offline preview state
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  }, [state])

  const applyCloudBundle = useCallback(
    (
      bundle: Awaited<ReturnType<typeof fetchCloudBundle>>,
      email: string,
      metaFullName: string,
    ) => {
      setSyncError(null)
      setState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...(bundle.remoteProfile ?? {}),
          email: bundle.remoteProfile?.email || email || prev.profile.email,
          fullName:
            bundle.remoteProfile?.fullName?.trim() || metaFullName || prev.profile.fullName,
          demoSignedIn: true,
        },
        bookmarks: deduplicateBookmarks(bundle.remoteBookmarks),
        interviewHistory: bundle.remoteInterviews,
        assessmentHistory: bundle.remoteAssessments,
        contestSubmissions: bundle.remoteContestSubmissions,
        completedKitTopics:
          bundle.remoteLearningProgress?.completedKitTopics ?? prev.completedKitTopics,
        completedGuideTopics:
          bundle.remoteLearningProgress?.completedGuideTopics ?? prev.completedGuideTopics,
        enrolledPlanIds:
          bundle.remoteLearningProgress?.enrolledPlanIds ?? prev.enrolledPlanIds,
        demoCertificates: bundle.remoteCerts,
        customContests: bundle.remoteContests.contests,
        registeredContestIds: bundle.remoteContests.registeredIds,
      }))
    },
    [],
  )

  const applyCloudSyncError = useCallback((err: unknown) => {
    const msg = err instanceof Error ? err.message : 'Unknown Supabase error'
    setSyncError(
      `Could not load some data from Supabase (${msg}). Check your schema grants and RLS policies.`,
    )
    // Never leak fallback demo seed interviews into authenticated user analytics
    setState((prev) => ({
      ...prev,
      interviewHistory: prev.interviewHistory.filter((item) => !item.isDemoSeed),
    }))
  }, [])

  // Hydrate authenticated user data from Supabase when signed in & email-verified,
  // and clear user-scoped data when signing out so prior user bookmarks never leak.
  useEffect(() => {
    if (!cloudUserId) {
      if (hydratedUserId !== null) {
        Promise.resolve().then(() => {
          setHydratedUserId(null)
          setSyncError(null)
          setState(getDefaultState())
        })
      }
      return
    }
    let active = true
    fetchCloudBundle(cloudUserId)
      .then((bundle) => {
        if (active) applyCloudBundle(bundle, cloudUserEmail, cloudFullName)
      })
      .catch((err: unknown) => {
        if (active) applyCloudSyncError(err)
      })
      .finally(() => {
        if (active) setHydratedUserId(cloudUserId)
      })
    return () => {
      active = false
    }
  }, [
    cloudUserId,
    hydratedUserId,
    cloudUserEmail,
    cloudFullName,
    applyCloudBundle,
    applyCloudSyncError,
  ])

  const refreshCloudData = useCallback(async () => {
    if (!cloudUserId) return
    setManualSyncing(true)
    try {
      const bundle = await fetchCloudBundle(cloudUserId)
      applyCloudBundle(bundle, cloudUserEmail, cloudFullName)
    } catch (err: unknown) {
      applyCloudSyncError(err)
    } finally {
      setHydratedUserId(cloudUserId)
      setManualSyncing(false)
    }
  }, [cloudUserId, cloudUserEmail, cloudFullName, applyCloudBundle, applyCloudSyncError])

  const isBookmarked = (id: string) => state.bookmarks.some((b) => b.id === id)

  const toggleBookmark = (item: Omit<BookmarkItem, 'savedAt'>) => {
    if (pendingBookmarkIds.includes(item.id)) return
    const currentlySaved = state.bookmarks.some((b) => b.id === item.id)

    setSyncError(null)
    // Immediate optimistic update (deduplicated)
    setState((prev) => {
      if (currentlySaved) {
        return { ...prev, bookmarks: prev.bookmarks.filter((b) => b.id !== item.id) }
      }
      const next: BookmarkItem = {
        ...item,
        savedAt: new Date().toLocaleDateString(),
      }
      return {
        ...prev,
        bookmarks: deduplicateBookmarks([next, ...prev.bookmarks]),
      }
    })

    if (cloudUserId) {
      setPendingBookmarkIds((prev) => [...prev, item.id])
      const op = currentlySaved
        ? deleteSupabaseBookmark(cloudUserId, item.id)
        : upsertSupabaseBookmark(cloudUserId, item)

      op.then(({ error }) => {
        if (error) {
          setSyncError(`Bookmark sync failed: ${error}`)
          setState((prev) => {
            if (currentlySaved) {
              const restored: BookmarkItem = {
                ...item,
                savedAt: new Date().toLocaleDateString(),
              }
              return { ...prev, bookmarks: deduplicateBookmarks([restored, ...prev.bookmarks]) }
            }
            return { ...prev, bookmarks: prev.bookmarks.filter((b) => b.id !== item.id) }
          })
        }
      }).finally(() => {
        setPendingBookmarkIds((prev) => prev.filter((id) => id !== item.id))
      })
    }
  }

  const removeBookmark = (id: string) => {
    if (pendingBookmarkIds.includes(id)) return
    const removedItem = state.bookmarks.find((b) => b.id === id)
    if (!removedItem) return

    setSyncError(null)
    setState((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.filter((b) => b.id !== id),
    }))

    if (cloudUserId) {
      setPendingBookmarkIds((prev) => [...prev, id])
      deleteSupabaseBookmark(cloudUserId, id)
        .then(({ error }) => {
          if (error) {
            setSyncError(`Failed to remove bookmark: ${error}`)
            setState((prev) => ({
              ...prev,
              bookmarks: deduplicateBookmarks([removedItem, ...prev.bookmarks]),
            }))
          }
        })
        .finally(() => {
          setPendingBookmarkIds((prev) => prev.filter((itemId) => itemId !== id))
        })
    }
  }

  const syncLearningPlanSnapshot = (
    nextEnrolled: string[],
    nextKitTopics: string[],
    nextGuideTopics: string[],
  ) => {
    if (!cloudUserId) return
    void upsertSupabaseLearningPlanProgress(cloudUserId, {
      enrolledPlanIds: nextEnrolled,
      completedKitTopics: nextKitTopics,
      completedGuideTopics: nextGuideTopics,
    }).then(({ error }) => {
      if (error) {
        setSyncError(`Failed to sync learning plan progress: ${error}`)
      }
    })
  }

  const toggleKitTopic = (topicId: string) => {
    const done = state.completedKitTopics.includes(topicId)
    const nextKit = done
      ? state.completedKitTopics.filter((id) => id !== topicId)
      : [...state.completedKitTopics, topicId]
    setState((prev) => ({
      ...prev,
      completedKitTopics: nextKit,
    }))
    syncLearningPlanSnapshot(state.enrolledPlanIds, nextKit, state.completedGuideTopics)
  }

  const toggleGuideTopic = (topicId: string) => {
    const done = state.completedGuideTopics.includes(topicId)
    const nextGuides = done
      ? state.completedGuideTopics.filter((id) => id !== topicId)
      : [...state.completedGuideTopics, topicId]
    setState((prev) => ({
      ...prev,
      completedGuideTopics: nextGuides,
    }))
    syncLearningPlanSnapshot(state.enrolledPlanIds, state.completedKitTopics, nextGuides)
  }

  const togglePlanEnrollment = (planId: string) => {
    const enrolled = state.enrolledPlanIds.includes(planId)
    const nextEnrolled = enrolled
      ? state.enrolledPlanIds.filter((id) => id !== planId)
      : [...state.enrolledPlanIds, planId]
    setState((prev) => ({
      ...prev,
      enrolledPlanIds: nextEnrolled,
    }))
    syncLearningPlanSnapshot(nextEnrolled, state.completedKitTopics, state.completedGuideTopics)
  }

  const addInterviewRecord = async (record: InterviewHistoryRecord): Promise<string> => {
    setState((prev) => ({
      ...prev,
      interviewHistory: [record, ...prev.interviewHistory],
    }))

    if (!cloudUserId) {
      return record.id
    }

    const { id, error } = await saveSupabaseInterview(cloudUserId, record)
    if (error) {
      setSyncError(`Failed to save interview to Supabase: ${error}`)
      return record.id
    }
    if (id) {
      setState((prev) => ({
        ...prev,
        interviewHistory: prev.interviewHistory.map((item) =>
          item.id === record.id ? { ...item, id } : item,
        ),
      }))
      return id
    }
    return record.id
  }

  const recordInterviewAnswer = async (
    interviewId: string,
    answer: InterviewAnswerRecord,
    summary: { overallScore: number; questionCount: number; durationLabel: string },
  ): Promise<void> => {
    setState((prev) => ({
      ...prev,
      interviewHistory: prev.interviewHistory.map((session) => {
        if (session.id !== interviewId) return session
        const exists = session.answers.some((a) => a.questionId === answer.questionId)
        const nextAnswers = exists
          ? session.answers.map((a) => (a.questionId === answer.questionId ? answer : a))
          : [...session.answers, answer]
        return {
          ...session,
          overallScore: summary.overallScore,
          durationLabel: summary.durationLabel,
          answers: nextAnswers,
        }
      }),
    }))

    if (cloudUserId) {
      const { error } = await saveSupabaseInterviewAnswer(
        cloudUserId,
        interviewId,
        answer,
        summary,
      )
      if (error) {
        setSyncError(`Failed to save answer to Supabase: ${error}`)
      }
    }
  }

  const finalizeInterviewSummary = async (
    interviewId: string,
    summary: { overallScore: number; questionCount: number; durationLabel: string },
  ): Promise<void> => {
    setState((prev) => ({
      ...prev,
      interviewHistory: prev.interviewHistory.map((session) =>
        session.id === interviewId
          ? {
              ...session,
              overallScore: summary.overallScore,
              durationLabel: summary.durationLabel,
            }
          : session,
      ),
    }))

    if (cloudUserId) {
      const { error } = await updateSupabaseInterviewSummary(cloudUserId, interviewId, summary)
      if (error) {
        setSyncError(`Failed to update interview summary in Supabase: ${error}`)
      }
    }
  }

  const saveAssessmentOutcome = async (input: AssessmentSaveInput): Promise<string | null> => {
    const passingPercent = input.passingPercent ?? 75
    const passed = input.scorePercent >= passingPercent
    const completedAt = new Date().toISOString()
    const dateLabel = new Date(completedAt).toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    })

    if (!cloudUserId) {
      const localId = `local-assessment-${Date.now()}`
      const localRecord: AssessmentHistoryRecord = {
        id: localId,
        trackId: input.trackId,
        trackName: input.trackName,
        category: input.category,
        scorePercent: Math.round(input.scorePercent),
        correctCount: Math.round(input.correctCount),
        totalQuestions: Math.round(input.totalQuestions),
        passed,
        completedAt,
        dateLabel,
      }
      setState((prev) => ({
        ...prev,
        assessmentHistory: [localRecord, ...prev.assessmentHistory],
      }))
      return localId
    }

    const { assessmentResultId, error } = await saveSupabaseAssessmentResult(cloudUserId, {
      trackId: input.trackId,
      trackName: input.trackName,
      category: input.category,
      scorePercent: input.scorePercent,
      correctCount: input.correctCount,
      totalQuestions: input.totalQuestions,
      passingPercent,
    })
    if (error) {
      setSyncError(`Failed to persist assessment result: ${error}`)
      return null
    }
    const savedRecord: AssessmentHistoryRecord = {
      id: assessmentResultId ?? `assessment-${Date.now()}`,
      trackId: input.trackId,
      trackName: input.trackName,
      category: input.category,
      scorePercent: Math.round(input.scorePercent),
      correctCount: Math.round(input.correctCount),
      totalQuestions: Math.round(input.totalQuestions),
      passed,
      completedAt,
      dateLabel,
    }
    setState((prev) => ({
      ...prev,
      assessmentHistory: [savedRecord, ...prev.assessmentHistory],
    }))
    return assessmentResultId
  }

  const issueCertificate = async (input: IssueCertificateInput): Promise<void> => {
    if (input.scorePercent < 75) {
      setSyncError('Score of 75% or higher is required to issue a certificate.')
      return
    }
    const cert: DemoCertificate = {
      id: `cert-${input.trackId}`,
      certificateCode: input.certificateCode,
      trackId: input.trackId,
      trackName: input.trackName,
      scorePercent: input.scorePercent,
      issuedAt: input.issuedAt,
      recipientName: input.studentName,
    }
    setState((prev) => ({
      ...prev,
      demoCertificates: [
        cert,
        ...prev.demoCertificates.filter((c) => c.trackId !== input.trackId),
      ],
    }))

    if (cloudUserId) {
      const { error } = await issueSupabaseCertificate(cloudUserId, {
        assessmentResultId: input.assessmentResultId,
        trackId: input.trackId,
        trackName: input.trackName,
        studentName: input.studentName,
        scorePercent: input.scorePercent,
        certificateCode: input.certificateCode,
      })
      if (error) {
        setSyncError(`Failed to save certificate to Supabase: ${error}`)
      }
    }
  }

  const addCustomContest = (contest: ContestItem) => {
    setState((prev) => ({
      ...prev,
      customContests: [contest, ...prev.customContests],
    }))

    if (cloudUserId) {
      createSupabaseContest(cloudUserId, contest).then(({ id, error }) => {
        if (error) {
          setSyncError(`Failed to publish contest to Supabase: ${error}`)
          return
        }
        if (id) {
          setState((prev) => ({
            ...prev,
            customContests: prev.customContests.map((c) =>
              c.id === contest.id ? { ...c, id } : c,
            ),
          }))
        }
      })
    }
  }

  const recordContestSubmission = async (
    submission: Omit<ContestSubmissionRecord, 'id'>,
  ): Promise<string> => {
    const localId = `contest-sub-${Date.now()}`
    const localEntry: ContestSubmissionRecord = {
      ...submission,
      id: localId,
    }
    setState((prev) => ({
      ...prev,
      contestSubmissions: [localEntry, ...prev.contestSubmissions],
      registeredContestIds: prev.registeredContestIds.includes(submission.contestKey)
        ? prev.registeredContestIds
        : [...prev.registeredContestIds, submission.contestKey],
    }))

    if (!cloudUserId) {
      return localId
    }

    const { id, error } = await saveSupabaseContestSubmission(cloudUserId, submission)
    if (error) {
      setSyncError(`Failed to save contest submission to Supabase: ${error}`)
      return localId
    }
    if (id) {
      setState((prev) => ({
        ...prev,
        contestSubmissions: prev.contestSubmissions.map((item) =>
          item.id === localId ? { ...item, id } : item,
        ),
      }))
      return id
    }
    return localId
  }

  const toggleContestRegistration = (contestId: string) => {
    const exists = state.registeredContestIds.includes(contestId)
    setState((prev) => ({
      ...prev,
      registeredContestIds: exists
        ? prev.registeredContestIds.filter((id) => id !== contestId)
        : [...prev.registeredContestIds, contestId],
    }))

    if (cloudUserId) {
      toggleSupabaseContestRegistration(cloudUserId, contestId, exists).then(({ error }) => {
        if (error) {
          setSyncError(`Contest registration sync failed: ${error}`)
        }
      })
    }
  }

  const markNotificationRead = (id: string) => {
    setState((prev) =>
      prev.readNotificationIds.includes(id)
        ? prev
        : { ...prev, readNotificationIds: [...prev.readNotificationIds, id] },
    )
  }

  const updateProfile = async (patch: Partial<DemoProfile>): Promise<{ error: string | null }> => {
    const previousProfile = state.profile
    const hasCloudProfileFields =
      patch.fullName !== undefined ||
      patch.headline !== undefined ||
      patch.location !== undefined ||
      patch.targetRole !== undefined ||
      patch.github !== undefined ||
      patch.bio !== undefined

    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }))

    if (!cloudUserId || !hasCloudProfileFields) {
      return { error: null }
    }

    const { profile: savedProfile, error } = await upsertSupabaseProfile(
      cloudUserId,
      cloudUserEmail || state.profile.email,
      patch,
    )

    if (error) {
      setState((prev) => ({ ...prev, profile: previousProfile }))
      setSyncError(`Profile update failed: ${error}`)
      return { error }
    }

    if (savedProfile) {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...savedProfile },
      }))
    }

    return { error: null }
  }

  const updatePreferences = (patch: Partial<DemoPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }))
  }

  const setResumeData = (resumeData: ResumeData) => {
    setState((prev) => ({ ...prev, resumeData }))
  }

  const setResumeTemplate = (resumeTemplate: ResumeTemplateId) => {
    setState((prev) => ({ ...prev, resumeTemplate }))
  }

  const resetDemoState = () => {
    setState(getDefaultState())
  }

  return (
    <DemoStateContext.Provider
      value={{
        syncingCloud,
        syncError,
        clearSyncError: () => setSyncError(null),
        refreshCloudData,
        bookmarks: state.bookmarks,
        pendingBookmarkIds,
        isBookmarked,
        toggleBookmark,
        removeBookmark,
        completedKitTopics: state.completedKitTopics,
        toggleKitTopic,
        completedGuideTopics: state.completedGuideTopics,
        toggleGuideTopic,
        enrolledPlanIds: state.enrolledPlanIds,
        togglePlanEnrollment,
        interviewHistory: state.interviewHistory,
        assessmentHistory: state.assessmentHistory,
        addInterviewRecord,
        recordInterviewAnswer,
        finalizeInterviewSummary,
        demoCertificates: state.demoCertificates,
        saveAssessmentOutcome,
        issueCertificate,
        customContests: state.customContests,
        addCustomContest,
        registeredContestIds: state.registeredContestIds,
        toggleContestRegistration,
        contestSubmissions: state.contestSubmissions,
        recordContestSubmission,
        readNotificationIds: state.readNotificationIds,
        markNotificationRead,
        profile: state.profile,
        updateProfile,
        preferences: state.preferences,
        updatePreferences,
        resumeData: state.resumeData,
        setResumeData,
        resumeTemplate: state.resumeTemplate,
        setResumeTemplate,
        resetDemoState,
      }}
    >
      {children}
    </DemoStateContext.Provider>
  )
}
