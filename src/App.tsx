import { useAppDispatch, useAppSelector } from './app/hooks'
import {
  selectFilteredProjects,
  selectStats,
} from './features/projects/selectors'
import { addProject, deleteProject } from './features/projects/projectsSlice'

// Phase 2 checkpoint: an UNSTYLED view that proves the Redux store works.
// This whole file is replaced by the real layout in Phases 3-6.
function App() {
  const dispatch = useAppDispatch()
  const projects = useAppSelector(selectFilteredProjects)
  const stats = useAppSelector(selectStats)

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-bold">Project Dashboard (Phase 2 checkpoint)</h1>
      <p className="mt-1 text-slate-500">
        Total: {stats.total} | Planning: {stats.Planning} | In Progress:{' '}
        {stats['In Progress']} | On Hold: {stats['On Hold']} | Completed:{' '}
        {stats.Completed}
      </p>

      <button
        className="mt-4 rounded bg-indigo-600 px-3 py-1 text-white"
        onClick={() =>
          dispatch(addProject({ name: `Test Project ${Date.now() % 1000}`, status: 'Planning' }))
        }
      >
        Add test project
      </button>

      <ul className="mt-4 space-y-1">
        {projects.map((p) => (
          <li key={p.id} className="flex items-center justify-between border-b py-1">
            <span>
              {p.name} - {p.status} - {new Date(p.createdAt).toLocaleDateString()}
            </span>
            <button
              className="text-red-600"
              onClick={() => dispatch(deleteProject(p.id))}
            >
              delete
            </button>
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
