<script setup lang="ts">
import type { Player, DevelopmentCard } from '../types/game'
import { ref, computed } from 'vue'
import { useNetworkStore } from '../stores/network'
import { useGameStore } from '../stores/game'
import CardActionMenu from './CardActionMenu.vue'

const networkStore = useNetworkStore()
const gameStore = useGameStore()

const props = defineProps<{
  player: Player
  isCurrent: boolean
}>()

const gemColors = ['white', 'black', 'red', 'blue', 'green', 'gold'] as const

const showReservedMenu = ref(false)
const selectedReservedCard = ref<DevelopmentCard | null>(null)
const reservedMenuPosition = ref({ x: 0, y: 0 })

// Check if this player area belongs to the current user
const isMyPlayerArea = () => {
  const myIndex = networkStore.myPlayerIndex
  const playerIndex = gameStore.gameState.players.findIndex(p => p.id === props.player.id)
  return myIndex === playerIndex
}

const currentPlayer = computed(() => {
  const myIndex = networkStore.myPlayerIndex
  return myIndex >= 0 ? gameStore.gameState.players[myIndex] : null
})

const canUseGold = computed(() => {
  if (!selectedReservedCard.value || !currentPlayer.value) return false
  return currentPlayer.value.gems.gold > 0
})

const showReservedCardMenu = (card: DevelopmentCard, x: number, y: number) => {
  const myIndex = networkStore.myPlayerIndex
  const currentIndex = gameStore.gameState.currentPlayerIndex
  if (myIndex !== currentIndex) {
    console.log('Not your turn')
    return
  }
  
  selectedReservedCard.value = card
  reservedMenuPosition.value = { x, y }
  showReservedMenu.value = true
}

const handleReservedCardClick = (card: DevelopmentCard, event: MouseEvent) => {
  if (!isMyPlayerArea() || !props.isCurrent) return
  showReservedCardMenu(card, event.clientX, event.clientY)
}

const handleMenuAction = (action: 'purchase' | 'purchaseWithGold' | 'reserve') => {
  if (!selectedReservedCard.value) return
  
  const myIndex = networkStore.myPlayerIndex
  const currentIndex = gameStore.gameState.currentPlayerIndex
  if (myIndex !== currentIndex) {
    console.log('Not your turn')
    return
  }
  
  // Reserved cards can only be purchased
  if (action === 'reserve') return
  
  networkStore.sendAction({
    type: 'PURCHASE_CARD',
    cardId: selectedReservedCard.value.id,
    fromLevel: 'reserved',
    useGold: action === 'purchaseWithGold'
  })
  console.log(`Purchasing reserved card via menu:`, selectedReservedCard.value.id, 'with gold:', action === 'purchaseWithGold')
  
  showReservedMenu.value = false
  selectedReservedCard.value = null
}
</script>

