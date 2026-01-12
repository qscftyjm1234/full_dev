# 前後端串接與環境變數設定指南

本文件說明如何將 **前端 (Frontend)** 與 **後端 (Backend)** 進行連線配置，確保 API 呼叫正常運作。

## 1. 核心機制

專案採用 **環境變數 (Environment Variables)** 來管理 API 連線位置。
前端 Nuxt 應用程式會讀取 `VITE_API_BASE_URL` 變數，並將其注入到 Runtime Config 中，供 API Client 使用。

## 2. 取得後端 API 網址

首先，您需要知道您的後端部署在哪裡。

1.  進入 **Vercel Dashboard**。
2.  選擇您的 **Backend Project** (例如 `softleader-dev-project`)。
3.  在 Project 概覽頁面，複製 **Domains** (例如 `softleader-dev-project.vercel.app`)。
4.  您的 API 基礎路徑為：`https://<您的後端網址>/api`

> **範例**: `https://softleader-dev-project.vercel.app/api`

## 3. 設定 Vercel 環境變數 (Production)

為了讓部署在 Vercel 上的前端也能連到後端，需在 Vercel 上進行設定。

1.  進入 **Vercel Dashboard**。
2.  選擇您的 **Frontend Project** (例如 `softleader-client`)。
3.  點擊上方分頁 **Settings** -> 左側選單 **Environment Variables**。
4.  新增變數：
    - **Key**: `VITE_API_BASE_URL`
    - **Value**: `https://<您的後端網址>/api` (務必包含 `/api`)
    - **Target**: 勾選 Production, Preview, Development。
5.  點擊 **Save**。
6.  **重要**: 設定完畢後，必須 **Redeploy** (重新部署) 才會生效。

## 4. 設定本地開發環境變數 (Local)

若您希望在本地電腦 (`localhost`) 開發前端時，也能連線到後端 API。

1.  在 `frontend/` 資料夾下，建立或編輯 `.env` 檔案。
2.  加入以下內容：

```ini
# 情境 A: 連線到本地後端 (需同時啟動 backend)
VITE_API_BASE_URL=http://localhost:3000/api

# 情境 B: 連線到線上後端 (不用啟動 backend)
# VITE_API_BASE_URL=https://softleader-dev-project.vercel.app/api
```

## 5. 驗證方式

1.  開啟前端網頁。
2.  打開瀏覽器開發者工具 (F12) -> 切換到 **Network** 分頁。
3.  操作任何需要資料的功能 (例如登入、列表查詢)。
4.  觀察請求網址 (Request URL)，確認它指向正確的後端位址，而非 `undefined` 或錯誤的路徑。
