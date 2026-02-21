<script setup lang="ts">
import type { Player } from '../types/game'

defineProps<{
  player: Player
  isCurrent: boolean
}>()

const gemColors = ['white', 'black', 'red', 'blue', 'green', 'gold'] as const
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
          <div class="gem-icon"></div>
          <span class="gem-count">{{ player.gems[color] }}</span>
        </div>
      </div>
      
      <div class="cards-section">
        <div class="owned-cards">
          <h4>已購買卡片</h4>
          <div class="card-icons">
            <div 
              v-for="card in player.cards" 
              :key="card.id" 
              class="card-icon"
              :class="card.gemColor"
              :title="`${card.gemColor} - ${card.points} 分`"
            >
              {{ card.points }}
            </div>
          </div>
        </div>
        
        <div class="reserved-cards">
          <h4>預留卡片</h4>
          <div class="card-icons">
            <div 
              v-for="card in player.reservedCards" 
              :key="card.id" 
              class="card-icon reserved"
              :class="card.gemColor"
            >
              ?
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
</style>