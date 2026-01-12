# 全端 Serverless Monorepo 專案

本專案採用 **Monorepo** 架構，將前端 (Frontend) 與後端 (Backend) 拆分至不同目錄管理，達到關注點分離。

## 專案目錄結構

```
root/
├── frontend/   # 前端應用程式 (Nuxt.js)
└── backend/    # 後端 API 服務 (Vercel Serverless + Prisma + Postgres)
```

## 1. 前端 (`/frontend`)

- **框架**: Nuxt.js 3
- **部署平台**: Vercel (獨立專案)
- **本地開發**:
  ```bash
  cd frontend
  npm install
  npm run dev
  ```
- **預設埠號**: http://localhost:3000

## 2. 後端 (`/backend`)

- **類型**: Vercel Serverless Functions (純 API)
- **資料庫**: Vercel Postgres (Neon) + Prisma ORM
- **部署平台**: Vercel (獨立專案)
- **本地開發**:
  ```bash
  cd backend
  npx vercel dev
  ```
- **預設埠號**: http://localhost:3000 (若同時啟動，Vercel CLI 會自動處理 Port 衝突，通常後端佔用 3000)
- **API 路徑**: `/api/users`

## 前後端連線 (Connection)

前端透過環境變數 `VITE_API_BASE_URL` 來得知後端的 API 位置。

- **本地開發 (Local)**: `http://localhost:3000/api` (若使用 proxy 或個別啟動)
- **正式環境 (Production)**: `https://<您的後端網址>/api`

## 相關文件

- [Vercel + Postgres + Prisma 完整開發指南](./backend/doc/vercel-postgres-prisma-guide.md)
