<script setup lang="ts">
import type { DevelopmentCard } from '../types/game'
import { ref, computed } from 'vue'
import { useNetworkStore } from '../stores/network'
import { useGameStore } from '../stores/game'
import CardActionMenu from './CardActionMenu.vue'
import GemIcon from './GemIcon.vue'

const networkStore = useNetworkStore()
const gameStore = useGameStore()

const props = defineProps<{
  cards: DevelopmentCard[]
  title: string
  level: '1' | '2' | '3'
  deckCount: number
}>()

const touchTimer = ref<number | null>(null)
const touchCard = ref<DevelopmentCard | null>(null)
const touchStartPosition = ref<{ x: number; y: number } | null>(null)
const longPressCardId = ref<string | null>(null)
const showMenu = ref(false)
const selectedCard = ref<DevelopmentCard | null>(null)
const menuPosition = ref({ x: 0, y: 0 })

const currentPlayer = computed(() => {
  const myIndex = networkStore.myPlayerIndex
  return myIndex >= 0 ? gameStore.gameState.players[myIndex] : null
})

const canUseGold = computed(() => {
  if (!selectedCard.value || !currentPlayer.value) return false
  // Check if player has any gold tokens
  return currentPlayer.value.gems.gold > 0
})

const showCardMenu = (card: DevelopmentCard, x: number, y: number) => {
  const myIndex = networkStore.myPlayerIndex
  const currentIndex = gameStore.gameState.currentPlayerIndex
  if (myIndex !== currentIndex) {
    console.log('Not your turn')
    return
  }
  
  // Ignore if card was just long-pressed
  if (longPressCardId.value === card.id) {
    longPressCardId.value = null
    return
  }
  
  selectedCard.value = card
  menuPosition.value = { x, y }
  showMenu.value = true
}

const handleCardClick = (card: DevelopmentCard, event: MouseEvent) => {
  showCardMenu(card, event.clientX, event.clientY)
}

const handleTouchStart = (card: DevelopmentCard, event: TouchEvent) => {
  event.preventDefault()
  if (touchTimer.value) {
    clearTimeout(touchTimer.value)
  }
  longPressCardId.value = null
  touchCard.value = card
  touchStartPosition.value = {
    x: event.touches[0].clientX,
    y: event.touches[0].clientY
  }
  
  const cardId = card.id
  touchTimer.value = setTimeout(() => {
    // Long press detected - reserve card
    const myIndex = networkStore.myPlayerIndex
    const currentIndex = gameStore.gameState.currentPlayerIndex
    if (myIndex !== currentIndex) {
      console.log('Not your turn')
      return
    }
    longPressCardId.value = cardId
    networkStore.sendAction({
      type: 'RESERVE_CARD',
      cardId: cardId,
      fromLevel: card.level
    })
    console.log('Long press reserving card:', cardId)
    touchTimer.value = null
    touchCard.value = null
    touchStartPosition.value = null
  }, 500) // 500ms for long press
}

const handleTouchEnd = (event: TouchEvent) => {
  event.preventDefault()
  if (touchTimer.value) {
    // Short tap - show menu
    clearTimeout(touchTimer.value)
    touchTimer.value = null
    if (touchCard.value && touchStartPosition.value) {
      showCardMenu(touchCard.value, touchStartPosition.value.x, touchStartPosition.value.y)
    }
  }
  touchCard.value = null
  touchStartPosition.value = null
  longPressCardId.value = null
}

const handleTouchCancel = (event: TouchEvent) => {
  event.preventDefault()
  if (touchTimer.value) {
    clearTimeout(touchTimer.value)
    touchTimer.value = null
  }
  touchCard.value = null
  touchStartPosition.value = null
  longPressCardId.value = null
}

const handleMenuAction = (action: 'purchase' | 'purchaseWithGold' | 'reserve') => {
  if (!selectedCard.value) return
  
  const myIndex = networkStore.myPlayerIndex
  const currentIndex = gameStore.gameState.currentPlayerIndex
  if (myIndex !== currentIndex) {
    console.log('Not your turn')
    return
  }
  
  switch (action) {
    case 'reserve':
      networkStore.sendAction({
        type: 'RESERVE_CARD',
        cardId: selectedCard.value.id,
        fromLevel: selectedCard.value.level
      })
      console.log('Reserving card via menu:', selectedCard.value.id)
      break
    case 'purchase':
      networkStore.sendAction({
        type: 'PURCHASE_CARD',
        cardId: selectedCard.value.id,
        fromLevel: selectedCard.value.level,
        useGold: false
      })
      console.log('Purchasing card via menu (no gold):', selectedCard.value.id)
      break
    case 'purchaseWithGold':
      networkStore.sendAction({
        type: 'PURCHASE_CARD',
        cardId: selectedCard.value.id,
        fromLevel: selectedCard.value.level,
        useGold: true
      })
      console.log('Purchasing card via menu (with gold):', selectedCard.value.id)
      break
  }
  
  showMenu.value = false
  selectedCard.value = null
}

