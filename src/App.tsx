import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useAppDispatch, useAppSelector } from './app/hooks'
import { selectFilteredProjects, selectStats } from './features/projects/selectors'
import { deleteProject } from './features/projects/projectsSlice'
import ConfirmDialog from './components/ConfirmDialog'
import ConnectionBadge from './components/ConnectionBadge'
import ProjectForm from './components/ProjectForm'
import { useProjectSocket } from './hooks/useProjectSocket'
import ProjectTable from './components/ProjectTable'
import SearchFilter from './components/SearchFilter'
import type { Project } from './types'

// Which modal (if any) is open. A union type makes impossible states impossible.
type FormState = { mode: 'closed' } | { mode: 'add' } | { mode: 'edit'; project: Project }

// Phase 3: basic layout + CRUD. Search/filter (Phase 4), charts (Phase 6)
// and the full responsive layout (Phase 7) come later.
function App() {
  const dispatch = useAppDispatch()
  const projects = useAppSelector(selectFilteredProjects)
  const stats = useAppSelector(selectStats)
  const connection = useProjectSocket()

  const [form, setForm] = useState<FormState>({ mode: 'closed' })
  const [deleting, setDeleting] = useState<Project | null>(null)

  const closeForm = () => setForm({ mode: 'closed' })

  return (
    <main className="mx-auto max-w-5xl p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
          <p className="text-sm text-slate-500">{stats.total} projects in total</p>
        </div>
        <div className="flex items-center gap-3">
          <ConnectionBadge status={connection} />
          <button
            type="button"
            onClick={() => setForm({ mode: 'add' })}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={16} /> Add project
          </button>
        </div>
      </header>

      <div className="mt-6">
        <SearchFilter />
      </div>

      <p className="mt-4 text-sm text-slate-500" aria-live="polite">
        Showing {projects.length} of {stats.total} projects
      </p>

      <div className="mt-2">
        <ProjectTable
          projects={projects}
          emptyMessage={
            stats.total === 0
              ? 'No projects yet. Click "Add project" to create one.'
              : 'No projects match your search or filters.'
          }
          onEdit={(project) => setForm({ mode: 'edit', project })}
          onDelete={setDeleting}
        />
      </div>

      {form.mode !== 'closed' && (
        <ProjectForm
          // key forces a fresh form state when switching between projects
          key={form.mode === 'edit' ? form.project.id : 'new'}
          project={form.mode === 'edit' ? form.project : undefined}
          onClose={closeForm}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Delete project?"
          message={`"${deleting.name}" will be permanently removed. This can't be undone.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            dispatch(deleteProject(deleting.id))
            setDeleting(null)
          }}
        />
      )}
    </main>
  )
}

export default App
