# Reality-OS｜公開修正紀錄

## 2027-01-02｜GitHub 免費工具庫改為線上優先入口

**原先摩擦：** README 的第一步要求所有訪客先下載 ZIP、解壓縮，再開啟本機檔案；想直接試用的訪客還得理解 GitHub 原始碼連結與離線檔案的差異。

**查核依據：** 官網已提供公開免費工具箱（https://kenplus.tw/tools/）與五大主題中樞（https://kenplus.tw/hub/）；GitHub 倉庫仍保留可下載的離線版本。

**修正：** README 第一入口改為官網線上免費工具、五大主題與直接合作路線；ZIP 下載保留為離線選項。明確標示 README 表格中的 en／zh 是原始檔，避免訪客誤以為點擊後就是可操作工具。

**受影響入口：**
- [GitHub README](https://github.com/kenplus9989-ui/reality-os-prompts)
- [官網免費工具箱](https://kenplus.tw/tools/)
- [五大主題中樞](https://kenplus.tw/hub/)
- [直接合作路線](https://cdn.jsdelivr.net/gh/kenplus9989-ui/reality-os-prompts@main/zh/exchange.html)

本頁記錄公開資訊、服務範圍與交付承諾的修正。每筆紀錄保留原本說法、查核依據、修正內容與受影響入口；不把修正後的版本冒充成一開始就正確。

## 2027-01-01｜短片代做與自助工作台價格區分

**原先錯誤：** 一份活動草稿把 NT$1,899 寫成單支短片代做試做價。

**查核依據：** 官網現行「錄音變短片」頁面明確區分：
- 單支短片代做：NT$1,500。
- 每月 4 支短片＋4 則貼文：NT$6,000／月。
- 每月 8 支短片＋8 則貼文：NT$12,000／月。
- NT$1,899：錄音變短片工作台數位商品，供自行操作。

**修正：** 7 天三路線活動的 R3 全數改為沿用既有 NT$1,500 單支代做服務；NT$1,899 僅保留給自助工作台。沒有新增商品、沒有調整既有商品售價。

**受影響入口：**
- [錄音變短片服務規格](https://kenplus.tw/menu/clip/)
- [作品樣品](https://kenplus.tw/work/)

## 2027-01-01｜新增三項服務盤點工具

**新增：** 決策診斷會前盤點、AI 流程效益與驗收規格、團隊 AI 工作坊課前盤點。

**目的：** 讓消費者在聯絡前先把真實問題、輸入資料、交付條件與驗收方式整理好。三項工具不會自動預約、收款或上傳使用者輸入。

**官方入口：** [kenplus.tw/service-tools](https://kenplus.tw/service-tools)

## 2027-01-01｜服務工具改走官方網域

**調整：** Cloudflare 建立單一路徑 302 Redirect：/service-tools 與 /service-tools/ 導向服務工具入口。

**範圍：** 只匹配 kenplus.tw 這兩個精確路徑，不影響其他網站頁面；既有 WWW 導向規則未更動。

## 2027-01-01｜新增直接合作入口

**公開入口：** https://cdn.jsdelivr.net/gh/kenplus9989-ui/reality-os-prompts@main/zh/exchange.html

`kenplus.tw/exchange` 的 Cloudflare 導向規則尚未啟用；目前先使用以上公開頁面連結。

**路線：** 現有決策診斷 NT$3,800、既有需求逐案委託、錄音變短片單支代做 NT$1,500。NT$1,899 明確標示為自助工作台數位商品，避免與代做服務混淆。各路線均導向既有服務頁、Tasker、Shopify／Gumroad 與售後支援。
