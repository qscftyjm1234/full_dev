# Vercel Postgres + Prisma 設定教學

這份文件記錄了如何在 Next.js / Serverless 環境中安裝並設定 Prisma ORM 連接 Vercel Postgres 資料庫。

## 1. 安裝必要套件

在專案根目錄執行以下指令，安裝 Prisma (開發工具)、Prisma Client (執行環境) 以及 Vercel Postgres 驅動：

```bash
npm install prisma @prisma/client @vercel/postgres
```

- `prisma`: 用於管理資料庫 Schema、執行 Migration 的 CLI 工具。
- `@prisma/client`: 程式碼中實際用來操作資料庫的套件 (例如 `prisma.user.findMany()`)。
- `@vercel/postgres`: Vercel 提供的 Postgres 連線驅動。

## 2. 初始化 Prisma

執行初始化指令，這會產生 `prisma` 資料夾與 `schema.prisma` 檔案：

```bash
npx prisma init
```

## 3. 設定 Schema (`prisma/schema.prisma`)

打開 `prisma/schema.prisma`，設定資料庫連線並定義資料表 (Model)。

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("POSTGRES_URL") // 使用 Vercel 提供的環境變數
  directUrl = env("POSTGRES_URL_NON_POOLING") // Vercel 特有的設定
}

// 範例：使用者資料表
model User {
  id        Int      @id @default(autoincrement())
  name      String
  email     String   @unique
  role      String   @default("user")
  createdAt DateTime @default(now())
}
```

## 4. 取得資料庫連線字串 (Environment Variables)

1.  到 [Vercel Dashboard](https://vercel.com/dashboard) 進入專案。
2.  點選 **Storage** -> **Create Database** -> 選擇 **Postgres**。
3.  建立完成後，回到本地專案，執行：
    ```bash
    npx vercel env pull .env.local
    ```
    這會自動下載 `POSTGRES_URL` 等變數到你的 `.env.local` 檔案中。

## 5. 同步資料庫 (Push Schema)

當你寫好 `model` 後，要讓資料庫真正建立這些 Table：

```bash
npx prisma db push
```

- 這個指令會把你的 Schema 直接套用到資料庫。

## 6. 在程式碼中使用 (`lib/prisma.js`)

為了避免在 Serverless 環境建立太多連線，我們需要一個 Singleton 實例：

```javascript
// lib/prisma.js
import { PrismaClient } from "@prisma/client";

const globalForPrisma = global;

export const prisma = globalForPrisma.prisma || new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
```

之後在 API 就可以這樣用：

```javascript
import { prisma } from "../../lib/prisma";

export default async function handler(req, res) {
  const users = await prisma.user.findMany();
  res.json(users);
}
```
