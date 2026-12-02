import { createSlice, nanoid } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { mockProjects } from '../../data/mockProjects'
import { STATUS_TRANSITIONS } from '../../types'
import type { Project, ProjectStatus, StatusUpdateMessage } from '../../types'

export type SortOption = 'newest' | 'oldest' | 'name'

export interface ActivityItem {
  id: string
  projectId: string
  projectName: string
  from: ProjectStatus
  to: ProjectStatus
  timestamp: number
}

export interface ProjectsState {
  items: Project[]
  search: string
  statusFilters: ProjectStatus[] // selected statuses; empty array = show all
  sort: SortOption
  activity: ActivityItem[] // newest first, capped at MAX_ACTIVITY
}

const STORAGE_KEY = 'pm-dashboard:projects'
const MAX_ACTIVITY = 20

/** Read saved projects from localStorage, falling back to mock data. */
function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      const parsed: unknown = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed as Project[]
    }
  } catch {
    // corrupted or unavailable storage: ignore and use mock data
  }
  return mockProjects
}

export function saveProjects(items: Project[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {
    // storage full or blocked: app still works, just won't persist
  }
}

const initialState: ProjectsState = {
  items: loadProjects(),
  search: '',
  statusFilters: [],
  sort: 'newest',
  activity: [],
}

type NewProject = Pick<Project, 'name' | 'status' | 'description' | 'owner'>

const projectsSlice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    // `prepare` generates the id and date, so the reducer itself stays pure.
    addProject: {
      reducer(state, action: PayloadAction<Project>) {
        state.items.unshift(action.payload)
      },
      prepare(data: NewProject) {
        return {
          payload: {
            ...data,
            id: nanoid(),
            createdAt: new Date().toISOString(),
          } satisfies Project,
        }
      },
    },

    updateProject(
      state,
      action: PayloadAction<Partial<Project> & Pick<Project, 'id'>>,
    ) {
      const project = state.items.find((p) => p.id === action.payload.id)
      if (project) Object.assign(project, action.payload)
    },

    deleteProject(state, action: PayloadAction<string>) {
      state.items = state.items.filter((p) => p.id !== action.payload)
    },

    setSearch(state, action: PayloadAction<string>) {
      state.search = action.payload
    },
    /** Add the status to the selection, or remove it if already selected. */
    toggleStatusFilter(state, action: PayloadAction<ProjectStatus>) {
      const status = action.payload
      state.statusFilters = state.statusFilters.includes(status)
        ? state.statusFilters.filter((s) => s !== status)
        : [...state.statusFilters, status]
    },
    /** Replace the whole selection ([] clears it). Used by hover preview and "All". */
    setStatusFilters(state, action: PayloadAction<ProjectStatus[]>) {
      state.statusFilters = action.payload
    },
    setSort(state, action: PayloadAction<SortOption>) {
      state.sort = action.payload
    },

    /** Dispatched by the WebSocket hook (Phase 5). */
    updateStatusFromSocket(state, action: PayloadAction<StatusUpdateMessage>) {
      const { id, status, timestamp } = action.payload
      const project = state.items.find((p) => p.id === id)
      // Ignore unknown ids (e.g. deleted locally), no-op changes, and any
      // change that isn't an allowed step (Completed is final).
      if (!project || project.status === status) return
      if (!STATUS_TRANSITIONS[project.status].includes(status)) return

      state.activity.unshift({
        id: nanoid(),
        projectId: id,
        projectName: project.name,
        from: project.status,
        to: status,
        timestamp,
      })
      state.activity.length = Math.min(state.activity.length, MAX_ACTIVITY)

      project.status = status
      project.lastUpdated = timestamp
    },
  },
})

export const {
  addProject,
  updateProject,
  deleteProject,
  setSearch,
  toggleStatusFilter,
  setStatusFilters,
  setSort,
  updateStatusFromSocket,
} = projectsSlice.actions

export default projectsSlice.reducer
