import { defineStore } from 'pinia'
import { reactive, ref } from 'vue'
import { WebRTCManager, type PeerMessage } from '../utils/webrtc'
import { useGameStore } from './game'
import type { GameAction, ExpansionType } from '../types/game'

export const useNetworkStore = defineStore('network', () => {
  const gameStore = useGameStore()
  const webrtc = new WebRTCManager()
  
  const isHost = ref(false)
  const connectedPeers = reactive<Set<string>>(new Set())
  const roomId = ref('')
  const hostPeerId = ref('')
  const connectionStatus = ref<'disconnected' | 'connecting' | 'connected'>('disconnected')

  const initializeAsHost = async (roomName: string) => {
    isHost.value = true
    roomId.value = roomName
    connectionStatus.value = 'connecting'
    
    const id = await webrtc.initialize(true)
    console.log('Host initialized with ID:', id)
    hostPeerId.value = id
    
    setupMessageHandlers()
    connectionStatus.value = 'connected'
    return id
  }

  const joinRoom = async (hostId: string) => {
    isHost.value = false
    roomId.value = hostId
    connectionStatus.value = 'connecting'
    
    await webrtc.initialize(false)
    webrtc.connectToPeer(hostId)
    
    setupMessageHandlers()
    connectionStatus.value = 'connected'
  }

  const setupMessageHandlers = () => {
    webrtc.onMessage(async (msg: PeerMessage) => {
      console.log('Received message:', msg)
      
      switch (msg.type) {
        case 'JOIN':
          connectedPeers.add(msg.senderId)
          if (isHost.value) {
            // Send full game state to new player
            webrtc.sendToPeer(msg.senderId, {
              type: 'STATE_SYNC',
              payload: gameStore.gameState,
              senderId: webrtc.id,
              timestamp: Date.now()
            })
          }
          break
          
        case 'ACTION':
          if (isHost.value) {
            // Validate and apply action
            const result = gameStore.makeMove(msg.payload)
            if (result.success) {
              // Broadcast updated state to all players
              webrtc.broadcast({
                type: 'STATE_SYNC',
                payload: gameStore.gameState,
                senderId: webrtc.id,
                timestamp: Date.now()
              })
            }
          }
          break
          
        case 'STATE_SYNC':
          if (!isHost.value) {
            console.log('Client received game state sync:', msg.payload.gameStarted)
            // Update local state
            Object.assign(gameStore.gameState, msg.payload)
            console.log('Client gameState after sync:', gameStore.gameState.gameStarted)
          }
          break
      }
    })
  }

  const sendAction = (action: GameAction) => {
    if (!isHost.value) {
      // Send action to host
      webrtc.sendAction(action)
    } else {
      // Host processes directly
      const result = gameStore.makeMove(action)
      if (result.success) {
        broadcastGameState()
      }
    }
  }

  const broadcastGameState = () => {
    if (isHost.value) {
      console.log('Host broadcasting game state:', gameStore.gameState.gameStarted)
      webrtc.broadcast({
        type: 'STATE_SYNC',
        payload: gameStore.gameState,
        senderId: webrtc.id,
        timestamp: Date.now()
      })
    }
  }

  const startGame = (playerCount: number, expansions: ExpansionType[]) => {
    if (isHost.value) {
      console.log('Host starting game with', playerCount, 'players and expansions:', expansions)
      // Initialize game state
      gameStore.initialize(playerCount, expansions)
      // Broadcast initial game state to all connected players
      broadcastGameState()
    }
  }

  const disconnect = () => {
    webrtc.disconnect()
    connectedPeers.clear()
    connectionStatus.value = 'disconnected'
  }

  return {
    isHost,
    connectedPeers,
    roomId,
    hostPeerId,
    connectionStatus,
    initializeAsHost,
    joinRoom,
    sendAction,
    startGame,
    disconnect
  }
})