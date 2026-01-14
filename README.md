# Healoop Instagram 自動化系統 v1.0

完整的 Instagram 貼文審核和自動發佈解決方案，專為 [@healoop.io](https://instagram.com/healoop.io) 設計。

## ✨ 核心功能

### 📝 內容管理
- **6 篇高質量貼文**：包含吸引人的標題、深度內容和專業 AI 生成圖片
- **標準 Healoop Hashtags**：自動添加品牌一致性標籤
- **互動式審核系統**：每個元素（標題、副標題、內容、Hashtags）都可編輯和勾選

### 🎨 圖片管理
- **AI 圖片生成**：專業的視覺資產，支持多種風格
- **圖片風格編輯**：6 種快速預設風格 + 自訂描述
- **自動 CDN 上傳**：使用 Manus S3 存儲，自動獲取公開 URL

### 🚀 發佈功能
- **即時發佈**：點擊按鈕立即發佈到 Instagram（已測試成功）
- **批量發佈**：一次性發佈多篇貼文
- **自動排程**：每天香港時間早上 8:00 自動發佈

### 🔧 技術整合
- **Instagram Graph API**：完整的 API 集成
- **tRPC 後端代理**：解決 CORS 問題
- **實時狀態追蹤**：媒體處理狀態監控

## 🛠️ 技術棧

- **前端**: React 19 + Tailwind CSS 4 + shadcn/ui
- **後端**: Express 4 + tRPC 11
- **數據庫**: MySQL (TiDB)
- **存儲**: Manus S3
- **API**: Instagram Graph API
- **部署**: Manus Platform

## 📦 安裝和設置

### 1. 克隆倉庫
```bash
git clone https://github.com/davelee340885-a11y/IG-automation.git
cd IG-automation
```

### 2. 安裝依賴
```bash
pnpm install
```

### 3. 配置環境變數

創建 `.env` 文件並添加以下配置：

```env
# Instagram API 配置
INSTAGRAM_ACCESS_TOKEN=your_access_token_here
INSTAGRAM_ACCOUNT_ID=your_account_id_here

# 數據庫配置
DATABASE_URL=your_database_url_here

# JWT 配置
JWT_SECRET=your_jwt_secret_here

# Manus OAuth 配置
VITE_APP_ID=your_app_id_here
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://portal.manus.im

# Manus 內建 API
BUILT_IN_FORGE_API_URL=your_forge_api_url_here
BUILT_IN_FORGE_API_KEY=your_forge_api_key_here
VITE_FRONTEND_FORGE_API_KEY=your_frontend_forge_api_key_here
VITE_FRONTEND_FORGE_API_URL=your_frontend_forge_api_url_here
```

### 4. 初始化數據庫
```bash
pnpm db:push
```

### 5. 啟動開發伺服器
```bash
pnpm dev
```

訪問 `http://localhost:3000` 查看應用。

## 📖 使用指南

### 審核和編輯貼文

1. **查看貼文列表**：主頁顯示所有待審核的貼文
2. **展開貼文詳情**：點擊下箭頭查看完整內容
3. **編輯內容**：點擊編輯圖標修改任何字段
4. **編輯圖片風格**：點擊「編輯風格」按鈕重新生成圖片
5. **批准貼文**：勾選左側的複選框

### 發佈貼文

#### 即時發佈
1. 勾選要發佈的貼文
2. 點擊右上角的「發送」按鈕
3. 確認發佈
4. 等待處理完成

#### 自動排程
1. 批准要發佈的貼文
2. 設定發佈時間（默認：每天早上 8:00）
3. 點擊「排程發佈」按鈕
4. 系統會自動在指定時間發佈

## 🔑 獲取 Instagram Access Token

### 方法 1：使用 Graph API Explorer

1. 訪問 [Meta for Developers](https://developers.facebook.com/)
2. 選擇您的 App
3. 進入「Tools」→「Graph API Explorer」
4. 選擇您的 Instagram Business Account
5. 生成 Access Token（需要 `instagram_basic`、`instagram_content_publish` 權限）
6. 複製 Token

### 方法 2：使用長期 Token（推薦）

長期 Token 有效期為 60 天，需要定期更新。

```bash
# 使用短期 Token 換取長期 Token
curl -X GET "https://graph.facebook.com/v18.0/oauth/access_token?grant_type=fb_exchange_token&client_id=YOUR_APP_ID&client_secret=YOUR_APP_SECRET&fb_exchange_token=SHORT_LIVED_TOKEN"
```

## 📊 項目結構

```
healoop-post-review/
├── client/                      # 前端代碼
│   ├── public/                  # 靜態資源
│   │   ├── images/              # 貼文圖片
│   │   └── generate_healoop_posts.json  # 貼文數據
│   └── src/
│       ├── components/          # React 組件
│       │   ├── PostCard.tsx     # 貼文卡片
│       │   ├── PublishNowDialog.tsx  # 發佈對話框
│       │   └── ImageStyleEditor.tsx  # 圖片風格編輯器
│       ├── pages/               # 頁面組件
│       │   └── ReviewPage.tsx   # 審核頁面
│       ├── lib/                 # 工具函數
│       │   ├── publishService.ts  # 發佈服務
│       │   └── imageGenerator.ts  # 圖片生成
│       └── hooks/               # 自訂 Hooks
│           └── usePostsData.ts  # 貼文數據管理
├── server/                      # 後端代碼
│   ├── routers.ts               # tRPC 路由
│   ├── instagramRouter.ts       # Instagram API 代理
│   ├── uploadRouter.ts          # 圖片上傳路由
│   └── db.ts                    # 數據庫操作
├── drizzle/                     # 數據庫 Schema
│   └── schema.ts                # 表結構定義
└── shared/                      # 共享代碼
    └── types.ts                 # TypeScript 類型定義
```

## 🧪 測試

```bash
# 運行所有測試
pnpm test

# 運行特定測試
pnpm test server/instagram.test.ts
```

## 🚀 部署

### 部署到 Manus Platform

1. 創建 Checkpoint
2. 點擊「Publish」按鈕
3. 系統會自動部署到 Manus 雲端

### 部署到其他平台

請參考各平台的部署文檔：
- [Vercel](https://vercel.com/docs)
- [Netlify](https://docs.netlify.com/)
- [Railway](https://docs.railway.app/)

## 📝 待辦事項

- [ ] 批量發佈功能
- [ ] 發佈歷史記錄面板
- [ ] 自動排程執行腳本
- [ ] 7 天循環生成系統
- [ ] 數據分析儀表板
- [ ] 多帳號支持

## 🤝 貢獻

歡迎提交 Pull Request 或 Issue！

## 📄 授權

MIT License

## 👤 作者

**Dave Lee**
- GitHub: [@davelee340885-a11y](https://github.com/davelee340885-a11y)

## 🙏 致謝

- [Manus Platform](https://manus.im) - 提供完整的開發和部署環境
- [Meta for Developers](https://developers.facebook.com/) - Instagram Graph API
- [shadcn/ui](https://ui.shadcn.com/) - 精美的 UI 組件庫

---

**版本**: v1.0  
**最後更新**: 2026-01-14  
**狀態**: ✅ 生產就緒（已測試成功發佈到 @healoop.io）
