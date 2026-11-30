import type { ProjectStatus } from '../types'

const STYLES: Record<ProjectStatus, string> = {
  Planning: 'bg-sky-100 text-sky-700 dark:bg-sky-500/15 dark:text-sky-300',
  'In Progress': 'bg-indigo-100 text-indigo-700 dark:bg-indigo-500/15 dark:text-indigo-300',
  'On Hold': 'bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  Completed: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300',
}

export default function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STYLES[status]}`}>
      {status}
    </span>
  )
}
