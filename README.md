# 📱 卡數提提你 (CardDue Tracker) — 點樣裝落電話？（免寫 Code 傻瓜教學）

專為經常忘記交卡數而設嘅信用卡還款提醒 App：
- 桌面小/中尺寸 **Widget** 列出「尚未還款」信用卡及剩餘日數（逾期紅字警示）
- 每月踏入新帳單週期 **自動重設為「未還」**
- 還款日 **前 3 日、前 1 日、當日** 自動發出手機提醒
- 撳 **「標記已還」** 即時記錄卡數金額，自動統計 **每張信用卡累計及每月支出圖表**

---

## 方法一：Android 電話（最簡單・唔使電腦・直接下載 APK 安裝）

本專案已內置 **GitHub 自動雲端打包**（`.github/workflows/release-app.yml`），推上 GitHub 後約 5–8 分鐘就會自動打包好 `.apk` 安裝檔：

1. 用你部 **Android 電話** 打開呢個 GitHub Repository 頁面。
2. 點擊頁面入面嘅 **「Releases」（發佈版本）** → 點擊下載 **`card-due-tracker.apk`**。
3. 下載完直接點擊檔案撳 **「安裝」**（如手機提示「允許安裝未知應用程式」，按允許即可）。
4. **加入桌面 Widget**：喺 Android 電話桌面空白位長按 → 點選 **「小工具 (Widgets)」** → 搵到 **「卡數提提你（小尺寸 2×2 / 中尺寸 4×2）」** 拖落桌面就完成！

---

## 方法二：iPhone (iOS) 電話

因為 Apple 系統限制 iPhone **唔可以** 好似 Android 咁直接喺網頁下載安裝檔（`.apk`），你可以揀以下其中一種最方便你嘅方法：

### 選項 A：免電腦、免收費、10 秒即裝落 iPhone 主畫面（網頁版 PWA）
GitHub 會自動幫你發佈一個專屬手機版網址（`https://<你嘅GitHub帳號>.github.io/card-due-tracker/`）：
1. 用 iPhone 嘅 **Safari** 瀏覽器打開該網址（喺 GitHub 右側 `Deployments / github-pages` 可以搵到條 Link）。
2. 點擊 Safari 底部中間嘅 **「分享」掣（方框向上箭嘴 ⬆️）**。
3. 向下拉揀 **「加入主畫面 (Add to Home Screen)」** → 撳右上角 **「新增」**。
4. 你部 iPhone 桌面就會出現 **「卡數提提你」App 圖示**，打開係全螢幕 App，所有信用卡同還款統計都會自動儲存在你部 iPhone 入面！

### 選項 B：安裝包含「iPhone 原生桌面 WidgetKit 小工具 + 推送通知」完整版
如果你想喺 iPhone 桌面擺放 iOS 原生小/中尺寸 Widget（需要一部 Mac 電腦 + 免費 Apple ID）：
1. 喺呢個 GitHub 頁右上角撳綠色 **`<> Code`** 掣 → 揀 **`Download ZIP`** 下載並解壓縮。
2. 打開 [app.json](./app.json) 加入你嘅 `appleTeamId`，喺 Mac 終端機該資料夾輸入 `npm install && npx expo prebuild --platform ios`。
3. 雙擊打開 `ios` 資料夾入面嘅 `.xcworkspace`（用免費 Xcode 打開），用充電線插住你部 iPhone，撳左上角 **▶ Play** 掣就會直接裝落你部 iPhone，之後長按 iPhone 桌面 → 左上角 **「＋」** 就可以加入「卡數提提你」小/中尺寸 Widget！

---

## 進階（工程師本地開發指令）

如需喺電腦本地修改或測試程式碼：

```bash
npm install
npm test
npm run typecheck
npx expo start
```
