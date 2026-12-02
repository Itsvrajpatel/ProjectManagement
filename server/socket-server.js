// Mock real-time server. Run with: npm run server
//
// Protocol:
//   client -> server  { type: 'SYNC', projects: [{ id, status }] }
//   server -> client  { type: 'STATUS_UPDATE', id, status, timestamp }
//
// The server only ever updates projects the client told it about, so it
// never invents IDs that don't exist in the UI.
import { WebSocketServer } from 'ws'

// Hosts like Render/Railway tell us which port to use via PORT.
const PORT = Number(process.env.PORT) || 8080
const STATUSES = ['Planning', 'In Progress', 'On Hold', 'Completed']
// Allowed next statuses. Completed is final.
const TRANSITIONS = {
  Planning: ['In Progress'],
  'In Progress': ['On Hold', 'Completed'],
  'On Hold': ['In Progress'],
  Completed: [],
}
const MIN_DELAY = 3000
const MAX_DELAY = 5000

const wss = new WebSocketServer({ port: PORT })

// Each connected client -> the projects it has told us about (id -> status)
const clients = new Map()

const pick = (list) => list[Math.floor(Math.random() * list.length)]

wss.on('connection', (socket) => {
  clients.set(socket, new Map())
  console.log(`client connected (${clients.size} total)`)

  socket.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw.toString())
      if (msg.type === 'SYNC' && Array.isArray(msg.projects)) {
        const known = new Map()
        for (const p of msg.projects) {
          if (typeof p?.id === 'string' && STATUSES.includes(p.status)) {
            known.set(p.id, p.status)
          }
        }
        clients.set(socket, known)
        console.log(`synced ${known.size} projects`)
      }
    } catch {
      // ignore malformed messages
    }
  })

  socket.on('close', () => {
    clients.delete(socket)
    console.log(`client disconnected (${clients.size} left)`)
  })
})

function tick() {
  for (const [socket, known] of clients) {
    if (socket.readyState !== socket.OPEN) continue

    // Only projects that can still move (Completed ones are skipped).
    const movable = [...known.keys()].filter(
      (id) => TRANSITIONS[known.get(id)].length > 0,
    )
    if (movable.length === 0) continue

    const id = pick(movable)
    const current = known.get(id)
    const status = pick(TRANSITIONS[current])
    known.set(id, status)

    socket.send(
      JSON.stringify({ type: 'STATUS_UPDATE', id, status, timestamp: Date.now() }),
    )
    console.log(`-> ${id}: ${current} => ${status}`)
  }
  // random delay between updates makes it feel more "live"
  setTimeout(tick, MIN_DELAY + Math.random() * (MAX_DELAY - MIN_DELAY))
}

setTimeout(tick, MIN_DELAY)
console.log(`WebSocket server listening on ws://localhost:${PORT}`)
