import {
  Award,
  Bookmark,
  BookOpen,
  Bot,
  FileText,
  History,
  LayoutDashboard,
  Settings,
  Swords,
  Trophy,
  User,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

export interface NavItem {
  label: string
  to: string
  icon: LucideIcon
  group: 'core' | 'learn' | 'workspace'
  badge?: string
  accent?: 'green' | 'blue' | 'orange'
}

export const SIDEBAR_NAV_ITEMS: NavItem[] = [
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: LayoutDashboard,
    group: 'core',
    accent: 'blue',
  },
  {
    label: 'AI Practice',
    to: '/practice',
    icon: Bot,
    group: 'core',
    badge: '12 Tracks',
    accent: 'green',
  },
  {
    label: 'History',
    to: '/history',
    icon: History,
    group: 'core',
    accent: 'blue',
  },
  {
    label: 'Learning Guides',
    to: '/guides',
    icon: BookOpen,
    group: 'learn',
    accent: 'green',
  },
  {
    label: 'Certify',
    to: '/certify',
    icon: Award,
    group: 'learn',
    accent: 'orange',
  },
  {
    label: 'Compete',
    to: '/compete',
    icon: Swords,
    group: 'learn',
    badge: 'Live UI',
    accent: 'orange',
  },
  {
    label: 'Leaderboard',
    to: '/leaderboard',
    icon: Trophy,
    group: 'learn',
    accent: 'blue',
  },
  {
    label: 'Resume Builder',
    to: '/resume',
    icon: FileText,
    group: 'workspace',
    accent: 'green',
  },
  {
    label: 'Bookmarks',
    to: '/bookmarks',
    icon: Bookmark,
    group: 'workspace',
    accent: 'blue',
  },
  {
    label: 'Profile',
    to: '/profile',
    icon: User,
    group: 'workspace',
    accent: 'green',
  },
  {
    label: 'Settings',
    to: '/settings',
    icon: Settings,
    group: 'workspace',
    accent: 'orange',
  },
]

export const INTERVIEW_CATEGORIES = [
  { id: 'java', name: 'Java', tag: 'OOP & JVM', color: 'orange' as const },
  { id: 'python', name: 'Python', tag: 'Backend & Scripting', color: 'blue' as const },
  { id: 'cpp', name: 'C++', tag: 'STL & Memory', color: 'blue' as const },
  { id: 'dsa', name: 'DSA', tag: 'Algorithms & Trees', color: 'green' as const },
  { id: 'sql', name: 'SQL', tag: 'Queries & Joins', color: 'blue' as const },
  { id: 'dbms', name: 'DBMS', tag: 'ACID & Indexing', color: 'orange' as const },
  { id: 'cn', name: 'Computer Networks', tag: 'TCP/IP & HTTP', color: 'blue' as const },
  { id: 'os', name: 'Operating Systems', tag: 'Threads & Paging', color: 'orange' as const },
  { id: 'react', name: 'React', tag: 'Hooks & Rendering', color: 'blue' as const },
  { id: 'javascript', name: 'JavaScript', tag: 'Event Loop & ES6', color: 'orange' as const },
  { id: 'spring-boot', name: 'Spring Boot', tag: 'REST & Microservices', color: 'green' as const },
  { id: 'system-design', name: 'System Design', tag: 'Scale & Caching', color: 'green' as const },
] as const

export const DIFFICULTY_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const
export type DifficultyLevel = (typeof DIFFICULTY_LEVELS)[number]
