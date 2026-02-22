<script setup lang="ts">
import { useGameStore } from '../stores/game'
import type { GemCounts } from '../types/game'

const gameStore = useGameStore()

const gemColors: Array<{ id: keyof GemCounts; label: string; bgColor: string; color: string }> = [
  { id: 'white', label: '白', bgColor: 'white' , color: 'black'},
  { id: 'black', label: '黑', bgColor: 'black' , color: 'white'},
  { id: 'red', label: '紅', bgColor: '#d32f2f', color: 'white' },
  { id: 'blue', label: '藍', bgColor: '#1976d2', color: 'white' },
  { id: 'green', label: '綠', bgColor: '#388e3c', color: 'white' },
  { id: 'gold', label: '金', bgColor: 'gold' , color: 'black'}
]

const selectGem = (color: string) => {
  console.log('Selected gem:', color)
}
</script>

<template>
  <div class="bg-gray-800 rounded-lg p-4 h-fit">
    <h3>寶石銀行</h3>
    
    <div class="grid grid-cols-3 gap-2">
      <div 
        v-for="gem in gemColors" 
        :key="gem.id"
        class="gem-token w-16 h-16 rounded-full flex flex-col items-center justify-center cursor-pointer transition-transform duration-200 border-2 border-transparent relative overflow-hidden hover:scale-110"
        :class="gem.id"
        :style="{ backgroundColor: gem.bgColor, color: gem.color }"
        @click="selectGem(gem.id)"
      >
         <div class="text-2xl font-bold">
          {{ (gameStore.gameState.gems as any)[gem.id] }}
        </div>
         <div class="text-xs mt-1">{{ gem.label }}</div>
      </div>
    </div>
  </div>
</template>

<style scoped>








.gem-token.white {
  color: #333;
  border-color: #ccc;
}

.gem-token.black {
  color: white;
  border-color: #666;
}








</style>