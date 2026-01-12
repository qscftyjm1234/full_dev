# Vercel 部署指令筆記 (Deployment Cheatsheet)

這份文件記錄了使用 Vercel 部署網頁的常用指令與流程。

## 1. 首次部署 (First Deployment)

當你剛建立好新專案，第一次要放上網時使用。

```bash
npx vercel
```

- **用途**：初始化專案、連結帳號、建立新專案。
- **注意**：過程中會問一系列問題 (Project Name 等)，通常全部按 **Enter** 使用預設值即可。

## 2. 本地開發 (Local Development)

在自己的電腦上模擬 Vercel 的環境，測試 API 或 Serverless Function。

```bash
npx vercel dev
```

- **用途**：啟動本地開發伺服器 (Local Server)，通常是 http://localhost:3000。
- **特點**：模擬 Vercel 線上環境，支援熱更新 (Hot Reload)，存檔即生效，開發時最常用。

## 3. 更新正式站 (Update Production)

當你修改了程式碼 (例如改了 HTML)，要讓使用者看到最新版本。

```bash
npx vercel --prod
```

- **用途**：直接將目前的程式碼部署到正式網址 (Production URL)。
- **什麼時候用**：每次你改完 Code 想發布時。
- **注意**：加上 `--prod` 代表是「認真的」，不會改成預覽網址，而是直接覆蓋正式網址。

## 4. 測試/預覽 (Preview)

如果你改了東西，但不想直接讓大家看到，想先自己測試。

```bash
npx vercel
```

- **用途**：(不加 --prod) 會產生一個「預覽網址」(Preview URL)。
- **特點**：這不會影響到正式站，你可以把預覽網址傳給同事檢查，確認沒問題後再執行 `--prod`。

## 5. 常見問題

- **Q: 怎麼改網域？**
  - 去 Vercel 網頁後台：[Vercel Dashboard](https://vercel.com/dashboard)
  - 進入專案 -> **Settings** -> **Domains**。
- **Q: 怎麼登入/登出？**
  - 登入：`npx vercel login`
  - 登出：`npx vercel logout`

## 6. 進階：Vercel 與 GitHub 的關係 (CI/CD)

雖然我們今天是用 `npx vercel` (手動指令) 部署，但業界更常用的方式是 **搭配 GitHub**。

- **GitHub Pages**: 是 GitHub 自己的免費空間，通常只能放純靜態 (HTML)。
- **Vercel + GitHub (推薦)**:
  1.  你把程式碼 Push 到 GitHub。
  2.  Vercel 會「監聽」你的 GitHub。
  3.  一旦發現你有新的 Commit，Vercel **自動** 幫你執行 `npx vercel --prod`。
  4.  **好處**：你不用在電腦打指令，只要 Push code 就好，且支援後端 (API)。
