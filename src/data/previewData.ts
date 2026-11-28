export interface PreviewInterview {
  id: string
  category: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
  score: number
  questionsAnswered: number
  dateLabel: string
  status: 'Completed'
}

export interface PreviewNotification {
  id: string
  title: string
  detail: string
  time: string
  tone: 'green' | 'blue' | 'orange'
}

export interface ProgressPoint {
  label: string
  score: number
  sessions: number
}

export const PREVIEW_PROGRESS_7D: ProgressPoint[] = [
  { label: 'Mon', score: 68, sessions: 1 },
  { label: 'Tue', score: 74, sessions: 2 },
  { label: 'Wed', score: 72, sessions: 1 },
  { label: 'Thu', score: 81, sessions: 2 },
  { label: 'Fri', score: 85, sessions: 3 },
  { label: 'Sat', score: 88, sessions: 2 },
  { label: 'Sun', score: 91, sessions: 2 },
]

export const PREVIEW_PROGRESS_30D: ProgressPoint[] = [
  { label: 'Wk 1', score: 64, sessions: 4 },
  { label: 'Wk 2', score: 71, sessions: 6 },
  { label: 'Wk 3', score: 79, sessions: 8 },
  { label: 'Wk 4', score: 86, sessions: 9 },
]

export const PREVIEW_RECENT_INTERVIEWS: PreviewInterview[] = [
  {
    id: 'int-1',
    category: 'System Design',
    difficulty: 'Advanced',
    score: 88,
    questionsAnswered: 5,
    dateLabel: 'Sample · 2h ago',
    status: 'Completed',
  },
  {
    id: 'int-2',
    category: 'DSA',
    difficulty: 'Intermediate',
    score: 84,
    questionsAnswered: 6,
    dateLabel: 'Sample · Yesterday',
    status: 'Completed',
  },
  {
    id: 'int-3',
    category: 'Spring Boot',
    difficulty: 'Intermediate',
    score: 79,
    questionsAnswered: 5,
    dateLabel: 'Sample · 3d ago',
    status: 'Completed',
  },
  {
    id: 'int-4',
    category: 'SQL',
    difficulty: 'Beginner',
    score: 92,
    questionsAnswered: 5,
    dateLabel: 'Sample · 5d ago',
    status: 'Completed',
  },
]

export const PREVIEW_NOTIFICATIONS: PreviewNotification[] = [
  {
    id: 'n-1',
    title: 'Weekly Algo Sprint #14',
    detail: 'Preview schedule: Saturday 8:00 PM IST · 90 mins',
    time: 'Upcoming',
    tone: 'orange',
  },
  {
    id: 'n-2',
    title: 'Phase 1 UI Shell Active',
    detail: 'Supabase & local Ollama (qwen2.5:3b) server integration active.',
    time: 'Setup',
    tone: 'blue',
  },
  {
    id: 'n-3',
    title: 'System Design Kit Ready',
    detail: 'Load balancing, sharding & caching roadmap modules available.',
    time: 'Guide',
    tone: 'green',
  },
]

export const PREVIEW_COURSES = [
  {
    title: 'DSA Pattern Mastery',
    modules: '14 Modules',
    accent: 'green' as const,
    summary: 'Sliding window, trees, graphs, and dynamic programming patterns.',
  },
  {
    title: 'Spring Boot & Java Backend',
    modules: '10 Modules',
    accent: 'orange' as const,
    summary: 'REST APIs, JPA transactions, security, and JVM internals.',
  },
  {
    title: 'Modern React & TypeScript',
    modules: '9 Modules',
    accent: 'blue' as const,
    summary: 'Rendering lifecycle, hooks, state architecture, and performance.',
  },
]

export const PREVIEW_PREP_KITS = [
  {
    title: '30-Day FAANG Prep Kit',
    items: '45 Curated Prompts',
    level: 'Intermediate–Advanced',
    accent: 'blue' as const,
  },
  {
    title: 'Full-Stack Core Kit',
    items: '32 Curated Prompts',
    level: 'Beginner–Intermediate',
    accent: 'green' as const,
  },
  {
    title: 'CS Fundamentals Sprint',
    items: '28 Curated Prompts',
    level: 'All Levels',
    accent: 'orange' as const,
  },
]
