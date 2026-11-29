import type { AssessmentHistoryRecord } from '../context/useDemoState'
import type { InterviewHistoryRecord } from '../data/mockAssessments'
import { ALL_LEARNING_CHAPTERS } from '../data/learningGuides'
import { PREPARATION_KITS } from '../data/mockContent'
import type { DifficultyLevel } from '../data/navigation'
import type { ContestSubmissionRecord } from '../data/platformContests'
import { computePracticeStreakDays, filterRealInterviews, isEvaluatedAnswer } from './dashboardAnalytics'

export type SkillLevelTier = 'Beginner' | 'Intermediate' | 'Advanced' | 'Expert'

export interface ComputedSkillProfile {
  level: SkillLevelTier
  ratingIndex: number
  explanation: string
  totalPoints: number
  problemsSolved: number
  interviewSolved: number
  contestProblemsSolved: number
  advancedSolved: number
  intermediateSolved: number
  totalSubmissions: number
  passedSubmissions: number
  successRatePercent: number | null
  weightedAccuracy: number | null
  contestsCompleted: number
  uniqueContestsParticipated: number
  contestPointsEarned: number
  interviewsCompleted: number
  passedAssessmentsCount: number
  practiceStreakDays: number
  primaryTrack: string
}

export interface UnifiedSubmissionItem {
  id: string
  source: 'contest' | 'interview' | 'assessment'
  title: string
  category: string
  difficulty: string
  score: number
  passed: boolean
  statusLabel: 'Passed' | 'Solved' | 'Needs Review'
  submittedAt: string
  dateLabel: string
  href?: string
}

export interface LearningPlanTaskProgress {
  id: string
  title: string
  notes: string
  stageTitle: string
  completed: boolean
}

export interface LearningPlanCardSummary {
  id: string
  title: string
  level: string
  accent: 'green' | 'blue' | 'orange'
  summary: string
  enrolled: boolean
  totalTasks: number
  completedCount: number
  pendingCount: number
  progressPercent: number
  tasks: LearningPlanTaskProgress[]
}

export interface LearningPlanSummary {
  plans: LearningPlanCardSummary[]
  enrolledCount: number
  totalEnrolledTasks: number
  completedEnrolledTasks: number
  pendingEnrolledTasks: number
  completionPercent: number
  guideChaptersTotal: number
  guideChaptersCompleted: number
}

export interface PlatformLeaderboardRow {
  userId: string
  displayName: string
  primaryTrack: string
  totalPoints: number
  solvedCount: number
  contestsCompleted: number
  interviewsCompleted: number
  assessmentsPassed: number
  accuracyPercent: number | null
  skillLevel: SkillLevelTier
  isYou: boolean
}

export function computeSkillTierFromMetrics(params: {
  problemsSolved: number
  advancedSolved: number
  intermediateSolved: number
  contestsCompleted: number
  passedAssessmentsCount: number
  weightedAccuracy: number | null
}): { level: SkillLevelTier; ratingIndex: number } {
  const volumeScore = Math.min(40, params.problemsSolved * 2.5 + params.contestsCompleted * 5)
  const difficultyScore = Math.min(
    25,
    params.advancedSolved * 6 + params.intermediateSolved * 2.5,
  )
  const qualityScore =
    (params.weightedAccuracy ?? 0) * 0.25 + Math.min(10, params.passedAssessmentsCount * 5)

  const ratingIndex = Math.round(Math.min(100, volumeScore + difficultyScore + qualityScore))

  if (ratingIndex >= 75 && params.problemsSolved >= 8 && params.advancedSolved >= 2) {
    return { level: 'Expert', ratingIndex }
  }
  if (ratingIndex >= 45 && params.problemsSolved >= 4) {
    return { level: 'Advanced', ratingIndex }
  }
  if (
    ratingIndex >= 18 ||
    params.problemsSolved >= 2 ||
    params.contestsCompleted >= 1 ||
    params.passedAssessmentsCount >= 1
  ) {
    return { level: 'Intermediate', ratingIndex }
  }
  return { level: 'Beginner', ratingIndex }
}