const reserveFromDeck = () => {
  const myIndex = networkStore.myPlayerIndex
  const currentIndex = gameStore.gameState.currentPlayerIndex
  console.log('Deck click: myIndex', myIndex, 'currentIndex', currentIndex, 'level:', props.level)
  if (myIndex !== currentIndex) {
    console.log('Not your turn')
    return
  }
  
  // Reserve top card from deck
  networkStore.sendAction({
    type: 'RESERVE_FROM_DECK',
    fromLevel: parseInt(props.level) as 1 | 2 | 3
  })
  console.log('Reserving from deck, level:', props.level)
}
</script>

<template>
  <div class="bg-gray-800 rounded-lg p-4">
    <h3>{{ title }} (牌庫剩餘 {{ deckCount }} 張)</h3>
    <div class="flex gap-4 items-center">
      <div class="deck-pile" :class="`level-${level}`" @click="reserveFromDeck">
        <div class="deck-count">{{ deckCount }}</div>
      </div>
      <div class="grid grid-cols-4 gap-2">
        <div 
          v-for="card in cards" 
          :key="card.id" 
          class="card"
          :class="[card.gemColor, `level-${card.level}`]"
          @click="handleCardClick(card, $event)"
          @touchstart="handleTouchStart(card, $event)"
          @touchend="handleTouchEnd"
          @touchcancel="handleTouchCancel"
        >
           <div class="flex justify-between items-start">
             <GemIcon :type="card.gemColor" :size="24" />
            <div class="card-points" v-if="card.points > 0">
              {{ card.points }}
            </div>
          </div>
          
          <div class="card-cost">
            <div 
              v-for="[color, count] in Object.entries(card.cost)" 
              :key="color"
              class="cost-item"
              :class="color"
            >
              <span class="cost-count">{{ count }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <CardActionMenu
    v-if="selectedCard"
    :card="selectedCard"
    :position="menuPosition"
    :canUseGold="canUseGold"
    :showMenu="showMenu"
    @action="handleMenuAction"
    @close="showMenu = false; selectedCard = null"
  />
</template>

<style scoped>
.card-display {
  background: #2a2a2a;
  border-radius: 8px;
  padding: 1rem;
}

.cards-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
}

.card {
  width: 100%;
  aspect-ratio: 3/4;
  border-radius: 6px;
  padding: 0.5rem;
  display: flex;
  flex-direction: column;
  cursor: pointer;
  transition: transform 0.2s;
  position: relative;
  overflow: hidden;
}

.card:hover {
  transform: translateY(-4px);
}

.card.level-1 { background: linear-gradient(135deg, #4a4a4a, #2a2a2a); }
.card.level-2 { background: linear-gradient(135deg, #3a4a5a, #2a3a4a); }
.card.level-3 { background: linear-gradient(135deg, #5a4a3a, #4a3a2a); }

.card.white { border-left: 4px solid white; }
.card.black { border-left: 4px solid black; }
.card.red { border-left: 4px solid #d32f2f; }
.card.blue { border-left: 4px solid #1976d2; }
.card.green { border-left: 4px solid #388e3c; }

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
}

.card-points {
  background: gold;
  color: #333;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 0.9rem;
}

.card-color-indicator {
  width: 16px;
  height: 16px;
  border-radius: 50%;
}

.card-color-indicator.white { background: white; border: 1px solid #ccc; }
.card-color-indicator.black { background: black; border: 1px solid #666; }
.card-color-indicator.red { background: red; }
.card-color-indicator.blue { background: blue; }
.card-color-indicator.green { background: green; }

.card-cost {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  justify-content: center;
}

.cost-item {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: bold;
  color: white;
}

.cost-item.white { background: white; color: #333; }
.cost-item.black { background: black; }
.cost-item.red { background: #d32f2f; }
.cost-item.blue { background: #1976d2; }
.cost-item.green { background: #388e3c; }

.cards-container {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.deck-pile {
  width: 80px;
  aspect-ratio: 3/4;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
  color: white;
  opacity: 0.8;
}

.deck-pile.level-1 { background: linear-gradient(135deg, #3a3a3a, #1a1a1a); }
.deck-pile.level-2 { background: linear-gradient(135deg, #2a3a4a, #1a2a3a); }
.deck-pile.level-3 { background: linear-gradient(135deg, #4a3a2a, #3a2a1a); }

.deck-count {
  background: rgba(0, 0, 0, 0.5);
  border-radius: 50%;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>