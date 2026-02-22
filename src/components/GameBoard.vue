<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '../stores/game'
import { useNetworkStore } from '../stores/network'
import PlayerArea from './PlayerArea.vue'
import CardDisplay from './CardDisplay.vue'
import GemBank from './GemBank.vue'
import ActionPanel from './ActionPanel.vue'

const gameStore = useGameStore()
const networkStore = useNetworkStore()

const currentPlayer = computed(() => gameStore.getCurrentPlayer())
const isMyTurn = computed(() => {
  const currentIndex = gameStore.gameState.currentPlayerIndex
  const myIndex = networkStore.myPlayerIndex
  return currentIndex === myIndex
})

const formatCityRequirements = (city: any) => {
  const reqs = []
  if (city.requirement.points) {
    reqs.push(`${city.requirement.points} 分`)
  }
  const colors = ['white', 'black', 'red', 'blue', 'green']
  colors.forEach(color => {
    if (city.requirement[color]) {
      reqs.push(`${city.requirement[color]} ${color}`)
    }
  })
  return reqs.join(', ')
}

const claimCity = (city: any) => {
  if (!isMyTurn.value) return
  networkStore.sendAction({
    type: 'CLAIM_CITY',
    cityId: city.id
  })
}
</script>

<template>
  <div class="game-board">
    <div class="header">
      <h1>璀璨寶石</h1>
      <div class="game-info">
        <div>當前玩家: {{ currentPlayer?.name }}</div>
        <div v-if="gameStore.gameState.gameEnded">
          遊戲結束！勝利者: {{ gameStore.gameState.winnerId }}
        </div>
        <div class="game-hints" v-if="!gameStore.gameState.gameEnded">
          點擊卡片選擇操作 • 長按卡片快速預留
        </div>
      </div>
    </div>

    <div class="main-area">
       

       <div class="center-board flex-1 flex flex-col gap-4">
         <div class="nobles-section bg-gray-800 p-4 rounded-lg" v-if="gameStore.gameState.nobles.length > 0">
          <h3>貴族</h3>
          <div class="nobles flex space-x-2 mt-2">
            <div 
              v-for="noble in gameStore.gameState.nobles" 
              :key="noble.id"
              class="noble-card"
              :title="'貴族 - ' + noble.points + ' 分'"
            >
              <div class="noble-points">{{ noble.points }}</div>
              <div class="noble-requirements ">
                <template v-for="[color, count] in Object.entries(noble.requirement)" :key="color">
                  <div 
                    v-if="count > 0"
                    class="requirement-item "
                    :class="color"
                  >
                    <span class="requirement-count">{{ count }}</span>
                  </div>
                </template>
              </div>
            </div>
          </div>
        </div>

        <div class="cards-section">
          <CardDisplay 
            level="3" 
            :cards="gameStore.gameState.revealedCards.level3" 
            title="等級 3"
            :deckCount="gameStore.gameState.deck.level3.length"
          />
          <CardDisplay 
            level="2" 
            :cards="gameStore.gameState.revealedCards.level2" 
            title="等級 2"
            :deckCount="gameStore.gameState.deck.level2.length"
          />
          <CardDisplay 
            level="1" 
            :cards="gameStore.gameState.revealedCards.level1" 
            title="等級 1"
            :deckCount="gameStore.gameState.deck.level1.length"
          />
        </div>

         <div class="cities-section bg-gray-800 p-4 rounded-lg" v-if="gameStore.gameState.expansions.includes('cities')">
          <h3>城市</h3>
          <div class="cities">
            <div 
              v-for="city in gameStore.gameState.cities" 
              :key="city.id"
              class="city-card"
              :class="{ clickable: isMyTurn }"
              @click="claimCity(city)"
              :title="formatCityRequirements(city)"
            >
               <div class="city-header flex justify-center mb-2">
                <div class="city-points" v-if="city.requirement.points">
                  {{ city.requirement.points }}
                </div>
              </div>
              <div class="city-requirements">
                <div 
                  v-for="[color, count] in Object.entries(city.requirement)" 
                  :key="color"
                  v-if="color !== 'points'"
                  class="requirement-item"
                  :class="color"
                >
                  <span class="requirement-count">{{ count }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
       <div class="right-sidebar w-100">
        <GemBank />
        <ActionPanel v-if="isMyTurn" />
      </div>
    </div>
      

    <div class="players-area">
      <PlayerArea 
        v-for="player in gameStore.gameState.players" 
        :key="player.id"
        :player="player"
        :is-current="player.isCurrentTurn"
      />
    </div>
  </div>
</template>

<style scoped>
.game-board {
  display: flex;
  flex-direction: column;
  height: 100vh;
  padding: 1rem;
  background: #1a1a1a;
  color: white;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
  padding-bottom: 1rem;
  border-bottom: 2px solid #333;
}

.main-area {
  display: flex;
  flex: 1;
  gap: 1rem;
}





.cards-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  flex: 1;
}



.cities {
  display: flex;
  gap: 1rem;
  flex-wrap: wrap;
}

.city-card {
  background: linear-gradient(135deg, #5d4037, #3e2723);
  border-radius: 8px;
  padding: 1rem;
  width: 120px;
  aspect-ratio: 3/4;
  display: flex;
  flex-direction: column;
  position: relative;
}

.city-card.clickable {
  cursor: pointer;
}

.city-card.clickable:hover {
  transform: translateY(-4px);
  transition: transform 0.2s;
}



.city-points {
  background: gold;
  color: #333;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1.1rem;
}

.city-requirements {
  display: flex;
  flex-wrap: wrap;
  gap: 0.25rem;
  justify-content: center;
  margin-top: auto;
}

.requirement-item {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  font-weight: bold;
  color: white;
}

.requirement-item.white { background: white; color: #333; }
.requirement-item.black { background: black; }
.requirement-item.red { background: #d32f2f; }
.requirement-item.blue { background: #1976d2; }
.requirement-item.green { background: #388e3c; }

.noble-card {
  background: linear-gradient(135deg, #795548, #5d4037);
  border-radius: 8px;
  padding: 0.5rem;
  position: relative;
  width: 120px;
  height: 120px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  box-shadow: 2px 2px 4px rgba(0,0,0,0.5);
  border: 2px solid #8d6e63;
}

.noble-points {
  top: 4px;
  left: 4px;
  background: rgba(255, 215, 0, 0.9);
  color: #333;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 1rem;
  box-shadow: 1px 1px 2px rgba(0,0,0,0.3);
}

.noble-requirements {
  display: flex;
  gap: 0.15rem;
  margin-left: auto;
  align-items: flex-end;
  /* position: absolute; */
  bottom: 0.5rem;
}

.players-area {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 2px solid #333;
}

.game-hints {
  font-size: 0.8rem;
  color: #aaa;
  margin-top: 0.5rem;
  padding-top: 0.5rem;
  border-top: 1px solid #333;
}
</style>