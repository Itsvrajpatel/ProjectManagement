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
  const base = 'rounded-lg p-2.5 text-ink-muted hover:bg-surface-2'
  return (
    <div className="flex justify-end gap-1">
      <button
        type="button"
        onClick={() => onEdit(project)}
        aria-label={`Edit ${project.name}`}
        className={`${base} hover:text-accent`}
      >
        <Pencil size={16} />
      </button>
      <button
        type="button"
        onClick={() => onDelete(project)}
        aria-label={`Delete ${project.name}`}
        className={`${base} hover:text-danger`}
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
      <div className="rounded-xl border border-dashed border-line-input p-8 text-center text-ink-muted">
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
            className={`rounded-xl border border-line bg-surface p-4 ${
              isRecent(p.lastUpdated) ? 'row-flash' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="truncate font-medium">{p.name}</div>
                {p.owner && <div className="text-xs text-ink-muted">{p.owner}</div>}
              </div>
              <StatusBadge status={p.status} />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-xs text-ink-muted">Created {formatDate(p.createdAt)}</span>
              <RowActions project={p} onEdit={onEdit} onDelete={onDelete} />
            </div>
          </li>
        ))}
      </ul>

      {/* Tablet and desktop: a real table */}
      <div className="hidden overflow-x-auto rounded-xl border border-line bg-surface md:block">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-line bg-surface-2 text-xs uppercase tracking-wide text-ink-muted">
            <tr>
              <th scope="col" className="px-4 py-3">Project</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-4 py-3">Created</th>
              <th scope="col" className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {projects.map((p) => (
              <tr
                key={rowKey(p)}
                className={`hover:bg-surface-2 ${
                  isRecent(p.lastUpdated) ? 'row-flash' : ''
                }`}
              >
                <td className="px-4 py-3">
                  <div className="font-medium">{p.name}</div>
                  {p.owner && <div className="text-xs text-ink-muted">{p.owner}</div>}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status={p.status} />
                </td>
                <td className="px-4 py-3 text-ink-muted">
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
