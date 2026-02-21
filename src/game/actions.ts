import type { GameState, GemCounts } from '../types/game'

export function validateTakeGems(state: GameState, gems: Partial<GemCounts>, playerIndex: number): string | null {
  const player = state.players[playerIndex]
  
  // Check total gems taken
  const totalTaken = Object.values(gems).reduce((sum, val) => sum + (val || 0), 0)
  
  // Rule: Can take 3 different colors or 2 same color
  const nonZeroEntries = Object.entries(gems).filter(([_, count]) => (count || 0) > 0)
  
  if (nonZeroEntries.length === 3) {
    // Taking 3 different colors - each must be 1
    for (const [color, count] of nonZeroEntries) {
      if (count !== 1) return `Must take exactly 1 of each color when taking 3 different colors`
      if (color === 'gold') return `Cannot take gold directly`
    }
  } else if (nonZeroEntries.length === 1) {
    // Taking 2 same color
    const [color, count] = nonZeroEntries[0]
    if (count !== 2) return `Must take exactly 2 of same color`
    if (color === 'gold') return `Cannot take gold directly`
    // Check at least 4 of that color remain in bank
    if ((state.gems[color as keyof GemCounts] || 0) < 4) {
      return `Not enough ${color} gems in bank to take 2`
    }
  } else {
    return 'Invalid gem selection: must take 3 different colors or 2 same color'
  }
  
  // Check player gem limit (max 10)
  const currentPlayerGems = Object.values(player.gems).reduce((sum, val) => sum + val, 0)
  if (currentPlayerGems + totalTaken > 10) {
    return 'Cannot exceed 10 total gems'
  }
  
  // Check bank has enough gems
  for (const [color, count] of nonZeroEntries) {
    if ((state.gems[color as keyof GemCounts] || 0) < (count || 0)) {
      return `Not enough ${color} gems in bank`
    }
  }
  
  return null
}

export function takeGems(state: GameState, gems: Partial<GemCounts>, playerIndex: number): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState
  
  // Update bank
  for (const [color, count] of Object.entries(gems)) {
    if (count && count > 0) {
      const key = color as keyof GemCounts
      newState.gems[key] -= count
      newState.players[playerIndex].gems[key] += count
    }
  }
  
  return newState
}

export function validateReserveCard(state: GameState, cardId: string, fromLevel: 1 | 2 | 3, playerIndex: number): string | null {
  const player = state.players[playerIndex]
  
  if (player.reservedCards.length >= 3) {
    return 'Cannot reserve more than 3 cards'
  }
  
  // Find card in revealed cards
  const card = state.revealedCards[`level${fromLevel}` as keyof typeof state.revealedCards]
    .find(c => c.id === cardId)
  
  if (!card) {
    return 'Card not found'
  }
  
  // Check gold availability
  if (state.gems.gold === 0) {
    return 'No gold tokens available'
  }
  
  return null
}

export function reserveCard(state: GameState, cardId: string, fromLevel: 1 | 2 | 3, playerIndex: number): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState
  
  // Remove card from revealed
  const levelKey = `level${fromLevel}` as keyof typeof state.revealedCards
  const cardIndex = newState.revealedCards[levelKey].findIndex(c => c.id === cardId)
  const card = newState.revealedCards[levelKey][cardIndex]
  
  newState.revealedCards[levelKey].splice(cardIndex, 1)
  
  // Add to player's reserved
  newState.players[playerIndex].reservedCards.push(card)
  
  // Give gold if available
  if (newState.gems.gold > 0) {
    newState.gems.gold--
    newState.players[playerIndex].gems.gold++
  }
  
  // Draw new card from deck
  if (newState.deck[levelKey].length > 0) {
    newState.revealedCards[levelKey].push(newState.deck[levelKey].shift()!)
  }
  
  return newState
}

