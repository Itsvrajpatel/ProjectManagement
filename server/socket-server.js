// Phase 5 will implement this: a tiny `ws` server that broadcasts random
// STATUS_UPDATE messages every few seconds.
// Run with: npm run server
import { WebSocketServer } from 'ws'

const PORT = 8080
const wss = new WebSocketServer({ port: PORT })

wss.on('connection', () => console.log('client connected'))
console.log(`WebSocket server listening on ws://localhost:${PORT}`)
