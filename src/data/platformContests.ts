import { getQuestionsForTrack } from './mockContent'
import type { PracticeQuestionItem } from './mockContent'
import type { ContestItem } from './mockAssessments'
import type { DifficultyLevel } from './navigation'

export type ContestWindowStatus = 'live' | 'upcoming' | 'archived'

export interface ContestProblemItem {
  id: string
  title: string
  category: string
  difficulty: DifficultyLevel
  prompt: string
  keyPoints: string[]
  idealAnswer: string
  tips: string[]
  maxPoints: number
}

export interface PlatformContest {
  id: string
  title: string
  category: string
  difficulty: DifficultyLevel
  status: ContestWindowStatus
  startsAtLabel: string
  endsAtLabel: string
  durationMinutes: number
  durationLabel: string
  accent: 'green' | 'blue' | 'orange'
  instructions: string[]
  rules: string[]
  problems: ContestProblemItem[]
  isCustom?: boolean
}

export interface ContestProblemSubmission {
  problemId: string
  problemTitle: string
  difficulty: DifficultyLevel
  userAnswer: string
  score: number
  passed: boolean
  feedback: string
  strengths: string[]
  weaknesses: string[]
  idealAnswer: string
  evaluationSource: 'ai' | 'rubric'
}

export interface ContestSubmissionRecord {
  id: string
  contestKey: string
  contestTitle: string
  category: string
  difficulty: DifficultyLevel
  totalQuestions: number
  solvedCount: number
  scorePercent: number
  pointsEarned: number
  durationSeconds: number
  submittedAt: string
  dateLabel: string
  answers: ContestProblemSubmission[]
}

const MAX_POINTS_BY_DIFFICULTY: Record<DifficultyLevel, number> = {
  Beginner: 100,
  Intermediate: 150,
  Advanced: 220,
}

function fromBank(
  category: string,
  difficulty: DifficultyLevel,
  indexInSet: number,
  customTitle: string,
): ContestProblemItem {
  const bank = getQuestionsForTrack(category, difficulty)
  const picked: PracticeQuestionItem = bank[indexInSet % bank.length]
  return {
    id: `${category.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${difficulty.toLowerCase()}-${indexInSet}-${picked.id}`,
    title: customTitle,
    category,
    difficulty,
    prompt: picked.prompt,
    keyPoints: picked.keyPoints,
    idealAnswer: picked.idealAnswer,
    tips: picked.tips,
    maxPoints: MAX_POINTS_BY_DIFFICULTY[difficulty],
  }
}

