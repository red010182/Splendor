<script setup lang="ts">
import type { DevelopmentCard } from '../types/game'

const props = defineProps<{
  card: DevelopmentCard
  position: { x: number; y: number }
  isReservedCard?: boolean
  canUseGold: boolean
  showMenu: boolean
}>()

const emit = defineEmits<{
  action: [action: 'purchase' | 'purchaseWithGold' | 'reserve']
  close: []
}>()

const handleAction = (action: 'purchase' | 'purchaseWithGold' | 'reserve') => {
  emit('action', action)
  emit('close')
}

const handleBackdropClick = (event: MouseEvent) => {
  if (event.target === event.currentTarget) {
    emit('close')
  }
}
</script>

<template>
  <div v-if="showMenu" class="card-action-menu-backdrop" @click="handleBackdropClick">
    <div 
      class="card-action-menu" 
      :style="{ left: `${position.x}px`, top: `${position.y}px` }"
    >
      <div class="menu-header">
        <div class="card-info">
          <div class="card-color-indicator" :class="card.gemColor"></div>
          <span v-if="card.points > 0" class="card-points">{{ card.points }}</span>
        </div>
      </div>
      
      <div class="menu-actions">
        <button 
          v-if="!isReservedCard"
          class="menu-action-btn reserve-btn"
          @click="handleAction('reserve')"
        >
          預留卡片
          <div class="action-description">將卡片加入預留區，獲得1個黃金幣</div>
        </button>
        
        <button 
          class="menu-action-btn purchase-btn"
          @click="handleAction('purchase')"
        >
          購買卡片
          <div class="action-description">使用寶石購買</div>
        </button>
        
        <button 
          class="menu-action-btn purchase-gold-btn"
          @click="handleAction('purchaseWithGold')"
          :disabled="!canUseGold"
        >
          使用黃金幣購買
          <div class="action-description">使用黃金幣補充不足的寶石</div>
          <div v-if="!canUseGold" class="disabled-hint">黃金幣不足</div>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.card-action-menu-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1000;
  background: rgba(0, 0, 0, 0.5);
}

.card-action-menu {
  position: fixed;
  background: #2a2a2a;
  border-radius: 8px;
  padding: 1rem;
  min-width: 200px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
  border: 1px solid #444;
  z-index: 1001;
  transform: translate(-50%, -50%);
}

.menu-header {
  margin-bottom: 1rem;
  padding-bottom: 0.5rem;
  border-bottom: 1px solid #444;
}

.card-info {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.card-color-indicator {
  width: 16px;
  height: 16px;
  border-radius: 50%;
}

.card-color-indicator.white { background: white; border: 1px solid #ccc; }
.card-color-indicator.black { background: black; border: 1px solid #666; }
.card-color-indicator.red { background: #d32f2f; }
.card-color-indicator.blue { background: #1976d2; }
.card-color-indicator.green { background: #388e3c; }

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

.menu-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.menu-action-btn {
  padding: 0.75rem;
  border: none;
  border-radius: 4px;
  text-align: left;
  cursor: pointer;
  font-weight: bold;
  transition: background 0.2s;
  position: relative;
}

.action-description {
  font-weight: normal;
  font-size: 0.8rem;
  color: #fff;
  margin-top: 0.25rem;
}

.reserve-btn {
  background: #ff9800;
  color: white;

}

.reserve-btn:hover:not(:disabled) {
  background: #f57c00;
}

.purchase-btn {
  background: #4CAF50;
  color: white;
}

.purchase-btn:hover:not(:disabled) {
  background: #388e3c;
}

.purchase-gold-btn {
  background: #795548;
  color: white;
}

.purchase-gold-btn:hover:not(:disabled) {
  background: #5d4037;
}

.purchase-gold-btn:disabled {
  background: #555;
  color: #888;
  cursor: not-allowed;
}

.disabled-hint {
  font-size: 0.75rem;
  color: #ff6b6b;
  margin-top: 0.25rem;
  font-weight: normal;
}
</style>