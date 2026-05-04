import { WebSocketServer } from 'ws'
import { NextResponse } from 'next/server'

let wss: WebSocketServer | null = null

if (!wss) {
  wss = new WebSocketServer({ port: 3001 })

  wss.on('connection', (ws) => {
    console.log('Client connected')

    ws.on('message', (message) => {
      // Broadcast the message to all connected clients
      wss?.clients.forEach((client) => {
        if (client !== ws && client.readyState === ws.OPEN) {
          client.send(message.toString())
        }
      })
    })

    ws.on('close', () => {
      console.log('Client disconnected')
    })
  })
}

export async function GET() {
  return NextResponse.json({ status: 'WebSocket server running' })
}

// Export WebSocket server instance for use in other parts of the application
export { wss } 