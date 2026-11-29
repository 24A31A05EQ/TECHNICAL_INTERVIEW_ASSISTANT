import { supabase } from './supabase'
import type {
  AssessmentHistoryRecord,
  BookmarkItem,
  DemoCertificate,
  DemoProfile,
} from '../context/useDemoState'
import type {
  ContestItem,
  InterviewAnswerRecord,
  InterviewHistoryRecord,
} from '../data/mockAssessments'
import type {
  ContestProblemSubmission,
  ContestSubmissionRecord,
} from '../data/platformContests'
import type { DifficultyLevel } from '../data/navigation'
import { computeSkillTierFromMetrics } from './platformAnalytics'
import type { PlatformLeaderboardRow } from './platformAnalytics'

export async function fetchSupabaseProfile(userId: string): Promise<Partial<DemoProfile> | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('profiles')
    .select('full_name, email, headline, location, target_role, github, bio')
    .eq('id', userId)
    .maybeSingle()

  if (error) {
    throw new Error(error.message)
  }
  if (!data) return null
  return {
    fullName: data.full_name || '',
    email: data.email || '',
    headline: data.headline || '',
    location: data.location || '',
    targetRole: data.target_role || '',
    github: data.github || '',
    bio: data.bio || '',
  }
}

interface ProfileMutationFields {
  full_name?: string
  headline?: string
  location?: string
  target_role?: string
  github?: string
  bio?: string
}

export async function upsertSupabaseProfile(
  userId: string,
  email: string,
  patch: Partial<DemoProfile>,
): Promise<{ profile: Partial<DemoProfile> | null; error: string | null }> {
  if (!supabase) return { profile: null, error: null }

  const fields: ProfileMutationFields = {}
  if (patch.fullName !== undefined) fields.full_name = patch.fullName
  if (patch.headline !== undefined) fields.headline = patch.headline
  if (patch.location !== undefined) fields.location = patch.location
  if (patch.targetRole !== undefined) fields.target_role = patch.targetRole
  if (patch.github !== undefined) fields.github = patch.github
  if (patch.bio !== undefined) fields.bio = patch.bio

  // Update existing row owned by userId (enforced by RLS: auth.uid() = id)
  const { data: updated, error: updateErr } = await supabase
    .from('profiles')
    .update(fields)
    .eq('id', userId)
    .select('full_name, email, headline, location, target_role, github, bio')
    .maybeSingle()

  if (updateErr) {
    return { profile: null, error: updateErr.message }
  }

  let savedRow = updated
  if (!savedRow) {
    // Fallback insert if user existed before profile trigger was created
    const { data: inserted, error: insertErr } = await supabase
      .from('profiles')
      .insert({ id: userId, email, ...fields })
      .select('full_name, email, headline, location, target_role, github, bio')
      .single()

    if (insertErr) {
      return { profile: null, error: insertErr.message }
    }
    savedRow = inserted
  }

  // Keep Supabase Auth user_metadata.full_name consistent with profiles.full_name
  if (patch.fullName !== undefined) {
    const { error: authMetaErr } = await supabase.auth.updateUser({
      data: { full_name: patch.fullName },
    })
    if (authMetaErr) {
      console.warn('[Supabase] Auth metadata full_name sync warning:', authMetaErr.message)
    }
  }

  return {
    profile: savedRow
      ? {
          fullName: savedRow.full_name || '',
          email: savedRow.email || email,
          headline: savedRow.headline || '',
          location: savedRow.location || '',
          targetRole: savedRow.target_role || '',
          github: savedRow.github || '',
          bio: savedRow.bio || '',
        }
      : null,
    error: null,
  }
}

