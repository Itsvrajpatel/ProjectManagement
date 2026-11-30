import { createSelector } from '@reduxjs/toolkit'
import type { RootState } from '../../app/store'
import { PROJECT_STATUSES } from '../../types'
import type { ProjectStatus } from '../../types'

// Simple "input" selectors: read a slice of state, no computation.
export const selectAllProjects = (state: RootState) => state.projects.items
export const selectSearch = (state: RootState) => state.projects.search
export const selectStatusFilter = (state: RootState) => state.projects.statusFilter
export const selectSort = (state: RootState) => state.projects.sort
export const selectActivity = (state: RootState) => state.projects.activity

/**
 * Search + filter + sort in one memoized selector.
 * It only recomputes when one of its inputs changes.
 */
export const selectFilteredProjects = createSelector(
  [selectAllProjects, selectSearch, selectStatusFilter, selectSort],
  (projects, search, statusFilter, sort) => {
    const query = search.trim().toLowerCase()

    const filtered = projects.filter((p) => {
      const matchesStatus = statusFilter === 'All' || p.status === statusFilter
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
