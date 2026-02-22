import type { DevelopmentCard, ExpansionType, GemCounts } from '../types/game'
import { generateOrientCards } from './expansions'

const STATIC_BASE_CARDS: Partial<DevelopmentCard>[] = [
  { "id": "w101", "level": 1, "gemColor": "white", "points": 0, "cost": { "blue": 1, "green": 1, "red": 1, "black": 1 } },
  { "id": "w102", "level": 1, "gemColor": "white", "points": 0, "cost": { "blue": 1, "green": 2, "red": 1, "black": 1 } },
  { "id": "w103", "level": 1, "gemColor": "white", "points": 0, "cost": { "red": 2, "black": 1 } },
  { "id": "w104", "level": 1, "gemColor": "white", "points": 0, "cost": { "blue": 2, "green": 2, "black": 1 } },
  { "id": "w105", "level": 1, "gemColor": "white", "points": 0, "cost": { "blue": 3 } },
  { "id": "w106", "level": 1, "gemColor": "white", "points": 0, "cost": { "blue": 1, "black": 2 } },
  { "id": "w107", "level": 1, "gemColor": "white", "points": 0, "cost": { "green": 1, "red": 1, "black": 1 } },
  { "id": "w108", "level": 1, "gemColor": "white", "points": 1, "cost": { "green": 4 } },
  { "id": "u101", "level": 1, "gemColor": "blue", "points": 0, "cost": { "white": 1, "green": 1, "red": 1, "black": 1 } },
  { "id": "u102", "level": 1, "gemColor": "blue", "points": 0, "cost": { "white": 1, "green": 1, "red": 2, "black": 1 } },
  { "id": "u103", "level": 1, "gemColor": "blue", "points": 0, "cost": { "white": 2, "green": 1 } },
  { "id": "u104", "level": 1, "gemColor": "blue", "points": 0, "cost": { "white": 1, "green": 2, "red": 2 } },
  { "id": "u105", "level": 1, "gemColor": "blue", "points": 0, "cost": { "green": 3 } },
  { "id": "u106", "level": 1, "gemColor": "blue", "points": 0, "cost": { "white": 1, "red": 2 } },
  { "id": "u107", "level": 1, "gemColor": "blue", "points": 0, "cost": { "white": 1, "green": 1, "black": 1 } },
  { "id": "u108", "level": 1, "gemColor": "blue", "points": 1, "cost": { "red": 4 } },
  { "id": "g101", "level": 1, "gemColor": "green", "points": 0, "cost": { "white": 1, "blue": 1, "red": 1, "black": 1 } },
  { "id": "g102", "level": 1, "gemColor": "green", "points": 0, "cost": { "white": 2, "blue": 1, "red": 1, "black": 1 } },
  { "id": "g103", "level": 1, "gemColor": "green", "points": 0, "cost": { "blue": 2, "red": 1 } },
  { "id": "g104", "level": 1, "gemColor": "green", "points": 0, "cost": { "white": 1, "blue": 2, "black": 2 } },
  { "id": "g105", "level": 1, "gemColor": "green", "points": 0, "cost": { "red": 3 } },
  { "id": "g106", "level": 1, "gemColor": "green", "points": 0, "cost": { "blue": 2, "red": 1 } },
  { "id": "g107", "level": 1, "gemColor": "green", "points": 0, "cost": { "white": 1, "blue": 1, "black": 1 } },
  { "id": "g108", "level": 1, "gemColor": "green", "points": 1, "cost": { "black": 4 } },
  { "id": "r101", "level": 1, "gemColor": "red", "points": 0, "cost": { "white": 1, "blue": 1, "green": 1, "black": 1 } },
  { "id": "r102", "level": 1, "gemColor": "red", "points": 0, "cost": { "white": 1, "blue": 2, "green": 1, "black": 1 } },
  { "id": "r103", "level": 1, "gemColor": "red", "points": 0, "cost": { "white": 1, "green": 2 } },
  { "id": "r104", "level": 1, "gemColor": "red", "points": 0, "cost": { "white": 2, "green": 1, "black": 2 } },
  { "id": "r105", "level": 1, "gemColor": "red", "points": 0, "cost": { "black": 3 } },
  { "id": "r106", "level": 1, "gemColor": "red", "points": 0, "cost": { "white": 2, "black": 1 } },
  { "id": "r107", "level": 1, "gemColor": "red", "points": 0, "cost": { "white": 1, "blue": 1, "green": 1 } },
  { "id": "r108", "level": 1, "gemColor": "red", "points": 1, "cost": { "white": 4 } },
  { "id": "k101", "level": 1, "gemColor": "black", "points": 0, "cost": { "white": 1, "blue": 1, "green": 1, "red": 1 } },
  { "id": "k102", "level": 1, "gemColor": "black", "points": 0, "cost": { "white": 1, "blue": 1, "green": 1, "red": 2 } },
  { "id": "k103", "level": 1, "gemColor": "black", "points": 0, "cost": { "blue": 2, "green": 1 } },
  { "id": "k104", "level": 1, "gemColor": "black", "points": 0, "cost": { "white": 2, "blue": 2, "red": 1 } },
  { "id": "k105", "level": 1, "gemColor": "black", "points": 0, "cost": { "white": 3 } },
  { "id": "k106", "level": 1, "gemColor": "black", "points": 0, "cost": { "green": 2, "red": 1 } },
  { "id": "k107", "level": 1, "gemColor": "black", "points": 0, "cost": { "blue": 1, "green": 1, "red": 1 } },
  { "id": "k108", "level": 1, "gemColor": "black", "points": 1, "cost": { "blue": 4 } },

  { "id": "w201", "level": 2, "gemColor": "white", "points": 1, "cost": { "red": 5 } },
  { "id": "w202", "level": 2, "gemColor": "white", "points": 1, "cost": { "white": 2, "blue": 2, "black": 3 } },
  { "id": "w203", "level": 2, "gemColor": "white", "points": 1, "cost": { "white": 2, "green": 3, "black": 3 } },
  { "id": "w204", "level": 2, "gemColor": "white", "points": 2, "cost": { "blue": 5, "red": 3 } },
  { "id": "w205", "level": 2, "gemColor": "white", "points": 2, "cost": { "white": 5, "black": 3 } },
  { "id": "w206", "level": 2, "gemColor": "white", "points": 3, "cost": { "white": 6 } },
  { "id": "u201", "level": 2, "gemColor": "blue", "points": 1, "cost": { "white": 5 } },
  { "id": "u202", "level": 2, "gemColor": "blue", "points": 1, "cost": { "white": 3, "blue": 2, "green": 2 } },
  { "id": "u203", "level": 2, "gemColor": "blue", "points": 1, "cost": { "white": 2, "green": 3, "red": 2 } },
  { "id": "u204", "level": 2, "gemColor": "blue", "points": 2, "cost": { "white": 5, "green": 3 } },
  { "id": "u205", "level": 2, "gemColor": "blue", "points": 2, "cost": { "blue": 5, "black": 3 } },
  { "id": "u206", "level": 2, "gemColor": "blue", "points": 3, "cost": { "blue": 6 } },
  { "id": "g201", "level": 2, "gemColor": "green", "points": 1, "cost": { "blue": 5 } },
  { "id": "g202", "level": 2, "gemColor": "green", "points": 1, "cost": { "blue": 3, "green": 2, "red": 3 } },
  { "id": "g203", "level": 2, "gemColor": "green", "points": 1, "cost": { "white": 3, "green": 2, "red": 2 } },
  { "id": "g204", "level": 2, "gemColor": "green", "points": 2, "cost": { "white": 3, "green": 5 } },
  { "id": "g205", "level": 2, "gemColor": "green", "points": 2, "cost": { "green": 5, "red": 3 } },
  { "id": "g206", "level": 2, "gemColor": "green", "points": 3, "cost": { "green": 6 } },
  { "id": "r201", "level": 2, "gemColor": "red", "points": 1, "cost": { "green": 5 } },
  { "id": "r202", "level": 2, "gemColor": "red", "points": 1, "cost": { "blue": 2, "green": 2, "red": 3 } },
  { "id": "r203", "level": 2, "gemColor": "red", "points": 1, "cost": { "white": 2, "red": 2, "black": 3 } },
  { "id": "r204", "level": 2, "gemColor": "red", "points": 2, "cost": { "white": 3, "red": 5 } },
  { "id": "r205", "level": 2, "gemColor": "red", "points": 2, "cost": { "red": 5, "black": 3 } },
  { "id": "r206", "level": 2, "gemColor": "red", "points": 3, "cost": { "red": 6 } },
  { "id": "k201", "level": 2, "gemColor": "black", "points": 1, "cost": { "white": 5 } },
  { "id": "k202", "level": 2, "gemColor": "black", "points": 1, "cost": { "blue": 3, "red": 2, "black": 2 } },
  { "id": "k203", "level": 2, "gemColor": "black", "points": 1, "cost": { "green": 3, "red": 3, "black": 2 } },
  { "id": "k204", "level": 2, "gemColor": "black", "points": 2, "cost": { "green": 5, "black": 3 } },
  { "id": "k205", "level": 2, "gemColor": "black", "points": 2, "cost": { "blue": 3, "black": 5 } },
  { "id": "k206", "level": 2, "gemColor": "black", "points": 3, "cost": { "black": 6 } },

  { "id": "w301", "level": 3, "gemColor": "white", "points": 3, "cost": { "blue": 3, "green": 3, "red": 5, "black": 3 } },
  { "id": "w302", "level": 3, "gemColor": "white", "points": 4, "cost": { "black": 7 } },
  { "id": "w303", "level": 3, "gemColor": "white", "points": 4, "cost": { "white": 3, "red": 3, "black": 6 } },
  { "id": "w304", "level": 3, "gemColor": "white", "points": 5, "cost": { "white": 3, "black": 7 } },
  { "id": "u301", "level": 3, "gemColor": "blue", "points": 3, "cost": { "white": 3, "green": 3, "red": 3, "black": 5 } },
  { "id": "u302", "level": 3, "gemColor": "blue", "points": 4, "cost": { "white": 7 } },
  { "id": "u303", "level": 3, "gemColor": "blue", "points": 4, "cost": { "white": 6, "blue": 3, "green": 3 } },
  { "id": "u304", "level": 3, "gemColor": "blue", "points": 5, "cost": { "white": 7, "blue": 3 } },
  { "id": "g301", "level": 3, "gemColor": "green", "points": 3, "cost": { "white": 5, "blue": 3, "red": 3, "black": 3 } },
  { "id": "g302", "level": 3, "gemColor": "green", "points": 4, "cost": { "blue": 7 } },
  { "id": "g303", "level": 3, "gemColor": "green", "points": 4, "cost": { "blue": 6, "green": 3, "red": 3 } },
  { "id": "g304", "level": 3, "gemColor": "green", "points": 5, "cost": { "blue": 7, "green": 3 } },
  { "id": "r301", "level": 3, "gemColor": "red", "points": 3, "cost": { "white": 3, "blue": 5, "green": 3, "black": 3 } },
  { "id": "r302", "level": 3, "gemColor": "red", "points": 4, "cost": { "green": 7 } },
  { "id": "r303", "level": 3, "gemColor": "red", "points": 4, "cost": { "green": 6, "red": 3, "black": 3 } },
  { "id": "r304", "level": 3, "gemColor": "red", "points": 5, "cost": { "green": 7, "red": 3 } },
  { "id": "k301", "level": 3, "gemColor": "black", "points": 3, "cost": { "white": 3, "blue": 3, "green": 5, "red": 3 } },
  { "id": "k302", "level": 3, "gemColor": "black", "points": 4, "cost": { "red": 7 } },
  { "id": "k303", "level": 3, "gemColor": "black", "points": 4, "cost": { "blue": 3, "red": 6, "black": 3 } },
  { "id": "k304", "level": 3, "gemColor": "black", "points": 5, "cost": { "red": 7, "black": 3 } }
]

