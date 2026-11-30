import { useEffect, useState } from 'react'
import { Radio } from 'lucide-react'
import { useAppSelector } from '../app/hooks'
import { selectActivity } from '../features/projects/selectors'
import StatusBadge from './StatusBadge'

const MAX_VISIBLE = 10

function timeAgo(timestamp: number, now: number) {
  const seconds = Math.max(0, Math.round((now - timestamp) / 1000))
  if (seconds < 5) return 'just now'
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  return `${Math.floor(minutes / 60)}h ago`
}

/** Re-renders every few seconds so "12s ago" labels stay fresh. */
function useNow(intervalMs = 5000) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), intervalMs)
    return () => clearInterval(timer)
  }, [intervalMs])
  return now
}

export default function ActivityFeed() {
  const activity = useAppSelector(selectActivity)
  const now = useNow()

  return (
    <section
      aria-label="Live activity"
      className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <Radio size={14} aria-hidden="true" /> Live activity
      </h2>

      {activity.length === 0 ? (
        <p className="py-6 text-center text-sm text-slate-500">
          Waiting for live updates...
        </p>
      ) : (
        <ul className="mt-3 space-y-3">
          {activity.slice(0, MAX_VISIBLE).map((a) => (
            <li key={a.id} className="text-sm">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate font-medium">{a.projectName}</span>
                <span className="shrink-0 text-xs text-slate-500">
                  {timeAgo(a.timestamp, now)}
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                <span>{a.from}</span>
                <span aria-label="changed to">→</span>
                <StatusBadge status={a.to} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
