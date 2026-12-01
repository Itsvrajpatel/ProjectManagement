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
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* Keyboard users can jump past the header controls */}
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-medium"
      >
        Skip to projects
      </a>

      {/* Header: one clear title, one primary action, quiet utilities */}
      <header className="relative flex flex-col gap-4 border-b border-line pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="pr-12 sm:pr-0">
          <p className="text-xs font-medium uppercase tracking-widest text-accent">
            Workspace overview
          </p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Projects</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {stats.total} projects · {stats['In Progress']} in progress
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Phones: "Add project" comes first, then the connection status.
              From `sm` up the order is status, theme, "Add project". */}
          <div className="order-2 sm:order-1">
            <ConnectionBadge status={connection} />
          </div>
          {/* Phones: pinned to the header's top-right corner. From `sm` up it
              drops back into the controls row. */}
          <div className="absolute right-0 top-0 sm:static sm:order-2">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
          </div>
          <button
            type="button"
            onClick={() => setForm({ mode: 'add' })}
            className="order-1 inline-flex items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-brand-700 sm:order-3"
          >
            <Plus size={16} /> Add project
          </button>
        </div>
      </header>

      <div id="content">
        {loading ? (
          <DashboardSkeleton />
        ) : (
          <>
            <div className="mt-6">
              <StatCards />
            </div>

            {/* Table gets all the flexible width; the sidebar is a fixed 22rem on xl */}
            <div className="mt-8 grid gap-8 xl:grid-cols-[minmax(0,1fr)_22rem]">
              {/* Main column: the thing people came here to work with */}
              <section aria-labelledby="projects-heading" className="min-w-0 space-y-4">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 id="projects-heading" className="text-lg font-semibold">
                    All projects
                  </h2>
                  <p className="text-sm text-ink-muted tabular-nums" aria-live="polite">
                    Showing {projects.length} of {stats.total} projects
                  </p>
                </div>

                <SearchFilter />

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
              </section>

              {/* Side column: chart and live activity (side by side on tablets) */}
              <aside
                aria-label="Insights"
                // Phones: chart + live activity come first, above the project list.
                // From `md` up they return to their usual place (below / beside it).
                className="order-first grid content-start items-start gap-6 md:order-none md:grid-cols-2 xl:grid-cols-1"
              >
                <StatusChart />
                <ActivityFeed />
              </aside>
            </div>
          </>
        )}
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
