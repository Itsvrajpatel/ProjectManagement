import { useCallback, useEffect } from 'react'
import { useStore } from 'react-redux'
import { useAppDispatch, useAppSelector } from '../app/hooks'
import type { RootState } from '../app/store'
import {
  setStatusFilters,
  toggleStatusFilter,
} from '../features/projects/projectsSlice'
import { selectStatusFilters } from '../features/projects/selectors'
import type { ProjectStatus } from '../types'

// Hover-preview bookkeeping lives at module level so every component that uses
// this hook (donut, KPI cards) shares it: a click anywhere cancels a pending
// "restore the old selection".
let restoreTo: ProjectStatus[] | null = null
let restoreTimer: ReturnType<typeof setTimeout> | undefined
const RESTORE_DELAY = 120 // ms; lets the pointer slide between segments without flicker

const cancelRestore = () => {
  clearTimeout(restoreTimer)
  restoreTimer = undefined
}

/**
 * Shared by the status chips, the KPI cards, the donut and its legend, so they
 * all read and write the same Redux selection. Several statuses can be selected
 * at once; an empty selection means "All".
 *
 *  - toggle:       click to add a status to the selection, or remove it.
 *  - startPreview: hovering a KPI card / donut segment temporarily shows ONLY
 *                  that status...
 *  - endPreview:   ...and leaving puts back the selection that existed before.
 */
export function useStatusFilter() {
  const dispatch = useAppDispatch()
  const store = useStore<RootState>() // read the live value, not a stale render's
  const selected = useAppSelector(selectStatusFilters)

  const toggle = useCallback(
    (status: ProjectStatus) => {
      cancelRestore()
      restoreTo = null // an explicit click wins over any hover preview
      dispatch(toggleStatusFilter(status))
    },
    [dispatch],
  )

  /** Empty the selection (the "All" chip and "Clear filters"). */
  const clear = useCallback(() => {
    cancelRestore()
    restoreTo = null
    dispatch(setStatusFilters([]))
  }, [dispatch])

  const startPreview = useCallback(
    (status: ProjectStatus) => {
      cancelRestore()
      // Remember the selection from before the hover, only on the first target
      // entered (sliding to a neighbour must not overwrite it).
      if (restoreTo === null) restoreTo = store.getState().projects.statusFilters
      dispatch(setStatusFilters([status]))
    },
    [dispatch, store],
  )

  const endPreview = useCallback(() => {
    cancelRestore()
    restoreTimer = setTimeout(() => {
      if (restoreTo !== null) dispatch(setStatusFilters(restoreTo))
      restoreTo = null
    }, RESTORE_DELAY)
  }, [dispatch])

  // If the component unmounts mid-hover, don't leave a timer behind.
  useEffect(() => cancelRestore, [])

  /** True when nothing is selected, i.e. the list shows every status. */
  const isAll = selected.length === 0
  /** Highlight a status when it is selected (or when nothing is: all are "on"). */
  const isSelected = (status: ProjectStatus) => selected.includes(status)

  return { selected, isAll, isSelected, toggle, clear, startPreview, endPreview }
}
