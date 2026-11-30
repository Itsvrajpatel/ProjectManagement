import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useAppDispatch, useAppSelector } from './app/hooks'
import { selectFilteredProjects, selectStats } from './features/projects/selectors'
import { deleteProject } from './features/projects/projectsSlice'
import ActivityFeed from './components/ActivityFeed'
import ConfirmDialog from './components/ConfirmDialog'
import ConnectionBadge from './components/ConnectionBadge'
import DashboardSkeleton from './components/Skeleton'
import ProjectForm from './components/ProjectForm'
import ProjectTable from './components/ProjectTable'
import SearchFilter from './components/SearchFilter'
import StatCards from './components/StatCards'
import StatusChart from './components/StatusChart'
import ThemeToggle from './components/ThemeToggle'
import { useProjectSocket } from './hooks/useProjectSocket'
import { useSimulatedLoad } from './hooks/useSimulatedLoad'
import { useTheme } from './hooks/useTheme'
import type { Project } from './types'

// Which modal (if any) is open. A union type makes impossible states impossible.
type FormState = { mode: 'closed' } | { mode: 'add' } | { mode: 'edit'; project: Project }

function App() {
  const dispatch = useAppDispatch()
  const projects = useAppSelector(selectFilteredProjects)
  const stats = useAppSelector(selectStats)
  const connection = useProjectSocket()
  const { theme, toggleTheme } = useTheme()
  const loading = useSimulatedLoad(600)

  const [form, setForm] = useState<FormState>({ mode: 'closed' })
  const [deleting, setDeleting] = useState<Project | null>(null)

  const closeForm = () => setForm({ mode: 'closed' })

  return (
    <main className="mx-auto max-w-7xl p-4 sm:p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Projects</h1>
          <p className="text-sm text-slate-500">{stats.total} projects in total</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <ConnectionBadge status={connection} />
          <ThemeToggle theme={theme} onToggle={toggleTheme} />
          <button
            type="button"
            onClick={() => setForm({ mode: 'add' })}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus size={16} /> Add project
          </button>
        </div>
      </header>

      {loading ? (
        <DashboardSkeleton />
      ) : (
        <>
          <div className="mt-6">
            <StatCards />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {/* Main column: search, filters and the project table */}
            <div className="space-y-4 lg:col-span-2">
              <SearchFilter />

              <p className="text-sm text-slate-500" aria-live="polite">
                Showing {projects.length} of {stats.total} projects
              </p>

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

            {/* Side column: chart and live activity */}
            <aside className="space-y-6">
              <StatusChart />
              <ActivityFeed />
            </aside>
          </div>
        </>
      )}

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
