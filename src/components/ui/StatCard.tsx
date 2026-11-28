import type { LucideIcon } from 'lucide-react'
import { TiltCard } from './TiltCard'
import type { GlowAccent } from './TiltCard'

interface StatCardProps {
  label: string
  value: string
  hint: string
  icon: LucideIcon
  accent?: Exclude<GlowAccent, 'none'>
  trend?: string
}

const ICON_ACCENTS: Record<Exclude<GlowAccent, 'none'>, string> = {
  green: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400 border-emerald-500/25',
  blue: 'bg-blue-500/12 text-blue-600 dark:text-blue-400 border-blue-500/25',
  orange: 'bg-orange-500/12 text-orange-600 dark:text-orange-400 border-orange-500/25',
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = 'green',
  trend,
}: StatCardProps) {
  return (
    <TiltCard glow={accent} maxTilt={4}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {label}
          </p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-slate-950 dark:text-white">
            {value}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${ICON_ACCENTS[accent]}`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-500 dark:text-slate-400">{hint}</span>
        {trend && (
          <span className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
            {trend}
          </span>
        )}
      </div>
    </TiltCard>
  )
}
