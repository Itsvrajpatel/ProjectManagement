import { useCallback, useEffect } from 'react'
import { useStore } from 'react-redux'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import type { RootState } from '../app/store'
import { setStatusFilter } from '../features/projects/projectsSlice'
import type { StatusFilter } from '../features/projects/projectsSlice'
import { selectStatusFilter } from '../features/projects/selectors'
import type { ProjectStatus } from '../types'

// Hover-preview bookkeeping lives at module level so every component that uses
// this hook (donut, legend, KPI cards) shares it: a click anywhere cancels a
// pending "restore the old filter".
let restoreTo: StatusFilter | null = null
let restoreTimer: ReturnType<typeof setTimeout> | undefined
const RESTORE_DELAY = 120 // ms; lets the pointer slide between segments without flicker

const cancelRestore = () => {
  clearTimeout(restoreTimer)
  restoreTimer = undefined
}

/**
 * Shared by the KPI cards, the donut and its legend, so they all read and write
 * the same Redux filter (the one the status chips use).
 *
 *  - toggle:       click a status to filter; click the active one to clear.
 *  - startPreview: hovering a donut segment filters immediately...
 *  - endPreview:   ...and leaving it puts back whatever filter was set before.
 */
export function useStatusFilter() {
  const dispatch = useAppDispatch()
  const store = useStore<RootState>() // read the live value, not a stale render's
  const active = useAppSelector(selectStatusFilter)

  const toggle = useCallback(
    (status: ProjectStatus) => {
      cancelRestore()
      restoreTo = null // an explicit click wins over any hover preview
      const current = store.getState().projects.statusFilter
      dispatch(setStatusFilter(current === status ? 'All' : status))
    },
    [dispatch, store],
  )

  const startPreview = useCallback(
    (status: ProjectStatus) => {
      cancelRestore()
      // Remember the filter from before the hover, only on the first segment
      // entered (sliding to a neighbour must not overwrite it).
      if (restoreTo === null) restoreTo = store.getState().projects.statusFilter
      dispatch(setStatusFilter(status))
    },
    [dispatch, store],
  )

  const endPreview = useCallback(() => {
    cancelRestore()
    restoreTimer = setTimeout(() => {
      if (restoreTo !== null) dispatch(setStatusFilter(restoreTo))
      restoreTo = null
    }, RESTORE_DELAY)
  }, [dispatch])

  // If the chart unmounts mid-hover, don't leave a timer behind.
  useEffect(() => cancelRestore, [])

  return { active, toggle, startPreview, endPreview }
}
