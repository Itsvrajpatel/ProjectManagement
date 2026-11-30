import { createSelector } from '@reduxjs/toolkit'
import type { RootState } from '../../app/store'
import { PROJECT_STATUSES } from '../../types'
import type { ProjectStatus } from '../../types'

// Simple "input" selectors: read a slice of state, no computation.
export const selectAllProjects = (state: RootState) => state.projects.items
export const selectSearch = (state: RootState) => state.projects.search
export const selectStatusFilters = (state: RootState) => state.projects.statusFilters
export const selectSort = (state: RootState) => state.projects.sort
export const selectActivity = (state: RootState) => state.projects.activity

/**
 * Search + filter + sort in one memoized selector.
 * It only recomputes when one of its inputs changes.
 */
export const selectFilteredProjects = createSelector(
  [selectAllProjects, selectSearch, selectStatusFilters, selectSort],
  (projects, search, statusFilters, sort) => {
    const query = search.trim().toLowerCase()

    const filtered = projects.filter((p) => {
      // no statuses selected = everything; otherwise any selected status matches (OR)
      const matchesStatus = statusFilters.length === 0 || statusFilters.includes(p.status)
      const matchesSearch =
        !query ||
        p.name.toLowerCase().includes(query) ||
        (p.owner?.toLowerCase().includes(query) ?? false)
      return matchesStatus && matchesSearch
    })

    // filter() returned a new array, so sorting it doesn't mutate state.
    return filtered.sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name)
      const diff = Date.parse(a.createdAt) - Date.parse(b.createdAt)
      return sort === 'newest' ? -diff : diff
    })
  },
)

/** Count of projects per status, used by the stat cards and the chart. */
export const selectStatusCounts = createSelector([selectAllProjects], (projects) => {
  const counts = Object.fromEntries(
    PROJECT_STATUSES.map((s) => [s, 0]),
  ) as Record<ProjectStatus, number>
  for (const p of projects) counts[p.status]++
  return counts
})

export const selectStats = createSelector(
  [selectAllProjects, selectStatusCounts],
  (projects, counts) => ({
    total: projects.length,
    ...counts,
  }),
)
