import type { GameState, GemCounts, City } from '../types/game'
import { checkCityCompletion } from './expansions'

export function validateTakeGems(state: GameState, gems: Partial<GemCounts>, playerIndex: number): string | null {
  const player = state.players[playerIndex]
  const gemsObj = gems || {}
  
  console.log('[validateTakeGems] gemsObj:', gemsObj, 'playerIndex:', playerIndex, 'keys:', Object.keys(gemsObj), 'entries:', Object.entries(gemsObj))
  
  // Check total gems taken
  const totalTaken = Object.values(gemsObj).reduce((sum, val) => sum + (val || 0), 0)
  
  // Expansion: Trading Posts allows taking 4 gems instead of 3
  const tradingPostsEnabled = state.expansions.includes('tradingPosts')
  const maxGems = tradingPostsEnabled ? 4 : 3
  
  if (totalTaken > maxGems) {
    return `Cannot take more than ${maxGems} gems${tradingPostsEnabled ? ' (Trading Posts enabled)' : ''}`
  }
  
  const nonZeroEntries = Object.entries(gemsObj).filter(([_, count]) => (count || 0) > 0)
  console.log('[validateTakeGems] nonZeroEntries:', nonZeroEntries)
  
  // Check each color count
  for (const [color, count] of nonZeroEntries) {
    if (color === 'gold') {
      console.log('[validateTakeGems] error: Cannot take gold directly')
      return `Cannot take gold directly`
    }
    if (count && count > 2) {
      console.log('[validateTakeGems] error: Cannot take more than 2 gems of the same color', color, count)
      return `Cannot take more than 2 gems of the same color`
    }
    // Splendor rule: need at least 4 tokens in bank to take any gems of that color
    if (count && count > 0 && (state.gems[color as keyof GemCounts] || 0) < 4) {
      console.log('[validateTakeGems] error: Not enough', color, 'gems in bank (need at least 4)', state.gems[color as keyof GemCounts])
      return `Not enough ${color} gems in bank (need at least 4 to take any)`
    }
  }
  
  // Validate combination patterns
  const totalColors = nonZeroEntries.length
  
  if (totalColors === 1) {
    // Taking same color: must be exactly 2 gems
    const [color, count] = nonZeroEntries[0]
    if (count !== 2) {
      console.log('[validateTakeGems] error: Must take exactly 2 gems of the same color (selected', count, ')')
      return `Must take exactly 2 gems of the same color (selected ${count})`
    }
  } else if (totalColors === 2) {
    // With Trading Posts: allowed pattern 1+1 or 2+2? We'll allow 1+1 or 2+1? Let's allow 1+1 only for simplicity
    if (!tradingPostsEnabled) {
      console.log('[validateTakeGems] error: Invalid gem selection: must take 3 different colors or 2 same color (selected 2 colors)')
      return 'Invalid gem selection: must take 3 different colors or 2 same color (selected 2 colors)'
    }
    // With Trading Posts, you can take 2 colors, each 1 gem (total 2) or one color 2 and other 1 (total 3) etc.
    // We'll allow any combination where each color count <=2 and total gems <= maxGems
    // Already validated above
  } else if (totalColors === 3) {
    // Standard pattern: each color must be 1 gem
    for (const [color, count] of nonZeroEntries) {
      if (count !== 1) {
        console.log('[validateTakeGems] error: When taking 3 different colors, each must be exactly 1 gem', color, count)
        return `When taking 3 different colors, each must be exactly 1 gem (${color}: ${count})`
      }
    }
  } else if (totalColors === 4) {
    // Only allowed with Trading Posts
    if (!tradingPostsEnabled) {
      console.log('[validateTakeGems] error: Cannot take 4 different colors without Trading Posts expansion')
      return 'Cannot take 4 different colors without Trading Posts expansion'
    }
    // Each color must be 1 gem
    for (const [color, count] of nonZeroEntries) {
      if (count !== 1) {
        console.log('[validateTakeGems] error: When taking 4 different colors, each must be exactly 1 gem', color, count)
        return `When taking 4 different colors, each must be exactly 1 gem (${color}: ${count})`
      }
    }
  } else if (totalColors === 0) {
    console.log('[validateTakeGems] error: No gems selected')
    return 'No gems selected'
  } else {
    console.log('[validateTakeGems] error: Invalid gem selection:', totalColors, 'colors,', totalTaken, 'total gems')
    return `Invalid gem selection: ${totalColors} colors, ${totalTaken} total gems`
  }
  
  // Check player gem limit (max 10)
  const currentPlayerGems = Object.values(player.gems).reduce((sum, val) => sum + val, 0)
  if (currentPlayerGems + totalTaken > 10) {
    console.log('[validateTakeGems] error: Cannot exceed 10 total gems', currentPlayerGems, '+', totalTaken)
    return 'Cannot exceed 10 total gems'
  }
  
  // Check bank has enough gems
  for (const [color, count] of nonZeroEntries) {
    const bankCount = state.gems[color as keyof GemCounts] || 0
    if (bankCount < (count || 0)) {
      console.log('[validateTakeGems] error: Not enough', color, 'gems in bank', bankCount, '<', count)
      return `Not enough ${color} gems in bank`
    }
  }
  
  return null
}

