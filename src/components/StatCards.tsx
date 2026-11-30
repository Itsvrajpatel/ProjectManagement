import { useAppSelector } from '../app/hooks'
import { selectStats } from '../features/projects/selectors'
import { STATUS_COLOR } from '../statusColors'
import type { ProjectStatus } from '../types'

// The three secondary figures, in the same colours as the chart and badges.
const SECONDARY: { status: ProjectStatus; label: string }[] = [
  { status: 'In Progress', label: 'In progress' },
  { status: 'Completed', label: 'Completed' },
  { status: 'On Hold', label: 'On hold' },
]

const percent = (part: number, whole: number) =>
  whole === 0 ? 0 : Math.round((part / whole) * 100)

export default function StatCards() {
  const stats = useAppSelector(selectStats)
  const completion = percent(stats.Completed, stats.total)

  return (
    <section
      aria-label="Project summary"
      className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,3fr)]"
    >
      {/* Hero: the one number the page is about, so it is the loudest thing on it */}
      <div className="rounded-xl bg-brand-600 p-4 text-white sm:p-6">
        <div className="text-sm font-medium text-white/90">Total projects</div>
        <div className="mt-2 font-display text-5xl font-bold leading-none tabular-nums">
          {stats.total}
        </div>

        <div className="mt-4 flex items-center justify-between text-xs text-white/90">
          <span>Completion</span>
          <span className="tabular-nums">{completion}%</span>
        </div>
        <div
          role="progressbar"
          aria-label="Share of projects completed"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={completion}
          className="mt-2 h-2 overflow-hidden rounded-full bg-white/25"
        >
          <div
            className="h-full rounded-full bg-white transition-[width] duration-500 motion-reduce:transition-none"
            style={{ width: `${completion}%` }}
          />
        </div>
      </div>

      {/* Secondary: quieter, always three across so they never orphan */}
      <div className="grid grid-cols-3 gap-3">
        {SECONDARY.map(({ status, label }) => (
          <div
            key={status}
            className="flex flex-col justify-between rounded-xl border border-line bg-surface p-3 sm:p-4"
          >
            <div className="flex items-center gap-2 text-xs text-ink-muted sm:text-sm">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: STATUS_COLOR[status] }}
              />
              <span className="truncate">{label}</span>
            </div>
            <div className="mt-3">
              <div className="font-display text-3xl font-bold leading-none tabular-nums sm:text-4xl">
                {stats[status]}
              </div>
              <div className="mt-1 text-xs text-ink-muted tabular-nums">
                {percent(stats[status], stats.total)}% of total
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
