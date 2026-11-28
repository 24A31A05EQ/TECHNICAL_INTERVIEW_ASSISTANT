import type { ReactNode } from 'react'
import { Badge } from './Badge'
import type { BadgeColor } from './Badge'

interface SectionHeaderProps {
  eyebrow?: string
  eyebrowColor?: BadgeColor
  title: string
  subtitle?: string
  actions?: ReactNode
}

export function SectionHeader({
  eyebrow,
  eyebrowColor = 'blue',
  title,
  subtitle,
  actions,
}: SectionHeaderProps) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        {eyebrow && (
          <Badge color={eyebrowColor} dot className="mb-2">
            {eyebrow}
          </Badge>
        )}
        <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-3xl dark:text-white">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            {subtitle}
          </p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  )
}
