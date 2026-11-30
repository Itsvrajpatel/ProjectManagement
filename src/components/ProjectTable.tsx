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

// Changing the key remounts the element, which replays the flash on every update.
const rowKey = (p: Project) => `${p.id}-${p.lastUpdated ?? 0}`

function RowActions({
  project,
  onEdit,
  onDelete,
}: {
  project: Project
  onEdit: (p: Project) => void
  onDelete: (p: Project) => void
}) {
  // p-2.5 + 16px icon = 36px: a comfortable touch target on phones
  const base = 'rounded-lg p-2.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
  return (
    <div className="flex justify-end gap-1">
      <button
        type="button"
        onClick={() => onEdit(project)}
        aria-label={`Edit ${project.name}`}
        className={`${base} hover:text-indigo-600`}
      >
        <Pencil size={16} />
      </button>
      <button
        type="button"
        onClick={() => onDelete(project)}
        aria-label={`Delete ${project.name}`}
        className={`${base} hover:text-red-600`}
      >
        <Trash2 size={16} />
      </button>
    </div>
  )
}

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
    <>
      {/* Phones: one card per project */}
      <ul className="space-y-3 md:hidden">
        {projects.map((p) => (
          <li
            key={rowKey(p)}
            className={`rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 ${
              isRecent(p.lastUpdated) ? 'row-flash' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate font-medium">{p.name}</div>
                {p.owner && <div className="text-xs text-slate-500">{p.owner}</div>}
              </div>
              <StatusBadge status={p.status} />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-slate-500">Created {formatDate(p.createdAt)}</span>
              <RowActions project={p} onEdit={onEdit} onDelete={onDelete} />
            </div>
          </li>
        ))}
      </ul>

      {/* Tablet and desktop: a real table */}
      <div className="hidden overflow-x-auto rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 md:block">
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
                key={rowKey(p)}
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
                  <RowActions project={p} onEdit={onEdit} onDelete={onDelete} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}
