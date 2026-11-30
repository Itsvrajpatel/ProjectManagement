import { Activity, CheckCircle2, FolderKanban, PauseCircle } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import { selectStats } from '../features/projects/selectors'

interface Card {
  label: string
  value: number
  icon: LucideIcon
  /** CSS colour for the icon's tinted background */
  tint: string
}

export default function StatCards() {
  const stats = useAppSelector(selectStats)

  const cards: Card[] = [
    { label: 'Total projects', value: stats.total, icon: FolderKanban, tint: '#6366f1' },
    { label: 'In progress', value: stats['In Progress'], icon: Activity, tint: 'var(--status-progress)' },
    { label: 'Completed', value: stats.Completed, icon: CheckCircle2, tint: 'var(--status-completed)' },
    { label: 'On hold', value: stats['On Hold'], icon: PauseCircle, tint: 'var(--status-hold)' },
  ]

  return (
    <section aria-label="Project summary" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {cards.map(({ label, value, icon: Icon, tint }) => (
        <div
          key={label}
          className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-700 dark:text-slate-100"
            style={{ backgroundColor: `color-mix(in srgb, ${tint} 20%, transparent)` }}
          >
            <Icon size={20} aria-hidden="true" />
          </span>
          <div>
            <div className="text-2xl font-bold leading-none tabular-nums">{value}</div>
            <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{label}</div>
          </div>
        </div>
      ))}
    </section>
  )
}
