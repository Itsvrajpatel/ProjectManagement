import type { ProjectStatus } from './types'

/** CSS variable per status (values live in index.css, light + dark). */
export const STATUS_COLOR: Record<ProjectStatus, string> = {
  Planning: 'var(--status-planning)',
  'In Progress': 'var(--status-progress)',
  Completed: 'var(--status-completed)',
  'On Hold': 'var(--status-hold)',
}

/**
 * Fixed order for charts. This order (blue, orange, aqua, yellow) was run
 * through the palette validator, including the donut's wrap-around pair.
 */
export const CHART_ORDER: ProjectStatus[] = [
  'Planning',
  'In Progress',
  'Completed',
  'On Hold',
]
