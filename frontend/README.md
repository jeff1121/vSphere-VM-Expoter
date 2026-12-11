# vSphere VM Exporter 前端（Vue 3 + jQWidgets v25.1.0）

本目錄為 **vSphere VM Exporter** 的前端應用程式，採用 **Vue 3 (Composition API) + Vite 7 + Pinia + Vue Router + jQWidgets v25.1.0**，並以 `jqx.fluent` 為基底打造離線友善的「毛玻璃 × 柔光新擬態」企業級控管介面。

## 目錄結構

```text
frontend/
├── public/
│   ├── config.js          # 執行時期後端 API Base URL 設定（VITE_API_BASE_URL）
│   └── favicon.png        # 應用程式圖示
├── src/
│   ├── assets/            # 靜態圖片資源（品牌 Logo）
│   ├── components/        # 共用元件（AppIcon 離線 SVG 圖示、TaskProgressBar 進度條）
│   ├── router/            # Vue Router (History Mode + 登入狀態守衛)
│   ├── services/          # Axios API 封裝（apiClient、vmService、exportService）
│   ├── stores/            # Pinia 狀態管理（auth、task，含 LocalStorage 持久化）
│   ├── styles/            # 設計系統 Tokens（theme-tokens.css）與 jQWidgets 覆寫（jqx-glass-neo.css）
│   ├── utils/             # 格式化工具與 JqxGrid 繁體中文在地化（formatters.js）
│   ├── vendor/            # jQWidgets v25.1.0 SDK（jqwidgets/、jqwidgets-vue3/）
│   └── views/             # 頁面視圖（LoginView、DashboardView）
├── index.html             # SPA 入口（零外部 CDN 依賴）
├── nginx.conf             # 容器化 Nginx 設定（SPA try_files 與靜態資源/字型快取）
└── vite.config.js         # Vite 建置設定
```

## 離線與樣式設計原則

*   **零外部 CDN**：所有圖示均使用內嵌 SVG（[AppIcon.vue](src/components/AppIcon.vue)）與本地 `jqx-icons` 字型，字體使用系統繁中與等寬字體堆疊，確保無外網的機房環境亦可正常載入。
*   **視覺分層**：外層容器、頂欄、確認彈窗（`JqxWindow`）與通知（`JqxNotification`）採用高透磨砂毛玻璃；輸入框、下拉選單、按鈕、KPI 卡片與進度軌道採用柔光新擬態質感。

## 常用指令

```bash
# 安裝依賴
npm install

# 啟動本地開發伺服器（預設 http://localhost:5173）
npm run dev

# 程式碼風格與語法檢查（已排除 src/vendor/ 與 dist/）
npm run lint

# 建置生產環境靜態資源（輸出至 dist/）
npm run build
```
