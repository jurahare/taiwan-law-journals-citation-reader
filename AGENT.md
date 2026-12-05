# AGENT.md — 法學期刊引註格式凡例：線上查閱

> 長期有效的開發規範與架構決策，不記錄一次性任務。

## 總則

1. 凡例內容的唯一來源是 `src/data/citation-style.json`；元件裡不得寫死任何引註規則。
2. 純靜態輸出（`output: 'static'`），不用 SSR adapter，也不用 UI framework island。
3. 前端 JS 只做漸進增強：主題切換、行動版側欄、目錄 scroll-spy、複製按鈕、搜尋、舊網址轉址。關掉 JS 時內容必須完整可讀。
4. 樣式集中在 `src/styles/carbon.css`，以 `@layer` 分區，元件內不寫 `<style>`。
5. 只模仿 IBM Carbon 的設計語彙，不引入 Carbon 套件；class 前綴一律 `jh-`。
6. 介面與內文用無襯線字體，引註範例用襯線字體（刻意偏離 Carbon）。
7. 內部連結一律經 `withBase()`。
8. Conventional Commits；公開 repo，commit message 全英文。

## 指令

| 指令          | 用途                                        |
| ------------- | ------------------------------------------- |
| `pnpm dev`    | 開發伺服器（沒有搜尋索引）                  |
| `pnpm check`  | `astro check` 型別檢查                      |
| `pnpm build`  | 建置並產生 Pagefind 索引                    |
| `pnpm verify` | 檢查 `dist/` 的錨點、連結、heading 與 base |
| `pnpm format` | Prettier                                    |

## 架構

- `src/lib/citation.ts`：載入資料；建置時驗證 schema（strict）、`code` 唯一性與前綴、HTML 白名單。
- `src/lib/chapters.ts`：章與網址 slug 的對照（`1-general`、`2-zh`…）。slug 是公開網址，不從資料推導。
- `anchorId`（`2.7.2.1` → `2-7-2-1`）不可更動，舊分享連結依賴它。
- 左側 SideNav 只列章；右側目錄列有 `name` 的節點，深度上限 `TOC_MAX_DEPTH`。
- `format` 欄位只供日後製作 `.csl` 參考，不渲染。
- `set:html` 只出現在 `RichText.astro` 與 `<head>` 的固定 inline script。

## 資料維護

- 新增欄位時要同步更新 `schema.ts`，否則建置失敗。
- 內嵌 HTML 僅允許 `span`（class：`smallcaps`、`italic`、`underline`、`ja-text`；可加 `lang`）、`sup`、`a`。
- 官方原文有疑義時不改內文，以 `webNote` 說明。
- 日文文獻的全形／半形符號不可替換；修改後在瀏覽器檢視 `—`／`ー`／`一` 與 `・`。
