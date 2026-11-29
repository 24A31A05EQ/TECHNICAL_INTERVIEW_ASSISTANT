export type LearningPathId =
  | 'java-spring'
  | 'react-js'
  | 'dsa'
  | 'sql-postgres'
  | 'system-design'

export type PracticeDifficulty = 'Beginner' | 'Intermediate' | 'Advanced'

export type PracticeQuestionKind =
  | 'Conceptual'
  | 'Interview'
  | 'Scenario'
  | 'Coding'
  | 'SQL Query'
  | 'System Design'

export interface LearningPathMeta {
  id: LearningPathId
  title: string
  shortTitle: string
  accent: 'green' | 'blue' | 'orange'
  description: string
  targetRoles: string
}

export interface LearningTable {
  caption?: string
  headers: string[]
  rows: string[][]
}

export interface LearningSubtopic {
  title: string
  explanation: string
  codeTitle?: string
  code?: string
  codeLanguage?: string
  table?: LearningTable
  diagram?: string
}

export interface ChapterPracticeQuestion {
  id: string
  difficulty: PracticeDifficulty
  kind: PracticeQuestionKind
  question: string
  answer: string
  explanation: string
  solutionCode?: string
  solutionLanguage?: string
}

export interface LearningChapter {
  id: string
  pathId: LearningPathId
  category: string
  accent: 'green' | 'blue' | 'orange'
  order: number
  title: string
  summary: string
  introduction: string
  subtopics: LearningSubtopic[]
  realWorldApplications: string[]
  keyTakeaways: string[]
  commonMistakes: string[]
  interviewRelevance: string[]
  practiceQuestions: ChapterPracticeQuestion[]
}

export const LEARNING_PATHS: LearningPathMeta[] = [
  {
    id: 'java-spring',
    title: 'Java & Spring Boot',
    shortTitle: 'Java & Spring Boot',
    accent: 'orange',
    description:
      'Complete backend engineering track from Java core syntax, OOP, collections, and JVM internals to Spring DI, Boot, JPA/Hibernate, and Security.',
    targetRoles: 'Backend Engineer · Java Developer · Full-Stack Engineer',
  },
  {
    id: 'react-js',
    title: 'React & JavaScript',
    shortTitle: 'React & JavaScript',
    accent: 'blue',
    description:
      'Modern browser and UI engineering from JS execution, closures, async event loops, and DOM fundamentals to React hooks, routing, APIs, and performance.',
    targetRoles: 'Frontend Engineer · React Developer · Full-Stack Engineer',
  },
  {
    id: 'dsa',
    title: 'Data Structures & Algorithms',
    shortTitle: 'DSA',
    accent: 'green',
    description:
      'Problem-solving patterns for coding interviews from Big-O complexity and linear structures through trees, heaps, graphs, backtracking, and dynamic programming.',
    targetRoles: 'SDE · Technical Coding Rounds · Competitive Programming',
  },
  {
    id: 'sql-postgres',
    title: 'SQL & PostgreSQL',
    shortTitle: 'SQL & PostgreSQL',
    accent: 'blue',
    description:
      'Relational data modeling and query mastery covering filtering, aggregation, joins, normalization, B-tree indexes, ACID transactions, window functions, and PostgreSQL features.',
    targetRoles: 'Backend Engineer · Data Engineer · Full-Stack Engineer',
  },
  {
    id: 'system-design',
    title: 'System Design',
    shortTitle: 'System Design',
    accent: 'green',
    description:
      'Scalable architecture blueprints covering requirements estimation, load balancing, caching, SQL vs NoSQL, API/auth design, fault tolerance, and production case studies.',
    targetRoles: 'Software Engineer II+ · Senior SDE · Systems Architect',
  },
]

function countWords(text: string): number {
  const trimmed = text.trim()
  if (!trimmed) return 0
  return trimmed.split(/\s+/).length
}

/**
 * Estimates chapter reading + study duration from actual prose, code examples,
 * tables, and practice exercises rather than using a fixed constant.
 */
export function estimateChapterReadMinutes(chapter: LearningChapter): number {
  let words = countWords(chapter.summary) + countWords(chapter.introduction)
  let codeLines = 0

  for (const sub of chapter.subtopics) {
    words += countWords(sub.title) + countWords(sub.explanation)
    if (sub.code) {
      codeLines += sub.code.split('\n').length
    }
    if (sub.table) {
      words += sub.table.headers.reduce((s, h) => s + countWords(h), 0)
      for (const row of sub.table.rows) {
        words += row.reduce((s, cell) => s + countWords(cell), 0)
      }
    }
    if (sub.diagram) {
      codeLines += sub.diagram.split('\n').length * 0.5
    }
  }

  for (const list of [
    chapter.realWorldApplications,
    chapter.keyTakeaways,
    chapter.commonMistakes,
    chapter.interviewRelevance,
  ]) {
    for (const item of list) {
      words += countWords(item)
    }
  }

  for (const pq of chapter.practiceQuestions) {
    words += countWords(pq.question) + countWords(pq.answer) + countWords(pq.explanation)
    if (pq.solutionCode) {
      codeLines += pq.solutionCode.split('\n').length
    }
  }

  // ~180 wpm technical prose + ~10 seconds per 6 code lines + practice review time
  const minutes = Math.round(words / 180 + codeLines / 30 + chapter.practiceQuestions.length * 0.8)
  return Math.max(4, minutes)
}
