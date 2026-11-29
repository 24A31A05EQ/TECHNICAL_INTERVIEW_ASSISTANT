import type {
  AiAnswerEvaluation,
  CertExamQuestion,
  CertQuestionFormat,
  QuestionFormatType,
} from './aiClient'
import type { CertExamLength } from '../data/certificationCatalog'

export interface CertAnswerValue {
  selectedOptionIndex?: number
  selectedOptionIndices?: number[]
  matchedPairs?: Record<string, string>
  textAnswer?: string
}

export interface CertQuestionGrade {
  questionId: string
  domain: string
  questionType: CertQuestionFormat
  scorePercent: number
  isCorrect: boolean
  answered: boolean
  userSummary: string
  correctSummary: string
  feedback: string
  strengths?: string[]
  weaknesses?: string[]
}

export interface CertDomainBreakdownItem {
  domain: string
  total: number
  answeredCount: number
  averageScorePercent: number
  correctCount: number
  status: 'Strong' | 'Needs Review'
}

export interface CertExamEvaluationResult {
  trackId: string
  trackName: string
  category: string
  passingPercent: number
  scorePercent: number
  correctCount: number
  totalQuestions: number
  passed: boolean
  completedAt: string
  durationUsedSeconds: number
  domainBreakdown: CertDomainBreakdownItem[]
  strengths: string[]
  improvements: string[]
  questionGrades: CertQuestionGrade[]
}

export const CERT_FORMAT_LABELS: Record<CertQuestionFormat, string> = {
  mcq: 'Multiple Choice',
  multi_select: 'Multi-Select',
  descriptive: 'Descriptive',
  programming: 'Programming',
  matching: 'Matching',
  scenario: 'Scenario',
  sql: 'SQL Query',
  troubleshooting: 'Troubleshooting',
}

export function validateGeneratedExamCount(requested: CertExamLength, actual: number): void {
  if (requested !== 10 && requested !== 12 && requested !== 15) {
    throw new Error(`Invalid exam question count: ${requested}. Choose 10, 12, or 15 questions.`)
  }
  if (actual !== requested) {
    throw new Error(
      `Generated mock exam returned ${actual} of ${requested} required questions. Please retry before starting the exam.`,
    )
  }
}

export function formatExamTimer(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds))
  const m = Math.floor(safe / 60)
  const s = safe % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

export function hasDeterministicOptions(question: CertExamQuestion): boolean {
  if (question.questionType === 'mcq') {
    return Array.isArray(question.options) && question.options.length > 0
  }
  if (question.questionType === 'multi_select') {
    return Array.isArray(question.options) && question.options.length > 0
  }
  if (question.questionType === 'matching') {
    return Array.isArray(question.matchingPairs) && question.matchingPairs.length > 0
  }
  if (question.questionType === 'scenario' || question.questionType === 'troubleshooting') {
    return (
      Array.isArray(question.options) &&
      question.options.length >= 2 &&
      typeof question.correctOptionIndex === 'number'
    )
  }
  return false
}

export function isCertQuestionAnswered(
  question: CertExamQuestion,
  answer?: CertAnswerValue,
): boolean {
  if (!answer) return false
  if (question.questionType === 'multi_select') {
    return Array.isArray(answer.selectedOptionIndices) && answer.selectedOptionIndices.length > 0
  }
  if (question.questionType === 'matching') {
    const pairs = question.matchingPairs ?? []
    if (pairs.length === 0) return false
    const matched = answer.matchedPairs ?? {}
    return pairs.every((pair) => typeof matched[pair.prompt] === 'string' && matched[pair.prompt].length > 0)
  }
  if (hasDeterministicOptions(question)) {
    return typeof answer.selectedOptionIndex === 'number' && answer.selectedOptionIndex >= 0
  }
  return typeof answer.textAnswer === 'string' && answer.textAnswer.trim().length > 0
}

export function mapCertFormatToAiEvalType(format: CertQuestionFormat): QuestionFormatType {
  if (format === 'programming') return 'coding'
  if (format === 'multi_select') return 'mcq'
  if (format === 'troubleshooting') return 'debugging'
  if (
    format === 'mcq' ||
    format === 'descriptive' ||
    format === 'matching' ||
    format === 'scenario' ||
    format === 'sql'
  ) {
    return format
  }
  return 'descriptive'
}

