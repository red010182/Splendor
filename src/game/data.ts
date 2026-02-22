import type { DevelopmentCard, ExpansionType, GemCounts, GemColor } from '../types/game'
import { generateOrientCards } from './expansions'

export function generateDecks(expansions: ExpansionType[]): { level1: DevelopmentCard[], level2: DevelopmentCard[], level3: DevelopmentCard[] } {
  const level1: DevelopmentCard[] = []
  const level2: DevelopmentCard[] = []
  const level3: DevelopmentCard[] = []

  // Basic game cards (simplified for now)
  for (let i = 0; i < 40; i++) {
    level1.push({
      id: `l1-${i}`,
      level: 1,
      points: Math.random() > 0.8 ? 1 : 0,
      gemColor: randomGemColor(),
      cost: randomCost(1)
    })
  }

  for (let i = 0; i < 30; i++) {
    level2.push({
      id: `l2-${i}`,
      level: 2,
      points: Math.random() > 0.5 ? 2 : 1,
      gemColor: randomGemColor(),
      cost: randomCost(2)
    })
  }

  for (let i = 0; i < 20; i++) {
    level3.push({
      id: `l3-${i}`,
      level: 3,
      points: Math.random() > 0.3 ? 3 : 2,
      gemColor: randomGemColor(),
      cost: randomCost(3)
    })
  }

  // Add expansion cards if needed
  if (expansions.includes('orient')) {
    // Add orient cards to each level
    const orientCards1 = generateOrientCards(1)
    const orientCards2 = generateOrientCards(2)
    const orientCards3 = generateOrientCards(3)
    level1.push(...orientCards1)
    level2.push(...orientCards2)
    level3.push(...orientCards3)
  }

  return { level1, level2, level3 }
}

function randomGemColor(): Exclude<GemColor, 'gold'> {
  const colors: Exclude<GemColor, 'gold'>[] = ['white', 'black', 'red', 'blue', 'green']
  return colors[Math.floor(Math.random() * colors.length)]
}

function randomCost(level: number): Partial<GemCounts> {
  const cost: Partial<GemCounts> = {}
  const colors: Exclude<GemColor, 'gold'>[] = ['white', 'black', 'red', 'blue', 'green']

  const totalCost = level === 1 ? 2 + Math.floor(Math.random() * 3) :
    level === 2 ? 3 + Math.floor(Math.random() * 4) :
      4 + Math.floor(Math.random() * 5)

  let remaining = totalCost
  while (remaining > 0) {
    const color = colors[Math.floor(Math.random() * colors.length)]
    const amount = Math.min(remaining, Math.floor(Math.random() * 3) + 1)
    cost[color as keyof GemCounts] = (cost[color as keyof GemCounts] || 0) + amount
    remaining -= amount
  }

  return cost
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