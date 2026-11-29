import { createContext, useContext } from 'react'
import type { DifficultyLevel } from '../data/navigation'
import type {
  ContestItem,
  InterviewAnswerRecord,
  InterviewHistoryRecord,
  ResumeData,
} from '../data/mockAssessments'
import type { ContestSubmissionRecord } from '../data/platformContests'
import type { ResumeTemplateId } from '../components/resume/resumeTemplates'

export interface BookmarkItem {
  id: string
  type: 'guide' | 'question' | 'resource'
  title: string
  category: string
  summary: string
  targetPath: string
  savedAt: string
}

export interface DemoCertificate {
  id: string
  certificateCode?: string
  trackId: string
  trackName: string
  scorePercent: number
  issuedAt: string
  recipientName: string
}

export interface DemoProfile {
  fullName: string
  headline: string
  email: string
  location: string
  targetRole: string
  github: string
  bio: string
  demoSignedIn: boolean
}

export interface DemoPreferences {
  dailyGoalMinutes: number
  defaultDifficulty: DifficultyLevel
  compactCards: boolean
  contestReminders: boolean
  weeklyDigest: boolean
  aiFeedbackTips: boolean
}

export interface AssessmentHistoryRecord {
  id: string
  trackId: string
  trackName: string
  category: string
  scorePercent: number
  correctCount: number
  totalQuestions: number
  passed: boolean
  completedAt: string
  dateLabel: string
}

export interface AssessmentSaveInput {
  trackId: string
  trackName: string
  category: string
  scorePercent: number
  correctCount: number
  totalQuestions: number
  passingPercent?: number
}

export interface IssueCertificateInput {
  assessmentResultId?: string | null
  trackId: string
  trackName: string
  scorePercent: number
  studentName: string
  certificateCode: string
  issuedAt: string
}

export interface DemoStateContextValue {
  syncingCloud: boolean
  syncError: string | null
  clearSyncError: () => void
  refreshCloudData: () => Promise<void>

  bookmarks: BookmarkItem[]
  pendingBookmarkIds: string[]
  isBookmarked: (id: string) => boolean
  toggleBookmark: (item: Omit<BookmarkItem, 'savedAt'>) => void
  removeBookmark: (id: string) => void

  completedKitTopics: string[]
  toggleKitTopic: (topicId: string) => void

  completedGuideTopics: string[]
  toggleGuideTopic: (topicId: string) => void

  enrolledPlanIds: string[]
  togglePlanEnrollment: (planId: string) => void

  interviewHistory: InterviewHistoryRecord[]
  addInterviewRecord: (record: InterviewHistoryRecord) => Promise<string>
  recordInterviewAnswer: (
    interviewId: string,
    answer: InterviewAnswerRecord,
    summary: { overallScore: number; questionCount: number; durationLabel: string },
  ) => Promise<void>
  finalizeInterviewSummary: (
    interviewId: string,
    summary: { overallScore: number; questionCount: number; durationLabel: string },
  ) => Promise<void>

  demoCertificates: DemoCertificate[]
  assessmentHistory: AssessmentHistoryRecord[]
  saveAssessmentOutcome: (input: AssessmentSaveInput) => Promise<string | null>
  issueCertificate: (input: IssueCertificateInput) => Promise<void>

  customContests: ContestItem[]
  addCustomContest: (contest: ContestItem) => void
  registeredContestIds: string[]
  toggleContestRegistration: (contestId: string) => void
  contestSubmissions: ContestSubmissionRecord[]
  recordContestSubmission: (submission: Omit<ContestSubmissionRecord, 'id'>) => Promise<string>

  readNotificationIds: string[]
  markNotificationRead: (id: string) => void

  profile: DemoProfile
  updateProfile: (patch: Partial<DemoProfile>) => Promise<{ error: string | null }>

  preferences: DemoPreferences
  updatePreferences: (patch: Partial<DemoPreferences>) => void

  resumeData: ResumeData
  setResumeData: (data: ResumeData) => void
  resumeTemplate: ResumeTemplateId
  setResumeTemplate: (template: ResumeTemplateId) => void

  resetDemoState: () => void
}

export const DemoStateContext = createContext<DemoStateContextValue | undefined>(undefined)

export function useDemoState(): DemoStateContextValue {
  const ctx = useContext(DemoStateContext)
  if (!ctx) {
    throw new Error('useDemoState must be used within DemoStateProvider')
  }
  return ctx
}
