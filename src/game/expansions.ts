import type { GameState, City, DevelopmentCard, ExpansionType, GemColor, GemCounts } from '../types/game'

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

export function checkCityCompletion(state: GameState, playerIndex: number, cityId?: string): string | null {
  const player = state.players[playerIndex]
  
  for (const city of state.cities) {
    // If cityId is specified, only check that city
    if (cityId && city.id !== cityId) {
      continue
    }
    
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
    
    // If we're checking a specific city and it doesn't pass, return null
    if (cityId) {
      return null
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

export function generateOrientCards(level: 1 | 2 | 3): DevelopmentCard[] {
  // Generate special orient cards
  const cards: DevelopmentCard[] = []
  const count = level === 1 ? 8 : level === 2 ? 6 : 4
  
  const gemColors: Exclude<GemColor, 'gold'>[] = ['white', 'black', 'red', 'blue', 'green']
  
  for (let i = 0; i < count; i++) {
    // Create orient cards with special abilities
    // For now, just mark them as orient expansion
    const card: DevelopmentCard = {
      id: `orient-${level}-${i}`,
      level,
      points: level === 1 ? (Math.random() > 0.7 ? 1 : 0) : 
              level === 2 ? (Math.random() > 0.5 ? 2 : 1) : 
              (Math.random() > 0.3 ? 3 : 2),
      gemColor: gemColors[Math.floor(Math.random() * gemColors.length)],
      cost: generateOrientCost(level),
      expansion: 'orient'
    }
    cards.push(card)
  }
  
  return cards
}

function generateOrientCost(level: number): Partial<GemCounts> {
  const cost: Partial<GemCounts> = {}
  const colors: Exclude<GemColor, 'gold'>[] = ['white', 'black', 'red', 'blue', 'green']
  
  const totalCost = level === 1 ? 3 + Math.floor(Math.random() * 3) :
                    level === 2 ? 4 + Math.floor(Math.random() * 4) :
                    5 + Math.floor(Math.random() * 5)
  
  let remaining = totalCost
  while (remaining > 0) {
    const color = colors[Math.floor(Math.random() * colors.length)]
    const amount = Math.min(remaining, Math.floor(Math.random() * 3) + 1)
    cost[color] = (cost[color] || 0) + amount
    remaining -= amount
  }
  
  return cost
}