<template>
  <div class="player-area" :class="{ current: isCurrent }">
    <div class="player-header">
      <h3>{{ player.name }}</h3>
      <span class="points">{{ player.points }} 分</span>
    </div>
    
    <div class="player-content">
      <div class="gems">
        <div v-for="color in gemColors" :key="color" class="gem-display" :class="color">
          <div class="gem-icon" :class="color"></div>
          <span class="gem-count">{{ player.gems[color] }}</span>
        </div>
      </div>
      
      <div class="cards-section">
        <div class="owned-cards">
          <h4>已購買卡片</h4>
          <div class="owned-cards-container">
            <div 
              v-for="card in player.cards" 
              :key="card.id" 
              class="owned-card"
              :class="[card.gemColor, `level-${card.level}`]"
            >
              <div class="owned-card-header">
                <div class="owned-card-color-indicator" :class="card.gemColor"></div>
                <div class="owned-card-points" v-if="card.points > 0">
                  {{ card.points }}
                </div>
              </div>
              
              <div class="owned-card-cost">
                <div 
                  v-for="[color, count] in Object.entries(card.cost)" 
                  :key="color"
                  class="owned-cost-item"
                  :class="color"
                >
                  <span class="owned-cost-count">{{ count }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div class="reserved-cards">
          <h4>預留卡片</h4>
          <div class="reserved-cards-container">
            <div 
              v-for="card in player.reservedCards" 
              :key="card.id" 
              class="reserved-card"
              :class="[isMyPlayerArea() ? card.gemColor : 'hidden', `level-${card.level}`]"
              @click="isMyPlayerArea() && isCurrent ? handleReservedCardClick(card, $event) : null"
            >
              <template v-if="isMyPlayerArea()">
                <div class="reserved-card-header">
                  <div class="reserved-card-color-indicator" :class="card.gemColor"></div>
                  <div class="reserved-card-points" v-if="card.points > 0">
                    {{ card.points }}
                  </div>
                </div>
                
                <div class="reserved-card-cost">
                  <div 
                    v-for="[color, count] in Object.entries(card.cost)" 
                    :key="color"
                    class="reserved-cost-item"
                    :class="color"
                  >
                    <span class="reserved-cost-count">{{ count }}</span>
                  </div>
                </div>
              </template>
              <template v-else>
                <div class="hidden-card-back">背面</div>
              </template>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="player.nobles.length > 0" class="nobles">
        <h4>貴族</h4>
        <div class="noble-icons">
          <div 
            v-for="noble in player.nobles" 
            :key="noble.id" 
            class="noble-icon"
            title="貴族 - 3 分"
          >
            👑
          </div>
        </div>
      </div>
    </div>
  </div>
  
  <CardActionMenu
    v-if="selectedReservedCard"
    :card="selectedReservedCard"
    :position="reservedMenuPosition"
    :isReservedCard="true"
    :canUseGold="canUseGold"
    :showMenu="showReservedMenu"
    @action="handleMenuAction"
    @close="showReservedMenu = false; selectedReservedCard = null"
  />
</template>

<style scoped>
.player-area {
  background: #2a2a2a;
  border-radius: 8px;
  padding: 1rem;
  flex: 1;
}

.player-area.current {
  border: 2px solid #4CAF50;
  background: #2a3a2a;
}

.player-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.points {
  font-size: 1.5rem;
  font-weight: bold;
  color: #ffd700;
}

.gems {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.gem-display {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem 0.5rem;
  background: #333;
  border-radius: 4px;
}

.gem-icon {
  width: 16px;
  height: 16px;
  border-radius: 50%;
}

.gem-icon.white { background: white; border: 1px solid #ccc; }
.gem-icon.black { background: black; border: 1px solid #666; }
.gem-icon.red { background: red; }
.gem-icon.blue { background: blue; }
.gem-icon.green { background: green; }
.gem-icon.gold { background: gold; border: 1px solid #daa520; }

.gem-count {
  font-weight: bold;
}

.cards-section {
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
}

.cards-section h4 {
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  color: #aaa;
}

.card-icons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
}

.card-icon {
  width: 32px;
  height: 40px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
}

.card-icon.white { background: #f5f5f5; color: #333; }
.card-icon.black { background: #333; }
.card-icon.red { background: #d32f2f; }
.card-icon.blue { background: #1976d2; }
.card-icon.green { background: #388e3c; }

.card-icon.reserved {
  border: 2px dashed #aaa;
  background: #444;
}

.noble-icons {
  display: flex;
  gap: 0.25rem;
}

.noble-icon {
  width: 40px;
  height: 40px;
  background: #5d4037;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}

.reserved-cards-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.reserved-card-wrapper {
  position: relative;
  display: inline-block;
}

.reserved-card-detail {
  position: absolute;
  top: -180px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s;
}

.reserved-card-wrapper:hover .reserved-card-detail {
  opacity: 1;
  pointer-events: auto;
}

.reserved-card {
  width: 80px;
  height: 106px;
  aspect-ratio: 3/4;
  border-radius: 6px;
  padding: 0.25rem;
  display: flex;
  flex-direction: column;
  position: relative;
  background: #2a2a2a;
}

.reserved-card.level-1 { background: linear-gradient(135deg, #4a4a4a, #2a2a2a); }
.reserved-card.level-2 { background: linear-gradient(135deg, #3a4a5a, #2a3a4a); }
.reserved-card.level-3 { background: linear-gradient(135deg, #5a4a3a, #4a3a2a); }

.reserved-card.white { border-left: 3px solid white; }
.reserved-card.black { border-left: 3px solid black; }
.reserved-card.red { border-left: 3px solid #d32f2f; }
.reserved-card.blue { border-left: 3px solid #1976d2; }
.reserved-card.green { border-left: 3px solid #388e3c; }

.reserved-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.25rem;
}

.reserved-card-points {
  background: gold;
  color: #333;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 0.7rem;
}

.reserved-card-color-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.reserved-card-color-indicator.white { background: white; border: 1px solid #ccc; }
.reserved-card-color-indicator.black { background: black; border: 1px solid #666; }
.reserved-card-color-indicator.red { background: red; }
.reserved-card-color-indicator.blue { background: blue; }
.reserved-card-color-indicator.green { background: green; }

.reserved-card-cost {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 0.1rem;
  justify-content: center;
  font-size: 0.6rem;
}

.reserved-cost-item {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
}

.reserved-cost-item.white { background: white; color: #333; }
.reserved-cost-item.black { background: black; }
.reserved-cost-item.red { background: #d32f2f; }
.reserved-cost-item.blue { background: #1976d2; }
.reserved-cost-item.green { background: #388e3c; }

.reserved-cost-count {
  font-size: 0.6rem;
}

.owned-cards-container {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.owned-card-wrapper {
  position: relative;
  display: inline-block;
}

.owned-card-detail {
  position: absolute;
  top: -180px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.2s;
}

.owned-card-wrapper:hover .owned-card-detail {
  opacity: 1;
  pointer-events: auto;
}

.card-icon.owned {
  border: 2px solid #888;
}

.owned-card {
  width: 80px;
  height: 106px;
  aspect-ratio: 3/4;
  border-radius: 6px;
  padding: 0.25rem;
  display: flex;
  flex-direction: column;
  position: relative;
  background: #2a2a2a;
}

.owned-card.level-1 { background: linear-gradient(135deg, #4a4a4a, #2a2a2a); }
.owned-card.level-2 { background: linear-gradient(135deg, #3a4a5a, #2a3a4a); }
.owned-card.level-3 { background: linear-gradient(135deg, #5a4a3a, #4a3a2a); }

.owned-card.white { border-left: 3px solid white; }
.owned-card.black { border-left: 3px solid black; }
.owned-card.red { border-left: 3px solid #d32f2f; }
.owned-card.blue { border-left: 3px solid #1976d2; }
.owned-card.green { border-left: 3px solid #388e3c; }

.owned-card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 0.25rem;
}

.owned-card-color-indicator {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.owned-card-color-indicator.white { background: white; border: 1px solid #ccc; }
.owned-card-color-indicator.black { background: black; border: 1px solid #666; }
.owned-card-color-indicator.red { background: red; }
.owned-card-color-indicator.blue { background: blue; }
.owned-card-color-indicator.green { background: green; }

.owned-card-points {
  background: gold;
  color: #333;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 0.7rem;
}

.owned-card-cost {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  gap: 0.1rem;
  justify-content: center;
  font-size: 0.6rem;
}

.owned-cost-item {
  width: 16px;
  height: 16px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  color: white;
}

.owned-cost-item.white { background: white; color: #333; }
.owned-cost-item.black { background: black; }
.owned-cost-item.red { background: #d32f2f; }
.owned-cost-item.blue { background: #1976d2; }
.owned-cost-item.green { background: #388e3c; }

.owned-cost-count {
  font-size: 0.6rem;
}

.hidden-card-back {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #888;
  font-size: 0.8rem;
  background: linear-gradient(135deg, #3a3a3a, #1a1a1a);
  border-radius: 4px;
}

.reserved-card.hidden {
  background: linear-gradient(135deg, #3a3a3a, #1a1a1a);
  border-left: 3px solid #555;
}
</style>