import { Link } from 'react-router-dom'
import { BookOpen, CheckCircle2, Circle, ExternalLink } from 'lucide-react'
import type { LearningPlanSummary } from '../../lib/platformAnalytics'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

interface ProfilePlansPanelProps {
  summary: LearningPlanSummary
  onTogglePlanEnrollment: (planId: string) => void
  onToggleTask: (topicId: string) => void
}

export function ProfilePlansPanel({
  summary,
  onTogglePlanEnrollment,
  onToggleTask,
}: ProfilePlansPanelProps) {
  return (
    <div className="space-y-5">
      {/* Overall Enrolled Plans Progress */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <BookOpen className="h-4 w-4 text-emerald-500" />
            <p className="text-sm font-bold text-slate-950 dark:text-white">
              Active Learning Plans Progress
            </p>
            <Badge color="green">{summary.completionPercent}% Complete</Badge>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {summary.enrolledCount} active plan(s) · {summary.completedEnrolledTasks} completed task(s) ·{' '}
            {summary.pendingEnrolledTasks} pending task(s) · {summary.guideChaptersCompleted}/
            {summary.guideChaptersTotal} guide chapters read
          </p>
        </div>

        <Link to="/guides?tab=kits">
          <Button variant="outline" size="sm" rightIcon={<ExternalLink className="h-3.5 w-3.5" />}>
            Open Learning Studio
          </Button>
        </Link>
      </div>

      {/* Plan Cards with Interactive Tasks */}
      <div className="space-y-4">
        {summary.plans.map((plan) => {
          const pendingTasks = plan.tasks.filter((t) => !t.completed)
          const completedTasks = plan.tasks.filter((t) => t.completed)

          return (
            <div
              key={plan.id}
              className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#090d14]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-950 dark:text-white">
                      {plan.title}
                    </h3>
                    <Badge color={plan.accent}>{plan.level}</Badge>
                    <Badge color={plan.enrolled ? 'green' : 'neutral'}>
                      {plan.enrolled ? 'Enrolled' : 'Not Enrolled'}
                    </Badge>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">{plan.summary}</p>
                </div>

                <Button
                  variant={plan.enrolled ? 'outline' : 'primary'}
                  size="sm"
                  onClick={() => onTogglePlanEnrollment(plan.id)}
                >
                  {plan.enrolled ? 'Pause Plan' : 'Enroll in Plan'}
                </Button>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-700 dark:text-slate-300">
                    {plan.completedCount} of {plan.totalTasks} tasks completed ({plan.pendingCount}{' '}
                    pending)
                  </span>
                  <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                    {plan.progressPercent}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${plan.progressPercent}%` }}
                  />
                </div>
              </div>

              {plan.enrolled && (
                <div className="grid gap-4 md:grid-cols-2">
                  {/* Pending Tasks */}
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d121a]">
                    <p className="text-xs font-bold uppercase tracking-wider text-orange-500">
                      Pending Tasks ({pendingTasks.length})
                    </p>
                    {pendingTasks.length === 0 ? (
                      <p className="text-xs text-emerald-600 dark:text-emerald-400">
                        All tasks in this plan are completed.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {pendingTasks.map((task) => (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => onToggleTask(task.id)}
                            className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-left text-xs transition-colors hover:border-emerald-500/40 dark:border-slate-800 dark:bg-[#090d14]"
                          >
                            <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                            <div>
                              <p className="font-semibold text-slate-900 dark:text-white">
                                {task.title}
                              </p>
                              <p className="text-[11px] text-slate-500">{task.stageTitle}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Completed Tasks */}
                  <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-3.5 dark:border-slate-800 dark:bg-[#0d121a]">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-500">
                      Completed Tasks ({completedTasks.length})
                    </p>
                    {completedTasks.length === 0 ? (
                      <p className="text-xs text-slate-500">
                        Check off any pending task on the left as you master it.
                      </p>
                    ) : (
                      <div className="space-y-1.5">
                        {completedTasks.map((task) => (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => onToggleTask(task.id)}
                            className="flex w-full cursor-pointer items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-left text-xs transition-colors hover:border-orange-500/40"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-500" />
                            <div>
                              <p className="font-semibold text-slate-900 line-through decoration-emerald-500/60 dark:text-white">
                                {task.title}
                              </p>
                              <p className="text-[11px] text-slate-500">{task.stageTitle}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
