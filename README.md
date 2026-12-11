<div align="center">

<img src="frontend/src/assets/logo.jpg" alt="vSphere VM Exporter Logo" width="120" />

# vSphere VM Exporter

Web 應用程式，協助維運人員從 **VMware vSphere 8+** 匯出虛擬機（VM）為 OVA 格式，並自動上傳至 **MinIO S3** 相容物件儲存，提供即時進度追蹤與安全下載。

<!-- 版本與環境徽章 -->
<p align="center">
  <img src="https://img.shields.io/badge/Version-v8.3.0-2563EB?style=for-the-badge&logo=semver&logoColor=white" alt="Version v8.3.0" />
  <img src="https://img.shields.io/badge/VMware_vSphere-8%2B-607078?style=for-the-badge&logo=vmware&logoColor=white" alt="VMware vSphere 8+" />
  <img src="https://img.shields.io/badge/Arch-AMD64%20%7C%20ARM64-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker Multi-Arch" />
  <img src="https://img.shields.io/badge/UI-jQWidgets_v25.1.0-0078D4?style=for-the-badge&logo=javascript&logoColor=white" alt="jQWidgets v25.1.0" />
</p>

<!-- CI/CD 與安全掃描狀態徽章 -->
<p align="center">
  <a href="https://github.com/jeff1121/vSphere-VM-Expoter/actions/workflows/ci-backend.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/jeff1121/vSphere-VM-Expoter/ci-backend.yml?branch=main&style=for-the-badge&logo=dotnet&label=Backend%20CI" alt="Backend CI" />
  </a>
  <a href="https://github.com/jeff1121/vSphere-VM-Expoter/actions/workflows/ci-frontend.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/jeff1121/vSphere-VM-Expoter/ci-frontend.yml?branch=main&style=for-the-badge&logo=vuedotjs&label=Frontend%20CI" alt="Frontend CI" />
  </a>
  <a href="https://github.com/jeff1121/vSphere-VM-Expoter/actions/workflows/codeql.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/jeff1121/vSphere-VM-Expoter/codeql.yml?branch=main&style=for-the-badge&logo=githubactions&label=CodeQL" alt="CodeQL" />
  </a>
</p>

<p align="center">
  <a href="#-功能特色">功能特色</a> •
  <a href="#-系統架構">系統架構</a> •
  <a href="#-技術棧">技術棧</a> •
  <a href="#-版本更新歷程">版本更新歷程</a> •
  <a href="#-快速開始">快速開始</a> •
  <a href="#-開發測試與除錯">開發測試與除錯</a> •
  <a href="#-開發原則與專案文件">專案文件</a>
</p>

</div>

---

## ✨ 功能特色

| 面向 | 功能說明 |
| :--- | :--- |
| **vSphere 8+ 整合** | 支援登入 VMware vSphere 8+ 並即時列出虛擬機清單，頂欄顯示目前連線主機、帳號狀態與一鍵登出控制。 |
| **現代化離線介面** | 採用 **jQWidgets v25.1.0**（`jqx.fluent`）搭配「毛玻璃 × 柔光新擬態」設計系統，零外部 CDN 依賴，支援桌面與行動裝置瀏覽，適用於無外網機房環境。 |
| **儀表板智慧篩選** | 提供總數 / 運行中 / 已關機 KPI 摘要卡、VM 名稱與 ID 即時搜尋、電源狀態下拉篩選、容量單位自動換算（`GB` / `TB`）與數值排序。 |
| **安全匯出與防誤觸關機** | 支援單列獨立追蹤的 OVA 匯出流程與 `{VmName}.ova` 中文/特殊字元命名；開機中 VM 執行關機前會彈出二次確認視窗防誤觸。 |
| **MinIO 儲存與即時進度** | 匯出檔案自動背景上傳至 MinIO S3 相容物件儲存，網頁介面即時顯示進度條、Toast 通知與一鍵下載連結。 |
| **安全與品質保障** | OVF Tool 採 `ArgumentList` 傳參防止指令注入，支援 `VSphere:SkipSslVerification` 與 `Cors:AllowedOrigins` 設定化，搭配前後端單元測試與 CodeQL 雙語言掃描。 |

---

## 🏗️ 系統架構

