# 購屋能力自由門（House Freedom Door）

> 看清數字，拿回選擇權。

## 專案簡介

本專案對應「青年購屋困境與房貸壓力」公關企劃的**行動方案二**，是一個專為台灣青年設計的購屋財務試算與心理減壓互動網頁應用程式。透過即時的本息平均攤還公式、內政部房貸負擔率分級、財務壓力指數與世代退休金影響評估，將模糊的購屋焦慮轉化為具體、可調整、可理性討論的數字，協助青年在買房與租屋之間拿回選擇權。

## 6 個頁面功能

App 透過固定於畫面下方的導覽列切換以下 6 個頁面：

1. **試算（Calculator）**
   - 支援**本息平均攤還公式**與**寬限期**設定（自動連動總價、頭期款與貸款成數）。
   - 依據**內政部房貸負擔率分級**即時判定：`≤30%` 可合理負擔、`30–40%` 略低、`40–50%` 偏低、`>50%` 過低。
   - 計算**財務壓力指數（0–100）**半圓儀表板、每月可用結餘、預估規費裝潢成本與升息一碼（+0.25%）月增金額。
   - 推算**最高可負擔總價上限**（同時顯示 30% 合理線與 40% 實務上限），並可將目前條件儲存為比較方案。

2. **解壓縮（Unzip）**
   - 以堆疊長條圖視覺化呈現「每賺 100 元，有多少元繳房貸、生活費與結餘」。
   - 動態繪製貸款年限內的**本金與利息攤還趨勢圖**，點擊各年份長條可檢視當年月還本與月繳息明細。
   - 提供 4 則結合使用者實際數字的「3 分鐘白話拆解」折疊說明卡（寬限期跳升、內政部分級與 333 法則、隱形成本、升息一碼影響）。

3. **比較（Compare）**
   - 最多可並排比較 **3 組已儲存方案**（總價、自備頭期、年限／利率、寬限期、每月房貸、負擔率與壓力指數），支援一鍵帶回試算頁與刪除／重設預設方案。
   - 提供「你的預算在各縣市能買幾坪？」對照表，並可切換 30% 合理負擔與 40% 實務上限基準。

4. **世代（Family）**
   - 評估**父母資助頭期款對退休準備金的影響**，以資助前後橫條圖對比並標示 **70% 安全水位線**與換算 20 年退休期的每月影響金額。
   - 依試算數據**自動產生可編輯的家庭對話腳本**，內建 3 種語氣模板（溫和報備型、理性數據型、婉拒資助型），支援一鍵複製與重新產生。

5. **租買（Rent vs Buy）**
   - 逐月複利模擬 **20 年買房淨資產 vs. 租屋＋投資淨資產**雙線走勢圖，自動偵測並標記黃金交叉年份。
   - 內建年份拖曳軸檢視各年度資產淨值與月租金變化，可自由調整租金、租金年漲幅、房價年成長與投資年報酬率，並可同步試算頁總價。

6. **我的（Me）**
   - 提供試算前／後**買房焦慮指數（1–10 分）**滑桿與變化回饋。
   - 記錄與家人討論買房的意願選項與自我備忘，保存歷次**心理筆記紀錄**至本機裝置。
   - 提供資料管理功能，可一鍵重設本機所有資料（含內嵌確認提示）。

## 本機執行方式

環境需求：Node.js 22（建議）與 npm。

```bash
# 1. 安裝相依套件
npm install

# 2. 啟動本機開發伺服器
npm run dev
```

其他常用指令：

```bash
# TypeScript 型別檢查
npm run lint

# 打包正式環境檔案
npm run build
```

## GitHub Pages 部署方式

本專案已內建 GitHub Actions 自動部署流程（`.github/workflows/deploy.yml`）：

1. 將專案推送至 GitHub 儲存庫的 `main` 分支。
2. 前往儲存庫的 **Settings → Pages**。
3. 在 **Build and deployment → Source** 下拉選單中選擇 **GitHub Actions**。
4. 之後每次 `push` 到 `main` 分支（或手動觸發 `workflow_dispatch`），GitHub Actions 會自動執行建置（`npx vite build --base=/house-freedom-door/`）並部署至 GitHub Pages。
5. 部署完成後的預計上線網址：  
   `https://gfegfnxggg-sudo.github.io/house-freedom-door/`

## 資安與隱私說明

- **不使用任何 API 金鑰**：所有房貸試算、租買比較與家庭對話腳本產生皆於瀏覽器端以純前端程式運算完成，無須連線至任何外部 AI 或第三方後端服務。
- **資料僅儲存於本機裝置**：使用者輸入的財務條件、比較方案與心理筆記，全部僅透過瀏覽器的 `localStorage` 儲存在個人裝置中，不會上傳至任何伺服器。
- **機密與暫存檔隔離**：專案已於 `.gitignore` 排除 `.env*`（保留 `.env.example`）、`*.local`、私鑰憑證（`*.pem`、`*.key`、`*.crt`、`*.p12`）、`secrets/`、`.secrets/`、`credentials.json`、`service-account*.json` 與各類 log／快取資料夾，避免誤將敏感或暫存檔案提交至版本庫。

## 專案設定與部署操作紀錄

本次工程設定異動如下（未更動任何頁面程式碼）：

1. **更新 `package.json`**
   - 將 `name` 修改為 `house-freedom-door`。
   - 將 `devDependencies.esbuild` 從 `^0.25.0` 調整為 `^0.27.0`，避免與 Vite 8 的 peer dependency 版本衝突導致 `npm install` 發生 `ERESOLVE`。
2. **新增 `.github/workflows/deploy.yml`**
   - 設定名為 `Deploy to GitHub Pages` 的自動化工作流程，於 `push` 至 `main` 或手動執行 `workflow_dispatch` 時觸發。
   - 配置 `contents: read`、`pages: write`、`id-token: write` 權限與 `pages` concurrency group。
   - `build` job 使用 `ubuntu-latest`、Node.js 22 執行 `npm install` 與 `npx vite build --base=/house-freedom-door/`，並上傳 `dist` artifact；`deploy` job 依賴 `build`，部署至 `github-pages` environment。
3. **擴充 `.gitignore`**
   - 保留原有規則並補上 `logs/`、`npm-debug.log*`、`yarn-debug.log*`、`yarn-error.log*`、`pnpm-debug.log*`、`*.local`、`*.pem`、`*.key`、`*.crt`、`*.p12`、`secrets/`、`.secrets/`、`credentials.json`、`service-account*.json`、`.nyc_output/`、`Thumbs.db`、`.vite/`、`.vscode/*`、`.idea/`。
4. **建立 `README.md`**
   - 記錄專案簡介、6 個頁面功能、本機開發指令、GitHub Pages 部署步驟、資安隱私說明與本次設定異動紀錄。
