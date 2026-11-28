import { useState } from 'react'
import { Bell, CheckCircle2, Moon, RotateCcw, Sliders, Sun } from 'lucide-react'
import { AppShell } from '../components/layout/AppShell'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { PhasePreviewNotice } from '../components/ui/PhasePreviewNotice'
import { SectionHeader } from '../components/ui/SectionHeader'
import { TiltCard } from '../components/ui/TiltCard'
import { useDemoState } from '../context/useDemoState'
import { useTheme } from '../context/useTheme'
import { DIFFICULTY_LEVELS } from '../data/navigation'
import type { DifficultyLevel } from '../data/navigation'

export function SettingsPage() {
  const { theme, setTheme } = useTheme()
  const { preferences, updatePreferences, resetDemoState } = useDemoState()
  const [statusMessage, setStatusMessage] = useState<string | null>(null)

  const notifySaved = (msg: string) => {
    setStatusMessage(msg)
    setTimeout(() => setStatusMessage(null), 2600)
  }

  return (
    <AppShell>
      <div className="space-y-6">
        <SectionHeader
          eyebrow="Settings"
          eyebrowColor="orange"
          title="Appearance, Study & Notification Preferences"
          subtitle="Switch dark/light mode, adjust practice defaults, and configure simulated notification preferences."
        />

        <PhasePreviewNotice
          phaseLabel="Local Settings Persistence"
          description="Theme mode and simulated preferences save automatically in localStorage. Notification channels are simulated UI controls until backend delivery is added."
        />

        {statusMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-2.5 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            {statusMessage}
          </div>
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Theme Mode */}
          <TiltCard glow="green" maxTilt={1} className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-950 dark:text-white">Theme Mode</h2>
              <Badge color="green">Saved Locally</Badge>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Instantly applies across landing page, dashboard, and all studio tools.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setTheme('dark')
                  notifySaved('Dark mode activated.')
                }}
                className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm font-bold transition-all cursor-pointer ${
                  theme === 'dark'
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-400'
                    : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-300'
                }`}
              >
                <Moon className="h-4 w-4" />
                Dark Mode
              </button>
              <button
                type="button"
                onClick={() => {
                  setTheme('light')
                  notifySaved('Light mode activated.')
                }}
                className={`flex items-center justify-center gap-2 rounded-xl border p-4 text-sm font-bold transition-all cursor-pointer ${
                  theme === 'light'
                    ? 'border-blue-500 bg-blue-500/15 text-blue-600'
                    : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-300'
                }`}
              >
                <Sun className="h-4 w-4 text-orange-500" />
                Light Mode
              </button>
            </div>
          </TiltCard>

          {/* Simulated Notification Preferences */}
          <TiltCard glow="orange" maxTilt={1} className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4 text-orange-500" />
                <h2 className="text-base font-bold text-slate-950 dark:text-white">
                  Simulated Notification Preferences
                </h2>
              </div>
              <Badge color="orange">Simulated</Badge>
            </div>

            <div className="space-y-3 text-xs">
              {(
                [
                  {
                    key: 'contestReminders',
                    label: 'Contest Start Reminders',
                    desc: 'Preview alert toggle before upcoming coding rounds.',
                  },
                  {
                    key: 'weeklyDigest',
                    label: 'Weekly Progress Digest',
                    desc: 'Simulated weekly score and streak summary toggle.',
                  },
                  {
                    key: 'aiFeedbackTips',
                    label: 'Show AI Rubric Tips Automatically',
                    desc: 'Display structured improvement tips with evaluations.',
                  },
                ] as const
              ).map((item) => {
                const enabled = preferences[item.key]
                return (
                  <div
                    key={item.key}
                    className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-[#090d14]"
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{item.label}</p>
                      <p className="text-slate-500 dark:text-slate-400">{item.desc}</p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      onClick={() => {
                        updatePreferences({ [item.key]: !enabled })
                        notifySaved(`${item.label} ${!enabled ? 'enabled' : 'disabled'} (simulated).`)
                      }}
                      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                        enabled ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <span
                        className={`block h-5 w-5 translate-y-0.5 rounded-full bg-white shadow transition-transform ${
                          enabled ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>
                  </div>
                )
              })}
            </div>
          </TiltCard>

          {/* Practice Defaults */}
          <TiltCard glow="blue" maxTilt={1} className="space-y-4">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-blue-500" />
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                Practice & Account Preferences
              </h2>
            </div>

            <div>
              <label className="mb-1.5 flex items-center justify-between text-xs font-semibold">
                <span>Daily Study Goal</span>
                <span className="font-mono text-emerald-500">
                  {preferences.dailyGoalMinutes} mins/day
                </span>
              </label>
              <input
                type="range"
                min={15}
                max={120}
                step={15}
                value={preferences.dailyGoalMinutes}
                onChange={(e) => {
                  updatePreferences({ dailyGoalMinutes: Number(e.target.value) })
                  notifySaved(`Daily goal updated to ${e.target.value} mins.`)
                }}
                className="w-full accent-emerald-500 cursor-pointer"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold">
                Default Interview Difficulty
              </label>
              <div className="grid grid-cols-3 gap-2">
                {DIFFICULTY_LEVELS.map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      updatePreferences({ defaultDifficulty: lvl as DifficultyLevel })
                      notifySaved(`Default difficulty set to ${lvl}.`)
                    }}
                    className={`rounded-xl border py-2 text-xs font-semibold cursor-pointer ${
                      preferences.defaultDifficulty === lvl
                        ? 'border-blue-500 bg-blue-600 text-white'
                        : 'border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-800 dark:bg-[#090d14] dark:text-slate-300'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </TiltCard>

          {/* Reset Demo Data */}
          <TiltCard glow="none" maxTilt={1} className="flex flex-col justify-between space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-950 dark:text-white">
                Demo Storage Controls
              </h2>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Restore sample interview history, bookmarks, resume template, and contest defaults
                stored in your browser.
              </p>
            </div>
            <div>
              <Button
                variant="outline"
                size="md"
                leftIcon={<RotateCcw className="h-4 w-4" />}
                onClick={() => {
                  resetDemoState()
                  notifySaved('All local demo data restored to defaults.')
                }}
              >
                Reset Local Demo Data
              </Button>
            </div>
          </TiltCard>
        </div>
      </div>
    </AppShell>
  )
}
