import { useAppSelector } from '../app/hooks'
import { selectStats } from '../features/projects/selectors'
import { useStatusFilter } from '../hooks/useStatusFilter'
import { CHART_ORDER, STATUS_COLOR } from '../statusColors'

const percent = (part: number, whole: number) =>
  whole === 0 ? 0 : Math.round((part / whole) * 100)

export default function StatCards() {
  const stats = useAppSelector(selectStats)
  const { isSelected, startPreview, endPreview } = useStatusFilter()
  const completion = percent(stats.Completed, stats.total)

  return (
    <section
      aria-label="Project summary"
      className="grid gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,3fr)]"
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

      {/* One card per status (same order and colours as the donut).
          Hovering one filters the list and lights it up; no click needed. */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {CHART_ORDER.map((status) => {
          const selected = isSelected(status)
          const color = STATUS_COLOR[status]
          return (
            <div
              key={status}
              // Hover (or keyboard focus) previews the filter; leaving restores it.
              // Same behaviour as hovering a donut segment.
              role="group"
              tabIndex={0}
              onMouseEnter={() => startPreview(status)}
              onMouseLeave={endPreview}
              onFocus={() => startPreview(status)}
              onBlur={endPreview}
              aria-label={`${status}: ${stats[status]} projects. Hover or focus to filter the list.`}
              className={`flex cursor-default flex-col justify-between rounded-xl border bg-surface p-3 text-left transition-colors sm:p-4 ${
                selected ? 'border-transparent bg-surface-2' : 'border-line'
              }`}
              // a ring in the status colour marks the selected card
              style={
                selected
                  ? { boxShadow: `0 0 0 2px var(--surface), 0 0 0 4px ${color}` }
                  : undefined
              }
            >
              <div className="flex items-center gap-2 text-xs text-ink-muted sm:text-sm">
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                />
                <span className="truncate">{status}</span>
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
          )
        })}
      </div>
    </section>
  )
}
