import { Moon, Sun } from 'lucide-react'
import type { Theme } from '../hooks/useTheme'

interface ThemeToggleProps {
  theme: Theme
  onToggle: () => void
}

export default function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isDark = theme === 'dark'
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:text-indigo-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
    >
      {isDark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  )
}
