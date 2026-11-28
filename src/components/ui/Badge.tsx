import type { ReactNode } from 'react'

export type BadgeColor = 'green' | 'blue' | 'orange' | 'neutral'

interface BadgeProps {
  children: ReactNode
  color?: BadgeColor
  dot?: boolean
  className?: string
}

const COLOR_STYLES: Record<BadgeColor, string> = {
  green:
    'bg-emerald-500/12 text-emerald-700 border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  blue:
    'bg-blue-500/12 text-blue-700 border-blue-500/30 dark:bg-blue-500/15 dark:text-blue-300 dark:border-blue-500/30',
  orange:
    'bg-orange-500/12 text-orange-700 border-orange-500/30 dark:bg-orange-500/15 dark:text-orange-300 dark:border-orange-500/30',
  neutral:
    'bg-slate-900/5 text-slate-700 border-slate-300/80 dark:bg-white/5 dark:text-slate-300 dark:border-white/10',
}

const DOT_STYLES: Record<BadgeColor, string> = {
  green: 'bg-emerald-500',
  blue: 'bg-blue-500',
  orange: 'bg-orange-500',
  neutral: 'bg-slate-400',
}

export function Badge({ children, color = 'neutral', dot = false, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight ${COLOR_STYLES[color]} ${className}`}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_STYLES[color]}`} />}
      {children}
    </span>
  )
}
