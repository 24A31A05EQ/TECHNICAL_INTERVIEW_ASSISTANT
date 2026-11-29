import { CheckCircle2, LayoutTemplate } from 'lucide-react'
import { Badge } from '../ui/Badge'
import { TiltCard } from '../ui/TiltCard'
import { RESUME_TEMPLATES } from './resumeTemplates'
import type { ResumeTemplateId } from './resumeTemplates'

interface ResumeTemplateSelectorProps {
  selectedTemplate: ResumeTemplateId
  onSelectTemplate: (template: ResumeTemplateId) => void
}

function TemplateMiniPreview({
  templateId,
  selected,
}: {
  templateId: ResumeTemplateId
  selected: boolean
}) {
  const frameTone = selected
    ? 'border-emerald-500/40 bg-white dark:bg-slate-950'
    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950'

  if (templateId === 'classic') {
    return (
      <div className={`h-24 rounded-lg border p-2.5 shadow-inner ${frameTone}`}>
        <div className="border-b border-slate-800 pb-1.5 dark:border-slate-400">
          <div className="h-2 w-20 rounded-sm bg-slate-900 dark:bg-slate-100" />
          <div className="mt-1 flex gap-1.5">
            <div className="h-1 w-10 rounded-sm bg-blue-600" />
            <div className="h-1 w-14 rounded-sm bg-slate-300 dark:bg-slate-700" />
          </div>
        </div>
        <div className="mt-1.5 space-y-1.5">
          <div className="h-1 w-12 rounded-sm bg-slate-700 dark:bg-slate-300" />
          <div className="h-1 w-full rounded-sm bg-slate-200 dark:bg-slate-800" />
          <div className="h-1 w-4/5 rounded-sm bg-slate-200 dark:bg-slate-800" />
          <div className="pt-0.5 h-1 w-14 rounded-sm bg-slate-700 dark:bg-slate-300" />
          <div className="h-1 w-11/12 rounded-sm bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    )
  }

  if (templateId === 'modern') {
    return (
      <div className={`h-24 overflow-hidden rounded-lg border shadow-inner ${frameTone}`}>
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-blue-500 to-indigo-500" />
        <div className="p-2.5 pt-2">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <div className="h-2 w-16 rounded-sm bg-slate-900 dark:bg-slate-100" />
              <div className="h-1 w-12 rounded-sm bg-emerald-600" />
            </div>
            <div className="space-y-1">
              <div className="h-1 w-10 rounded-sm bg-slate-300 dark:bg-slate-700" />
              <div className="h-1 w-8 rounded-sm bg-slate-300 dark:bg-slate-700" />
            </div>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            <span className="h-1.5 w-6 rounded-full bg-emerald-500/25" />
            <span className="h-1.5 w-7 rounded-full bg-blue-500/25" />
            <span className="h-1.5 w-5 rounded-full bg-emerald-500/25" />
          </div>
          <div className="mt-2 border-l-2 border-emerald-500 pl-1.5 space-y-1">
            <div className="h-1 w-full rounded-sm bg-slate-200 dark:bg-slate-800" />
            <div className="h-1 w-3/4 rounded-sm bg-slate-200 dark:bg-slate-800" />
          </div>
        </div>
      </div>
    )
  }

  if (templateId === 'developer') {
    return (
      <div className={`h-24 rounded-lg border p-2.5 shadow-inner ${frameTone}`}>
        <div className="flex items-center justify-between border-b border-slate-200 pb-1.5 dark:border-slate-800">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[9px] font-bold text-orange-500">&gt;_</span>
            <div className="h-2 w-16 rounded-sm bg-slate-900 dark:bg-slate-100" />
          </div>
          <div className="h-1.5 w-10 rounded bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="mt-1.5 flex gap-1">
          <div className="h-1.5 w-7 rounded bg-orange-500/25" />
          <div className="h-1.5 w-8 rounded bg-blue-500/25" />
          <div className="h-1.5 w-6 rounded bg-emerald-500/25" />
        </div>
        <div className="mt-2 rounded border border-slate-200/80 bg-slate-50 p-1.5 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div className="h-1 w-14 rounded-sm bg-slate-800 dark:bg-slate-200" />
            <div className="h-1 w-8 rounded-sm bg-blue-500/50" />
          </div>
          <div className="mt-1 h-1 w-full rounded-sm bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    )
  }

  return (
    <div className={`h-24 rounded-lg border p-3 shadow-inner ${frameTone}`}>
      <div className="space-y-1 border-b border-slate-200 pb-1.5 dark:border-slate-800">
        <div className="h-1.5 w-16 rounded-sm bg-slate-800 dark:bg-slate-200" />
        <div className="h-1 w-24 rounded-sm bg-slate-300 dark:bg-slate-700" />
      </div>
      <div className="mt-2.5 space-y-1.5">
        <div className="h-1 w-10 rounded-sm bg-slate-400 dark:bg-slate-600" />
        <div className="h-1 w-full rounded-sm bg-slate-200 dark:bg-slate-800" />
        <div className="h-1 w-5/6 rounded-sm bg-slate-200 dark:bg-slate-800" />
        <div className="pt-1 h-1 w-8 rounded-sm bg-slate-400 dark:bg-slate-600" />
      </div>
    </div>
  )
}

export function ResumeTemplateSelector({
  selectedTemplate,
  onSelectTemplate,
}: ResumeTemplateSelectorProps) {
  return (
    <TiltCard glow="green" maxTilt={0.8} className="space-y-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <LayoutTemplate className="h-4 w-4 text-emerald-500" />
          <div>
            <h2 className="text-sm font-bold text-slate-950 dark:text-white">
              Choose Resume Template
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Switch layouts anytime — your entered resume content stays intact.
            </p>
          </div>
        </div>
        <Badge color="green" dot>
          4 Layouts · Live Preview
        </Badge>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {RESUME_TEMPLATES.map((tpl) => {
          const isSelected = tpl.id === selectedTemplate
          return (
            <button
              key={tpl.id}
              type="button"
              onClick={() => onSelectTemplate(tpl.id)}
              aria-pressed={isSelected}
              className={`group flex flex-col justify-between rounded-xl border p-3 text-left transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                isSelected
                  ? 'border-emerald-500 bg-emerald-500/8 shadow-md shadow-emerald-500/10 dark:bg-emerald-500/12'
                  : 'border-slate-200 bg-slate-50/80 hover:border-slate-300 hover:bg-white dark:border-slate-800 dark:bg-[#090d14] dark:hover:border-slate-700'
              }`}
            >
              <div className="space-y-2.5">
                <TemplateMiniPreview templateId={tpl.id} selected={isSelected} />

                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-slate-950 dark:text-white">
                      {tpl.name}
                    </p>
                    <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {tpl.tagline}
                    </p>
                  </div>
                  {isSelected ? (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      Selected
                    </span>
                  ) : (
                    <Badge color={tpl.accent}>{tpl.badgeLabel}</Badge>
                  )}
                </div>

                <p className="text-[11px] leading-relaxed text-slate-600 dark:text-slate-400">
                  {tpl.description}
                </p>
              </div>
            </button>
          )
        })}
      </div>
    </TiltCard>
  )
}
