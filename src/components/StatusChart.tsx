import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useAppSelector } from '../app/hooks'
import { selectStats } from '../features/projects/selectors'
import { useStatusFilter } from '../hooks/useStatusFilter'
import { CHART_ORDER, STATUS_COLOR } from '../statusColors'

interface TooltipProps {
  active?: boolean
  payload?: ReadonlyArray<{ name?: string | number; value?: unknown }>
}

function ChartTooltip({ active, payload }: TooltipProps) {
  const item = payload?.[0]
  if (!active || !item) return null
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-xs shadow-md">
      <span className="font-medium">{String(item.name)}</span>: {String(item.value)}
    </div>
  )
}

export default function StatusChart() {
  const stats = useAppSelector(selectStats)
  const { active, toggle } = useStatusFilter()
  const data = CHART_ORDER.map((status) => ({
    name: status,
    value: stats[status],
  }))
  // Zero-value slices are not drawn, but they still appear in the legend.
  const drawn = data.filter((d) => d.value > 0)

  return (
    <section
      aria-label="Status distribution"
      className="rounded-xl border border-line bg-surface p-4"
    >
      <h2 className="text-sm font-semibold">Status distribution</h2>

      {stats.total === 0 ? (
        <p className="py-8 text-center text-sm text-ink-muted">No projects to chart yet.</p>
      ) : (
        <>
          <div className="relative mt-2 h-48 [&_.recharts-pie-sector]:cursor-pointer">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={drawn}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="62%"
                  outerRadius="95%"
                  paddingAngle={2} // the 2px surface gap between segments
                  stroke="none"
                  cornerRadius={4}
                  // click a segment to filter the list; click it again to clear
                  onClick={(_segment, index: number) => toggle(drawn[index].name)}
                >
                  {drawn.map((d) => (
                    <Cell
                      key={d.name}
                      fill={STATUS_COLOR[d.name]}
                      // when a status is selected, fade the other segments
                      fillOpacity={active === 'All' || active === d.name ? 1 : 0.3}
                    />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Total in the donut hole */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-2xl font-bold tabular-nums">{stats.total}</span>
              <span className="text-xs text-ink-muted">projects</span>
            </div>
          </div>

          {/* Legend with visible values: identity is never colour-only */}
          {/* The legend doubles as the keyboard-accessible way to filter */}
          <ul className="mt-3 grid grid-cols-2 gap-1 text-sm">
            {data.map((d) => {
              const selected = active === d.name
              return (
                <li key={d.name}>
                  <button
                    type="button"
                    onClick={() => toggle(d.name)}
                    aria-pressed={selected}
                    aria-label={`Filter by ${d.name}`}
                    className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left hover:bg-surface-2 ${
                      selected ? 'bg-surface-2 font-semibold' : ''
                    }`}
                  >
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: STATUS_COLOR[d.name] }}
                    />
                    <span className="truncate text-ink-muted">{d.name}</span>
                    <span className="ml-auto font-medium tabular-nums">
                      {d.value}
                      <span className="ml-1 text-xs font-normal text-ink-muted">
                        {Math.round((d.value / stats.total) * 100)}%
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>

          {/* Table view for screen readers and anyone who prefers numbers */}
          <details className="mt-3 text-xs text-ink-muted">
            <summary className="cursor-pointer select-none">View as table</summary>
            <table className="mt-2 w-full text-left">
              <thead>
                <tr>
                  <th scope="col" className="py-1 font-medium">Status</th>
                  <th scope="col" className="py-1 text-right font-medium">Projects</th>
                </tr>
              </thead>
              <tbody>
                {data.map((d) => (
                  <tr key={d.name}>
                    <td className="py-0.5">{d.name}</td>
                    <td className="py-0.5 text-right tabular-nums">{d.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  )
}
