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
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-200"
      style={{ backgroundColor: `color-mix(in srgb, ${color} 16%, transparent)` }}
    >
      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      {status}
    </span>
  )
}
