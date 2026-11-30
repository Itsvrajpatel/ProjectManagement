import { useCallback } from 'react'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import { setStatusFilter } from '../features/projects/projectsSlice'
import { selectStatusFilter } from '../features/projects/selectors'
import type { ProjectStatus } from '../types'

/**
 * Shared by the KPI cards, the donut and its legend, so they all read and write
 * the same Redux filter (the one the status chips use). Clicking the status
 * that is already active clears the filter.
 */
export function useStatusFilter() {
  const dispatch = useAppDispatch()
  const active = useAppSelector(selectStatusFilter)

  const toggle = useCallback(
    (status: ProjectStatus) => {
      dispatch(setStatusFilter(active === status ? 'All' : status))
    },
    [active, dispatch],
  )

  return { active, toggle }
}