function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array]
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray
}

export function generateDecks(expansions: ExpansionType[]): { level1: DevelopmentCard[], level2: DevelopmentCard[], level3: DevelopmentCard[] } {
  // Convert standard cards to strictly typed DevelopmentCards
  const allCards: DevelopmentCard[] = STATIC_BASE_CARDS.map(card => card as DevelopmentCard)

  const level1 = shuffleArray(allCards.filter(c => c.level === 1))
  const level2 = shuffleArray(allCards.filter(c => c.level === 2))
  const level3 = shuffleArray(allCards.filter(c => c.level === 3))

  // Add expansion cards if needed
  if (expansions.includes('orient')) {
    // Add orient cards to each level
    const orientCards1 = generateOrientCards(1)
    const orientCards2 = generateOrientCards(2)
    const orientCards3 = generateOrientCards(3)
    level1.push(...orientCards1)
    level2.push(...orientCards2)
    level3.push(...orientCards3)

    // Reshuffle after adding orient cards
    return {
      level1: shuffleArray(level1),
      level2: shuffleArray(level2),
      level3: shuffleArray(level3)
    }
  }

  return { level1, level2, level3 }
}

export function initialGems(playerCount: number): GemCounts {
  const base = playerCount === 2 ? 4 : playerCount === 3 ? 5 : 7
  return {
    white: base,
    black: base,
    red: base,
    blue: base,
    green: base,
    gold: 5
  }
}

export function generateNobles(playerCount: number): import('../types/game').Noble[] {
  const allNobles: import('../types/game').Noble[] = [
    { id: 'n1', points: 3, requirement: { white: 3, blue: 3, black: 3 } },
    { id: 'n2', points: 3, requirement: { blue: 3, green: 3, white: 3 } },
    { id: 'n3', points: 3, requirement: { black: 4, red: 4 } },
    { id: 'n4', points: 3, requirement: { black: 3, red: 3, white: 3 } },
    { id: 'n5', points: 3, requirement: { green: 4, blue: 4 } },
    { id: 'n6', points: 3, requirement: { black: 3, red: 3, green: 3 } },
    { id: 'n7', points: 3, requirement: { green: 3, blue: 3, red: 3 } },
    { id: 'n8', points: 3, requirement: { white: 4, black: 4 } },
    { id: 'n9', points: 3, requirement: { white: 4, blue: 4 } },
    { id: 'n10', points: 3, requirement: { red: 4, green: 4 } }
  ]
  const count = playerCount + 1
  // Shuffle array
  const shuffled = allNobles.sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}