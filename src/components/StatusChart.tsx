import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { useAppSelector } from '../app/hooks'
import { selectStats } from '../features/projects/selectors'
import { CHART_ORDER, STATUS_COLOR } from '../statusColors'

interface TooltipProps {
  active?: boolean
  payload?: ReadonlyArray<{ name?: string | number; value?: unknown }>
}

function ChartTooltip({ active, payload }: TooltipProps) {
  const item = payload?.[0]
  if (!active || !item) return null
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md dark:border-slate-700 dark:bg-slate-800">
      <span className="font-medium">{String(item.name)}</span>: {String(item.value)}
    </div>
  )
}

export default function StatusChart() {
  const stats = useAppSelector(selectStats)
  const data = CHART_ORDER.map((status) => ({
    name: status,
    value: stats[status],
  }))
  // Zero-value slices are not drawn, but they still appear in the legend.
  const drawn = data.filter((d) => d.value > 0)

  return (
    <section
      aria-label="Status distribution"
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="text-sm font-semibold">Status distribution</h2>

      {stats.total === 0 ? (
        <p className="py-10 text-center text-sm text-slate-500">No projects to chart yet.</p>
      ) : (
        <>
          <div className="relative mt-2 h-48">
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
                >
                  {drawn.map((d) => (
                    <Cell key={d.name} fill={STATUS_COLOR[d.name]} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>

            {/* Total in the donut hole */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold tabular-nums">{stats.total}</span>
              <span className="text-xs text-slate-500 dark:text-slate-400">projects</span>
            </div>
          </div>

          {/* Legend with visible values: identity is never colour-only */}
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1.5 text-sm">
            {data.map((d) => (
              <li key={d.name} className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: STATUS_COLOR[d.name] }}
                />
                <span className="truncate text-slate-600 dark:text-slate-300">{d.name}</span>
                <span className="ml-auto font-medium tabular-nums">
                  {d.value}
                  <span className="ml-1 text-xs font-normal text-slate-500">
                    {Math.round((d.value / stats.total) * 100)}%
                  </span>
                </span>
              </li>
            ))}
          </ul>

          {/* Table view for screen readers and anyone who prefers numbers */}
          <details className="mt-3 text-xs text-slate-500">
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
