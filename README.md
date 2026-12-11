# 顳顎關節障礙（TMD）民眾衛教網（含懸浮式衛教護理師機器人）

## 專案目錄結構

```text
tmd-education-web/
├── index.html                  # 主網頁架構（六大單元、自我檢測表、6×6 計時器、懸浮機器人 UI）
├── css/
│   └── style.css               # RWD 響應式樣式表（暖色插畫色票、無障礙大字級切換）
├── js/
│   └── app.js                  # 前端互動邏輯與 Google Apps Script 串接
├── assets/
│   └── images/                 # 六大主題插畫素材
│       ├── menu_tmd.png
│       ├── menu_self_check.jpg
│       ├── menu_exercise.jpg
│       ├── menu_wellness.jpg
│       ├── menu_treatment.jpg
│       └── menu_clinic.jpg
└── gas/
    └── Code.gs                 # Google Apps Script 後端代理（封裝 Gemini API 與臨床指南知識庫）
```

## 部署與設定步驟

### 步驟 1：部署 Google Apps Script 後端（串接 Gemini API）
1. 前往 [Google Apps Script](https://script.google.com/) 建立一個新專案。
2. 將 `gas/Code.gs` 的完整程式碼複製貼上並儲存。
3. 點選左側「專案設定（齒輪圖示）」> 捲動至最下方「指令碼屬性（Script Properties）」> 點選「新增指令碼屬性」：
   - **屬性**：`GEMINI_API_KEY`
   - **值**：貼上您的 Google AI Studio Gemini API Key
4. 點選右上角「部署」>「新增部署作業」> 類型選擇「網頁應用程式（Web app）」：
   - **執行身分**：我（Me）
   - **誰可以存取**：所有人（Anyone）
5. 點選「部署」並完成授權後，複製產生的 **網頁應用程式網址（Web App URL）**。

### 步驟 2：連結前端與後端
1. 開啟 `js/app.js`，找到最上方的 `CONFIG.GAS_WEBAPP_URL`：
   ```javascript
   const CONFIG = {
     GAS_WEBAPP_URL: "https://script.google.com/macros/s/您的部署ID/exec",
     CLINIC_BOOKING_URL: "https://www.hospital.fju.edu.tw/OPDSchedule?SelectID=OS%20%20#cond",
     MAX_HISTORY_TURNS: 6
   };
   ```
2. 儲存後，將整個 `tmd-education-web/` 資料夾上傳至 GitHub Pages 或院內靜態網頁伺服器即可上線使用。
