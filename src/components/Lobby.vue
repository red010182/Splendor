<script setup lang="ts">
import { ref } from 'vue'
import { useNetworkStore } from '../stores/network'
import type { ExpansionType } from '../types/game'

const networkStore = useNetworkStore()

const playerCount = ref(2)
const expansions = ref<ExpansionType[]>([])
const roomId = ref('')
const joinRoomId = ref('')
const playerName = ref('Player')
const copiedMessage = ref('')
const copyTimeout = ref<number | null>(null)

const expansionOptions: { label: string; value: ExpansionType; description: string }[] = [
  { label: '城市', value: 'cities', description: '取代貴族，改變勝利條件' },
  { label: '貿易站', value: 'tradingPosts', description: '提供被動技能' },
  { label: '修道院', value: 'strongholds', description: '增加控制與干擾' },
  { label: '東方之門', value: 'orient', description: '新增東方發展卡' }
]

const toggleExpansion = (expansion: ExpansionType) => {
  const index = expansions.value.indexOf(expansion)
  if (index === -1) {
    expansions.value.push(expansion)
  } else {
    expansions.value.splice(index, 1)
  }
}

const createRoom = async () => {
  const roomName = roomId.value || `room-${Date.now()}`
  await networkStore.initializeAsHost(roomName)
  // 不立即初始化遊戲，等待玩家加入後再開始
}

const joinRoom = async () => {
  await networkStore.joinRoom(joinRoomId.value)
}

const startGame = () => {
  if (networkStore.isHost) {
    networkStore.startGame(playerCount.value, expansions.value)
  }
}

const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text)
    copiedMessage.value = '已複製到剪貼板!'
    
    if (copyTimeout.value) {
      clearTimeout(copyTimeout.value)
    }
    
    copyTimeout.value = setTimeout(() => {
      copiedMessage.value = ''
    }, 2000)
  } catch (err) {
    console.error('複製失敗:', err)
    copiedMessage.value = '複製失敗'
  }
}
</script>

<template>
  <div class="lobby">
     <h1 class="text-center mb-8 text-yellow-300">璀璨寶石 Splendor</h1>
    
    <div class="setup-section">
      <h2 class="text-2xl">創建遊戲</h2>
      
       <div class="mb-4">
        <label>玩家人數:</label>
          <div class="player-count flex gap-2">
          <button 
            v-for="n in [2, 3, 4]" 
            :key="n" 
            @click="playerCount = n"
            :class="{ active: playerCount === n }"
          >
            {{ n }}
          </button>
        </div>
      </div>

       <div class="mb-4">
        <label>擴展包:</label>
        <div class="expansions">
          <div 
            v-for="opt in expansionOptions" 
            :key="opt.value"
            class="expansion-option"
            @click="toggleExpansion(opt.value)"
            :class="{ selected: expansions.includes(opt.value) }"
          >
            <strong>{{ opt.label }}</strong>
            <small>{{ opt.description }}</small>
          </div>
        </div>
      </div>

       <div class="mb-4">
        <label>房間名稱:</label>
        <input v-model="roomId" placeholder="輸入房間名稱 (可選)" />
      </div>

      <button @click="createRoom" class="primary-btn">
        創建房間
      </button>

      <div v-if="networkStore.connectionStatus === 'connected'" class="connected-info">
        <h3>連線狀態: 已連線</h3>
        <p v-if="networkStore.isHost">
          你是主機，房間名稱: {{ networkStore.roomId }}<br>
           WebRTC ID: <code 
             class="copyable-code"
             @click="copyToClipboard(networkStore.hostPeerId)"
           >{{ networkStore.hostPeerId }}</code>
           <span v-if="copiedMessage" style="margin-left: 8px; color: #4CAF50; font-size: 0.9rem;">{{ copiedMessage }}</span><br>
          <small>請將此 WebRTC ID 分享給其他玩家</small>
        </p>
        <p v-else>已連線到主機: {{ networkStore.roomId }}</p>
        
        <div class="connected-players">
           <h4>已連線玩家:</h4>
           <ul class="list-none p-0">
            <li>{{ playerName }} (你)</li>
            <li v-for="peer in Array.from(networkStore.connectedPeers)" :key="peer">
               玩家 <code 
                  class="copyable-code"
                  @click="copyToClipboard(peer)"
                >{{ peer.substring(0, 8) }}</code>
            </li>
          </ul>
        </div>

        <button v-if="networkStore.isHost" @click="startGame" class="start-btn">
          開始遊戲
        </button>
      </div>
    </div>

    <div class="join-section">
      <h2>加入房間</h2>
      
       <div class="mb-4">
        <label>主機 WebRTC ID:</label>
        <input v-model="joinRoomId" placeholder="輸入主機的 WebRTC ID" />
        <small style="color: #888; font-size: 0.8rem; display: block; margin-top: 0.25rem;">
          請向主機玩家索取 WebRTC ID (一串類似 UUID 的代碼)
        </small>
      </div>

      <button @click="joinRoom" class="secondary-btn">
        加入房間
      </button>
    </div>

    
  </div>
</template>

<style scoped>
.lobby {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.setup-section, .join-section {
  background: #333;
  color: #EEE;
  border-radius: 8px;
  padding: 1.5rem;
  margin-bottom: 2rem;
  border: 1px solid #444;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}





.form-group label {
  display: block;
  margin-bottom: 0.5rem;
  font-weight: bold;
  color: #e0e0e0;
}



.player-count button {
  padding: 0.5rem 1rem;
  border: 2px solid #AAA;
  background: #EEE;
  color: black;
  border-radius: 4px;
  cursor: pointer;
}

.player-count button.active {
  background: #4CAF50;
  border-color: #4CAF50;
}

.expansions {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.5rem;
}

.expansion-option {
  padding: 1rem;
  border: 2px solid #EEE;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s;
}

.expansion-option:hover {
  border-color: #777;
}

.expansion-option.selected {
  border-color: #4CAF50;
  background: rgba(76, 175, 80, 0.1);
}

.expansion-option small {
  display: block;
  margin-top: 0.25rem;
  color: #aaa;
  font-size: 0.8rem;
}

input {
  width: 100%;
  padding: 0.5rem;
  border: 2px solid #555;
  background: #333;
  color: white;
  border-radius: 4px;
}

.primary-btn, .secondary-btn, .start-btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 4px;
  font-size: 1rem;
  cursor: pointer;
  margin-top: 1rem;
}

.primary-btn {
  background: #4CAF50;
  color: white;
}

.secondary-btn {
  background: #2196F3;
  color: white;
}

.start-btn {
  background: #ff9800;
  color: white;
  font-size: 1.1rem;
}

.connected-info {
  background: #2a5a2a;
  border-radius: 8px;
  padding: 1.5rem;
  margin-top: 2rem;
  border: 1px solid #3a6a3a;
  color: #e0e0e0;
}



.connected-players li {
  padding: 0.5rem;
  background: #333;
  margin-bottom: 0.25rem;
  border-radius: 4px;
  color: #e0e0e0;
}

.copyable-code {
  background: #333;
  padding: 2px 4px;
  border-radius: 3px;
  cursor: pointer;
  border: 1px solid #555;
  transition: background-color 0.2s;
  font-family: monospace;
}

.copyable-code:hover {
  background-color: #444;
}
</style>