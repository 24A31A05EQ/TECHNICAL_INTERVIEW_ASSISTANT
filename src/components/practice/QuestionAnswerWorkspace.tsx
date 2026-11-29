import { useMemo } from 'react'
import { AlertCircle, Code2, Database, GitCompare, ListChecks } from 'lucide-react'
import { Badge } from '../ui/Badge'
import {
  difficultyBadgeColor,
  formatQuestionTypeLabel,
} from '../../lib/aiClient'
import type { GeneratedQuestion, QuestionFormatType } from '../../lib/aiClient'

interface QuestionAnswerWorkspaceProps {
  question: GeneratedQuestion
  overallDifficulty: string
  answerValue: string
  selectedMcqIndex: number | undefined
  matchingSelections: Record<string, string>
  submitError: string | null
  onChangeTextAnswer: (val: string) => void
  onSelectMcqOption: (optionIndex: number, reasoning: string) => void
  onSelectMatch: (pairId: string, chosenMatch: string) => void
}

export function QuestionAnswerWorkspace({
  question,
  overallDifficulty,
  answerValue,
  selectedMcqIndex,
  matchingSelections,
  submitError,
  onChangeTextAnswer,
  onSelectMcqOption,
  onSelectMatch,
}: QuestionAnswerWorkspaceProps) {
  const qType: QuestionFormatType = question.questionType ?? 'descriptive'

  // Deterministically order right-side matching choices without Math.random() during render
  const shuffledRightChoices = useMemo(() => {
    const pairs = question.matchingPairs ?? []
    return [...pairs]
      .map((p) => p.match)
      .sort((a, b) => a.localeCompare(b))
  }, [question.matchingPairs])

  const isCodeLike = qType === 'coding' || qType === 'debugging' || qType === 'sql'

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#090d14]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <Badge color="blue">{formatQuestionTypeLabel(qType)}</Badge>
            <Badge color={difficultyBadgeColor(question.questionDifficulty, overallDifficulty)}>
              {question.questionDifficulty || overallDifficulty}
            </Badge>
          </div>
          <span className="font-mono text-[11px] font-semibold text-slate-500">
            {question.focusArea}
          </span>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed font-medium text-slate-900 dark:text-slate-100">
          {question.prompt}
        </p>

        {question.tableSchema && (
          <div className="mt-3">
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-blue-500">
              <Database className="h-3.5 w-3.5" /> Table Schema
            </p>
            <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-sky-300">
              <code>{question.tableSchema}</code>
            </pre>
          </div>
        )}

        {question.codeSnippet && (
          <div className="mt-3">
            <p className="mb-1 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-orange-500">
              <Code2 className="h-3.5 w-3.5" />{' '}
              {qType === 'debugging' ? 'Code to Debug' : 'Starter / Reference Snippet'}
            </p>
            <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950 p-3 font-mono text-xs text-emerald-300">
              <code>{question.codeSnippet}</code>
            </pre>
          </div>
        )}

        {question.constraints && question.constraints.length > 0 && (
          <div className="mt-3 rounded-lg border border-slate-200 bg-white p-2.5 text-xs dark:border-slate-800 dark:bg-[#0d121a]">
            <p className="font-bold text-slate-700 dark:text-slate-200">
              Constraints &amp; Expectations:
            </p>
            <ul className="mt-1 list-disc space-y-0.5 pl-4 text-slate-600 dark:text-slate-400">
              {question.constraints.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        )}

        {question.expectedTopics.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {question.expectedTopics.map((topic) => (
              <Badge key={topic} color="neutral">
                {topic}
              </Badge>
            ))}
          </div>
        )}
      </div>

      {/* Format-specific Answer Area */}
      {qType === 'mcq' && question.options && question.options.length > 0 ? (
        <div className="space-y-3">
          <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
            <ListChecks className="h-3.5 w-3.5 text-emerald-500" />
            Select the best answer:
          </p>
          <div className="space-y-2">
            {question.options.map((opt, idx) => {
              const selected = selectedMcqIndex === idx
              return (
                <button
                  key={`${question.id}-opt-${idx}`}
                  type="button"
                  onClick={() => onSelectMcqOption(idx, answerValue)}
                  className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left text-xs sm:text-sm transition-all cursor-pointer ${
                    selected
                      ? 'border-emerald-500 bg-emerald-500/15 font-semibold text-emerald-800 dark:text-emerald-200'
                      : 'border-slate-200 bg-white hover:border-blue-500/40 dark:border-slate-800 dark:bg-[#090d14]'
                  }`}
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current font-mono text-xs font-bold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              )
            })}
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-400">
              Optional reasoning note (helps tailor AI feedback)
            </label>
            <textarea
              rows={2}
              value={answerValue}
              onChange={(e) => onChangeTextAnswer(e.target.value)}
              placeholder="Briefly explain why you chose this option..."
              className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-xs focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14]"
            />
          </div>
        </div>
      ) : qType === 'matching' && question.matchingPairs && question.matchingPairs.length > 0 ? (
        <div className="space-y-2.5">
          <p className="flex items-center gap-1.5 text-xs font-bold text-slate-700 dark:text-slate-300">
            <GitCompare className="h-3.5 w-3.5 text-blue-500" />
            Match each item on the left with its corresponding concept on the right:
          </p>
          <div className="space-y-2">
            {question.matchingPairs.map((pair, idx) => (
              <div
                key={pair.id}
                className="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-12 sm:items-center dark:border-slate-800 dark:bg-[#090d14]"
              >
                <div className="sm:col-span-5 text-xs font-bold text-slate-900 dark:text-white">
                  {idx + 1}. {pair.prompt}
                </div>
                <div className="sm:col-span-7">
                  <select
                    aria-label={`Match for ${pair.prompt}`}
                    value={matchingSelections[pair.id] ?? ''}
                    onChange={(e) => onSelectMatch(pair.id, e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 text-xs dark:border-slate-800 dark:bg-[#0d121a]"
                  >
                    <option value="">Select matching option...</option>
                    {shuffledRightChoices.map((choice) => (
                      <option key={choice} value={choice}>
                        {choice}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div>
          <label className="mb-1.5 flex items-center justify-between text-xs font-semibold text-slate-600 dark:text-slate-400">
            <span>
              {qType === 'coding'
                ? 'Your Code Solution & Complexity Notes'
                : qType === 'debugging'
                  ? 'Bug Diagnosis & Fixed Code'
                  : qType === 'sql'
                    ? 'Your SQL Query'
                    : 'Your Answer'}
            </span>
            <span className="font-mono text-[11px]">
              {isCodeLike
                ? `${answerValue.split('\n').length} lines · ${answerValue.length} chars`
                : `${answerValue.trim().split(/\s+/).filter(Boolean).length} words`}
            </span>
          </label>
          <textarea
            rows={isCodeLike ? 8 : 6}
            value={answerValue}
            onChange={(e) => onChangeTextAnswer(e.target.value)}
            placeholder={
              qType === 'sql'
                ? 'SELECT ...\nFROM ...\nWHERE ...;'
                : qType === 'coding'
                  ? 'Write your clean solution here and explain time & space complexity...'
                  : qType === 'debugging'
                    ? 'Explain what bug occurs, why it happens, and write the fixed code...'
                    : 'Explain the core concept, walk through how it works, and note edge cases or trade-offs...'
            }
            className={`w-full rounded-xl border border-slate-200 bg-white p-3 focus:border-emerald-500 focus:outline-none dark:border-slate-800 dark:bg-[#090d14] ${
              isCodeLike ? 'font-mono text-xs leading-relaxed' : 'text-sm'
            }`}
          />
        </div>
      )}

      {submitError && (
        <p className="flex items-center gap-1.5 text-xs font-medium text-orange-600 dark:text-orange-400">
          <AlertCircle className="h-3.5 w-3.5" />
          {submitError}
        </p>
      )}
    </div>
  )
}
