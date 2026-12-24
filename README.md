# 買房試算

給第一次買房的人用的試算 App，線上版：https://xim457.github.io/house-freedom-door/

## 4 個功能

1. **房貸試算**：輸入房屋總價、頭期款、貸款年限和利率，自動計算每月房貸（本息平均攤還，不含寬限期）。
2. **購屋能力評估**：輸入月薪和每月生活支出，計算房貸佔收入比例並顯示負擔狀況。
3. **買房小知識**：頭期款、房貸利率、額外費用、實價登錄。
4. **我的試算紀錄**：保存每次試算，比較不同房價的月付款。

## 本機執行

    npm install
    npm run dev

## 部署

推送到 main 後，GitHub Actions（.github/workflows/deploy.yml）會自動建置並部署到 GitHub Pages。

## 說明

- 整個 App 都在 index.html。src/ 和 design/ 是前一版「購屋能力自由門」的程式碼與設計稿，目前沒有使用。
- 試算資料只存在使用者自己的瀏覽器（localStorage），不會上傳，也沒有使用 API 金鑰。
- 結果僅供參考，不代表銀行核貸結果。