export function gradeDeterministicCertQuestion(
  question: CertExamQuestion,
  answer?: CertAnswerValue,
): CertQuestionGrade {
  const answered = isCertQuestionAnswered(question, answer)

  if (question.questionType === 'multi_select') {
    const options = question.options ?? []
    const expectedSet = new Set(
      (question.correctOptionIndices ?? []).filter((idx) => idx >= 0 && idx < options.length),
    )
    const selected = Array.from(
      new Set((answer?.selectedOptionIndices ?? []).filter((idx) => idx >= 0 && idx < options.length)),
    ).sort((a, b) => a - b)

    const userSummary =
      selected.length > 0 ? selected.map((idx) => options[idx]).join(' · ') : 'No options selected'
    const correctSummary =
      expectedSet.size > 0
        ? Array.from(expectedSet)
            .sort((a, b) => a - b)
            .map((idx) => options[idx])
            .join(' · ')
        : question.idealAnswer || 'Correct multi-select options'

    if (!answered || expectedSet.size === 0) {
      return {
        questionId: question.id,
        domain: question.domain,
        questionType: question.questionType,
        scorePercent: 0,
        isCorrect: false,
        answered,
        userSummary,
        correctSummary,
        feedback: answered
          ? 'Selection did not match expected criteria.'
          : 'No option was selected for this multi-select item.',
      }
    }

    let truePositives = 0
    let falsePositives = 0
    for (const idx of selected) {
      if (expectedSet.has(idx)) truePositives += 1
      else falsePositives += 1
    }

    const rawRatio = Math.max(0, (truePositives - falsePositives) / expectedSet.size)
    const scorePercent = Math.round(rawRatio * 100)
    const isExactMatch =
      truePositives === expectedSet.size && falsePositives === 0 && selected.length === expectedSet.size

    return {
      questionId: question.id,
      domain: question.domain,
      questionType: question.questionType,
      scorePercent,
      isCorrect: isExactMatch || scorePercent >= 70,
      answered: true,
      userSummary,
      correctSummary,
      feedback: isExactMatch
        ? 'All required options selected accurately.'
        : scorePercent > 0
          ? `Partially correct: selected ${truePositives} of ${expectedSet.size} required options with ${falsePositives} extra selection(s).`
          : 'Selected options do not match the required set.',
    }
  }

  if (question.questionType === 'matching') {
    const pairs = question.matchingPairs ?? []
    const matched = answer?.matchedPairs ?? {}
    const userPairs = pairs.map((pair) => `${pair.prompt} -> ${matched[pair.prompt] || 'Unmatched'}`)
    const correctPairs = pairs.map((pair) => `${pair.prompt} -> ${pair.match}`)

    if (pairs.length === 0) {
      return {
        questionId: question.id,
        domain: question.domain,
        questionType: question.questionType,
        scorePercent: 0,
        isCorrect: false,
        answered: false,
        userSummary: 'No pairs configured',
        correctSummary: question.idealAnswer || 'No reference pairs',
        feedback: 'No matching pairs were provided.',
      }
    }

    const correctCount = pairs.filter((pair) => matched[pair.prompt] === pair.match).length
    const scorePercent = Math.round((correctCount / pairs.length) * 100)

    return {
      questionId: question.id,
      domain: question.domain,
      questionType: question.questionType,
      scorePercent,
      isCorrect: scorePercent >= 70,
      answered,
      userSummary: userPairs.join(' | '),
      correctSummary: correctPairs.join(' | '),
      feedback:
        correctCount === pairs.length
          ? `Matched all ${pairs.length} pairs correctly.`
          : `Matched ${correctCount} of ${pairs.length} pairs correctly.`,
    }
  }

  // Single-choice (mcq or option-based scenario/troubleshooting)
  const options = question.options ?? []
  const expectedIndex =
    typeof question.correctOptionIndex === 'number' &&
    question.correctOptionIndex >= 0 &&
    question.correctOptionIndex < options.length
      ? question.correctOptionIndex
      : 0
  const selectedIndex =
    typeof answer?.selectedOptionIndex === 'number' &&
    answer.selectedOptionIndex >= 0 &&
    answer.selectedOptionIndex < options.length
      ? answer.selectedOptionIndex
      : -1

  const isExact = selectedIndex === expectedIndex && selectedIndex >= 0
  const userSummary =
    selectedIndex >= 0 ? options[selectedIndex] : 'No option selected'
  const correctSummary =
    options[expectedIndex] || question.idealAnswer || 'Verified reference answer'

  return {
    questionId: question.id,
    domain: question.domain,
    questionType: question.questionType,
    scorePercent: isExact ? 100 : 0,
    isCorrect: isExact,
    answered,
    userSummary,
    correctSummary,
    feedback: isExact
      ? 'Correct option selected.'
      : answered
        ? `Selected option differs from the expected choice (${correctSummary}).`
        : 'Question left unanswered.',
  }
}

