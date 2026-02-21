import type { GameState, City } from '../types/game'

export function generateCities(): City[] {
  return [
    {
      id: 'city-1',
      requirement: { points: 13, red: 4 }
    },
    {
      id: 'city-2',
      requirement: { points: 15, white: 3, blue: 3 }
    },
    {
      id: 'city-3',
      requirement: { points: 11, black: 4, green: 2 }
    }
  ]
}

export function checkCityCompletion(state: GameState, playerIndex: number): string | null {
  const player = state.players[playerIndex]
  
  for (const city of state.cities) {
    let canClaim = true
    
    // Check point requirement
    if (city.requirement.points && player.points < city.requirement.points) {
      canClaim = false
    }
    
    // Check card requirements
    for (const [color, required] of Object.entries(city.requirement)) {
      if (color === 'points') continue
      
      const playerCardsOfColor = player.cards.filter(c => c.gemColor === color).length
      if (playerCardsOfColor < (required || 0)) {
        canClaim = false
        break
      }
    }
    
    if (canClaim) {
      return city.id
    }
  }
  
  return null
}

export function applyStrongholdEffect(state: GameState, _playerIndex: number, _cardId: string): GameState {
  // Stronghold: When purchasing a card with 3 strongholds, get another card free
  const newState = JSON.parse(JSON.stringify(state)) as GameState
  // Implementation depends on tracking stronghold placement
  return newState
}

export function applyTradingPostEffect(state: GameState, _playerIndex: number, _action: any): GameState {
  // Trading posts modify gem taking rules
  const newState = JSON.parse(JSON.stringify(state)) as GameState
  // Implementation depends on unlocked trading posts
  return newState
}

export function generateOrientCards(_level: 1 | 2 | 3) {
  // Generate special orient cards
  return []
}