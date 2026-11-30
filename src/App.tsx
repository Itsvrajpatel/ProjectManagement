import { PROJECT_STATUSES } from './types'

// Phase 1 placeholder: proves React + TypeScript + Tailwind are wired up.
// Real layout arrives in later phases.
function App() {
  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-bold tracking-tight">Project Dashboard</h1>
      <p className="mt-1 text-slate-500">Phase 1 setup complete.</p>
      <ul className="mt-6 flex flex-wrap gap-2">
        {PROJECT_STATUSES.map((s) => (
          <li key={s} className="rounded-full bg-indigo-100 px-3 py-1 text-sm font-medium text-indigo-700">
            {s}
          </li>
        ))}
      </ul>
    </main>
  )
}

export default App
