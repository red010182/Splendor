<script setup lang="ts">
import { computed, toRaw } from 'vue'
import { useGameStore } from '../stores/game'
import { useNetworkStore } from '../stores/network'
import type { GemCounts } from '../types/game'
import GemCoin from './GemCoin.vue'

const gameStore = useGameStore()
const networkStore = useNetworkStore()

const gemColors: (keyof GemCounts)[] = ['white', 'black', 'red', 'blue', 'green', 'gold']

const selectedGemsCount = gameStore.getSelectedGemsCount
const canTakeGems = gameStore.canTakeSelectedGems

// 使用 store 中的計算屬性
const selectedGemEntries = gameStore.selectedGemEntries

  const takeGemsAction = () => {
  if (!canTakeGems()) {
    console.log('[takeGemsAction] cannot take gems')
    return
  }
  
  console.log('[takeGemsAction] gameStore:', gameStore)
  
  // 使用 store 的 helper 函數獲取寶石數據
  const pending = gameStore.getPendingGems()
  const selected = gameStore.getSelectedGems()
  
  console.log('[takeGemsAction] pending from getPendingGems:', pending)
  console.log('[takeGemsAction] selected from getSelectedGems:', selected)
  
  // 優先使用 pendingGems，如果為空則使用 selectedGems
  const source = Object.keys(pending).length > 0 ? pending : selected
  console.log('[takeGemsAction] using source:', source)
  
  // 直接遍歷 source 物件
  const gemsToTake: Partial<GemCounts> = {}
  for (const [color, count] of Object.entries(source)) {
    if (count && count > 0) {
      gemsToTake[color as keyof GemCounts] = count
      console.log('[takeGemsAction] adding:', color, count)
    }
  }
  
  console.log('[takeGemsAction] sending gems:', gemsToTake, 'keys:', Object.keys(gemsToTake))
  
  networkStore.sendAction({
    type: 'TAKE_GEMS',
    gems: gemsToTake
  })
}

const clearSelectedGems = () => {
  gameStore.clearSelectedGems()
}

const getSelectionDescription = computed(() => {
  const total = selectedGemsCount()
  const colors = selectedGemEntries.value || []
  console.log('[getSelectionDescription] total:', total, 'colors:', colors)
  
  if (total === 0) return '點擊上方寶石銀行選擇寶石'
  if (total === 3 && colors.length === 3) return '拿取 3 種不同顏色寶石'
  if (total === 2 && colors.length === 1) return '拿取 2 個同色寶石'
  return `已選擇 ${total} 個寶石`
})
</script>

<template>
  <div class="action-panel">
    <h3 class="text-xl mb-2">行動選擇</h3>
    
    <div class="mb-6 pb-4 border-b border-gray-700">
      <h4 class="mb-2 text-gray-400">拿取寶石</h4>
      
      <div class="selected-gems-display mb-4">
        <div class="text-sm text-gray-300 mb-2">{{ getSelectionDescription }}</div>
        
        <div v-if="selectedGemsCount() > 0" class="flex flex-wrap gap-3 mb-3">
          <div 
            v-for="entry in selectedGemEntries" 
            :key="entry.color"
            class="flex flex-col items-center"
          >
            <div class="flex items-center gap-1">
              <GemCoin :type="entry.color" :size="32" />
              <span class="text-white text-sm font-bold">×{{ entry.count }}</span>
            </div>
            <div class="text-xs text-gray-400 mt-1">
              {{ gemColors.find(c => c === entry.color)?.toUpperCase() }}
            </div>
          </div>
        </div>
        
        <div v-else class="text-gray-500 text-sm py-4 text-center">
          點擊上方寶石銀行選擇寶石
        </div>
      </div>
      
      <div class="flex gap-2">
        <button 
          @click="clearSelectedGems" 
          :disabled="selectedGemsCount() === 0"
          class="reset-btn"
        >
          重置
        </button>
        <button 
          @click="takeGemsAction" 
          :disabled="!canTakeGems()"
          class="action-btn"
        >
          拿取寶石
        </button>
      </div>
    </div>

    <div class="mb-6 pb-4 border-b border-gray-700">
       <h4 class="mb-2 text-gray-400">卡片行動</h4>
       <div class="text-sm text-gray-300">
        <div class="action-tip">
          <strong>購買卡片:</strong> 花費寶石購買卡片
        </div>
        <div class="action-tip">
          <strong>預留卡片:</strong> 預留卡片只有你自己看得到，待後續購買
        </div>
        <div class="action-tip">
          <strong>使用黃金幣:</strong> 使用黃金幣購買場上或預留卡片
        </div>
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

.reset-btn {
  flex: 1;
  padding: 0.5rem;
  background: #f59e0b;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.9rem;
  transition: background-color 0.2s;
}

.reset-btn:disabled {
  background: #666;
  cursor: not-allowed;
}

.action-tip {
  margin-bottom: 0.5rem;
  padding: 0.5rem;
  background: #333;
  border-radius: 4px;
}






</style>