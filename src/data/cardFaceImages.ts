/**
 * 本地內建真實信用卡面圖片對應表（供 App 介面及 Android 桌面 Widget 共用）
 * 執行 GitHub Actions「自動同步 MoneyHero 香港信用卡真實卡面」後會自動更新為 70+ 張離線卡面。
 */
export const CARD_FACE_IMAGES: Record<string, number> = {
  hsb_enjoy: require('../../assets/cards/hsb_enjoy.jpg'),
};
