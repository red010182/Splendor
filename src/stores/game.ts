import { defineStore } from 'pinia'
import { reactive, ref, computed } from 'vue'
import type { GameState, GameConfig, ExpansionType } from '../types/game'
import { initializeGame, performAction } from '../game/logic'

export const useGameStore = defineStore('game', () => {
  const gameState = reactive<GameState>({
    players: [],
    deck: { level1: [], level2: [], level3: [] },
    revealedCards: { level1: [], level2: [], level3: [] },
    gems: { white: 0, black: 0, red: 0, blue: 0, green: 0, gold: 0 },
    nobles: [],
    cities: [],
    currentPlayerIndex: 0,
    gameStarted: false,
    gameEnded: false,
    winnerId: null,
    expansions: []
  })

  const config = ref<GameConfig>({
    playerCount: 2,
    expansions: []
  })

  const gameStarted = computed(() => gameState.gameStarted)

  const initialize = (playerCount: number, expansions: ExpansionType[]) => {
    config.value = { playerCount, expansions }
    const initialState = initializeGame(playerCount, expansions)
    Object.assign(gameState, initialState)
    gameState.gameStarted = true
  }

  const makeMove = (action: any) => {
    const result = performAction(gameState, action)
    if (result.success) {
      Object.assign(gameState, result.newState)
    }
    return result
  }

  const getCurrentPlayer = () => {
    return gameState.players[gameState.currentPlayerIndex]
  }

  return {
    gameState,
    config,
    gameStarted,
    initialize,
    makeMove,
    getCurrentPlayer
  }
})