import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import {
  DEFAULT_RESUME_DATA,
  INITIAL_INTERVIEW_HISTORY,
} from '../data/mockAssessments'
import type {
  ContestItem,
  InterviewAnswerRecord,
  InterviewHistoryRecord,
  ResumeData,
} from '../data/mockAssessments'
import {
  createSupabaseContest,
  deleteSupabaseBookmark,
  fetchSupabaseBookmarks,
  fetchSupabaseCertificates,
  fetchSupabaseContests,
  fetchSupabaseInterviews,
  fetchSupabaseProfile,
  issueSupabaseCertificate,
  saveSupabaseAssessmentResult,
  saveSupabaseInterview,
  saveSupabaseInterviewAnswer,
  toggleSupabaseContestRegistration,
  updateSupabaseInterviewSummary,
  upsertSupabaseBookmark,
  upsertSupabaseProfile,
} from '../lib/supabaseData'
import { useAuth } from './useAuth'
import { DemoStateContext } from './useDemoState'
import type {
  AssessmentSaveInput,
  BookmarkItem,
  DemoCertificate,
  DemoPreferences,
  DemoProfile,
  IssueCertificateInput,
} from './useDemoState'

const STORAGE_KEY = 'prepforge-demo-state-v1'

interface PersistedDemoState {
  bookmarks: BookmarkItem[]
  completedKitTopics: string[]
  interviewHistory: InterviewHistoryRecord[]
  demoCertificates: DemoCertificate[]
  customContests: ContestItem[]
  registeredContestIds: string[]
  readNotificationIds: string[]
  profile: DemoProfile
  preferences: DemoPreferences
  resumeData: ResumeData
}

const DEFAULT_BOOKMARKS: BookmarkItem[] = [
  {
    id: 'guide-system-design',
    type: 'guide',
    title: 'Consistent Hashing & Caching',
    category: 'System Design',
    summary: 'Minimize key remapping across cache nodes, prevent cache stampedes, and pick eviction policies.',
    targetPath: '/guides?topic=guide-system-design',
    savedAt: 'Sample Bookmark',
  },
  {
    id: 'guide-sql-indexing',
    type: 'guide',
    title: 'SQL Indexing & Query Plans',
    category: 'SQL / DBMS',
    summary: 'Understand B+ Tree indexes, leftmost prefix rules, covering indexes, and EXPLAIN.',
    targetPath: '/guides?topic=guide-sql-indexing',
    savedAt: 'Sample Bookmark',
  },
]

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
    bookmarks: DEFAULT_BOOKMARKS,
    completedKitTopics: ['faang-t1'],
    interviewHistory: INITIAL_INTERVIEW_HISTORY,
    demoCertificates: [],
    customContests: [],
    registeredContestIds: ['contest-14'],
    readNotificationIds: [],
    profile: DEFAULT_PROFILE,
    preferences: DEFAULT_PREFERENCES,
    resumeData: DEFAULT_RESUME_DATA,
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
      bookmarks: deduplicateBookmarks(parsed.bookmarks ?? fallback.bookmarks),
      profile: { ...fallback.profile, ...(parsed.profile ?? {}) },
      preferences: { ...fallback.preferences, ...(parsed.preferences ?? {}) },
      resumeData: { ...fallback.resumeData, ...(parsed.resumeData ?? {}) },
    }
  } catch {
    return fallback
  }
}

