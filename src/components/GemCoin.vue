<script setup lang="ts">
import { computed } from 'vue';

// 定義寶石類型與屬性
export type GemType = 'black' | 'blue' | 'green' | 'red' | 'white' | 'gold';

interface Props {
  type: GemType;
  count?: number; // 顯示剩餘數量
  size?: number;  // 硬幣大小 (px)
  flat?: boolean; // 新增屬性以關閉 3D 視角效果
}

const props = withDefaults(defineProps<Props>(), {
  count: undefined,
  size: 100,
  flat: false
});

// 根據類型對應 Sprite Sheet 的位置 (假設 3x2 佈局)
const gemPositions: Record<GemType, string> = {
  black: '0% 0%',   // 上排左
  green: '50% 0%',  // 上排中
  white: '100% 0%', // 上排右
  blue:  '0% 100%',  // 下排左
  red:   '50% 100%', // 下排中
  gold:  '100% 100%' // 下排右
};

// 硬幣邊沿顏色 (用於厚度效果)
const edgeColors: Record<GemType, string> = {
  black: '#0a0f14',
  blue: '#0d3a5c',
  green: '#146b3a',
  red: '#6e1c13',
  white: '#95a5a6',
  gold: '#b38b00'
};

const coinStyle = computed(() => ({
  '--coin-size': `${props.size}px`,
  '--gem-pos': gemPositions[props.type],
  '--edge-color': edgeColors[props.type]
}));
</script>

<template>
  <div class="gem-coin" :class="[type, { 'perspective-view': !flat }]" :style="coinStyle">
    <div class="coin-inner">
      <div class="pattern"></div>
      <div class="gem-image"></div>
    </div>
    <div v-if="count !== undefined" class="count-badge">
      {{ count }}
    </div>
  </div>
</template>

<style scoped>
.gem-coin {
  width: var(--coin-size);
  height: var(--coin-size);
  border-radius: 50%;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 6px 12px rgba(0,0,0,0.4), inset 0 -4px 6px rgba(0,0,0,0.3);
  user-select: none;
  transition: transform 0.1s ease-out;
}

.gem-coin:active {
  transform: scale(0.95);
}

.gem-coin.black {
  background: #2c3e50;
  border: 4px solid #1a252f;
}

.gem-coin.blue {
  background: #2980b9;
  border: 4px solid #1a5276;
}

.gem-coin.green {
  background: #27ae60;
  border: 4px solid #1e8449;
}

.gem-coin.red {
  background: #c0392b;
  border: 4px solid #922b21;
}

.gem-coin.white {
  background: #ecf0f1;
  border: 4px solid #bdc3c7;
}

.gem-coin.gold {
  background: #f1c40f;
  border: 4px solid #d4ac0d;
}

.gem-coin .coin-inner {
  width: 88%;
  height: 88%;
  background: #e5d3b3; /* 仿古羊皮紙色 */
  border-radius: 50%;
  border: 2px solid rgba(0,0,0,0.15);
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.gem-coin .coin-inner .pattern {
  position: absolute;
  inset: 0;
  opacity: 0.2;
  background-image: repeating-conic-gradient(from 0deg, #444 0deg 10deg, transparent 10deg 20deg);
}

.gem-coin .coin-inner .gem-image {
  width: 100%;
  height: 100%;
  z-index: 2;
  background-image: url('/assets/gems.png');
  background-size: 300% 200%;
  background-position: var(--gem-pos);
  filter: drop-shadow(0 4px 4px rgba(0,0,0,0.4));
}

.gem-coin .count-badge {
  position: absolute;
  bottom: -5px;
  right: -5px;
  background: #333;
  color: white;
  border: 2px solid white;
  border-radius: 12px;
  padding: 2px 8px;
  font-size: 14px;
  font-weight: bold;
  z-index: 10;
}

/* 俯視視角硬幣 */
.gem-coin.perspective-view {
  /* 核心：繞 X 軸旋轉 45 度，加上透視效果 */
  transform: perspective(1000px) rotateX(45deg);
  
  /* 保持 3D 渲染 */
  transform-style: preserve-3d;

  /* 模擬厚度：利用多層堆疊的陰影創造出硬幣側邊的邊緣感 */
  /* 這裡的顏色應該根據原本硬幣的邊框顏色（深色）來調整 */
  box-shadow: 
    0 1px 0 var(--edge-color),
    0 2px 0 var(--edge-color),
    0 3px 0 var(--edge-color),
    0 4px 0 var(--edge-color),
    0 5px 0 var(--edge-color),
    0 6px 0 var(--edge-color),
    0 8px 15px rgba(0, 0, 0, 0.6); /* 最後一層是落在桌面上的柔和陰影 */

  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

/* 懸停時的動態效果：稍微浮起 */
.gem-coin.perspective-view:hover {
  transform: perspective(1000px) rotateX(45deg) translateY(-10px);
  box-shadow: 
    0 1px 0 var(--edge-color),
    0 2px 0 var(--edge-color),
    0 3px 0 var(--edge-color),
    0 4px 0 var(--edge-color),
    0 10px 0 var(--edge-color),
    0 15px 25px rgba(0, 0, 0, 0.4);
}
</style>