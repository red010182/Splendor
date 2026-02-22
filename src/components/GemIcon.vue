<script setup lang="ts">
import { computed } from 'vue';

export type GemType = 'black' | 'blue' | 'green' | 'red' | 'white' | 'gold';

interface Props {
  type: string;
  size?: number;
}

const props = withDefaults(defineProps<Props>(), {
  size: 24
});

const gemPositions: Record<string, string> = {
  black: '0% 0%',   
  green: '50% 0%',  
  white: '100% 0%', 
  blue:  '0% 100%', 
  red:   '50% 100%',
  gold:  '100% 100%'
};

const iconStyle = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`,
  backgroundImage: "url('/assets/gems.png')",
  backgroundSize: '300% 200%',
  backgroundPosition: gemPositions[props.type] || '0% 0%'
}));
</script>

<template>
  <div class="gem-icon-sprite inline-block bg-no-repeat shrink-0" :style="iconStyle" :title="type"></div>
</template>

<style scoped>
.gem-icon-sprite {
  filter: drop-shadow(0 2px 2px rgba(0,0,0,0.5));
}
</style>