export function buildOpenEndedGrade(
  question: CertExamQuestion,
  answer: CertAnswerValue | undefined,
  aiEval: AiAnswerEvaluation | null,
): CertQuestionGrade {
  const rawText = (answer?.textAnswer ?? '').trim()
  if (!rawText) {
    return {
      questionId: question.id,
      domain: question.domain,
      questionType: question.questionType,
      scorePercent: 0,
      isCorrect: false,
      answered: false,
      userSummary: 'No response submitted',
      correctSummary: question.idealAnswer || question.explanation,
      feedback: 'No answer was written before exam submission.',
    }
  }

  if (!aiEval) {
    return {
      questionId: question.id,
      domain: question.domain,
      questionType: question.questionType,
      scorePercent: 0,
      isCorrect: false,
      answered: true,
      userSummary: rawText,
      correctSummary: question.idealAnswer || question.explanation,
      feedback: 'AI rubric grading was unavailable for this item during submission.',
    }
  }

  const scorePercent = Math.max(0, Math.min(100, Math.round(aiEval.score)))
  return {
    questionId: question.id,
    domain: question.domain,
    questionType: question.questionType,
    scorePercent,
    isCorrect: scorePercent >= 70,
    answered: true,
    userSummary: rawText,
    correctSummary: aiEval.idealAnswer || question.idealAnswer || question.explanation,
    feedback: aiEval.feedback,
    strengths: aiEval.strengths,
    weaknesses: aiEval.weaknesses,
  }
}

export function summarizeCertExamResults(params: {
  trackId: string
  trackName: string
  category: string
  passingPercent: number
  durationUsedSeconds: number
  questions: CertExamQuestion[]
  grades: CertQuestionGrade[]
}): CertExamEvaluationResult {
  const { trackId, trackName, category, passingPercent, durationUsedSeconds, questions, grades } =
    params
  const totalQuestions = Math.max(1, questions.length)
  const totalScore = grades.reduce((sum, g) => sum + g.scorePercent, 0)
  const scorePercent = Math.round(totalScore / totalQuestions)
  const correctCount = grades.filter((g) => g.isCorrect).length
  const passed = scorePercent >= passingPercent

  const byDomain = new Map<string, CertQuestionGrade[]>()
  for (const question of questions) {
    const grade = grades.find((g) => g.questionId === question.id)
    if (!grade) continue
    const list = byDomain.get(question.domain) ?? []
    list.push(grade)
    byDomain.set(question.domain, list)
  }

  const domainBreakdown: CertDomainBreakdownItem[] = Array.from(byDomain.entries()).map(
    ([domain, items]) => {
      const avg = Math.round(items.reduce((sum, item) => sum + item.scorePercent, 0) / items.length)
      return {
        domain,
        total: items.length,
        answeredCount: items.filter((item) => item.answered).length,
        averageScorePercent: avg,
        correctCount: items.filter((item) => item.isCorrect).length,
        status: avg >= 75 ? 'Strong' : 'Needs Review',
      }
    },
  )

  const strengths = domainBreakdown
    .filter((d) => d.averageScorePercent >= 75)
    .sort((a, b) => b.averageScorePercent - a.averageScorePercent)
    .map((d) => `${d.domain} (${d.averageScorePercent}%)`)

  const improvements = domainBreakdown
    .filter((d) => d.averageScorePercent < 75)
    .sort((a, b) => a.averageScorePercent - b.averageScorePercent)
    .map((d) => `${d.domain} (${d.averageScorePercent}%)`)

  return {
    trackId,
    trackName,
    category,
    passingPercent,
    scorePercent,
    correctCount,
    totalQuestions,
    passed,
    completedAt: new Date().toISOString(),
    durationUsedSeconds: Math.max(0, Math.round(durationUsedSeconds)),
    domainBreakdown,
    strengths,
    improvements,
    questionGrades: grades,
  }
}
