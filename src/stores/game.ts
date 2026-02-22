import { defineStore } from 'pinia'
import { reactive, ref, computed, toRaw } from 'vue'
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
  const pendingGems = ref<Partial<GemCounts>>({})

  const effectiveBankGems = computed(() => {
    const result = { ...gameState.gems }
    const pending = pendingGems.value || {}
    for (const [color, count] of Object.entries(pending)) {
      const key = color as keyof GemCounts
      result[key] = (result[key] || 0) - (count || 0)
    }
    return result
  })

  const config = ref<GameConfig>({
    playerCount: 2,
    expansions: []
  })

  const gameStarted = computed(() => gameState.gameStarted)

  const selectGemForTaking = (color: keyof GemCounts) => {
    console.log('[selectGemForTaking] color:', color)
    console.log('[selectGemForTaking] selectedGems before:', selectedGems.value)
    console.log('[selectGemForTaking] pendingGems before:', pendingGems.value)
    const current = selectedGems.value[color] || 0
    const bankCount = gameState.gems[color] || 0
    const pendingCount = pendingGems.value[color] || 0
    const availableCount = bankCount - pendingCount
    
    // 檢查是否還能選擇寶石（規則：最多3個不同顏色，或2個相同顏色）
    const pendingGemsObj = pendingGems.value || {}
    const totalSelected = Object.values(pendingGemsObj).reduce((sum, val) => sum + (val || 0), 0)
    console.log('[selectGemForTaking] pendingGemsObj:', pendingGemsObj, 'totalSelected:', totalSelected)
    
    if (totalSelected >= 3) {
      console.log('[selectGemForTaking] totalSelected >= 3')
      return false
    }
    
    if (current === 0) {
      // 選擇第一個此顏色寶石，需要銀行至少有4個原始寶石
      if (bankCount < 4) {
        console.log('[selectGemForTaking] bankCount < 4', bankCount)
        return false
      }
      if (availableCount < 1) {
        console.log('[selectGemForTaking] availableCount < 1', availableCount)
        return false
      }
      
      // 更新 selectedGems 和 pendingGems
      const newSelectedGems = { ...selectedGems.value, [color]: 1 }
      // 確保 pendingGems 是純物件，不是 Proxy
      const currentPending = pendingGems.value || {}
      const newPendingGems = { ...currentPending, [color]: 1 }
      console.log('[selectGemForTaking] newSelectedGems:', newSelectedGems)
      console.log('[selectGemForTaking] newPendingGems:', newPendingGems)
      selectedGems.value = newSelectedGems
      pendingGems.value = newPendingGems
      console.log('[selectGemForTaking] selected 1 gem of', color)
      console.log('[selectGemForTaking] selectedGems after:', { ...selectedGems.value })
      console.log('[selectGemForTaking] pendingGems after:', { ...pendingGems.value })
      return true
    } else if (current === 1) {
      // 檢查是否可以拿第二個相同顏色（需要銀行至少有4個原始寶石，且還有可用寶石）
      if (bankCount >= 4 && totalSelected === 1 && availableCount >= 1) {
      const newSelectedGems = { ...selectedGems.value, [color]: 2 }
      // 確保 pendingGems 是純物件，不是 Proxy
      const currentPending = pendingGems.value || {}
      const newPendingGems = { ...currentPending, [color]: 2 }
      console.log('[selectGemForTaking] newSelectedGems:', newSelectedGems)
      console.log('[selectGemForTaking] newPendingGems:', newPendingGems)
      selectedGems.value = newSelectedGems
      pendingGems.value = newPendingGems
      console.log('[selectGemForTaking] selected 2 gems of', color)
      console.log('[selectGemForTaking] selectedGems after:', { ...selectedGems.value })
      console.log('[selectGemForTaking] pendingGems after:', { ...pendingGems.value })
      return true
      }
    }
    console.log('[selectGemForTaking] no condition matched, returning false')
    return false
  }

  const clearSelectedGems = () => {
    console.log('[clearSelectedGems] clearing selected gems')
    selectedGems.value = {}
    pendingGems.value = {}
  }

  const getSelectedGemsCount = () => {
    const gems = pendingGems.value || {}
    const entries = Object.entries(gems)
    const values = Object.values(gems)
    const total = values.reduce((sum, val) => sum + (val || 0), 0)
    console.log('[getSelectedGemsCount] gems:', gems, 'entries:', entries, 'values:', values, 'total:', total)
    return total
  }

  const getSelectedGemsColors = () => {
    const gems = pendingGems.value || {}
    const entries = Object.entries(gems)
    const colors = Object.keys(gems).filter(k => (gems as any)[k] > 0) as Array<keyof GemCounts>
    console.log('[getSelectedGemsColors] gems:', gems, 'entries:', entries, 'colors:', colors)
    return colors
  }

  const canTakeSelectedGems = () => {
    console.log('[canTakeSelectedGems] selectedGems:', { ...selectedGems.value })
    console.log('[canTakeSelectedGems] pendingGems:', { ...pendingGems.value })
    const total = getSelectedGemsCount()
    const colors = getSelectedGemsColors()
    console.log('[canTakeSelectedGems] total:', total, 'colors:', colors)
    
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
    console.log('[makeMove] action:', action.type, 'gems:', action.gems)
    
    const result = performAction(gameState, action)
    
    if (result.success) {
      console.log('[makeMove] success, updating game state')
      Object.assign(gameState, result.newState)
    } else {
      console.log('[makeMove] action failed:', result.error)
    }
    return result
  }

  const getCurrentPlayer = () => {
    return gameState.players[gameState.currentPlayerIndex]
  }

  const selectedGemEntries = computed(() => {
    try {
      // 使用 toRaw 獲取原始物件，避免 Proxy 問題
      const pending = pendingGems.value || {}
      console.log('[store selectedGemEntries] pendingGems.value:', pendingGems.value, 'pending:', pending, 'type:', typeof pending)
      const rawPending = toRaw(pending)
      console.log('[store selectedGemEntries] rawPending:', rawPending)
      const gems = { ...rawPending }
      console.log('[store selectedGemEntries] gems:', gems, 'keys:', Object.keys(gems))
      const rawEntries = Object.entries(gems)
      console.log('[store selectedGemEntries] rawEntries:', rawEntries)
      const filtered = rawEntries.filter(([_, count]) => (count || 0) > 0)
      const entries = filtered.map(([color, count]) => ({ color: color as keyof GemCounts, count: count || 0 }))
      console.log('[store selectedGemEntries] result:', entries)
      return entries
    } catch (error) {
      console.error('[store selectedGemEntries] error:', error)
      return []
    }
  })

  return {
    gameState,
    config,
    gameStarted,
    selectedGems,
    pendingGems,
    effectiveBankGems,
    selectGemForTaking,
    clearSelectedGems,
    getSelectedGemsCount,
    canTakeSelectedGems,
    selectedGemEntries,
    initialize,
    makeMove,
    getCurrentPlayer
  }
})