export function computeUserSkillProfile(params: {
  interviewHistory: InterviewHistoryRecord[]
  contestSubmissions: ContestSubmissionRecord[]
  assessmentHistory: AssessmentHistoryRecord[]
  targetRole?: string
}): ComputedSkillProfile {
  const realInterviews = filterRealInterviews(params.interviewHistory)
  const completedInterviews = realInterviews.filter((i) => i.overallScore > 0)

  let interviewSolved = 0
  let interviewSubmissions = 0
  let advancedSolved = 0
  let intermediateSolved = 0
  const evaluatedScores: number[] = []

  for (const session of realInterviews) {
    for (const ans of session.answers) {
      if (!isEvaluatedAnswer(ans)) continue
      interviewSubmissions += 1
      evaluatedScores.push(ans.score)
      if (ans.score >= 60) {
        interviewSolved += 1
        if (session.difficulty === 'Advanced') advancedSolved += 1
        else if (session.difficulty === 'Intermediate') intermediateSolved += 1
      }
    }
  }

  let contestProblemsSolved = 0
  let contestPointsEarned = 0
  const uniqueContestKeys = new Set<string>()
  for (const sub of params.contestSubmissions) {
    uniqueContestKeys.add(sub.contestKey)
    contestPointsEarned += sub.pointsEarned
    contestProblemsSolved += sub.solvedCount
    evaluatedScores.push(sub.scorePercent)
    for (const ans of sub.answers) {
      if (ans.passed) {
        if (ans.difficulty === 'Advanced') advancedSolved += 1
        else if (ans.difficulty === 'Intermediate') intermediateSolved += 1
      }
    }
  }

  let passedAssessmentsCount = 0
  for (const assess of params.assessmentHistory) {
    evaluatedScores.push(assess.scorePercent)
    if (assess.passed) {
      passedAssessmentsCount += 1
    }
  }

  const problemsSolved = interviewSolved + contestProblemsSolved
  const totalSubmissions =
    interviewSubmissions + params.contestSubmissions.length + params.assessmentHistory.length
  const passedSubmissions =
    interviewSolved +
    params.contestSubmissions.filter((c) => c.scorePercent >= 60).length +
    passedAssessmentsCount

  const successRatePercent =
    totalSubmissions > 0 ? Math.round((passedSubmissions / totalSubmissions) * 100) : null
  const weightedAccuracy =
    evaluatedScores.length > 0
      ? Math.round(evaluatedScores.reduce((sum, s) => sum + s, 0) / evaluatedScores.length)
      : null

  const totalPoints =
    contestPointsEarned + interviewSolved * 25 + passedAssessmentsCount * 60

  const { level, ratingIndex } = computeSkillTierFromMetrics({
    problemsSolved,
    advancedSolved,
    intermediateSolved,
    contestsCompleted: params.contestSubmissions.length,
    passedAssessmentsCount,
    weightedAccuracy,
  })

  const explanation =
    totalSubmissions === 0
      ? 'Start practicing interviews, contests, or certification exams to unlock level progression.'
      : `Calculated from ${problemsSolved} solved problem(s) (${advancedSolved} Advanced), ${weightedAccuracy ?? 0}% average accuracy, ${params.contestSubmissions.length} contest attempt(s), and ${passedAssessmentsCount} passed assessment(s).`

  const latestCategory =
    params.contestSubmissions[0]?.category ||
    completedInterviews[0]?.category ||
    params.assessmentHistory[0]?.category ||
    params.targetRole?.trim() ||
    'General Engineering'

  return {
    level,
    ratingIndex,
    explanation,
    totalPoints,
    problemsSolved,
    interviewSolved,
    contestProblemsSolved,
    advancedSolved,
    intermediateSolved,
    totalSubmissions,
    passedSubmissions,
    successRatePercent,
    weightedAccuracy,
    contestsCompleted: params.contestSubmissions.length,
    uniqueContestsParticipated: uniqueContestKeys.size,
    contestPointsEarned,
    interviewsCompleted: completedInterviews.length,
    passedAssessmentsCount,
    practiceStreakDays: computePracticeStreakDays(realInterviews),
    primaryTrack: latestCategory,
  }
}

