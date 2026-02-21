<script setup lang="ts">

import GameBoard from './components/GameBoard.vue'
import Lobby from './components/Lobby.vue'
import { useGameStore } from './stores/game'

const gameStore = useGameStore()
</script>

<template>
  <div id="app">
    <Lobby v-if="!gameStore.gameStarted" />
    <GameBoard v-else />
  </div>
</template>

<style scoped>
#app {
  display: flex;
  width: 100%;
  height: 100%;
}
</style>