export async function fetchSupabaseBookmarks(userId: string): Promise<BookmarkItem[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('bookmarks')
    .select('resource_id, resource_type, title, category, summary, target_path, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }
  if (!data) return []
  const seen = new Set<string>()
  const result: BookmarkItem[] = []
  for (const row of data) {
    if (seen.has(row.resource_id)) continue
    seen.add(row.resource_id)
    result.push({
      id: row.resource_id,
      type: row.resource_type as BookmarkItem['type'],
      title: row.title,
      category: row.category,
      summary: row.summary ?? '',
      targetPath: row.target_path ?? '/guides',
      savedAt: new Date(row.created_at).toLocaleDateString(),
    })
  }
  return result
}

export async function upsertSupabaseBookmark(
  userId: string,
  item: Omit<BookmarkItem, 'savedAt'>,
): Promise<{ error: string | null }> {
  if (!supabase) return { error: null }
  // Use ignoreDuplicates: true (ON CONFLICT DO NOTHING) because bookmarks RLS/grants
  // expose SELECT, INSERT, and DELETE without requiring UPDATE privileges.
  const { error } = await supabase.from('bookmarks').upsert(
    {
      user_id: userId,
      resource_id: item.id,
      resource_type: item.type,
      title: item.title,
      category: item.category,
      summary: item.summary,
      target_path: item.targetPath,
    },
    { onConflict: 'user_id,resource_id', ignoreDuplicates: true },
  )
  return { error: error ? error.message : null }
}

export async function deleteSupabaseBookmark(
  userId: string,
  resourceId: string,
): Promise<{ error: string | null }> {
  if (!supabase) return { error: null }
  const { error } = await supabase
    .from('bookmarks')
    .delete()
    .eq('user_id', userId)
    .eq('resource_id', resourceId)
  return { error: error ? error.message : null }
}

export async function fetchSupabaseInterviews(userId: string): Promise<InterviewHistoryRecord[]> {
  if (!supabase) return []
  const { data: interviews, error } = await supabase
    .from('interviews')
    .select('id, category, difficulty, overall_score, duration_label, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }
  if (!interviews || interviews.length === 0) return []

  const interviewIds = interviews.map((i) => i.id)
  const { data: answers, error: ansError } = await supabase
    .from('interview_answers')
    .select(
      'interview_id, question_key, prompt, user_answer, score, feedback, strengths, weaknesses, ideal_answer, tips',
    )
    .eq('user_id', userId)
    .in('interview_id', interviewIds)
    .order('created_at', { ascending: true })

  if (ansError) {
    console.error('[Supabase] Failed to fetch interview_answers:', ansError.message)
  }

  const grouped = new Map<string, InterviewAnswerRecord[]>()
  for (const row of answers ?? []) {
    const list = grouped.get(row.interview_id) ?? []
    list.push({
      questionId: row.question_key,
      prompt: row.prompt,
      userAnswer: row.user_answer,
      score: row.score,
      feedback: row.feedback,
      strengths: row.strengths ?? [],
      weaknesses: row.weaknesses ?? [],
      idealAnswer: row.ideal_answer ?? '',
      tips: row.tips ?? [],
    })
    grouped.set(row.interview_id, list)
  }

  return interviews.map((i) => ({
    id: i.id,
    category: i.category,
    difficulty: i.difficulty as DifficultyLevel,
    overallScore: i.overall_score,
    dateLabel: new Date(i.created_at).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    createdAt: i.created_at,
    durationLabel: i.duration_label,
    answers: grouped.get(i.id) ?? [],
  }))
}

export async function saveSupabaseInterview(
  userId: string,
  record: InterviewHistoryRecord,
): Promise<{ id: string | null; error: string | null }> {
  if (!supabase) return { id: null, error: null }
  const { data: inserted, error } = await supabase
    .from('interviews')
    .insert({
      user_id: userId,
      category: record.category,
      difficulty: record.difficulty,
      overall_score: record.overallScore,
      duration_label: record.durationLabel,
      question_count: Math.max(1, record.answers.length),
    })
    .select('id')
    .single()

  if (error || !inserted) {
    return { id: null, error: error?.message ?? 'Failed to save interview.' }
  }

  if (record.answers.length > 0) {
    const { error: ansError } = await supabase.from('interview_answers').insert(
      record.answers.map((a) => ({
        interview_id: inserted.id,
        user_id: userId,
        question_key: a.questionId,
        prompt: a.prompt,
        user_answer: a.userAnswer,
        score: a.score,
        feedback: a.feedback,
        strengths: a.strengths,
        weaknesses: a.weaknesses,
        ideal_answer: a.idealAnswer,
        tips: a.tips,
      })),
    )
    if (ansError) {
      return { id: inserted.id, error: ansError.message }
    }
  }

  return { id: inserted.id, error: null }
}

export async function saveSupabaseInterviewAnswer(
  userId: string,
  interviewId: string,
  answer: InterviewAnswerRecord,
  summary: { overallScore: number; questionCount: number; durationLabel: string },
): Promise<{ error: string | null }> {
  if (!supabase) return { error: null }

  const { error: delErr } = await supabase
    .from('interview_answers')
    .delete()
    .eq('user_id', userId)
    .eq('interview_id', interviewId)
    .eq('question_key', answer.questionId)

  if (delErr) {
    return { error: delErr.message }
  }

  const { error: insErr } = await supabase.from('interview_answers').insert({
    interview_id: interviewId,
    user_id: userId,
    question_key: answer.questionId,
    prompt: answer.prompt,
    user_answer: answer.userAnswer,
    score: answer.score,
    feedback: answer.feedback,
    strengths: answer.strengths,
    weaknesses: answer.weaknesses,
    ideal_answer: answer.idealAnswer,
    tips: answer.tips,
  })

  if (insErr) {
    return { error: insErr.message }
  }

  const { error: updErr } = await supabase
    .from('interviews')
    .update({
      overall_score: summary.overallScore,
      question_count: Math.max(1, summary.questionCount),
      duration_label: summary.durationLabel,
    })
    .eq('id', interviewId)
    .eq('user_id', userId)

  return { error: updErr ? updErr.message : null }
}

export async function updateSupabaseInterviewSummary(
  userId: string,
  interviewId: string,
  summary: { overallScore: number; questionCount: number; durationLabel: string },
): Promise<{ error: string | null }> {
  if (!supabase) return { error: null }
  const { error } = await supabase
    .from('interviews')
    .update({
      overall_score: summary.overallScore,
      question_count: Math.max(1, summary.questionCount),
      duration_label: summary.durationLabel,
    })
    .eq('id', interviewId)
    .eq('user_id', userId)
  return { error: error ? error.message : null }
}

export async function fetchSupabaseCertificates(userId: string): Promise<DemoCertificate[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('certificates')
    .select('id, certificate_code, track_id, track_name, student_name, score_percent, issued_at')
    .eq('user_id', userId)
    .order('issued_at', { ascending: false })

  if (error || !data) return []
  return data.map((row) => ({
    id: row.id,
    certificateCode: row.certificate_code,
    trackId: row.track_id,
    trackName: row.track_name,
    scorePercent: row.score_percent,
    issuedAt: new Date(row.issued_at).toLocaleDateString(),
    recipientName: row.student_name,
  }))
}

export async function fetchSupabaseAssessmentResults(
  userId: string,
): Promise<AssessmentHistoryRecord[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('assessment_results')
    .select(
      'id, track_id, track_name, category, score_percent, correct_count, total_questions, passed, created_at',
    )
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) {
    throw new Error(error.message)
  }
  return (data ?? []).map((row) => ({
    id: row.id,
    trackId: row.track_id,
    trackName: row.track_name,
    category: row.category,
    scorePercent: row.score_percent,
    correctCount: row.correct_count,
    totalQuestions: row.total_questions,
    passed: row.passed,
    completedAt: row.created_at,
    dateLabel: new Date(row.created_at).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
  }))
}

export async function saveSupabaseAssessmentResult(
  userId: string,
  params: {
    trackId: string
    trackName: string
    category: string
    scorePercent: number
    correctCount: number
    totalQuestions: number
    passingPercent?: number
  },
): Promise<{ assessmentResultId: string | null; error: string | null }> {
  if (!supabase) return { assessmentResultId: null, error: null }
  const passed = params.scorePercent >= (params.passingPercent ?? 75)

  const { data: resultRow, error: resErr } = await supabase
    .from('assessment_results')
    .insert({
      user_id: userId,
      track_id: params.trackId,
      track_name: params.trackName,
      category: params.category,
      score_percent: params.scorePercent,
      correct_count: params.correctCount,
      total_questions: params.totalQuestions,
      passed,
    })
    .select('id')
    .single()

  return {
    assessmentResultId: resultRow?.id ?? null,
    error: resErr ? resErr.message : null,
  }
}

export async function issueSupabaseCertificate(
  userId: string,
  params: {
    assessmentResultId?: string | null
    trackId: string
    trackName: string
    studentName: string
    scorePercent: number
    certificateCode: string
  },
): Promise<{ error: string | null }> {
  if (!supabase) return { error: null }
  if (params.scorePercent < 75) {
    return { error: 'Score of 75% or higher is required to issue a certificate.' }
  }

  const { error: certErr } = await supabase.from('certificates').upsert(
    {
      user_id: userId,
      assessment_result_id: params.assessmentResultId ?? null,
      certificate_code: params.certificateCode,
      track_id: params.trackId,
      track_name: params.trackName,
      student_name: params.studentName,
      score_percent: params.scorePercent,
    },
    { onConflict: 'user_id,track_id' },
  )
  return { error: certErr ? certErr.message : null }
}

export async function fetchSupabaseContests(userId?: string): Promise<{
  contests: ContestItem[]
  registeredIds: string[]
}> {
  if (!supabase) return { contests: [], registeredIds: [] }
  const { data: rows } = await supabase
    .from('contests')
    .select('id, title, category, difficulty, status, schedule_label, duration_label, instructions, rules, sample_problems, created_by')
    .order('created_at', { ascending: false })

  let registeredIds: string[] = []
  if (userId) {
    const { data: regs } = await supabase
      .from('contest_registrations')
      .select('contest_id')
      .eq('user_id', userId)
    registeredIds = (regs ?? []).map((r) => r.contest_id)
  }

  const contests: ContestItem[] = (rows ?? []).map((r) => ({
    id: r.id,
    title: r.title,
    category: r.category,
    difficulty: r.difficulty as DifficultyLevel,
    status: r.status as 'upcoming' | 'archived',
    scheduleLabel: r.schedule_label,
    durationLabel: r.duration_label,
    participantsLabel: 'Registered via Supabase',
    accent: r.status === 'upcoming' ? 'orange' : 'green',
    instructions: r.instructions ?? [],
    rules: r.rules ?? [],
    sampleProblems: Array.isArray(r.sample_problems) ? r.sample_problems : [],
    isCustom: r.created_by === userId,
  }))

  return { contests, registeredIds }
}

export async function createSupabaseContest(
  userId: string,
  contest: ContestItem,
): Promise<{ id: string | null; error: string | null }> {
  if (!supabase) return { id: null, error: null }
  const { data, error } = await supabase
    .from('contests')
    .insert({
      created_by: userId,
      title: contest.title,
      category: contest.category,
      difficulty: contest.difficulty,
      status: contest.status,
      schedule_label: contest.scheduleLabel,
      duration_label: contest.durationLabel,
      instructions: contest.instructions,
      rules: contest.rules,
      sample_problems: contest.sampleProblems,
      is_public: true,
    })
    .select('id')
    .single()

  return { id: data?.id ?? null, error: error ? error.message : null }
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i

function isMissingRelationError(message: string): boolean {
  const lower = message.toLowerCase()
  return (
    lower.includes('does not exist') ||
    lower.includes('could not find the table') ||
    lower.includes('schema cache') ||
    lower.includes('could not find the function')
  )
}

export async function toggleSupabaseContestRegistration(
  userId: string,
  contestId: string,
  currentlyRegistered: boolean,
): Promise<{ error: string | null }> {
  if (!supabase || !UUID_REGEX.test(contestId)) return { error: null }
  if (currentlyRegistered) {
    const { error } = await supabase
      .from('contest_registrations')
      .delete()
      .eq('user_id', userId)
      .eq('contest_id', contestId)
    return { error: error ? error.message : null }
  }
  const { error } = await supabase
    .from('contest_registrations')
    .insert({ user_id: userId, contest_id: contestId })
  return { error: error ? error.message : null }
}

export async function fetchSupabaseContestSubmissions(
  userId: string,
): Promise<ContestSubmissionRecord[]> {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('contest_submissions')
    .select(
      'id, contest_key, contest_title, category, difficulty, total_questions, solved_count, score_percent, points_earned, duration_seconds, answers, submitted_at',
    )
    .eq('user_id', userId)
    .order('submitted_at', { ascending: false })

  if (error) {
    if (isMissingRelationError(error.message)) {
      console.warn('[Supabase] contest_submissions table unavailable:', error.message)
      return []
    }
    throw new Error(error.message)
  }

  return (data ?? []).map((row) => ({
    id: row.id,
    contestKey: row.contest_key,
    contestTitle: row.contest_title,
    category: row.category,
    difficulty: row.difficulty as DifficultyLevel,
    totalQuestions: row.total_questions,
    solvedCount: row.solved_count,
    scorePercent: row.score_percent,
    pointsEarned: row.points_earned,
    durationSeconds: row.duration_seconds,
    submittedAt: row.submitted_at,
    dateLabel: new Date(row.submitted_at).toLocaleString([], {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }),
    answers: Array.isArray(row.answers) ? (row.answers as ContestProblemSubmission[]) : [],
  }))
}

export async function saveSupabaseContestSubmission(
  userId: string,
  record: Omit<ContestSubmissionRecord, 'id'>,
): Promise<{ id: string | null; error: string | null }> {
  if (!supabase) return { id: null, error: null }
  const { data, error } = await supabase
    .from('contest_submissions')
    .insert({
      user_id: userId,
      contest_key: record.contestKey,
      contest_title: record.contestTitle,
      category: record.category,
      difficulty: record.difficulty,
      total_questions: record.totalQuestions,
      solved_count: record.solvedCount,
      score_percent: record.scorePercent,
      points_earned: record.pointsEarned,
      duration_seconds: record.durationSeconds,
      answers: record.answers,
    })
    .select('id')
    .single()

  if (error) {
    if (isMissingRelationError(error.message)) {
      console.warn('[Supabase] contest_submissions table missing; stored locally only:', error.message)
      return { id: null, error: null }
    }
    return { id: null, error: error.message }
  }
  return { id: data?.id ?? null, error: null }
}

export interface SupabaseLearningPlanProgress {
  enrolledPlanIds: string[]
  completedKitTopics: string[]
  completedGuideTopics: string[]
}

export async function fetchSupabaseLearningPlanProgress(
  userId: string,
): Promise<SupabaseLearningPlanProgress | null> {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('learning_plan_progress')
    .select('enrolled_plan_ids, completed_kit_topics, completed_guide_topics')
    .eq('user_id', userId)
    .maybeSingle()

  if (error) {
    if (isMissingRelationError(error.message)) {
      console.warn('[Supabase] learning_plan_progress unavailable:', error.message)
      return null
    }
    throw new Error(error.message)
  }
  if (!data) return null
  return {
    enrolledPlanIds: Array.isArray(data.enrolled_plan_ids) ? data.enrolled_plan_ids : [],
    completedKitTopics: Array.isArray(data.completed_kit_topics) ? data.completed_kit_topics : [],
    completedGuideTopics: Array.isArray(data.completed_guide_topics) ? data.completed_guide_topics : [],
  }
}

export async function upsertSupabaseLearningPlanProgress(
  userId: string,
  progress: SupabaseLearningPlanProgress,
): Promise<{ error: string | null }> {
  if (!supabase) return { error: null }
  const { error } = await supabase.from('learning_plan_progress').upsert(
    {
      user_id: userId,
      enrolled_plan_ids: progress.enrolledPlanIds,
      completed_kit_topics: progress.completedKitTopics,
      completed_guide_topics: progress.completedGuideTopics,
    },
    { onConflict: 'user_id' },
  )
  if (error && isMissingRelationError(error.message)) {
    return { error: null }
  }
  return { error: error ? error.message : null }
}

interface LeaderboardRpcRow {
  user_id: string
  display_name: string
  primary_track: string
  total_points: number
  solved_count: number
  contests_completed: number
  interviews_completed: number
  assessments_passed: number
  accuracy_percent: number
}

export async function fetchSupabaseLeaderboard(currentUserId: string | null): Promise<{
  rows: PlatformLeaderboardRow[]
  rpcAvailable: boolean
  error: string | null
}> {
  if (!supabase) {
    return { rows: [], rpcAvailable: false, error: null }
  }
  const { data, error } = await supabase.rpc('get_platform_leaderboard')
  if (error) {
    if (isMissingRelationError(error.message)) {
      return { rows: [], rpcAvailable: false, error: null }
    }
    return { rows: [], rpcAvailable: false, error: error.message }
  }

  const rawRows = (Array.isArray(data) ? data : []) as LeaderboardRpcRow[]
  const rows: PlatformLeaderboardRow[] = rawRows.map((row) => {
    const { level } = computeSkillTierFromMetrics({
      problemsSolved: row.solved_count,
      advancedSolved: 0,
      intermediateSolved: Math.floor(row.solved_count / 2),
      contestsCompleted: row.contests_completed,
      passedAssessmentsCount: row.assessments_passed,
      weightedAccuracy: row.accuracy_percent,
    })
    return {
      userId: row.user_id,
      displayName: row.display_name || 'Candidate',
      primaryTrack: row.primary_track || 'General Engineering',
      totalPoints: row.total_points,
      solvedCount: row.solved_count,
      contestsCompleted: row.contests_completed,
      interviewsCompleted: row.interviews_completed,
      assessmentsPassed: row.assessments_passed,
      accuracyPercent: row.accuracy_percent > 0 ? row.accuracy_percent : null,
      skillLevel: level,
      isYou: Boolean(currentUserId && row.user_id === currentUserId),
    }
  })

  return { rows, rpcAvailable: true, error: null }
}
