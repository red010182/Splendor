<script setup lang="ts">

import GameBoard from './components/GameBoard.vue'
import Lobby from './components/Lobby.vue'
import { useGameStore } from './stores/game'

const gameStore = useGameStore()
</script>

<template>
  <div id="app" class="flex w-full h-full">
    <Lobby v-if="!gameStore.gameStarted" />
    <GameBoard v-else />
  </div>
</template>

