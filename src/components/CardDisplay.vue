<script setup lang="ts">
import type { DevelopmentCard } from '../types/game'

defineProps<{
  cards: DevelopmentCard[]
  title: string
  level: '1' | '2' | '3'
}>()

const handleCardClick = (card: DevelopmentCard) => {
  // For now, just log
  console.log('Card clicked:', card)
}
</script>

<template>
  <div class="card-display">
    <h3>{{ title }}</h3>
    <div class="cards-grid">
      <div 
        v-for="card in cards" 
        :key="card.id" 
        class="card"
        :class="[card.gemColor, `level-${card.level}`]"
        @click="handleCardClick(card)"
      >
        <div class="card-header">
          <div class="card-points" v-if="card.points > 0">
            {{ card.points }}
          </div>
          <div class="card-color-indicator" :class="card.gemColor"></div>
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
</style>