export function takeGems(state: GameState, gems: Partial<GemCounts>, playerIndex: number): GameState {
  console.log('[takeGems] player:', state.players[playerIndex]?.name, 'taking gems:', gems)
  
  const newState = JSON.parse(JSON.stringify(state)) as GameState
  const gemsObj = gems || {}
  
  // Update bank
  for (const [color, count] of Object.entries(gemsObj)) {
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
  console.log('[reserveCard] playerIndex:', playerIndex, 'player name:', state.players[playerIndex]?.name, 'cardId:', cardId, 'fromLevel:', fromLevel)
  const newState = JSON.parse(JSON.stringify(state)) as GameState
  
  // Remove card from revealed
  const levelKey = `level${fromLevel}` as keyof typeof state.revealedCards
  const cardIndex = newState.revealedCards[levelKey].findIndex(c => c.id === cardId)
  const card = newState.revealedCards[levelKey][cardIndex]
  
  newState.revealedCards[levelKey].splice(cardIndex, 1)
  
  // Add to player's reserved
  console.log('[reserveCard] adding to player reserved:', newState.players[playerIndex]?.name)
  newState.players[playerIndex].reservedCards.push(card)
  
  // Give gold if available
  const strongholdsEnabled = newState.expansions.includes('strongholds')
  const goldToGive = strongholdsEnabled ? 2 : 1
  const actualGold = Math.min(goldToGive, newState.gems.gold)
  if (actualGold > 0) {
    newState.gems.gold -= actualGold
    newState.players[playerIndex].gems.gold += actualGold
    console.log(`[reserveCard] gave ${actualGold} gold to player:`, newState.players[playerIndex]?.name, strongholdsEnabled ? '(Strongholds enabled)' : '')
  }
  
  // Draw new card from deck
  if (newState.deck[levelKey].length > 0) {
    newState.revealedCards[levelKey].push(newState.deck[levelKey].shift()!)
    console.log('[reserveCard] drew new card from deck, remaining:', newState.deck[levelKey].length)
  }
  
  return newState
}

export function reserveFromDeck(state: GameState, fromLevel: 1 | 2 | 3, playerIndex: number): GameState {
  console.log('[reserveFromDeck] playerIndex:', playerIndex, 'player name:', state.players[playerIndex]?.name, 'fromLevel:', fromLevel)
  const newState = JSON.parse(JSON.stringify(state)) as GameState
  
  const levelKey = `level${fromLevel}` as keyof typeof state.deck
  
  // Check if deck has cards
  if (newState.deck[levelKey].length === 0) {
    console.log('[reserveFromDeck] deck empty for level', fromLevel)
    return newState
  }
  
  // Take top card from deck
  const card = newState.deck[levelKey].shift()!
  console.log('[reserveFromDeck] took card from deck:', card.id)
  
  // Add to player's reserved
  console.log('[reserveFromDeck] adding to player reserved:', newState.players[playerIndex]?.name)
  newState.players[playerIndex].reservedCards.push(card)
  
  // Give gold if available
  const strongholdsEnabled = newState.expansions.includes('strongholds')
  const goldToGive = strongholdsEnabled ? 2 : 1
  const actualGold = Math.min(goldToGive, newState.gems.gold)
  if (actualGold > 0) {
    newState.gems.gold -= actualGold
    newState.players[playerIndex].gems.gold += actualGold
    console.log(`[reserveFromDeck] gave ${actualGold} gold to player:`, newState.players[playerIndex]?.name, strongholdsEnabled ? '(Strongholds enabled)' : '')
  }
  
  // Do NOT draw new card to revealed (card was from deck, not revealed)
  // But we should check if revealed cards need to be replenished to maintain 4 cards?
  // In Splendor, when reserving from deck, you don't reveal a new card
  // The revealed cards remain as they are
  
  return newState
}

export function validatePurchaseCard(state: GameState, cardId: string, fromLevel: 1 | 2 | 3 | 'reserved', playerIndex: number, useGold: boolean = true): string | null {
  console.log('[validatePurchaseCard]', { cardId, fromLevel, playerIndex, player: state.players[playerIndex]?.name })
  const player = state.players[playerIndex]
  
  // Find card
  let card
  if (fromLevel === 'reserved') {
    card = player.reservedCards.find(c => c.id === cardId)
    console.log('[validatePurchaseCard] looking in reserved cards:', player.reservedCards.map(c => c.id))
  } else {
    const levelKey = `level${fromLevel}` as keyof typeof state.revealedCards
    console.log('[validatePurchaseCard] revealed cards for level', fromLevel, ':', state.revealedCards[levelKey].map(c => c.id))
    card = state.revealedCards[levelKey].find(c => c.id === cardId)
  }
  
  if (!card) {
    console.log('[validatePurchaseCard] card not found')
    return 'Card not found'
  }
  console.log('[validatePurchaseCard] found card:', card)
  
  // Calculate cost considering discounts
  const discounts = player.cards.reduce((acc, c) => {
    acc[c.gemColor] = (acc[c.gemColor] || 0) + 1
    return acc
  }, {} as Partial<GemCounts>)
  console.log('[validatePurchaseCard] player gems:', player.gems)
  console.log('[validatePurchaseCard] player discounts:', discounts)
  console.log('[validatePurchaseCard] card cost:', card.cost)
  
  let canAfford = true
  for (const [color, required] of Object.entries(card.cost)) {
    const discount = discounts[color as keyof GemCounts] || 0
    const actualRequired = Math.max(0, (required || 0) - discount)
    
    const playerGems = player.gems[color as keyof GemCounts] || 0
    console.log(`[validatePurchaseCard] color ${color}: required=${required}, discount=${discount}, actualRequired=${actualRequired}, playerGems=${playerGems}, playerGold=${player.gems.gold}`)
    if (playerGems < actualRequired) {
      // Check if we can use gold
      if (useGold) {
        const shortfall = actualRequired - playerGems
        console.log(`[validatePurchaseCard] shortfall ${shortfall}, gold available ${player.gems.gold}`)
        if (player.gems.gold >= shortfall) {
          // Can use gold to cover
          console.log(`[validatePurchaseCard] can use gold`)
          continue
        }
      }
      canAfford = false
      console.log(`[validatePurchaseCard] cannot afford color ${color}`)
      break
    }
  }
  
  if (!canAfford) {
    console.log('[validatePurchaseCard] cannot afford card')
    return 'Not enough gems to purchase card'
  }
  
  console.log('[validatePurchaseCard] card purchase validation successful')
  return null
}

export function purchaseCard(state: GameState, cardId: string, fromLevel: 1 | 2 | 3 | 'reserved', playerIndex: number, useGold: boolean = true): GameState {
  console.log('[purchaseCard]', { cardId, fromLevel, playerIndex })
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
  console.log('[purchaseCard] found card:', card)
  
  // Apply discounts and pay cost
  const discounts = player.cards.reduce((acc, c) => {
    acc[c.gemColor] = (acc[c.gemColor] || 0) + 1
    return acc
  }, {} as Partial<GemCounts>)
  console.log('[purchaseCard] player discounts:', discounts)
  console.log('[purchaseCard] player gems before payment:', player.gems)
  
  // Track gold usage
  let goldUsed = 0
  
  for (const [color, required] of Object.entries(card.cost)) {
    const discount = discounts[color as keyof GemCounts] || 0
    let actualRequired = Math.max(0, (required || 0) - discount)
    console.log(`[purchaseCard] paying for ${color}: required=${required}, discount=${discount}, actualRequired=${actualRequired}`)
    
    // Use colored gems first
    const playerColorGems = player.gems[color as keyof GemCounts] || 0
    const useFromColor = Math.min(playerColorGems, actualRequired)
    player.gems[color as keyof GemCounts] -= useFromColor
    actualRequired -= useFromColor
    
    // Use gold for remainder
    if (actualRequired > 0) {
      if (!useGold) {
        console.error('[purchaseCard] Cannot use gold but actualRequired > 0, validation should have prevented this')
        // This should not happen if validation passed
      } else {
        player.gems.gold -= actualRequired
        goldUsed += actualRequired
        // Return gold tokens to bank
        newState.gems.gold += actualRequired
      }
    }
    
    // Return colored gems to bank
    newState.gems[color as keyof GemCounts] += useFromColor
    console.log(`[purchaseCard] used ${useFromColor} ${color} gems, gold used this iteration: ${actualRequired > 0 ? actualRequired : 0}`)
  }
  
  // Add card to player
  console.log('[purchaseCard] adding card to player, points:', card.points)
  player.cards.push(card)
  player.points += card.points
  console.log('[purchaseCard] player gems after payment:', player.gems)
  
  // Check for noble visits or city completion
  if (newState.expansions.includes('cities')) {
    // Check if player can claim a city
    const cityId = checkCityCompletion(newState, playerIndex)
    if (cityId) {
      const cityIndex = newState.cities.findIndex(c => c.id === cityId)
      if (cityIndex !== -1) {
        // Player claims the city
        // Note: In Splendor Cities, claiming a city doesn't remove it from the board
        // Cities are like alternative win conditions
        console.log('[purchaseCard] player can claim city:', cityId)
        // Cities don't give points directly, they're alternative victory conditions
      }
    }
  } else {
    checkNobleVisits(newState, playerIndex)
  }
  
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

export function claimCity(state: GameState, cityId: string, playerIndex: number): GameState {
  const newState = JSON.parse(JSON.stringify(state)) as GameState
  const player = newState.players[playerIndex]
  
  // Find the city
  const city = newState.cities.find(c => c.id === cityId)
  if (!city) {
    console.log('[claimCity] city not found:', cityId)
    return newState
  }
  
  // Check if player can claim this city
  const canClaimCityId = checkCityCompletion(newState, playerIndex, cityId)
  if (!canClaimCityId) {
    console.log('[claimCity] player cannot claim city:', cityId)
    return newState
  }
  
  // Player claims the city - remove it from available cities
  const cityIndex = newState.cities.findIndex(c => c.id === cityId)
  if (cityIndex !== -1) {
    newState.cities.splice(cityIndex, 1)
  }
  
  // Add to player's claimed cities
  if (!player.claimedCities) {
    player.claimedCities = []
  }
  player.claimedCities.push(city)
  console.log('[claimCity] player claimed city:', cityId, 'remaining cities:', newState.cities.length)
  
  return newState
}