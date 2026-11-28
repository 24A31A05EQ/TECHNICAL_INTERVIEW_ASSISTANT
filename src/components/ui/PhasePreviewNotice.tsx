import { Info } from 'lucide-react'
import { Badge } from './Badge'

interface PhasePreviewNoticeProps {
  phaseLabel: string
  description: string
  missingIntegrations?: string[]
}

export function PhasePreviewNotice({
  phaseLabel,
  description,
  missingIntegrations = [],
}: PhasePreviewNoticeProps) {
  return (
    <div className="flex flex-col gap-2.5 rounded-2xl border border-blue-500/25 bg-blue-500/5 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between dark:border-blue-500/30 dark:bg-blue-500/10">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-500/15 text-blue-600 dark:text-blue-400">
          <Info className="h-4 w-4" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              {phaseLabel}
            </span>
            <Badge color="orange">UI Scaffold & Preview Data</Badge>
          </div>
          <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
            {description}
          </p>
        </div>
      </div>
      {missingIntegrations.length > 0 && (
        <div className="flex flex-wrap gap-1.5 sm:justify-end">
          {missingIntegrations.map((item) => (
            <Badge key={item} color="neutral">
              Pending: {item}
            </Badge>
          ))}
        </div>
      )}
    </div>
  )
}
