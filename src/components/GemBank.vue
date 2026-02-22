<script setup lang="ts">
import { useGameStore } from '../stores/game'
import { useNetworkStore } from '../stores/network'
import { computed } from 'vue'
import type { GemCounts } from '../types/game'
import GemCoin from './GemCoin.vue'

const gameStore = useGameStore()
const networkStore = useNetworkStore()

const gemColors: Array<{ id: keyof GemCounts; label: string }> = [
  { id: 'white', label: '白' },
  { id: 'black', label: '黑' },
  { id: 'red', label: '紅' },
  { id: 'blue', label: '藍' },
  { id: 'green', label: '綠' },
  { id: 'gold', label: '金' }
]

const isMyTurn = computed(() => {
  const currentIndex = gameStore.gameState.currentPlayerIndex
  const myIndex = networkStore.myPlayerIndex
  return currentIndex === myIndex
})

const selectGem = (color: keyof GemCounts) => {
  if (!isMyTurn.value) {
    console.log('Not your turn')
    return
  }
  
  // 黃金寶石不能直接拿取（只能通過預留卡片獲得）
  if (color === 'gold') {
    console.log('Gold gems cannot be taken directly from bank')
    return
  }
  
  const success = gameStore.selectGemForTaking(color)
  if (success) {
    console.log(`Selected gem: ${color}`)
  } else {
    console.log(`Cannot select gem: ${color}`)
  }
}

const getGemCount = (gemId: keyof GemCounts) => {
  return (gameStore.gameState.gems as any)[gemId] || 0
}

const getStackCount = (gemId: keyof GemCounts) => {
  const count = getGemCount(gemId)
  // 堆疊顯示的硬幣數量，最大顯示5個
  return Math.min(count, 5)
}
</script>

<template>
  <div class="bg-gray-800 rounded-lg p-4 h-fit">
    <h3 class="mb-4">寶石銀行</h3>
    
    <div class="flex flex-row gap-3 justify-between">
      <div 
        v-for="gem in gemColors" 
        :key="gem.id"
        class="gem-stack flex flex-col items-center cursor-pointer group"
        @click="selectGem(gem.id)"
      >
        <div class="stack-container relative w-16 h-20 mb-2 flex items-end justify-center">
          <div 
            v-for="i in getStackCount(gem.id)" 
            :key="i"
            class="gem-coin-wrapper absolute"
            :style="{
              bottom: `${(i - 1) * 8}px`,
              zIndex: i,
              transform: `translateX(${(i - 1) % 2 === 0 ? '-1' : '1'}px) rotate(${(i - 1) * 3}deg)`
            }"
          >
            <GemCoin 
              :type="gem.id"
              :size="36"
            />
          </div>
        </div>
        <div class="gem-count text-lg font-bold px-3 py-1 rounded-full bg-gray-900 bg-opacity-70 min-w-12 text-center text-white">
          {{ getGemCount(gem.id) }}
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.gem-stack:hover .stack-container {
  transform: translateY(-4px);
  transition: transform 0.2s;
}

.stack-container {
  transition: transform 0.2s;
}

.gem-coin-wrapper {
  transition: all 0.3s ease;
}

.gem-stack:hover .gem-coin-wrapper:nth-child(odd) {
  transform: translateX(-3px) rotate(-5deg) translateY(-2px);
}

.gem-stack:hover .gem-coin-wrapper:nth-child(even) {
  transform: translateX(3px) rotate(5deg) translateY(-2px);
}

.gem-count {
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
  transition: all 0.2s;
}

.gem-stack:hover .gem-count {
  background-color: rgba(55, 65, 81, 0.9);
  transform: scale(1.05);
}
</style>