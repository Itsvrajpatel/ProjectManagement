import { useState } from 'react'
import { Cell, Pie, PieChart, ResponsiveContainer, Sector } from 'recharts'
import type { PieSectorDataItem } from 'recharts'
import { useAppSelector } from '../app/hooks'
import { selectStats } from '../features/projects/selectors'
import { useStatusFilter } from '../hooks/useStatusFilter'
import { CHART_ORDER, STATUS_COLOR } from '../statusColors'
import type { ProjectStatus } from '../types'

const RING_GAP = 8 // px between the ring's edge and the tooltip
const ZOOM = 1.07 // how much the hovered segment grows

// Where the hover tooltip goes. It is always placed BESIDE the ring (never over
// the hole or the segments), at the height of the hovered segment.
interface HoverTip {
  status: ProjectStatus
  value: number
  x: number
  y: number
  side: 'left' | 'right'
}

interface SectorGeometry {
  cx?: number
  cy?: number
  midAngle?: number
  outerRadius?: number
}

export default function StatusChart() {
  const stats = useAppSelector(selectStats)
  const { isAll, isSelected, toggle, startPreview, endPreview } = useStatusFilter()
  const [tip, setTip] = useState<HoverTip | null>(null)

  const showTip = (sector: SectorGeometry, status: ProjectStatus, value: number) => {
    const { cx = 0, cy = 0, midAngle = 0, outerRadius = 0 } = sector
    // Recharts measures angles counter-clockwise from 3 o'clock.
    const rad = (-midAngle * Math.PI) / 180
    const side = Math.cos(rad) >= 0 ? 'right' : 'left'
    // Past the ring's full width, so it can never overlap the donut.
    const x = cx + (side === 'right' ? 1 : -1) * (outerRadius + RING_GAP)
    // Same height as the segment, kept inside the chart box.
    const y = Math.min(Math.max(cy + outerRadius * Math.sin(rad), 22), cy * 2 - 22)
    setTip({ status, value, x, y, side })
  }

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
              {/* accessibilityLayer off: it makes the chart focusable, which drew a
                  focus box on click. Keyboard users use the legend and KPI cards. */}
              <PieChart accessibilityLayer={false}>
                <Pie
                  data={drawn}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="52%"
                  outerRadius="80%" // leaves room beside the ring for the tooltip
                  rootTabIndex={-1} // keep the donut out of the Tab order (legend + KPI cards are the keyboard path)
                  paddingAngle={2} // the 2px surface gap between segments
                  stroke="none"
                  cornerRadius={4}
                  // Hovering a segment filters the list; leaving restores the old filter.
                  onMouseEnter={(sector: SectorGeometry, index: number) => {
                    startPreview(drawn[index].name)
                    showTip(sector, drawn[index].name, drawn[index].value)
                  }}
                  onMouseLeave={() => {
                    endPreview()
                    setTip(null)
                  }}
                  // The hovered (or selected) segment zooms out from the donut's centre.
                  shape={(props: PieSectorDataItem, index?: string | number) => {
                    const zoomed = isSelected(drawn[Number(index)]?.name)
                    return (
                      <g
                        style={{
                          transformOrigin: `${props.cx}px ${props.cy}px`,
                          transform: zoomed ? `scale(${ZOOM})` : 'scale(1)',
                          transition: 'transform 180ms ease-out',
                        }}
                      >
                        <Sector {...props} />
                      </g>
                    )
                  }}
                >
                  {drawn.map((d) => (
                    <Cell
                      key={d.name}
                      fill={STATUS_COLOR[d.name]}
                      // when a status is selected, fade the other segments
                      fillOpacity={isAll || isSelected(d.name) ? 1 : 0.3}
                    />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>

            {/* Total in the donut hole */}
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-2xl font-bold tabular-nums">{stats.total}</span>
              <span className="text-xs text-ink-muted">projects</span>
            </div>

            {/* Hover tooltip: solid surface, above everything, beside the ring */}
            {tip && (
              <div
                role="presentation"
                className="pointer-events-none absolute z-10 rounded-lg border border-l-[3px] border-line bg-surface px-2.5 py-1.5 shadow-lg"
                style={{
                  left: tip.x,
                  top: tip.y,
                  transform: `translate(${tip.side === 'right' ? '0' : '-100%'}, -50%)`,
                  // the left edge carries the status colour (compact: no extra dot)
                  borderLeftColor: STATUS_COLOR[tip.status],
                }}
              >
                <div className="whitespace-nowrap text-xs text-ink-muted">{tip.status}</div>
                <div className="text-sm font-semibold tabular-nums">{tip.value}</div>
              </div>
            )}
          </div>

          {/* Legend with visible values: identity is never colour-only */}
          {/* The legend doubles as the keyboard-accessible way to filter */}
          <ul className="mt-3 grid grid-cols-2 gap-1 text-sm">
            {data.map((d) => {
              const selected = isSelected(d.name)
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
