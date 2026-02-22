import type { GameState, GameAction, ExpansionType, Noble, City } from '../types/game'
import { generateDecks, initialGems, generateNobles } from './data'
import {
  validateTakeGems,
  takeGems,
  validateReserveCard,
  reserveCard,
  reserveFromDeck,
  validatePurchaseCard,
  purchaseCard,
  claimCity
} from './actions'
import { generateCities, checkCityCompletion } from './expansions'

export function initializeGame(playerCount: number, expansions: ExpansionType[]): GameState {
  const decks = generateDecks(expansions)

  const players = Array.from({ length: playerCount }, (_, i) => ({
    id: `player-${i}`,
    name: `Player ${i + 1}`,
    gems: { white: 0, black: 0, red: 0, blue: 0, green: 0, gold: 0 },
    cards: [],
    reservedCards: [],
    points: 0,
    nobles: [],
    isCurrentTurn: i === 0,
    claimedCities: []
  }))

  const gems = initialGems(playerCount)

  const nobles: Noble[] = generateNobles(playerCount)
  const cities: City[] = expansions.includes('cities') ? generateCities() : []

  return {
    players,
    deck: decks,
    revealedCards: {
      level1: decks.level1.splice(0, 4),
      level2: decks.level2.splice(0, 4),
      level3: decks.level3.splice(0, 4)
    },
    gems,
    nobles,
    cities,
    currentPlayerIndex: 0,
    gameStarted: true,
    gameEnded: false,
    winnerId: null,
    expansions
  }
}

export function performAction(state: GameState, action: GameAction): { success: boolean; newState: GameState; error?: string } {
  const playerIndex = state.currentPlayerIndex

  switch (action.type) {
    case 'TAKE_GEMS':
      const gemsError = validateTakeGems(state, action.gems, playerIndex)
      if (gemsError) {
        return { success: false, newState: state, error: gemsError }
      }
      const newState1 = takeGems(state, action.gems, playerIndex)
      checkGameEnd(newState1)
      advanceTurn(newState1)
      return { success: true, newState: newState1 }

    case 'RESERVE_CARD':
      const reserveError = validateReserveCard(state, action.cardId, action.fromLevel, playerIndex)
      if (reserveError) {
        return { success: false, newState: state, error: reserveError }
      }
      const newState2 = reserveCard(state, action.cardId, action.fromLevel, playerIndex)
      checkGameEnd(newState2)
      advanceTurn(newState2)
      return { success: true, newState: newState2 }

    case 'RESERVE_FROM_DECK':
      // No validation needed beyond turn check
      const newState2a = reserveFromDeck(state, action.fromLevel, playerIndex)
      checkGameEnd(newState2a)
      advanceTurn(newState2a)
      return { success: true, newState: newState2a }

    case 'PURCHASE_CARD':
      const purchaseError = validatePurchaseCard(state, action.cardId, action.fromLevel, playerIndex, action.useGold ?? true)
      if (purchaseError) {
        return { success: false, newState: state, error: purchaseError }
      }
      const newState3 = purchaseCard(state, action.cardId, action.fromLevel, playerIndex, action.useGold ?? true)
      checkGameEnd(newState3)
      advanceTurn(newState3)
      return { success: true, newState: newState3 }

    case 'VISIT_NOBLE':
      // Noble visits are automatic after purchase
      return { success: false, newState: state, error: 'Noble visits happen automatically' }

    case 'CLAIM_CITY':
      if (!state.expansions.includes('cities')) {
        return { success: false, newState: state, error: 'Cities expansion not enabled' }
      }
      const newState4 = claimCity(state, action.cityId, playerIndex)
      checkGameEnd(newState4)
      advanceTurn(newState4)
      return { success: true, newState: newState4 }

    default:
      return { success: false, newState: state, error: 'Unknown action' }
  }
}

function checkGameEnd(state: GameState) {
  if (state.expansions.includes('cities')) {
    // Cities expansion rules
    // Check if any player has 15+ points AND at least one claimed city
    const potentialWinners = state.players.filter(p => p.points >= 15 && p.claimedCities && p.claimedCities.length > 0)
    if (potentialWinners.length > 0) {
      state.gameEnded = true
      // Determine winner: player with most points among those with cities
      const maxPoints = Math.max(...potentialWinners.map(p => p.points))
      const candidates = potentialWinners.filter(p => p.points === maxPoints)
      if (candidates.length === 1) {
        state.winnerId = candidates[0].id
      } else {
        // Tie-breaker: fewest cards
        const minCards = Math.min(...candidates.map(p => p.cards.length))
        const winner = candidates.find(p => p.cards.length === minCards)
        state.winnerId = winner!.id
      }
    } else if (state.cities.length === 0) {
      // All cities have been claimed
      state.gameEnded = true
      // Player with most points wins
      const maxPoints = Math.max(...state.players.map(p => p.points))
      const candidates = state.players.filter(p => p.points === maxPoints)
      if (candidates.length === 1) {
        state.winnerId = candidates[0].id
      } else {
        // Tie-breaker: fewest cards
        const minCards = Math.min(...candidates.map(p => p.cards.length))
        const winner = candidates.find(p => p.cards.length === minCards)
        state.winnerId = winner!.id
      }
    }
  } else {
    // Standard Splendor rules
    const playerWith15Points = state.players.find(p => p.points >= 15)
    if (playerWith15Points) {
      state.gameEnded = true
      // Determine winner
      const maxPoints = Math.max(...state.players.map(p => p.points))
      const candidates = state.players.filter(p => p.points === maxPoints)
      if (candidates.length === 1) {
        state.winnerId = candidates[0].id
      } else {
        // Tie-breaker: fewest cards
        const minCards = Math.min(...candidates.map(p => p.cards.length))
        const winner = candidates.find(p => p.cards.length === minCards)
        state.winnerId = winner!.id
      }
    }
  }
}

function advanceTurn(state: GameState) {
  console.log('[advanceTurn] called, currentPlayerIndex:', state.currentPlayerIndex, 'gameEnded:', state.gameEnded)
  if (!state.gameEnded) {
    state.currentPlayerIndex = (state.currentPlayerIndex + 1) % state.players.length
    console.log('[advanceTurn] new currentPlayerIndex:', state.currentPlayerIndex)
    state.players.forEach((p, i) => {
      p.isCurrentTurn = i === state.currentPlayerIndex
      console.log(`[advanceTurn] player ${i} (${p.name}) isCurrentTurn:`, p.isCurrentTurn)
    })
  }
}