```mermaid
flowchart LR
    User["使用者瀏覽器"] -->|"HTTP :4173 (SPA)"| Frontend["前端容器 (Vue 3 + jQWidgets v25.1.0 / Nginx)"]
    Frontend -->|"REST API :8080"| Backend["後端容器 (.NET 8 Web API + OVF Tool)"]
    Backend -->|"vSphere REST / OVF Export"| VSphere["VMware vSphere 8+"]
    Backend -->|"S3 PutObject / Presigned URL"| MinIO["MinIO 物件儲存 (:9000 / :9001)"]
    MinIO -->|"直接下載 OVA 檔案"| User
```

---

## 🛠️ 技術棧

### 前端（Frontend）

<p>
  <img src="https://img.shields.io/badge/Vue-3.5-4FC08D?style=for-the-badge&logo=vuedotjs&logoColor=white" alt="Vue 3.5" />
  <img src="https://img.shields.io/badge/jQWidgets-v25.1.0-0078D4?style=for-the-badge&logo=javascript&logoColor=white" alt="jQWidgets v25.1.0" />
  <img src="https://img.shields.io/badge/Vite-7.2-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 7.2" />
  <img src="https://img.shields.io/badge/Pinia-3.0-FFD859?style=for-the-badge&logo=pinia&logoColor=black" alt="Pinia 3.0" />
  <img src="https://img.shields.io/badge/Vue_Router-4.6-35495E?style=for-the-badge&logo=vuedotjs&logoColor=white" alt="Vue Router 4.6" />
  <img src="https://img.shields.io/badge/Axios-1.13-5A29E4?style=for-the-badge&logo=axios&logoColor=white" alt="Axios 1.13" />
  <img src="https://img.shields.io/badge/CSS-Glass_%C3%97_Neo-1572B6?style=for-the-badge&logo=css&logoColor=white" alt="Glassmorphism & Soft Neumorphism CSS" />
</p>

### 後端與儲存（Backend & Storage）

<p>
  <img src="https://img.shields.io/badge/.NET-8.0-512BD4?style=for-the-badge&logo=dotnet&logoColor=white" alt=".NET 8.0" />
  <img src="https://img.shields.io/badge/OpenAPI-8.0-6BA539?style=for-the-badge&logo=openapiinitiative&logoColor=white" alt="OpenAPI 8.0" />
  <img src="https://img.shields.io/badge/Swagger-6.6-85EA2D?style=for-the-badge&logo=swagger&logoColor=black" alt="Swagger 6.6" />
  <img src="https://img.shields.io/badge/MinIO_SDK-7.0-C72E49?style=for-the-badge&logo=minio&logoColor=white" alt="MinIO SDK 7.0" />
  <img src="https://img.shields.io/badge/VMware-OVF_Tool-607078?style=for-the-badge&logo=vmware&logoColor=white" alt="VMware OVF Tool" />
</p>

### 測試、品質與部署（Testing, CI/CD & Infra）

<p>
  <img src="https://img.shields.io/badge/xUnit-2.5_%2856_Tests%29-512BD4?style=for-the-badge&logo=dotnet&logoColor=white" alt="xUnit 56 Tests" />
  <img src="https://img.shields.io/badge/Vitest-4.1_%2828_Tests%29-6E9F18?style=for-the-badge&logo=vitest&logoColor=white" alt="Vitest 28 Tests" />
  <img src="https://img.shields.io/badge/ESLint-8.57-4B32C3?style=for-the-badge&logo=eslint&logoColor=white" alt="ESLint 8.57" />
  <img src="https://img.shields.io/badge/Docker-Multi--Arch-2496ED?style=for-the-badge&logo=docker&logoColor=white" alt="Docker Multi-Arch" />
  <img src="https://img.shields.io/badge/Nginx-SPA_Proxy-009639?style=for-the-badge&logo=nginx&logoColor=white" alt="Nginx SPA" />
  <img src="https://img.shields.io/badge/GitHub_Actions-CI_%26_CodeQL-2088FF?style=for-the-badge&logo=githubactions&logoColor=white" alt="GitHub Actions CI & CodeQL" />
</p>

| 層級 | 核心技術 | 版本 | 說明 |
| :--- | :--- | :--- | :--- |
| **前端框架與元件** | Vue 3 / jQWidgets / Vite | `3.5` / `v25.1.0` / `7.2` | Composition API 搭配 `jqx.fluent` 離線毛玻璃與柔光新擬態介面 |
| **狀態與路由通訊** | Pinia / Vue Router / Axios | `3.0` / `4.6` / `1.13` | 集中式 Session 與任務進度管理、History Mode 路由守衛與攔截器 |
| **後端 API 與工具** | .NET 8 / Swashbuckle / OVF Tool | `8.0` / `6.6` | RESTful API、背景匯出佇列管理與安全參數化的 VMware OVF Tool 呼叫 |
| **物件儲存** | MinIO & MinIO .NET SDK | `latest` / `7.0.0` | S3 相容 OVA 檔案儲存與下載連結生成 |
| **測試與品質** | xUnit / Vitest / ESLint / CodeQL | `2.5` / `4.1` / `8.57` | 後端 56 項與前端 28 項單元測試、程式碼風格檢查與安全掃描 |
| **容器與代理** | Docker / Nginx | `AMD64 & ARM64` | 建置與執行分離式 Compose、SPA `try_files` 支援與靜態字型快取 |

