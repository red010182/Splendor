import type { GameAction } from '../types/game'

export interface PeerMessage {
  type: 'JOIN' | 'LEAVE' | 'ACTION' | 'STATE_SYNC' | 'CHAT'
  payload: any
  senderId: string
  timestamp: number
}

export class WebRTCManager {
  private peer: any
  private connections: Map<string, any> = new Map()
  private messageHandlers: ((msg: PeerMessage) => void)[] = []
  public id: string = ''

  constructor() {
    // PeerJS will be loaded dynamically
  }

  async initialize(isHost: boolean = false): Promise<string> {
    // Dynamically load PeerJS
    const { default: Peer } = await import('peerjs')
    
    if (isHost) {
      this.peer = new Peer()
    } else {
      this.peer = new Peer()
    }

    return new Promise((resolve, reject) => {
      this.peer.on('open', (id: string) => {
        this.id = id
        console.log('WebRTC ID:', id)
        resolve(id)
      })

      this.peer.on('error', (err: any) => {
        console.error('PeerJS error:', err)
        reject(err)
      })

      this.peer.on('connection', (conn: any) => {
        console.log('Incoming connection from:', conn.peer)
        this.setupConnection(conn)
      })
    })
  }

  connectToPeer(peerId: string) {
    const conn = this.peer.connect(peerId)
    this.setupConnection(conn)
  }

  private setupConnection(conn: any) {
    conn.on('open', () => {
      console.log('Connected to:', conn.peer)
      this.connections.set(conn.peer, conn)
      
      // Send current state if host
      this.broadcast({
        type: 'JOIN',
        payload: { peerId: this.id },
        senderId: this.id,
        timestamp: Date.now()
      })
    })

    conn.on('data', (data: PeerMessage) => {
      this.messageHandlers.forEach(handler => handler(data))
    })

    conn.on('close', () => {
      console.log('Connection closed:', conn.peer)
      this.connections.delete(conn.peer)
    })

    conn.on('error', (err: any) => {
      console.error('Connection error:', err)
    })
  }

  sendToPeer(peerId: string, message: PeerMessage) {
    const conn = this.connections.get(peerId)
    if (conn) {
      conn.send(message)
    }
  }

  broadcast(message: PeerMessage) {
    this.connections.forEach(conn => {
      conn.send(message)
    })
  }

  sendAction(action: GameAction) {
    const message: PeerMessage = {
      type: 'ACTION',
      payload: action,
      senderId: this.id,
      timestamp: Date.now()
    }
    this.broadcast(message)
  }

  onMessage(handler: (msg: PeerMessage) => void) {
    this.messageHandlers.push(handler)
  }

  disconnect() {
    this.connections.forEach(conn => conn.close())
    this.peer?.destroy()
  }
}