export function validatePurchaseCard(state: GameState, cardId: string, fromLevel: 1 | 2 | 3 | 'reserved', playerIndex: number): string | null {
  const player = state.players[playerIndex]
  
  // Find card
  let card
  if (fromLevel === 'reserved') {
    card = player.reservedCards.find(c => c.id === cardId)
  } else {
    card = state.revealedCards[`level${fromLevel}` as keyof typeof state.revealedCards]
      .find(c => c.id === cardId)
  }
  
  if (!card) {
    return 'Card not found'
  }
  
  // Calculate cost considering discounts
  const discounts = player.cards.reduce((acc, c) => {
    acc[c.gemColor] = (acc[c.gemColor] || 0) + 1
    return acc
  }, {} as Partial<GemCounts>)
  
  let canAfford = true
  for (const [color, required] of Object.entries(card.cost)) {
    const discount = discounts[color as keyof GemCounts] || 0
    const actualRequired = Math.max(0, (required || 0) - discount)
    
    const playerGems = player.gems[color as keyof GemCounts] || 0
    if (playerGems < actualRequired) {
      // Check if we can use gold
      const shortfall = actualRequired - playerGems
      if (player.gems.gold >= shortfall) {
        // Can use gold to cover
        continue
      }
      canAfford = false
      break
    }
  }
  
  if (!canAfford) {
    return 'Not enough gems to purchase card'
  }
  
  return null
}

export function purchaseCard(state: GameState, cardId: string, fromLevel: 1 | 2 | 3 | 'reserved', playerIndex: number): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState
  const player = newState.players[playerIndex]
  
  // Find and remove card
  let card
  let cardIndex = -1
  
  if (fromLevel === 'reserved') {
    cardIndex = player.reservedCards.findIndex(c => c.id === cardId)
    card = player.reservedCards[cardIndex]
    player.reservedCards.splice(cardIndex, 1)
  } else {
    const levelKey = `level${fromLevel}` as keyof typeof newState.revealedCards
    cardIndex = newState.revealedCards[levelKey].findIndex(c => c.id === cardId)
    card = newState.revealedCards[levelKey][cardIndex]
    newState.revealedCards[levelKey].splice(cardIndex, 1)
    
    // Draw new card
    if (newState.deck[levelKey].length > 0) {
      newState.revealedCards[levelKey].push(newState.deck[levelKey].shift()!)
    }
  }
  
  // Apply discounts and pay cost
  const discounts = player.cards.reduce((acc, c) => {
    acc[c.gemColor] = (acc[c.gemColor] || 0) + 1
    return acc
  }, {} as Partial<GemCounts>)
  
  // Track gold usage
  let goldUsed = 0
  
  for (const [color, required] of Object.entries(card.cost)) {
    const discount = discounts[color as keyof GemCounts] || 0
    let actualRequired = Math.max(0, (required || 0) - discount)
    
    // Use colored gems first
    const playerColorGems = player.gems[color as keyof GemCounts] || 0
    const useFromColor = Math.min(playerColorGems, actualRequired)
    player.gems[color as keyof GemCounts] -= useFromColor
    actualRequired -= useFromColor
    
    // Use gold for remainder
    if (actualRequired > 0) {
      player.gems.gold -= actualRequired
      goldUsed += actualRequired
      // Return gold tokens to bank
      newState.gems.gold += actualRequired
    }
    
    // Return colored gems to bank
    newState.gems[color as keyof GemCounts] += useFromColor
  }
  
  // Add card to player
  player.cards.push(card)
  player.points += card.points
  
  // Check for noble visits
  checkNobleVisits(newState, playerIndex)
  
  return newState
}

function checkNobleVisits(state: GameState, playerIndex: number) {
  const player = state.players[playerIndex]
  
  for (const noble of state.nobles) {
    let canVisit = true
    for (const [color, required] of Object.entries(noble.requirement)) {
      const playerCardsOfColor = player.cards.filter(c => c.gemColor === color).length
      if (playerCardsOfColor < (required || 0)) {
        canVisit = false
        break
      }
    }
    
    if (canVisit) {
      // Visit noble
      player.nobles.push(noble)
      player.points += noble.points
      
      // Remove noble from available
      const nobleIndex = state.nobles.findIndex(n => n.id === noble.id)
      state.nobles.splice(nobleIndex, 1)
      break // Can only visit one noble per turn
    }
  }
}