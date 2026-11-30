export const PROJECT_STATUSES = [
  'Planning',
  'In Progress',
  'On Hold',
  'Completed',
] as const

export type ProjectStatus = (typeof PROJECT_STATUSES)[number]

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
