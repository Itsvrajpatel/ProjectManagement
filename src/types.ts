export const PROJECT_STATUSES = [
  'Planning',
  'In Progress',
  'On Hold',
  'Completed',
] as const

export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

/**
 * Allowed status changes for live (WebSocket) updates.
 * Planning -> In Progress -> Completed, with On Hold as a pause in between.
 * Completed is final: no further changes.
 */
export const STATUS_TRANSITIONS: Record<ProjectStatus, readonly ProjectStatus[]> = {
  Planning: ['In Progress'],
  'In Progress': ['On Hold', 'Completed'],
  'On Hold': ['In Progress'],
  Completed: [],
}

export interface Project {
  id: string
  name: string
  status: ProjectStatus
  createdAt: string // ISO date string
  description?: string
  owner?: string
  lastUpdated?: number // set by live updates, used for the row-flash animation
}

/** Message shape the WebSocket server broadcasts. */
export interface StatusUpdateMessage {
  type: 'STATUS_UPDATE'
  id: string
  status: ProjectStatus
  timestamp: number
}
