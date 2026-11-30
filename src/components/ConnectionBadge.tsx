import type { ConnectionStatus } from '../hooks/useProjectSocket'

const CONFIG: Record<ConnectionStatus, { label: string; dot: string; text: string; pulse: boolean }> = {
  connected: { label: 'Live', dot: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-300', pulse: true },
  connecting: { label: 'Connecting...', dot: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-300', pulse: false },
  reconnecting: { label: 'Reconnecting...', dot: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-300', pulse: false },
}

export default function ConnectionBadge({ status }: { status: ConnectionStatus }) {
  const c = CONFIG[status]
  return (
    <span
      role="status"
      className={`inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium dark:border-slate-800 dark:bg-slate-900 ${c.text}`}
    >
      <span className="relative flex h-2 w-2">
        {c.pulse && (
          <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${c.dot}`} />
        )}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${c.dot}`} />
      </span>
      {c.label}
    </span>
  )
}
