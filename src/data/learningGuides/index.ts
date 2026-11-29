import { DSA_CHAPTERS } from './dsa'
import { JAVA_SPRING_BOOT_CHAPTERS } from './javaSpringBoot'
import { REACT_JS_CHAPTERS } from './reactJavaScript'
import { SQL_POSTGRES_CHAPTERS } from './sqlPostgres'
import { SYSTEM_DESIGN_CHAPTERS } from './systemDesign'
import { LEARNING_PATHS, estimateChapterReadMinutes } from './types'
import type { LearningChapter, LearningPathId, LearningPathMeta } from './types'

export * from './types'

export const CHAPTERS_BY_PATH: Record<LearningPathId, LearningChapter[]> = {
  'java-spring': JAVA_SPRING_BOOT_CHAPTERS,
  'react-js': REACT_JS_CHAPTERS,
  dsa: DSA_CHAPTERS,
  'sql-postgres': SQL_POSTGRES_CHAPTERS,
  'system-design': SYSTEM_DESIGN_CHAPTERS,
}

export const ALL_LEARNING_CHAPTERS: LearningChapter[] = LEARNING_PATHS.flatMap(
  (path) => CHAPTERS_BY_PATH[path.id],
)

// Preserve compatibility with pre-existing guide-* bookmarks and Dashboard/AppShell links
const LEGACY_TOPIC_ALIASES: Record<string, string> = {
  'guide-dsa-trees': 'dsa-trees-binary-trees',
  'guide-sql-indexing': 'sql-indexes',
  'guide-java-concurrency': 'java-multithreading',
  'guide-system-design': 'sd-caching',
  'guide-react-rendering': 'react-performance',
  'guide-cn-http': 'sd-api-design',
}

export function findLearningChapterById(id: string | null | undefined): LearningChapter | null {
  if (!id) return null
  const resolvedId = LEGACY_TOPIC_ALIASES[id] ?? id
  return ALL_LEARNING_CHAPTERS.find((chapter) => chapter.id === resolvedId) ?? null
}

export function getLearningPathMeta(pathId: LearningPathId): LearningPathMeta {
  return LEARNING_PATHS.find((p) => p.id === pathId) ?? LEARNING_PATHS[0]
}

export function getAdjacentChapters(chapterId: string): {
  prev: LearningChapter | null
  next: LearningChapter | null
} {
  const current = findLearningChapterById(chapterId)
  if (!current) return { prev: null, next: null }
  const siblings = CHAPTERS_BY_PATH[current.pathId]
  const idx = siblings.findIndex((c) => c.id === current.id)
  return {
    prev: idx > 0 ? siblings[idx - 1] : null,
    next: idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : null,
  }
}

export function formatEstimatedReadTime(chapter: LearningChapter): string {
  return `${estimateChapterReadMinutes(chapter)} min read`
}
