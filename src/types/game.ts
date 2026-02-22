export type GemColor = 'white' | 'black' | 'red' | 'blue' | 'green' | 'gold'
export type GemCounts = Record<Exclude<GemColor, 'gold'>, number> & { gold: number }

export interface DevelopmentCard {
  id: string
  level: 1 | 2 | 3
  points: number
  gemColor: Exclude<GemColor, 'gold'>
  cost: Partial<GemCounts>
  expansion?: ExpansionType
}

export interface Noble {
  id: string
  points: number
  requirement: Partial<GemCounts>
}

export interface City {
  id: string
  requirement: Partial<GemCounts> & { points?: number }
}

export interface Player {
  id: string
  peerId?: string
  name: string
  gems: GemCounts
  cards: DevelopmentCard[]
  reservedCards: DevelopmentCard[]
  points: number
  nobles: Noble[]
  isCurrentTurn: boolean
  claimedCities?: City[]
}

export interface GameState {
  players: Player[]
  deck: {
    level1: DevelopmentCard[]
    level2: DevelopmentCard[]
    level3: DevelopmentCard[]
  }
  revealedCards: {
    level1: DevelopmentCard[]
    level2: DevelopmentCard[]
    level3: DevelopmentCard[]
  }
  gems: GemCounts
  nobles: Noble[]
  cities: City[]
  currentPlayerIndex: number
  gameStarted: boolean
  gameEnded: boolean
  winnerId: string | null
  expansions: ExpansionType[]
}

export type ExpansionType = 'cities' | 'tradingPosts' | 'strongholds' | 'orient'

export type GameAction = 
  | { type: 'TAKE_GEMS'; gems: Partial<GemCounts> }
  | { type: 'RESERVE_CARD'; cardId: string; fromLevel: 1 | 2 | 3 }
  | { type: 'RESERVE_FROM_DECK'; fromLevel: 1 | 2 | 3 }
  | { type: 'PURCHASE_CARD'; cardId: string; fromLevel: 1 | 2 | 3 | 'reserved'; useGold?: boolean }
  | { type: 'VISIT_NOBLE'; nobleId: string }
  | { type: 'CLAIM_CITY'; cityId: string }

export interface GameConfig {
  playerCount: number
  expansions: ExpansionType[]
}