import { Terminal } from 'lucide-react'

interface BrandLogoProps {
  compact?: boolean
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white ring-1 ring-emerald-500/40 shadow-md shadow-emerald-500/10 dark:bg-[#0e141d]">
        <Terminal className="h-4 w-4 text-emerald-400" />
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-orange-500 ring-2 ring-white dark:ring-[#07090d]" />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-base font-extrabold tracking-tight text-slate-950 dark:text-white">
            Prep<span className="text-emerald-500">Forge</span>{' '}
            <span className="text-blue-500">AI</span>
          </span>
          <span className="mt-0.5 text-[10px] font-medium uppercase tracking-widest text-slate-500 dark:text-slate-400">
            Tech Interview Studio
          </span>
        </div>
      )}
    </div>
  )
}
