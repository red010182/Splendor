# 璀璨寶石 (Splendor) - WebRTC 多人遊戲

使用 Vue 3 + TypeScript + WebRTC 實現的多人連線璀璨寶石遊戲。

## 功能特色

- 🎮 完整實現璀璨寶石核心遊戲規則
- 🌐 WebRTC 點對點多人連線（無需伺服器）
- 🎨 美觀的遊戲介面
- 📱 響應式設計
- 🧩 支援擴展包（城市、貿易站、修道院、東方之門）
- 🔒 實時遊戲狀態同步

## 技術棧

- **前端框架**: Vue 3 + Composition API + TypeScript
- **狀態管理**: Pinia
- **網路通訊**: WebRTC (PeerJS)
- **構建工具**: Vite
- **樣式**: CSS3 + Flexbox/Grid

## 快速開始

### 安裝依賴
```bash
npm install
```

### 開發模式
```bash
npm run dev
```

### 構建生產版本
```bash
npm run build
```

### 類型檢查
```bash
npm run type-check
```

## 遊戲玩法

1. **創建房間**：設定玩家人數和擴展包，創建遊戲房間
2. **邀請玩家**：分享房間 ID 給其他玩家
3. **加入遊戲**：其他玩家輸入房間 ID 加入
4. **開始遊戲**：房主點擊開始遊戲
5. **進行遊戲**：輪流行動，收集寶石，購買卡片，吸引貴族

### 基本規則
- 每回合選擇一個行動：拿取寶石、預留卡片、購買卡片
- 寶石上限為 10 個，超過需歸還
- 最先獲得 15 分者觸發遊戲結束
- 平手時卡片數量少者獲勝

### 擴展包
- **城市**: 取代貴族，改變勝利條件
- **貿易站**: 提供被動技能加成
- **修道院**: 增加卡片控制與干擾
- **東方之門**: 新增特殊卡片

## 專案結構

```
src/
├── components/     # Vue 組件
│   ├── GameBoard.vue
│   ├── Lobby.vue
│   ├── PlayerArea.vue
│   ├── CardDisplay.vue
│   ├── GemBank.vue
│   └── ActionPanel.vue
├── stores/        # Pinia 狀態管理
│   ├── game.ts
│   └── network.ts
├── types/         # TypeScript 類型定義
│   └── game.ts
├── game/          # 遊戲邏輯
│   ├── logic.ts
│   ├── actions.ts
│   ├── data.ts
│   └── expansions.ts
├── utils/         # 工具函數
│   └── webrtc.ts
├── App.vue
└── main.ts
```

## WebRTC 連線

- 使用 PeerJS 簡化 WebRTC 連線
- 主機玩家作為信令伺服器
- 遊戲狀態通過主機同步給所有玩家
- 支援動態加入/離開

## 注意事項

1. 需要現代瀏覽器支援 WebRTC
2. 建議在 HTTPS 環境下運行（開發模式除外）
3. 遊戲狀態僅保存在客戶端記憶體中
4. 重新整理頁面會失去遊戲進度

## 未來改進

- [ ] 遊戲存檔/載入功能
- [ ] AI 對手
- [ ] 遊戲回放
- [ ] 更多視覺效果
- [ ] 音效和音樂
- [ ] 移動端優化

## 授權

MIT License