---

## 📋 版本更新歷程

### 最新更新

![v8.3.0 UI 重構](https://img.shields.io/badge/v8.3.0-UI_%E9%87%8D%E6%A7%8B-0078D4?style=flat-square&logo=semver&logoColor=white)
![jQWidgets v25.1.0](https://img.shields.io/badge/jQWidgets-v25.1.0-0EA5E9?style=flat-square&logo=javascript&logoColor=white)
`2026-12`

* **UI 全面重構**：以 **jQWidgets v25.1.0**（`jqx.fluent`）重構登入頁與儀表板，導入「毛玻璃 × 柔光新擬態」設計系統，並完全移除 Vuetify 與外部 CDN 依賴，支援純內網離線部署。
* **儀表板體驗升級**：新增連線狀態頂欄、KPI 狀態摘要卡、VM 名稱/ID 即時搜尋、電源狀態下拉篩選、容量單位換算與排序，以及關機二次確認彈窗（`JqxWindow`）與進度通知（`JqxNotification`）。
* **測試與覆蓋率整合**：整合前端 Vitest 測試套件並調整覆蓋率與 Lint 排除規則（排除 `src/vendor/**` 與測試目錄）。

---

### 安全與 CI/CD 升級

![v8.3.0 安全與 CI](https://img.shields.io/badge/v8.3.0-%E5%AE%89%E5%85%A8%E8%88%87_CI-16A34A?style=flat-square&logo=githubactions&logoColor=white)
![PR #1](https://img.shields.io/badge/PR-%231-181717?style=flat-square&logo=github&logoColor=white)
`2026-06-24`

* **後端安全漏洞修正**：OVF Tool 改採 `ProcessStartInfo.ArgumentList` 防止指令注入；`VSphere:SkipSslVerification` 與 `Cors:AllowedOrigins` 改由組態控制。
* **完整自動化測試**：新增後端 xUnit 測試專案（56 項測試全覆蓋 Controllers / Services / Models）與前端 Vitest + `@vue/test-utils` + `jsdom` 單元測試（28 項測試）。
* **GitHub Actions 工作流程**：建立前後端獨立 CI（Lint、測試、LCOV 覆蓋率）與 C# / JavaScript 雙語言 CodeQL 安全掃描。

---

### 正式版本發布

![v8.3.0 Release](https://img.shields.io/badge/v8.3.0-Release-2563EB?style=flat-square&logo=semver&logoColor=white)
`2026-01-23`

* **多架構容器支援**：升級 Docker 映像檔標籤與部署腳本至 `8.3.0`，支援 AMD64 與 ARM64 雙架構建置。
* **頁面優化與文件同步**：完成前端頁面佈局調整與規格書、實作計畫、任務清單等版本同步。

---

<details>
<summary>展開檢視早期版本紀錄（v8.2.6 / v8.2.1 / v8.1.x）</summary>

<br />

#### ![v8.2.6](https://img.shields.io/badge/v8.2.6-Release-64748B?style=flat-square&logo=semver&logoColor=white) `2025-12-25`
* **Session 與任務流程強化**：強化 vSphere Session Token 擷取與錯誤回應，匯出任務建立與查詢綁定 Session，加入 `powerOffSource` 與持續進度回寫。
* **執行期設定**：前端改採 `public/config.js` 動態讀取後端 API Base URL，任務輪詢帶入 Session 並修正狀態顯示。

#### ![v8.2.1](https://img.shields.io/badge/v8.2.1-Release-64748B?style=flat-square&logo=semver&logoColor=white) `2025-12-12`
* **匯出命名與穩定度優化**：匯出 OVA 檔案名稱由 VM ID 改為 `{VmName}.ova`，支援中文與特殊字元；調整 `--X:vimSessionTimeout=1` 與 `--X:connectionReconnectCount=3` 參數解決長時間匯出逾時問題。
* **基礎設施重構**：將 `docker-compose.yml`、`docker-compose.build.yml` 與部署腳本集中管理至 `docker/` 目錄。

#### ![v8.1.x](https://img.shields.io/badge/v8.1.x-Initial-64748B?style=flat-square&logo=semver&logoColor=white) `2025-12-10 ~ 2025-12-11`
* **MVP 初始化與品牌識別**：完成專案 MVP 核心架構，整合自訂 Logo / Favicon 與 Nginx SPA `try_files` 路由配置。

</details>

---

## 🚀 快速開始

### 1. 前置準備（OVF Tool）

本專案需要 VMware OVF Tool 才能執行真實的匯出功能。由於授權限制，請自行下載並置入指定目錄：

1. 前往 VMware 網站下載 **Linux 64-bit** 版本的 OVF Tool（Zip 或 Bundle 皆可）。
2. 將下載的檔案解壓縮後，將 `ovftool` 資料夾內容放置於 `docs/ovftool/` 目錄下。
3. 確認執行檔路徑存在：`docs/ovftool/ovftool`。

### 2. 建置 Docker 映像檔

本專案將建置與執行設定檔分離於 [docker/](docker/) 目錄，使用 `docker-compose.build.yml` 建置後端與前端映像檔：

```bash
docker compose -f docker/docker-compose.build.yml build
```

### 3. 啟動服務

使用 `docker-compose.yml` 啟動 MinIO、後端與前端服務：

```bash
docker compose -f docker/docker-compose.yml up -d
```

### 4. UI 品牌識別（可選）

您可以依需求替換預設的 Logo 與 Favicon：

* **Logo**：將圖片放置於 [frontend/src/assets/logo.jpg](frontend/src/assets/logo.jpg)（若改為 `.png` 需同步調整引用）。
* **Favicon**：將圖示放置於 [frontend/public/favicon.png](frontend/public/favicon.png)。

更換圖片後，請重新執行步驟 2 與步驟 3 重建映像檔。

### 5. 存取服務端點

| 服務 | 預設位址 | 備註 |
| :--- | :--- | :--- |
| **Frontend (Web UI)** | [http://localhost:4173](http://localhost:4173) | Nginx 託管之 Vue 3 + jQWidgets 應用程式 |
| **Backend (Swagger UI)** | [http://localhost:8080/swagger](http://localhost:8080/swagger) | .NET 8 REST API 與 Swagger 文件介面 |
| **MinIO Console** | [http://localhost:9001](http://localhost:9001) | 預設帳號 / 密碼：`minioadmin` / `minioadmin` |

---

## 💻 開發、測試與除錯

### 前端本地開發與測試

```bash
cd frontend
npm ci                  # 安裝鎖定版本相依套件
npm run dev             # 啟動 Vite 開發伺服器（http://localhost:5173）
npm run lint            # 執行 ESLint 程式碼風格檢查（已排除 src/vendor/**）
npm run test:coverage   # 執行 Vitest 單元測試（28 項）與覆蓋率報告
npm run build           # 建置生產環境靜態資源（輸出至 dist/）
```

### 後端建置與單元測試

```bash
dotnet build backend/src/Backend.csproj
dotnet test backend/tests/Backend.Tests/Backend.Tests.csproj   # 執行 56 項 xUnit 單元測試
```

### 容器維運與除錯

* **前端 SPA 路由**：前端 Nginx（[nginx.conf](frontend/nginx.conf)）已設定 `try_files` 支援 Vue Router History Mode（避免重新整理產生 404）及字型/靜態資源快取。
* **查看後端與 OVF Tool 日誌**：
  ```bash
  docker logs -f vsphere-backend
  ```
* **重建並重啟特定服務**（例如修改前端後）：
  ```bash
  docker compose -f docker/docker-compose.build.yml build frontend
  docker compose -f docker/docker-compose.yml up -d frontend
  ```

---

## 📚 開發原則與專案文件

本專案遵循 **MVP（最小可行性產品）** 原則，避免過度設計。詳細規範與開發文件請參閱：

| 文件 | 說明 |
| :--- | :--- |
| [CONSTITUTION.md](CONSTITUTION.md) | 專案核心開發原則與架構憲章 |
| [SPECIFICATION.md](SPECIFICATION.md) | 系統功能規格書 |
| [PLAN.md](PLAN.md) | 實作計畫、設計系統決策與重構記錄 |
| [TASKS.md](TASKS.md) | 階段性任務清單與驗收紀錄 |
| [frontend/README.md](frontend/README.md) | 前端目錄結構、離線設計原則與常用指令說明 |
