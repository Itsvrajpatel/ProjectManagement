import { createSlice, nanoid } from '@reduxjs/toolkit'
import type { PayloadAction } from '@reduxjs/toolkit'
import { mockProjects } from '../../data/mockProjects'
import type { Project, ProjectStatus, StatusUpdateMessage } from '../../types'

export type StatusFilter = ProjectStatus | 'All'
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
  statusFilter: StatusFilter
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
  statusFilter: 'All',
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
    setStatusFilter(state, action: PayloadAction<StatusFilter>) {
      state.statusFilter = action.payload
    },
    setSort(state, action: PayloadAction<SortOption>) {
      state.sort = action.payload
    },

    /** Dispatched by the WebSocket hook (Phase 5). */
    updateStatusFromSocket(state, action: PayloadAction<StatusUpdateMessage>) {
      const { id, status, timestamp } = action.payload
      const project = state.items.find((p) => p.id === id)
      // Ignore unknown ids (e.g. deleted locally) and no-op changes.
      if (!project || project.status === status) return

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
  setStatusFilter,
  setSort,
  updateStatusFromSocket,
} = projectsSlice.actions

export default projectsSlice.reducer
