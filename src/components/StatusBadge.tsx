import { STATUS_COLOR } from '../statusColors'
import type { ProjectStatus } from '../types'

/**
 * The colour lives on the dot and a faint tint; the text stays in the normal
 * text ink so it is always readable.
 */
export default function StatusBadge({ status }: { status: ProjectStatus }) {
  const color = STATUS_COLOR[status]
  return (
    <span
      className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium text-ink"
      style={{ backgroundColor: `color-mix(in srgb, ${color} 16%, transparent)` }}
    >
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {status}
    </span>
  )
}
