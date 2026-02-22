<script setup lang="ts">
import { ref, computed } from 'vue'
import { useGameStore } from '../stores/game'
import { useNetworkStore } from '../stores/network'
import type { GemCounts } from '../types/game'

const gameStore = useGameStore()
const networkStore = useNetworkStore()

const selectedGems = ref<Partial<GemCounts>>({})

const gemColors = ['white', 'black', 'red', 'blue', 'green'] as const

const toggleGemSelection = (color: typeof gemColors[number]) => {
  const current = selectedGems.value[color] || 0
  
  if (selectedGemsCount.value === 3 && current === 0) {
    // Already have 3 different colors selected
    return
  }
  
  if (current === 0) {
    // Selecting this color
    selectedGems.value[color] = 1
  } else if (current === 1) {
    // Check if we can take 2 of same color
    const bankCount = gameStore.gameState.gems[color]
    if (bankCount >= 4) {
      selectedGems.value[color] = 2
    } else {
      selectedGems.value[color] = 0
    }
  } else {
    // Deselect
    selectedGems.value[color] = 0
  }
  
  // Clean up zero values
  Object.keys(selectedGems.value).forEach(key => {
    if ((selectedGems.value as any)[key] === 0) {
      delete (selectedGems.value as any)[key]
    }
  })
}

const selectedGemsCount = computed(() => {
  return Object.values(selectedGems.value).reduce((sum, val) => sum + (val || 0), 0)
})

const canTakeGems = computed(() => {
  const count = selectedGemsCount.value
  if (count === 0) return false
  
  const colors = Object.keys(selectedGems.value).filter(k => (selectedGems.value as any)[k] > 0)
  
  if (count === 3 && colors.length === 3) {
    // 3 different colors
    return true
  }
  
  if (count === 2 && colors.length === 1) {
    // 2 same color
    const color = colors[0]
    return (gameStore.gameState.gems as any)[color] >= 4
  }
  
  return false
})

const takeGemsAction = () => {
  if (!canTakeGems.value) return
  
  networkStore.sendAction({
    type: 'TAKE_GEMS',
    gems: selectedGems.value
  })
  
  selectedGems.value = {}
}


</script>

<template>
  <div class="action-panel">
    <h3>行動選擇</h3>
    
    <div class="action-section">
      <h4>拿取寶石</h4>
      <div class="gem-selection">
        <div 
          v-for="color in gemColors" 
          :key="color"
          class="gem-selector"
          :class="[color, { selected: (selectedGems[color] || 0) > 0 }]"
          @click="toggleGemSelection(color)"
        >
           <div class="gem-selector-count" v-if="selectedGems[color] !== undefined">
            {{ selectedGems[color] }}
          </div>
        </div>
      </div>
      
      <div class="selection-info">
        <div v-if="selectedGemsCount === 3">
          拿取 3 種不同顏色寶石
        </div>
        <div v-else-if="selectedGemsCount === 2">
          拿取 2 個同色寶石
        </div>
        <div v-else>
          選擇寶石: 3種不同顏色 或 2個同色
        </div>
      </div>
      
      <button 
        @click="takeGemsAction" 
        :disabled="!canTakeGems"
        class="action-btn"
      >
        拿取寶石
      </button>
    </div>

    <div class="action-section">
      <h4>卡片行動</h4>
      <p>點擊場上卡片進行購買或預留</p>
      <div class="card-actions-info">
        <div class="action-tip">
          <strong>購買卡片:</strong> 點擊卡片後選擇購買選項
        </div>
        <div class="action-tip">
          <strong>預留卡片:</strong> 點擊卡片後選擇預留選項，或長按卡片快速預留
        </div>
        <div class="action-tip">
          <strong>使用黃金幣:</strong> 購買時可選擇是否使用黃金幣
        </div>
      </div>
    </div>

    <div class="current-player-info">
      <h4>當前狀態</h4>
      <div class="status-item">
        <span>寶石總數:</span>
        <span>{{ Object.values(gameStore.getCurrentPlayer()?.gems || {}).reduce((a, b) => a + b, 0) }}/10</span>
      </div>
      <div class="status-item">
        <span>預留卡片:</span>
        <span>{{ gameStore.getCurrentPlayer()?.reservedCards.length || 0 }}/3</span>
      </div>
      <div class="status-item">
        <span>分數:</span>
        <span class="points">{{ gameStore.getCurrentPlayer()?.points || 0 }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.action-panel {
  background: #2a2a2a;
  border-radius: 8px;
  padding: 1rem;
  height: fit-content;
}

.action-section {
  margin-bottom: 1.5rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #444;
}

h4 {
  margin: 0 0 0.5rem 0;
  color: #aaa;
}

.gem-selection {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 0.5rem;
}

.gem-selector {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 2px solid transparent;
  transition: all 0.2s;
}

.gem-selector.white { background: white; }
.gem-selector.black { background: black; }
.gem-selector.red { background: #d32f2f; }
.gem-selector.blue { background: #1976d2; }
.gem-selector.green { background: #388e3c; }

.gem-selector.selected {
  border-color: gold;
  transform: scale(1.1);
}

.gem-selector-count {
  background: rgba(0, 0, 0, 0.5);
  color: white;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: bold;
  font-size: 0.8rem;
}

.selection-info {
  font-size: 0.9rem;
  color: #ccc;
  margin-bottom: 0.5rem;
  min-height: 1.5rem;
}

.action-btn {
  width: 100%;
  padding: 0.5rem;
  background: #4CAF50;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 1rem;
}

.action-btn:disabled {
  background: #666;
  cursor: not-allowed;
}

.card-actions-info {
  font-size: 0.9rem;
  color: #ccc;
}

.action-tip {
  margin-bottom: 0.5rem;
  padding: 0.5rem;
  background: #333;
  border-radius: 4px;
}

.current-player-info {
  border-top: 1px solid #444;
  padding-top: 1rem;
}

.status-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
}

.points {
  color: #ffd700;
  font-weight: bold;
}
</style>