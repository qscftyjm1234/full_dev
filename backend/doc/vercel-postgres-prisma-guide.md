# Vercel Serverless + Postgres + Prisma 完整開發指南

這份文件詳細記錄了我們如何從零開始，建立一個符合業界標準 (Industry Standard) 的 Node.js Serverless 後端架構。

---

## 0. 什麼是 Serverless? (核心概念)

**Serverless (無伺服器)** 並不是「真的沒有伺服器」，而是「你**不需要管理**伺服器」。

### 簡單的比喻 (Uber vs. 買車)

- **傳統伺服器 (買車/租車)**：
  - 你租了一台主機 (EC2)，這台主機 **24 小時都在跑**。
  - **優點**：隨時可以開。
  - **缺點**：半夜沒人來你的網站，主機還是在空轉，你也**還是要付錢**。而且你要自己換機油、保養 (維護 OS、安裝更新)。
- **Serverless (叫 Uber)**：
  - 只有當「**有人瀏覽你的網站**」那一瞬間，Vercel 才會瞬間啟動一台小機器來服務。
  - 服務完 (回傳 HTML/JSON) 之後，這台機器就消失了。
  - **優點**：不用的時候**完全不用錢**。不用煩惱主機中毒、系統升級。
  - **缺點**：第一次啟動稍微慢一點 (冷啟動)，連線數不能太多 (所以我們才需要 Prisma + Neon 架構來解決這個問題)。

### 0.1 什麼是 Vercel Postgres? (資料庫)

簡單說，他是你的**雲端 Excel**。

- **Postgres**: 是一種非常強大、開源的關聯式資料庫 (SQL)，就像 Excel 一樣有表格 (Table)、有列 (Row)、有欄 (Column)。
- **Vercel Postgres**: Vercel 幫你管好的 Postgres。你不用自己架設主機安裝資料庫軟體，只要按一個鍵，它就在雲端準備好讓你存資料了。

### 0.2 什麼是 Prisma ORM? (翻譯蒟蒻)

它是 **程式碼 (JavaScript)** 與 **資料庫 (SQL)** 之間的**翻譯官**。

- **沒有 Prisma 時 (Hard Way)**：你需要學會寫 SQL 語言。
  - 例如：`SELECT * FROM users WHERE id = 1;` (如果不小心拼錯字程式就會爆掉)
- **有 Prisma 時 (Smart Way)**：你只要寫 JavaScript 物件。
  - 例如：`prisma.user.findUnique({ where: { id: 1 } })`
  - Prisma 會幫你把這段 JS 翻譯成上面的 SQL 去跟資料庫溝通。
  - **最大優點**：它有「自動補全 (Autocomplete)」，你打 `prisma.user.`，編輯器就會提示你有 `findMany`、`create` 可以選，完全不用死背指令。

---

## 1. 系統架構圖 (Architecture)

我們採用的是 **Serverless (無伺服器)** 架構，搭配 **Vercel Postgres (SQL)** 與 **Prisma ORM**。

```mermaid
graph LR
    User[使用者/前端] -->|HTTP Request| API[Vercel Serverless Function (api/users.js)]
    subgraph "Backend Layer (Node.js)"
        API -->|Call| Controller[Controller (驗證參數/邏輯分流)]
        Controller -->|Call| Service[Service (商業邏輯)]
        Service -->|Call| Prisma[Prisma Client (ORM)]
    end
    Prisma -->|SQL Connection| DB[(Vercel Postgres / Neon DB)]
```

---

## 2. 環境準備 (Prerequisites)

### Vercel 專案設定

1.  **安裝 Vercel CLI**: `npm i -g vercel`
2.  **登入 Vercel**: `npx vercel login`
3.  **連結專案**: 在專案根目錄執行 `npx vercel link`。

### 資料庫建立 (Vercel Postgres)

1.  前往 [Vercel Dashboard](https://vercel.com/dashboard) > 您的專案。
2.  點選上方 **Storage** 分頁。
3.  點選 **Create Database** -> 選擇 **Postgres (Neon)**。
4.  建立完成後，在左側選單點 **.env.local**。
5.  **重要**：複製 `POSTGRES_URL` 等所有變數，貼到本地的 `.env` 檔案中。

---

## 3. 開發步驟 (Step-by-Step)

### Step 1: 安裝套件

安裝 Prisma (ORM 工具) 與 Vercel Postgres 驅動。

```bash
npm install prisma @prisma/client @vercel/postgres zod
```

- `zod`: 這是目前最強大的資料驗證套件。

### Step 2: 初始化 Prisma

```bash
npx prisma init
```

這會產生 `prisma/schema.prisma`。

### Step 3: 定義資料表 (Schema)

編輯 `prisma/schema.prisma`，定義資料模型。

```prisma
datasource db {
  provider = "postgresql"
  url      = env("POSTGRES_URL") // 連線字串
  directUrl = env("POSTGRES_URL_NON_POOLING") // Serverless 環境需要這個
}

model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  role      String   @default("user")
  createdAt DateTime @default(now())
}
```

### Step 4: 同步資料庫 (Migration)

讓雲端資料庫真正建立 Table。

```bash
npx prisma db push
```

### Step 5: 建立 Prisma Client 實例

為了避免 Serverless 環境連線數爆炸，必須使用 Singleton 模式 (詳見 `lib/prisma.js`)。

---

## 4. 程式碼架構詳解 (Code Structure)

為了好維護，我們將程式碼拆分為三層：

### A. API Entry Point (`api/users.js`)

- **職責**：只負責接收 HTTP 請求，判斷 Method (GET/POST...)，然後轉交給 Controller。
- **特色**：使用了 `apiHandler` 包裝，自動處理 try-catch 錯誤。

### B. Controller (`lib/controllers/user.controller.js`)

- **職責**：
  1.  **驗證參數**：使用 **Zod** 檢查資料格式 (例如 Email 是否正確)。
  2.  **處理回應**：決定要回傳 200, 400 還是 500。
- **與 Service 的關係**：驗證通過後，呼叫 Service 做事。

### C. Service (`lib/services/user.service.js`)

- **職責**：
  1.  **商業邏輯**：例如「檢查 Email 是否重複註冊」。
  2.  **資料庫操作**：呼叫 `prisma.user.create()` 等指令。
- **純粹性**：Service 不碰 `req` 或 `res`，只處理資料。

---

## 5. 常用指令速查 (Cheatsheet)

| 動作                  | 指令                 | 說明                               |
| :-------------------- | :------------------- | :--------------------------------- |
| **啟動本地開發**      | `npx vercel dev`     | 模擬 Vercel 環境，連線到雲端資料庫 |
| **同步資料庫 Schema** | `npx prisma db push` | 修改 `schema.prisma` 後必須執行    |
| **查看資料庫 GUI**    | `npx prisma studio`  | 開啟瀏覽器介面直接看 DB 資料       |
| **部署到正式站**      | `npx vercel --prod`  | 發布上線                           |

---

## 6. 常見問題 FAQ

**Q: 為什麼要用 Neon/Vercel Postgres？**
A: 因為 Serverless Function (API) 是隨開隨關的，傳統 MySQL/Postgres 的連線池 (Connection Pool) 很容易被耗盡。Neon 是專為 Serverless 設計的 Postgres，支援 HTTP 連線與 Connection Pooling。

**Q: 為什麼要分 Controller 和 Service？**
A:

1.  **可測試性**：Service 可以單獨測試，不用模擬 HTTP req/res。
2.  **可重用性**：如果以後有另一個 API 也需要「建立使用者」，可以直接呼叫 `userService.createUser`。
