import { defineStore } from 'pinia'
import { reactive, ref, computed } from 'vue'
import type { GameState, GameConfig, ExpansionType, GemCounts } from '../types/game'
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

  const selectedGems = ref<Partial<GemCounts>>({})

  const config = ref<GameConfig>({
    playerCount: 2,
    expansions: []
  })

  const gameStarted = computed(() => gameState.gameStarted)

  const selectGemForTaking = (color: keyof GemCounts) => {
    const current = selectedGems.value[color] || 0
    const bankCount = gameState.gems[color] || 0
    
    // 檢查是否還能選擇寶石（規則：最多3個不同顏色，或2個相同顏色）
    const selectedColors = Object.keys(selectedGems.value).filter(k => (selectedGems.value as any)[k] > 0) as Array<keyof GemCounts>
    const totalSelected = Object.values(selectedGems.value).reduce((sum, val) => sum + (val || 0), 0)
    
    if (totalSelected >= 3) {
      // 已經選擇了3個寶石，不能再選
      return false
    }
    
    if (current === 0) {
      // 選擇第一個此顏色寶石，需要銀行至少有4個
      if (bankCount < 4) return false
      
      selectedGems.value[color] = 1
      return true
    } else if (current === 1) {
      // 檢查是否可以拿第二個相同顏色（需要銀行至少有4個）
      if (bankCount >= 4 && totalSelected === 1) {
        selectedGems.value[color] = 2
        return true
      }
    }
    return false
  }

  const clearSelectedGems = () => {
    selectedGems.value = {}
  }

  const getSelectedGemsCount = () => {
    const gems = selectedGems.value || {}
    return Object.values(gems).reduce((sum, val) => sum + (val || 0), 0)
  }

  const getSelectedGemsColors = () => {
    const gems = selectedGems.value || {}
    return Object.keys(gems).filter(k => (gems as any)[k] > 0) as Array<keyof GemCounts>
  }

  const canTakeSelectedGems = () => {
    const total = getSelectedGemsCount()
    const colors = getSelectedGemsColors()
    
    if (total === 0) return false
    
    if (total === 3 && colors.length === 3) {
      // 3種不同顏色，每種顏色銀行必須至少有4個
      return colors.every(color => (gameState.gems[color] || 0) >= 4)
    }
    
    if (total === 2 && colors.length === 1) {
      // 2個相同顏色
      const color = colors[0]
      return (gameState.gems[color] || 0) >= 4
    }
    
    return false
  }

  const initialize = (playerCount: number, expansions: ExpansionType[]) => {
    config.value = { playerCount, expansions }
    const initialState = initializeGame(playerCount, expansions)
    Object.assign(gameState, initialState)
    gameState.gameStarted = true
    // Reset selected gems when starting a new game
    selectedGems.value = {}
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
    selectedGems,
    selectGemForTaking,
    clearSelectedGems,
    getSelectedGemsCount,
    canTakeSelectedGems,
    initialize,
    makeMove,
    getCurrentPlayer
  }
})