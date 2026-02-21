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
  console.log('isMyTurn check: currentPlayerIndex =', currentIndex, 'myPlayerIndex =', myIndex, 'result =', currentIndex === myIndex)
  return currentIndex === myIndex
})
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
      </div>
    </div>

    <div class="main-area">
      <div class="left-sidebar">
        <GemBank />
      </div>

      <div class="center-board">
        <div class="nobles-section" v-if="gameStore.gameState.nobles.length > 0">
          <h3>貴族</h3>
          <div class="nobles">
            <!-- Noble cards will go here -->
          </div>
        </div>

        <div class="cards-section">
          <CardDisplay 
            level="3" 
            :cards="gameStore.gameState.revealedCards.level3" 
            title="等級 3"
          />
          <CardDisplay 
            level="2" 
            :cards="gameStore.gameState.revealedCards.level2" 
            title="等級 2"
          />
          <CardDisplay 
            level="1" 
            :cards="gameStore.gameState.revealedCards.level1" 
            title="等級 1"
          />
        </div>

        <div class="cities-section" v-if="gameStore.gameState.expansions.includes('cities')">
          <h3>城市</h3>
          <div class="cities">
            <!-- City cards will go here -->
          </div>
        </div>
      </div>

      <div class="right-sidebar">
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

.left-sidebar, .right-sidebar {
  width: 250px;
}

.center-board {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cards-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  flex: 1;
}

.nobles-section, .cities-section {
  background: #2a2a2a;
  padding: 1rem;
  border-radius: 8px;
}

.players-area {
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 2px solid #333;
}
</style>