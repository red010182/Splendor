<script setup lang="ts">
import { useGameStore } from '../stores/game'
import type { GemCounts } from '../types/game'

const gameStore = useGameStore()

const gemColors: Array<{ id: keyof GemCounts; label: string; color: string }> = [
  { id: 'white', label: '白', color: 'white' },
  { id: 'black', label: '黑', color: 'black' },
  { id: 'red', label: '紅', color: '#d32f2f' },
  { id: 'blue', label: '藍', color: '#1976d2' },
  { id: 'green', label: '綠', color: '#388e3c' },
  { id: 'gold', label: '金', color: 'gold' }
]

const selectGem = (color: string) => {
  console.log('Selected gem:', color)
}
</script>

<template>
  <div class="gem-bank">
    <h3>寶石銀行</h3>
    
    <div class="gems-grid">
      <div 
        v-for="gem in gemColors" 
        :key="gem.id"
        class="gem-token"
        :style="{ backgroundColor: gem.color }"
        @click="selectGem(gem.id)"
      >
        <div class="gem-count">
          {{ (gameStore.gameState.gems as any)[gem.id] }}
        </div>
        <div class="gem-label">{{ gem.label }}</div>
      </div>
    </div>

    <div class="bank-info">
      <div class="info-item">
        <span>當前玩家:</span>
        <strong>{{ gameStore.getCurrentPlayer()?.name }}</strong>
      </div>
      <div class="info-item">
        <span>回合行動:</span>
        <em>選擇寶石或卡片</em>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gem-bank {
  background: #2a2a2a;
  border-radius: 8px;
  padding: 1rem;
  height: fit-content;
}

.gems-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  margin-bottom: 1rem;
}

.gem-token {
  aspect-ratio: 1;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: transform 0.2s;
  border: 3px solid transparent;
  position: relative;
  overflow: hidden;
}

.gem-token:hover {
  transform: scale(1.1);
}

.gem-token.white {
  color: #333;
  border-color: #ccc;
}

.gem-token.black {
  color: white;
  border-color: #666;
}

.gem-count {
  font-size: 1.5rem;
  font-weight: bold;
}

.gem-label {
  font-size: 0.8rem;
  margin-top: 0.25rem;
}

.bank-info {
  border-top: 1px solid #444;
  padding-top: 1rem;
  margin-top: 1rem;
}

.info-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}
</style>