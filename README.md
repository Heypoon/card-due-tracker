# 📱 卡數提提你 (CardDue Tracker) — 手機一鍵下載與安裝指南

專為經常忘記交卡數而設嘅信用卡還款提醒 App：
- 桌面小/中尺寸 **Widget** 列出「尚未還款」信用卡及剩餘日數（逾期紅字警示）
- 每月踏入新帳單週期 **自動重設為「未還」**
- 還款日 **前 3 日、前 1 日、當日** 自動發出手機提醒
- 撳 **「標記已還」** 即時記錄卡數金額，自動統計 **每張信用卡累計及每月支出圖表**

---

## 🚀 方法一：Android 電話（直接下載 `.apk` 安裝 + 桌面 Widget）

1. 用你部 **Android 電話** 點擊呢條連結：  
   👉 **[點此下載最新 Android 安裝檔 (`card-due-tracker.apk`)](https://github.com/Heypoon/card-due-tracker/releases/latest)**  
   *(喺頁面最底「Assets」下面撳 `card-due-tracker.apk` 即可下載)*
2. 下載完直接點擊檔案撳 **「安裝」**（如手機提示「允許從此來源安裝未知應用程式」，按允許即可）。
3. **加入電話桌面 Widget**：
   - 喺 Android 電話桌面空白位 **長按** → 點選 **「小工具 (Widgets)」**
   - 搵到 **「卡數提提你」**，揀 **小尺寸 (2×2)** 或 **中尺寸 (4×2)** 拖落桌面即完成！

---

## 🍎 方法二：iPhone (iOS) 電話

因為 Apple 限制 iPhone 唔可以直接喺網頁裝 `.apk`，你可以揀以下最方便嘅方式：

### 選項 A：免電腦、10 秒直接加落 iPhone 主畫面（全螢幕手機版）
1. 用 iPhone 嘅 **Safari** 瀏覽器打開呢條專屬網址：  
   👉 **[https://heypoon.github.io/card-due-tracker/](https://heypoon.github.io/card-due-tracker/)**
2. 點擊 Safari 底部中間嘅 **「分享」掣（方框向上箭嘴 ⬆️）**。
3. 向下拉點選 **「加入主畫面 (Add to Home Screen)」** → 撳右上角 **「新增」**。
4. 你部 iPhone 桌面就會出現 **「卡數提提你」App 圖示**，打開係全螢幕 App，所有信用卡同還款統計都會自動儲存在你部 iPhone 本機入面！

### 選項 B：安裝包含「iPhone 原生桌面 WidgetKit 小工具 + 推送通知」完整版（需 Mac 電腦）
如果你想喺 iPhone 桌面擺放 iOS 原生小/中尺寸 Widget：
1. 喺本頁右上角撳綠色 **`<> Code`** 掣 → 揀 **`Download ZIP`** 下載去 Mac 並解壓縮。
2. 打開 [`app.json`](./app.json) 加入你嘅 Apple Team ID（`"appleTeamId": "XXXXXXXXXX"`），喺 Mac 終端機該資料夾執行：
   ```bash
   npm install --legacy-peer-deps
   npx expo prebuild --platform ios
   ```
3. 用免費 **Xcode** 打開 `ios` 資料夾入面嘅 `.xcworkspace`，用充電線連住你部 iPhone，撳左上角 **▶ Play** 掣即可裝落 iPhone。之後長按 iPhone 桌面 → 左上角 **「＋」** → 搜尋 **「卡數提提你」** 即可加入小/中尺寸桌面 Widget！

---

## 開發者本地測試指令

```bash
npm install --legacy-peer-deps
npm test
npm run typecheck
npx expo start
```
