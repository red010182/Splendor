import { defineStore } from 'pinia'
import { reactive, ref, computed } from 'vue'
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
            console.log('New player joined:', msg.senderId)
            // If game has started, assign this peer to a player slot
            if (gameStore.gameState.gameStarted) {
              // Find first player without a peerId
              const playerIndex = gameStore.gameState.players.findIndex(p => !p.peerId)
              if (playerIndex !== -1) {
                console.log('Assigning player index', playerIndex, 'to peer', msg.senderId)
                gameStore.gameState.players[playerIndex].peerId = msg.senderId
                // Broadcast updated game state to all players
                broadcastGameState()
              } else {
                console.warn('No available player slots for new peer')
              }
            }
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
            // Find player index by senderId
            const playerIndex = gameStore.gameState.players.findIndex(p => p.peerId === msg.senderId)
            console.log('ACTION from sender:', msg.senderId, 'playerIndex:', playerIndex, 'currentPlayerIndex:', gameStore.gameState.currentPlayerIndex, 'players:', gameStore.gameState.players.map(p => ({ name: p.name, peerId: p.peerId, id: p.id })))
            
            if (playerIndex === -1) {
              console.error('ACTION ERROR: Player not found for senderId:', msg.senderId, 'All players:', gameStore.gameState.players)
              break
            }
            
            // Check if it's this player's turn
            if (playerIndex !== gameStore.gameState.currentPlayerIndex) {
              console.warn('Action rejected: not player\'s turn', { 
                playerIndex, 
                currentPlayerIndex: gameStore.gameState.currentPlayerIndex,
                playerName: gameStore.gameState.players[playerIndex]?.name,
                currentPlayerName: gameStore.gameState.players[gameStore.gameState.currentPlayerIndex]?.name
              })
              break
            }
            
            // Validate and apply action
            console.log('ACTION payload:', msg.payload)
            const result = gameStore.makeMove(msg.payload)
            console.log('ACTION result:', result, 'new currentPlayerIndex:', gameStore.gameState.currentPlayerIndex)
            if (result.success) {
              // Broadcast updated state to all players
              console.log('Broadcasting updated state, currentPlayerIndex:', gameStore.gameState.currentPlayerIndex)
              webrtc.broadcast({
                type: 'STATE_SYNC',
                payload: gameStore.gameState,
                senderId: webrtc.id,
                timestamp: Date.now()
              })
            } else {
              console.warn('ACTION failed:', result.error)
            }
          }
          break
          
        case 'STATE_SYNC':
          if (!isHost.value) {
            console.log('Client received game state sync:', msg.payload.gameStarted)
            // Update local state
            Object.assign(gameStore.gameState, msg.payload)
            console.log('Client gameState after sync:', {
              gameStarted: gameStore.gameState.gameStarted,
              currentPlayerIndex: gameStore.gameState.currentPlayerIndex,
              players: gameStore.gameState.players.map(p => ({
                name: p.name, 
                peerId: p.peerId, 
                id: p.id,
                isCurrentTurn: p.isCurrentTurn
              }))
            })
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
      console.log('Host starting game with', playerCount, 'players and expansions:', expansions, 'webrtc.id =', webrtc.id, 'hostPeerId =', hostPeerId.value)
      // Initialize game state
      gameStore.initialize(playerCount, expansions)
      // Set host's peerId in game state
      if (gameStore.gameState.players.length > 0) {
        gameStore.gameState.players[0].peerId = webrtc.id
      }
      // Assign peerIds to connected players
      let playerIndex = 1 // Start from index 1 (index 0 is host)
      for (const peerId of Array.from(connectedPeers)) {
        if (peerId === webrtc.id) continue // Skip host
        if (playerIndex < gameStore.gameState.players.length) {
          console.log('Assigning player index', playerIndex, 'to peer', peerId)
          gameStore.gameState.players[playerIndex].peerId = peerId
          playerIndex++
        } else {
          console.warn('Not enough player slots for peer', peerId)
        }
      }
      console.log('Player assignments after startGame:', gameStore.gameState.players.map((p, i) => ({
        index: i,
        name: p.name,
        peerId: p.peerId,
        id: p.id
      })))
      // Broadcast initial game state to all connected players
      broadcastGameState()
    }
  }

  const myPlayerIndex = computed(() => {
    if (!webrtc.id) {
      console.log('myPlayerIndex: webrtc.id not available')
      return -1
    }
    const index = gameStore.gameState.players.findIndex(p => p.peerId === webrtc.id)
    console.log('myPlayerIndex: webrtc.id =', webrtc.id, 'index =', index, 'players:', gameStore.gameState.players.map(p => ({ id: p.id, peerId: p.peerId, name: p.name })), 'gameStarted:', gameStore.gameState.gameStarted)
    return index
  })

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
    myPlayerIndex,
    initializeAsHost,
    joinRoom,
    sendAction,
    startGame,
    disconnect
  }
})