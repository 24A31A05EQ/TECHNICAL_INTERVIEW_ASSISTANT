import { Moon, Sun } from 'lucide-react'
import { useTheme } from '../../context/useTheme'

interface ThemeToggleProps {
  showLabel?: boolean
}

export function ThemeToggle({ showLabel = false }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme()

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 transition-all duration-200 hover:border-emerald-500/50 hover:text-emerald-600 dark:border-slate-800 dark:bg-[#0e141d] dark:text-slate-200 dark:hover:border-emerald-500/40 dark:hover:text-emerald-400 cursor-pointer"
    >
      {isDark ? (
        <Sun className="h-4 w-4 text-orange-400" />
      ) : (
        <Moon className="h-4 w-4 text-blue-600" />
      )}
      {showLabel && <span>{isDark ? 'Light Mode' : 'Dark Mode'}</span>}
    </button>
  )
}
