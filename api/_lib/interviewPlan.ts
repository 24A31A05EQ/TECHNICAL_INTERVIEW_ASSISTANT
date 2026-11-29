export type QuestionFormatType =
  | 'mcq'
  | 'descriptive'
  | 'coding'
  | 'matching'
  | 'scenario'
  | 'debugging'
  | 'sql'

export interface QuestionSlotSpec {
  slotNumber: number // 1-based global question index across entire session
  totalCount: number
  questionType: QuestionFormatType
  questionDifficulty: string
}

const PROGRESSIVE_TIERS: Record<'Beginner' | 'Intermediate' | 'Advanced', [string, string, string]> = {
  Beginner: [
    'Very Easy · Foundational',
    'Easy · Core Understanding',
    'Upper-Easy · Applied Basics',
  ],
  Intermediate: [
    'Lower-Medium · Foundational',
    'Medium · Practical Application',
    'Upper-Medium · Deep Reasoning',
  ],
  Advanced: [
    'Medium-Hard · Introductory',
    'Hard · Deep Architecture',
    'Advanced · Expert Mastery',
  ],
}

const PROGRAMMING_TYPES: QuestionFormatType[] = [
  'mcq',
  'descriptive',
  'coding',
  'matching',
  'debugging',
  'scenario',
]

const DSA_TYPES: QuestionFormatType[] = [
  'mcq',
  'coding',
  'descriptive',
  'matching',
  'scenario',
  'debugging',
]

const SQL_TYPES: QuestionFormatType[] = [
  'mcq',
  'sql',
  'matching',
  'descriptive',
  'debugging',
  'scenario',
]

const ARCHITECTURE_TYPES: QuestionFormatType[] = [
  'mcq',
  'descriptive',
  'matching',
  'scenario',
]

export function getAllowedFormatsForCategory(category: string): QuestionFormatType[] {
  const lower = category.trim().toLowerCase()
  if (lower === 'sql' || lower === 'dbms') {
    return SQL_TYPES
  }
  if (lower === 'dsa') {
    return DSA_TYPES
  }
  if (
    lower === 'java' ||
    lower === 'python' ||
    lower === 'c++' ||
    lower === 'cpp' ||
    lower === 'react' ||
    lower === 'javascript' ||
    lower === 'spring boot'
  ) {
    return PROGRAMMING_TYPES
  }
  return ARCHITECTURE_TYPES
}

export function getProgressiveDifficultyLabel(
  overallDifficulty: 'Beginner' | 'Intermediate' | 'Advanced',
  zeroBasedIndex: number,
  totalCount: number,
): string {
  const [early, middle, late] = PROGRESSIVE_TIERS[overallDifficulty]
  if (totalCount <= 1) return middle
  if (totalCount === 2) return zeroBasedIndex === 0 ? early : late

  const ratio = zeroBasedIndex / Math.max(1, totalCount - 1)
  if (ratio < 0.34) return early
  if (ratio < 0.67) return middle
  return late
}

export function buildQuestionBlueprint(params: {
  category: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  startIndex: number
  batchCount: number
  totalCount: number
}): QuestionSlotSpec[] {
  const allowed = getAllowedFormatsForCategory(params.category)
  const slots: QuestionSlotSpec[] = []

  for (let i = 0; i < params.batchCount; i++) {
    const globalIdx = params.startIndex + i
    const questionType = allowed[globalIdx % allowed.length]
    const questionDifficulty = getProgressiveDifficultyLabel(
      params.difficulty,
      globalIdx,
      params.totalCount,
    )
    slots.push({
      slotNumber: globalIdx + 1,
      totalCount: params.totalCount,
      questionType,
      questionDifficulty,
    })
  }

  return slots
}

export function normalizePromptFingerprint(prompt: string): string {
  return prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140)
}

const STOP_WORDS = new Set([
  'the',
  'and',
  'for',
  'that',
  'this',
  'with',
  'from',
  'what',
  'when',
  'where',
  'which',
  'how',
  'why',
  'your',
  'into',
  'using',
])

export function isNearDuplicatePrompt(candidate: string, existing: string[]): boolean {
  const fp = normalizePromptFingerprint(candidate)
  if (!fp) return true
  const candWords = new Set(fp.split(' ').filter((w) => w.length > 2 && !STOP_WORDS.has(w)))

  for (const prev of existing) {
    const prevFp = normalizePromptFingerprint(prev)
    if (!prevFp) continue
    if (fp === prevFp || fp.includes(prevFp) || prevFp.includes(fp)) {
      return true
    }
    if (candWords.size >= 6) {
      const prevWords = new Set(prevFp.split(' ').filter((w) => w.length > 2 && !STOP_WORDS.has(w)))
      let overlap = 0
      for (const w of candWords) {
        if (prevWords.has(w)) overlap++
      }
      const jaccard = overlap / Math.max(1, candWords.size + prevWords.size - overlap)
      if (jaccard >= 0.86) return true
    }
  }
  return false
}