export function DemoStateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedDemoState>(loadInitialState)
  const [hydratedUserId, setHydratedUserId] = useState<string | null>(null)
  const [syncError, setSyncError] = useState<string | null>(null)

  const { isConfigured, isAuthenticated, user } = useAuth()
  const cloudUserId = isConfigured && isAuthenticated && user ? user.id : null
  const cloudUserEmail = isConfigured && isAuthenticated && user ? user.email ?? '' : ''
  const syncingCloud = Boolean(cloudUserId && hydratedUserId !== cloudUserId)

  // Persist local preferences / offline preview state
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    } catch {
      // Ignore storage quota errors
    }
  }, [state])

  // Hydrate authenticated user data from Supabase when signed in & email-verified
  useEffect(() => {
    if (!cloudUserId) return
    let active = true

    Promise.all([
      fetchSupabaseProfile(cloudUserId),
      fetchSupabaseBookmarks(cloudUserId),
      fetchSupabaseInterviews(cloudUserId),
      fetchSupabaseCertificates(cloudUserId),
      fetchSupabaseContests(cloudUserId),
    ])
      .then(([remoteProfile, remoteBookmarks, remoteInterviews, remoteCerts, remoteContests]) => {
        if (!active) return
        setSyncError(null)
        setState((prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            ...(remoteProfile ?? {}),
            email: remoteProfile?.email || cloudUserEmail || prev.profile.email,
            fullName:
              remoteProfile?.fullName?.trim() ||
              (user?.user_metadata?.full_name as string | undefined)?.trim() ||
              prev.profile.fullName,
            demoSignedIn: true,
          },
          bookmarks: deduplicateBookmarks(remoteBookmarks),
          interviewHistory: remoteInterviews,
          demoCertificates: remoteCerts,
          customContests: remoteContests.contests,
          registeredContestIds: remoteContests.registeredIds,
        }))
      })
      .catch((err: unknown) => {
        if (!active) return
        const msg = err instanceof Error ? err.message : 'Unknown Supabase error'
        setSyncError(`Could not load some data from Supabase (${msg}). Check your schema grants and RLS policies.`)
      })
      .finally(() => {
        if (active) setHydratedUserId(cloudUserId)
      })

    return () => {
      active = false
    }
  }, [cloudUserId, cloudUserEmail, user])

  const isBookmarked = (id: string) => state.bookmarks.some((b) => b.id === id)

  const toggleBookmark = (item: Omit<BookmarkItem, 'savedAt'>) => {
    const currentlySaved = state.bookmarks.some((b) => b.id === item.id)
    const previousBookmarks = state.bookmarks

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
      const op = currentlySaved
        ? deleteSupabaseBookmark(cloudUserId, item.id)
        : upsertSupabaseBookmark(cloudUserId, item)

      op.then(({ error }) => {
        if (error) {
          setSyncError(`Bookmark sync failed: ${error}`)
          setState((prev) => ({ ...prev, bookmarks: previousBookmarks }))
        }
      })
    }
  }

  const removeBookmark = (id: string) => {
    const previousBookmarks = state.bookmarks
    setState((prev) => ({
      ...prev,
      bookmarks: prev.bookmarks.filter((b) => b.id !== id),
    }))

    if (cloudUserId) {
      deleteSupabaseBookmark(cloudUserId, id).then(({ error }) => {
        if (error) {
          setSyncError(`Failed to remove bookmark: ${error}`)
          setState((prev) => ({ ...prev, bookmarks: previousBookmarks }))
        }
      })
    }
  }

  const toggleKitTopic = (topicId: string) => {
    setState((prev) => {
      const done = prev.completedKitTopics.includes(topicId)
      return {
        ...prev,
        completedKitTopics: done
          ? prev.completedKitTopics.filter((id) => id !== topicId)
          : [...prev.completedKitTopics, topicId],
      }
    })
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
    if (!cloudUserId) return null
    const { assessmentResultId, error } = await saveSupabaseAssessmentResult(cloudUserId, {
      trackId: input.trackId,
      trackName: input.trackName,
      category: input.category,
      scorePercent: input.scorePercent,
      correctCount: input.correctCount,
      totalQuestions: input.totalQuestions,
    })
    if (error) {
      setSyncError(`Failed to persist assessment result: ${error}`)
    }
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

  const resetDemoState = () => {
    setState(getDefaultState())
  }

  return (
    <DemoStateContext.Provider
      value={{
        syncingCloud,
        syncError,
        clearSyncError: () => setSyncError(null),
        bookmarks: state.bookmarks,
        isBookmarked,
        toggleBookmark,
        removeBookmark,
        completedKitTopics: state.completedKitTopics,
        toggleKitTopic,
        interviewHistory: state.interviewHistory,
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
        readNotificationIds: state.readNotificationIds,
        markNotificationRead,
        profile: state.profile,
        updateProfile,
        preferences: state.preferences,
        updatePreferences,
        resumeData: state.resumeData,
        setResumeData,
        resetDemoState,
      }}
    >
      {children}
    </DemoStateContext.Provider>
  )
}