export function buildUnifiedSubmissions(params: {
  interviewHistory: InterviewHistoryRecord[]
  contestSubmissions: ContestSubmissionRecord[]
  assessmentHistory: AssessmentHistoryRecord[]
}): UnifiedSubmissionItem[] {
  const items: UnifiedSubmissionItem[] = []

  for (const sub of params.contestSubmissions) {
    if (sub.answers.length > 0) {
      sub.answers.forEach((ans, idx) => {
        items.push({
          id: `${sub.id}-p-${idx}`,
          source: 'contest',
          title: `${sub.contestTitle}: ${ans.problemTitle}`,
          category: sub.category,
          difficulty: ans.difficulty,
          score: ans.score,
          passed: ans.passed,
          statusLabel: ans.passed ? 'Solved' : 'Needs Review',
          submittedAt: sub.submittedAt,
          dateLabel: sub.dateLabel,
          href: '/compete',
        })
      })
    } else {
      items.push({
        id: sub.id,
        source: 'contest',
        title: sub.contestTitle,
        category: sub.category,
        difficulty: sub.difficulty,
        score: sub.scorePercent,
        passed: sub.scorePercent >= 60,
        statusLabel: sub.scorePercent >= 60 ? 'Passed' : 'Needs Review',
        submittedAt: sub.submittedAt,
        dateLabel: sub.dateLabel,
        href: '/compete',
      })
    }
  }

  for (const session of filterRealInterviews(params.interviewHistory)) {
    const timestamp = session.createdAt || new Date().toISOString()
    const evaluated = session.answers.filter(isEvaluatedAnswer)
    if (evaluated.length > 0) {
      evaluated.forEach((ans, idx) => {
        const solved = ans.score >= 60
        items.push({
          id: `${session.id}-ans-${ans.questionId}-${idx}`,
          source: 'interview',
          title: ans.prompt,
          category: session.category,
          difficulty: session.difficulty,
          score: ans.score,
          passed: solved,
          statusLabel: solved ? 'Solved' : 'Needs Review',
          submittedAt: timestamp,
          dateLabel: session.dateLabel,
          href: `/history?id=${session.id}`,
        })
      })
    } else if (session.overallScore > 0) {
      items.push({
        id: session.id,
        source: 'interview',
        title: `${session.category} Interview Session`,
        category: session.category,
        difficulty: session.difficulty,
        score: session.overallScore,
        passed: session.overallScore >= 60,
        statusLabel: session.overallScore >= 60 ? 'Passed' : 'Needs Review',
        submittedAt: timestamp,
        dateLabel: session.dateLabel,
        href: `/history?id=${session.id}`,
      })
    }
  }

  for (const assess of params.assessmentHistory) {
    items.push({
      id: `assess-${assess.id}`,
      source: 'assessment',
      title: assess.trackName,
      category: assess.category,
      difficulty: 'Assessment',
      score: assess.scorePercent,
      passed: assess.passed,
      statusLabel: assess.passed ? 'Passed' : 'Needs Review',
      submittedAt: assess.completedAt,
      dateLabel: assess.dateLabel,
      href: `/certify?track=${encodeURIComponent(assess.trackId)}`,
    })
  }

  return items.sort(
    (a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime(),
  )
}

export function computeLearningPlanSummary(params: {
  enrolledPlanIds: string[]
  completedKitTopics: string[]
  completedGuideTopics: string[]
}): LearningPlanSummary {
  const enrolledSet = new Set(params.enrolledPlanIds)
  const completedKitSet = new Set(params.completedKitTopics)

  const plans: LearningPlanCardSummary[] = PREPARATION_KITS.map((kit) => {
    const tasks: LearningPlanTaskProgress[] = kit.stages.flatMap((stage) =>
      stage.topics.map((topic) => ({
        id: topic.id,
        title: topic.title,
        notes: topic.notes,
        stageTitle: stage.stageTitle,
        completed: completedKitSet.has(topic.id),
      })),
    )
    const completedCount = tasks.filter((t) => t.completed).length
    const totalTasks = tasks.length
    return {
      id: kit.id,
      title: kit.title,
      level: kit.level,
      accent: kit.accent,
      summary: kit.summary,
      enrolled: enrolledSet.has(kit.id),
      totalTasks,
      completedCount,
      pendingCount: Math.max(0, totalTasks - completedCount),
      progressPercent: totalTasks > 0 ? Math.round((completedCount / totalTasks) * 100) : 0,
      tasks,
    }
  })

  const activePlans = plans.filter((p) => p.enrolled)
  const totalEnrolledTasks = activePlans.reduce((sum, p) => sum + p.totalTasks, 0)
  const completedEnrolledTasks = activePlans.reduce((sum, p) => sum + p.completedCount, 0)
  const completionPercent =
    totalEnrolledTasks > 0 ? Math.round((completedEnrolledTasks / totalEnrolledTasks) * 100) : 0

  return {
    plans,
    enrolledCount: activePlans.length,
    totalEnrolledTasks,
    completedEnrolledTasks,
    pendingEnrolledTasks: Math.max(0, totalEnrolledTasks - completedEnrolledTasks),
    completionPercent,
    guideChaptersTotal: ALL_LEARNING_CHAPTERS.length,
    guideChaptersCompleted: params.completedGuideTopics.length,
  }
}

export function buildLocalLeaderboardRow(params: {
  userId: string
  displayName: string
  skill: ComputedSkillProfile
}): PlatformLeaderboardRow | null {
  if (
    params.skill.totalPoints === 0 &&
    params.skill.problemsSolved === 0 &&
    params.skill.contestsCompleted === 0 &&
    params.skill.interviewsCompleted === 0 &&
    params.skill.passedAssessmentsCount === 0
  ) {
    return null
  }
  return {
    userId: params.userId,
    displayName: params.displayName || 'You',
    primaryTrack: params.skill.primaryTrack,
    totalPoints: params.skill.totalPoints,
    solvedCount: params.skill.problemsSolved,
    contestsCompleted: params.skill.contestsCompleted,
    interviewsCompleted: params.skill.interviewsCompleted,
    assessmentsPassed: params.skill.passedAssessmentsCount,
    accuracyPercent: params.skill.weightedAccuracy,
    skillLevel: params.skill.level,
    isYou: true,
  }
}

export function mapDifficultyBadgeColor(difficulty: DifficultyLevel | string): 'green' | 'blue' | 'orange' {
  if (difficulty === 'Advanced') return 'orange'
  if (difficulty === 'Intermediate') return 'blue'
  return 'green'
}
