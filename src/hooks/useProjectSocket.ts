import { useEffect, useState } from 'react'
import { useStore } from 'react-redux'
import { useAppDispatch } from '../app/hooks'
import type { RootState } from '../app/store'
import { updateStatusFromSocket } from '../features/projects/projectsSlice'
import { PROJECT_STATUSES } from '../types'
import type { StatusUpdateMessage } from '../types'

export type ConnectionStatus = 'connecting' | 'connected' | 'reconnecting'

const WS_URL = import.meta.env.VITE_WS_URL ?? 'ws://localhost:8080'
const BASE_DELAY = 1000
const MAX_DELAY = 15000

/** Runtime check: never trust data that arrives over the network. */
function isStatusUpdate(data: unknown): data is StatusUpdateMessage {
  if (typeof data !== 'object' || data === null) return false
  const m = data as Record<string, unknown>
  return (
    m.type === 'STATUS_UPDATE' &&
    typeof m.id === 'string' &&
    typeof m.timestamp === 'number' &&
    (PROJECT_STATUSES as readonly unknown[]).includes(m.status)
  )
}

/**
 * Connects to the WebSocket server, dispatches incoming status updates to
 * Redux, and reconnects with exponential backoff if the connection drops.
 */
export function useProjectSocket(): ConnectionStatus {
  const dispatch = useAppDispatch()
  const store = useStore<RootState>() // read state on demand, without subscribing
  const [status, setStatus] = useState<ConnectionStatus>('connecting')

  useEffect(() => {
    let socket: WebSocket | null = null
    let retryTimer: ReturnType<typeof setTimeout> | undefined
    let attempt = 0
    let disposed = false // set on unmount so we don't reconnect afterwards

    // Tell the server which projects exist (and their current status) so it
    // only updates real ones and picks valid next steps.
    const snapshot = () =>
      store
        .getState()
        .projects.items.map(({ id, status }) => ({ id, status }))
    let lastSynced = ''
    const sendSync = () => {
      if (socket?.readyState !== WebSocket.OPEN) return
      const projects = snapshot()
      const key = JSON.stringify(projects)
      if (key === lastSynced) return
      lastSynced = key
      socket.send(JSON.stringify({ type: 'SYNC', projects }))
    }

    // Re-sync whenever a project is added/deleted or its status is changed
    // manually, otherwise the server works from stale data.
    const unsubscribe = store.subscribe(sendSync)

    const connect = () => {
      socket = new WebSocket(WS_URL)

      socket.onopen = () => {
        attempt = 0 // success: reset the backoff
        setStatus('connected')
        lastSynced = '' // new connection: server has nothing yet
        sendSync()
      }

      socket.onmessage = (event) => {
        try {
          const data: unknown = JSON.parse(event.data)
          if (isStatusUpdate(data)) dispatch(updateStatusFromSocket(data))
        } catch {
          // ignore malformed messages
        }
      }

      socket.onclose = () => {
        if (disposed) return
        setStatus('reconnecting')
        // 1s, 2s, 4s, 8s ... capped at 15s
        const delay = Math.min(BASE_DELAY * 2 ** attempt, MAX_DELAY)
        attempt++
        retryTimer = setTimeout(connect, delay)
      }

      // onerror is always followed by onclose, which handles the retry.
      socket.onerror = () => socket?.close()
    }

    connect()

    // Cleanup: stop retrying and close the socket (prevents leaks and duplicates).
    return () => {
      disposed = true
      unsubscribe()
      clearTimeout(retryTimer)
      socket?.close()
    }
  }, [dispatch, store])

  return status
}
