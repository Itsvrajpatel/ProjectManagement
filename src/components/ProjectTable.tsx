import { Pencil, Trash2 } from 'lucide-react'
import type { Project } from '../types'
import StatusBadge from './StatusBadge'

interface ProjectTableProps {
  projects: Project[]
  onEdit: (project: Project) => void
  onDelete: (project: Project) => void
  emptyMessage?: string
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })

// A row counts as "just updated" for a few seconds after a live change.
const isRecent = (lastUpdated?: number) =>
  lastUpdated !== undefined && Date.now() - lastUpdated < 2500

export default function ProjectTable({
  projects,
  onEdit,
  onDelete,
  emptyMessage = 'No projects found.',
}: ProjectTableProps) {
  if (projects.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center text-slate-500 dark:border-slate-700">
        {emptyMessage}
      </div>
    )
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500 dark:border-slate-800 dark:bg-slate-900">
          <tr>
            <th scope="col" className="px-4 py-3">Project</th>
            <th scope="col" className="px-4 py-3">Status</th>
            <th scope="col" className="px-4 py-3">Created</th>
            <th scope="col" className="px-4 py-3 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
          {projects.map((p) => (
            <tr
              // Changing the key remounts the row, which replays the flash on every update.
              key={`${p.id}-${p.lastUpdated ?? 0}`}
              className={`hover:bg-slate-50 dark:hover:bg-slate-800/50 ${
                isRecent(p.lastUpdated) ? 'row-flash' : ''
              }`}
            >
              <td className="px-4 py-3">
                <div className="font-medium">{p.name}</div>
                {p.owner && <div className="text-xs text-slate-500">{p.owner}</div>}
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={p.status} />
              </td>
              <td className="px-4 py-3 text-slate-600 dark:text-slate-400">
                {formatDate(p.createdAt)}
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => onEdit(p)}
                    aria-label={`Edit ${p.name}`}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-indigo-600 dark:hover:bg-slate-800"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(p)}
                    aria-label={`Delete ${p.name}`}
                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
