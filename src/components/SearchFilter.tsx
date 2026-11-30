import { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import {
  selectSearch,
  selectSort,
  selectStatusCounts,
  selectStatusFilter,
} from '../features/projects/selectors'
import {
  setSearch,
  setSort,
  setStatusFilter,
} from '../features/projects/projectsSlice'
import type { SortOption, StatusFilter } from '../features/projects/projectsSlice'
import { useDebounce } from '../hooks/useDebounce'
import { PROJECT_STATUSES } from '../types'

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Name (A-Z)' },
]

export default function SearchFilter() {
  const dispatch = useAppDispatch()
  const search = useAppSelector(selectSearch)
  const statusFilter = useAppSelector(selectStatusFilter)
  const sort = useAppSelector(selectSort)
  const counts = useAppSelector(selectStatusCounts)

  // The input updates instantly (local state), but Redux only receives the
  // value after the user pauses typing, so we don't re-filter on every keystroke.
  const [input, setInput] = useState(search)
  const debouncedInput = useDebounce(input, 300)

  useEffect(() => {
    dispatch(setSearch(debouncedInput))
  }, [debouncedInput, dispatch])

  const total = PROJECT_STATUSES.reduce((sum, s) => sum + counts[s], 0)
  const chips: { value: StatusFilter; label: string; count: number }[] = [
    { value: 'All', label: 'All', count: total },
    ...PROJECT_STATUSES.map((s) => ({ value: s, label: s, count: counts[s] })),
  ]

  const hasFilters = input !== '' || statusFilter !== 'All'

  const clearFilters = () => {
    setInput('')
    dispatch(setSearch('')) // reset immediately, no need to wait for debounce
    dispatch(setStatusFilter('All'))
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search by project name or owner..."
            aria-label="Search projects"
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-900"
          />
        </div>

        <select
          value={sort}
          onChange={(e) => dispatch(setSort(e.target.value as SortOption))}
          aria-label="Sort projects"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-900"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {chips.map((c) => {
          const active = statusFilter === c.value
          return (
            <button
              key={c.value}
              type="button"
              aria-pressed={active}
              onClick={() => dispatch(setStatusFilter(c.value))}
              className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
                active
                  ? 'border-indigo-600 bg-indigo-600 text-white'
                  : 'border-slate-300 bg-white text-slate-600 hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              {c.label} <span className="opacity-70">{c.count}</span>
            </button>
          )
        })}

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 px-2 py-1 text-sm text-slate-500 hover:text-red-600"
          >
            <X size={14} /> Clear filters
          </button>
        )}
      </div>
    </div>
  )
}