export const PLATFORM_HOSTED_CONTESTS: PlatformContest[] = [
  {
    id: 'platform-dsa-weekly',
    title: 'Algorithms & Data Structures Sprint',
    category: 'DSA',
    difficulty: 'Intermediate',
    status: 'live',
    startsAtLabel: 'Open Now · Rolling Round',
    endsAtLabel: 'Self-paced 45-min timed window',
    durationMinutes: 45,
    durationLabel: '45 mins',
    accent: 'orange',
    instructions: [
      'Solve 4 DSA & algorithmic design prompts spanning pointer techniques, shortest paths, and dynamic programming.',
      'Explain your algorithm, edge cases, and Big-O time/space complexity clearly.',
      'Scoring >= 60% per problem counts as solved toward your contest points and Skill Level.',
    ],
    rules: [
      'Timer begins when you enter the live contest workspace.',
      'Each problem is weighted by difficulty (100 / 150 / 220 max points).',
      'Results persist to your account upon submission and update leaderboard standings.',
    ],
    problems: [
      fromBank('DSA', 'Beginner', 0, 'Problem 1 · Linked List Cycle Detection (O(1) Space)'),
      fromBank('DSA', 'Intermediate', 0, 'Problem 2 · LRU Cache Design (O(1) Lookup & Eviction)'),
      fromBank('DSA', 'Intermediate', 1, 'Problem 3 · Shortest Path & Cache Edge Cases'),
      fromBank('DSA', 'Advanced', 0, 'Problem 4 · Large-Scale Optimization & Constraints'),
    ],
  },
  {
    id: 'platform-sql-sprint',
    title: 'SQL & Relational Query Arena',
    category: 'SQL',
    difficulty: 'Intermediate',
    status: 'live',
    startsAtLabel: 'Open Now · Rolling Round',
    endsAtLabel: 'Self-paced 35-min timed window',
    durationMinutes: 35,
    durationLabel: '35 mins',
    accent: 'blue',
    instructions: [
      'Solve 3 SQL and database engineering challenges covering joins, B-tree indexing, and transaction isolation.',
      'Include SQL syntax, indexing column order reasoning, and edge cases.',
    ],
    rules: [
      'Standard ANSI/PostgreSQL SQL reasoning expected.',
      'Explain why your query plan avoids full table scans when applicable.',
    ],
    problems: [
      fromBank('SQL', 'Beginner', 0, 'Problem 1 · OUTER JOIN Filter Placement'),
      fromBank('SQL', 'Intermediate', 0, 'Problem 2 · Composite B-Tree Indexing Strategy'),
      fromBank('SQL', 'Advanced', 0, 'Problem 3 · High-Concurrency Isolation & Locking'),
    ],
  },
  {
    id: 'platform-java-spring-cup',
    title: 'Java & Spring Boot Backend Challenge',
    category: 'Java',
    difficulty: 'Intermediate',
    status: 'live',
    startsAtLabel: 'Open Now · Rolling Round',
    endsAtLabel: 'Self-paced 45-min timed window',
    durationMinutes: 45,
    durationLabel: '45 mins',
    accent: 'green',
    instructions: [
      'Tackle 4 JVM concurrency, Spring Boot proxy/transaction, and GC tuning prompts.',
      'Drawn directly from the PrepForge platform engineering question bank.',
    ],
    rules: [
      'Focus on thread-safety correctness, Spring bean lifecycle behavior, and latency impact.',
      'Submit anytime before the countdown ends to record your verified score.',
    ],
    problems: [
      fromBank('Java', 'Beginner', 0, 'Problem 1 · equals() & hashCode() Contract'),
      fromBank('Java', 'Intermediate', 0, 'Problem 2 · ConcurrentHashMap Internals'),
      fromBank('Spring Boot', 'Intermediate', 0, 'Problem 3 · @Transactional Proxy Self-Invocation'),
      fromBank('Java', 'Advanced', 0, 'Problem 4 · JVM GC Pause Diagnosis & Tuning'),
    ],
  },
  {
    id: 'platform-frontend-react',
    title: 'React & TypeScript Engineering Round',
    category: 'React',
    difficulty: 'Beginner',
    status: 'upcoming',
    startsAtLabel: 'Scheduled · Next Weekend Cohort',
    endsAtLabel: 'Early practice access unlocked',
    durationMinutes: 30,
    durationLabel: '30 mins',
    accent: 'blue',
    instructions: [
      'Register to bookmark this upcoming Frontend cohort, or enter Practice Run early to test your solutions.',
      'Covers rendering lifecycle, stale closures, hooks, and async race condition cancellation.',
    ],
    rules: [
      'Solutions should follow React strict-mode safe hook rules.',
      'Scores from completed runs count toward your submission history and standings.',
    ],
    problems: [
      fromBank('React', 'Beginner', 0, 'Problem 1 · Key Prop & Reconciliation Identity'),
      fromBank('React', 'Intermediate', 0, 'Problem 2 · Avoiding Race Conditions in Async Effects'),
      fromBank('React', 'Advanced', 0, 'Problem 3 · Preventing Unnecessary Subtree Re-Renders'),
    ],
  },
  {
    id: 'platform-sysdesign-archive',
    title: 'Distributed Systems Architecture Cup (Archive)',
    category: 'System Design',
    difficulty: 'Advanced',
    status: 'archived',
    startsAtLabel: 'Completed Cycle',
    endsAtLabel: 'Open in Archived Practice Mode',
    durationMinutes: 50,
    durationLabel: '50 mins',
    accent: 'green',
    instructions: [
      'Attempt the archived System Design round in full-length timed mode.',
      'Address bottlenecks, partitioning/sharding, failure modes, and observability.',
    ],
    rules: [
      'Quantify trade-offs across consistency, availability, and tail latency.',
    ],
    problems: [
      fromBank('System Design', 'Beginner', 0, 'Problem 1 · Load Balancing & Health Checks'),
      fromBank('System Design', 'Intermediate', 0, 'Problem 2 · Distributed Rate Limiter Design'),
      fromBank('System Design', 'Advanced', 0, 'Problem 3 · Multi-Region Data & Failover'),
    ],
  },
]

export function toPlatformContest(custom: ContestItem): PlatformContest {
  const durationNum = Number.parseInt(custom.durationLabel, 10)
  const durationMinutes = Number.isFinite(durationNum) && durationNum > 0 ? durationNum : 45
  const bankFallback = getQuestionsForTrack(custom.category, custom.difficulty)

  const problems: ContestProblemItem[] =
    custom.sampleProblems.length > 0
      ? custom.sampleProblems.map((sp, idx) => {
          const matchedBank = bankFallback[idx % bankFallback.length]
          return {
            id: `${custom.id}-p-${idx + 1}`,
            title: sp.title,
            category: custom.category,
            difficulty: sp.difficulty || custom.difficulty,
            prompt:
              sp.summary && sp.summary.trim().length > 12
                ? `${sp.title}: ${sp.summary}`
                : matchedBank.prompt,
            keyPoints: matchedBank.keyPoints,
            idealAnswer: sp.summary
              ? `${sp.summary} Key principles: ${matchedBank.idealAnswer}`
              : matchedBank.idealAnswer,
            tips: matchedBank.tips,
            maxPoints: MAX_POINTS_BY_DIFFICULTY[sp.difficulty || custom.difficulty],
          }
        })
      : [fromBank(custom.category, custom.difficulty, 0, `${custom.title} Problem 1`)]

  return {
    id: custom.id,
    title: custom.title.replace(/\s*\(Simulated\)$/i, ''),
    category: custom.category,
    difficulty: custom.difficulty,
    status: custom.status === 'archived' ? 'archived' : 'live',
    startsAtLabel: custom.scheduleLabel || 'User-Hosted Round',
    endsAtLabel: `${durationMinutes}-min timed window`,
    durationMinutes,
    durationLabel: `${durationMinutes} mins`,
    accent: custom.accent,
    instructions:
      custom.instructions.length > 0
        ? custom.instructions
        : ['Solve all contest prompts within the allocated timer and submit for grading.'],
    rules:
      custom.rules.length > 0
        ? custom.rules
        : ['Answers >= 60% are counted as solved and contribute weighted points.'],
    problems,
    isCustom: true,
  }
}
