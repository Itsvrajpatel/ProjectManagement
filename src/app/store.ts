import { configureStore } from '@reduxjs/toolkit'
import projectsReducer, { saveProjects } from '../features/projects/projectsSlice'

export const store = configureStore({
  reducer: {
    projects: projectsReducer,
  },
})

// Persist projects to localStorage whenever they change.
// Compare references so searching/filtering doesn't trigger a write.
let previousItems = store.getState().projects.items
store.subscribe(() => {
  const items = store.getState().projects.items
  if (items !== previousItems) {
    previousItems = items
    saveProjects(items)
  }
})

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
