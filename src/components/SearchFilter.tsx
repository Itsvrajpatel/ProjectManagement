import { useEffect, useState } from 'react'
import { Search, X } from 'lucide-react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import {
  selectSearch,
  selectSort,
  selectStatusCounts,
} from '../features/projects/selectors'
import { setSearch, setSort } from '../features/projects/projectsSlice'
import type { SortOption } from '../features/projects/projectsSlice'
import InlineSelect from './InlineSelect'
import { useDebounce } from '../hooks/useDebounce'
import { useStatusFilter } from '../hooks/useStatusFilter'
import { PROJECT_STATUSES } from '../types'
import type { ProjectStatus } from '../types'

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'name', label: 'Name (A-Z)' },
]

export default function SearchFilter() {
  const dispatch = useAppDispatch()
  const search = useAppSelector(selectSearch)
  const { selected, isAll, isSelected, toggle, clear } = useStatusFilter()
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

  const hasFilters = input !== '' || selected.length > 0

  const clearFilters = () => {
    setInput('')
    dispatch(setSearch('')) // reset immediately, no need to wait for debounce
    clear()
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={16}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
          />
          <input
            type="search"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Search by project name or owner..."
            aria-label="Search projects"
            className="w-full rounded-lg border border-line-input bg-surface py-2 pl-9 pr-3 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/30"
          />
        </div>

        {/* Phones: the list opens in the page flow, so the chips and table below
            move down instead of being covered. */}
        <InlineSelect
          label="Sort projects"
          value={sort}
          options={SORT_OPTIONS}
          onChange={(value) => dispatch(setSort(value))}
          className="sm:hidden"
        />

        {/* sm and up: the regular themed dropdown that floats over the page. */}
        <select
          value={sort}
          onChange={(e) => dispatch(setSort(e.target.value as SortOption))}
          aria-label="Sort projects"
          className="hidden rounded-lg border border-line-input bg-surface px-3 py-2 text-sm outline-none focus:border-brand-600 focus:ring-2 focus:ring-brand-500/30 sm:inline-flex"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {/* Status chips are multi-select: pick any combination. "All" = none picked. */}
      <div role="group" aria-label="Filter by status" className="flex flex-wrap items-center gap-2">
        {[
          { key: 'All', label: 'All', count: total, active: isAll, onClick: clear },
          ...PROJECT_STATUSES.map((s: ProjectStatus) => ({
            key: s,
            label: s,
            count: counts[s],
            active: isSelected(s),
            onClick: () => toggle(s),
          })),
        ].map((c) => (
          <button
            key={c.key}
            type="button"
            aria-pressed={c.active}
            onClick={c.onClick}
            className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
              c.active
                ? 'border-brand-600 bg-brand-600 text-white'
                : 'border-line-input bg-surface text-ink-muted hover:border-brand-400'
            }`}
          >
            {c.label} <span className="opacity-70">{c.count}</span>
          </button>
        ))}

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex items-center gap-1 px-2 py-1 text-sm text-ink-muted hover:text-danger"
          >
            <X size={14} /> Clear filters
          </button>
        )}
      </div>
    </div>
  )
}
