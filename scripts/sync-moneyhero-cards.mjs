import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'playwright';
import sharp from 'sharp';

const TARGET_URL = 'https://www.moneyhero.com.hk/zh/credit-card/all';
const ROOT_DIR = process.cwd();
const CARDS_DIR = path.join(ROOT_DIR, 'assets', 'cards');
const IMAGE_MAP_FILE = path.join(ROOT_DIR, 'src', 'data', 'cardFaceImages.ts');
const CATALOG_DATA_FILE = path.join(ROOT_DIR, 'src', 'data', 'hkCardCatalogData.ts');

const BANK_RULES = [
  { bank: 'HSBC 滙豐', bankShort: 'HSBC', primary: '#db0011', secondary: '#99000c', accent: '#ff4d4f', kw: ['hsbc', '滙豐', '匯豐'] },
  { bank: '渣打銀行', bankShort: 'SC', primary: '#047857', secondary: '#064e3b', accent: '#34d399', kw: ['渣打', 'standard chartered', 'scb'] },
  { bank: '恒生銀行', bankShort: '恒生', primary: '#15803d', secondary: '#14532d', accent: '#86efac', kw: ['恒生', '恆生', 'hang seng', 'hase', 'mmpower', 'enjoy'] },
  { bank: 'Citi 花旗', bankShort: 'Citi', primary: '#003b70', secondary: '#002244', accent: '#38bdf8', kw: ['citi', '花旗', 'citibank'] },
  { bank: 'DBS 星展', bankShort: 'DBS', primary: '#dc2626', secondary: '#7f1d1d', accent: '#fca5a5', kw: ['dbs', '星展', 'compass'] },
  { bank: '中銀香港', bankShort: '中銀', primary: '#9f1239', secondary: '#4c0519', accent: '#fda4af', kw: ['中銀', 'boc', '中國銀行'] },
  { bank: '信銀國際', bankShort: '信銀', primary: '#b91c1c', secondary: '#450a0a', accent: '#fca5a5', kw: ['信銀', '中信', 'citic', 'cncbi'] },
  { bank: 'American Express', bankShort: 'AE', primary: '#0f766e', secondary: '#134e4a', accent: '#cbd5e1', kw: ['美國運通', 'american express', 'amex', 'blue cash', 'explorer'] },
  { bank: '東亞銀行', bankShort: 'BEA', primary: '#b91c1c', secondary: '#450a0a', accent: '#fbbf24', kw: ['東亞', 'bea'] },
  { bank: '安信 PrimeCredit', bankShort: '安信', primary: '#ea580c', secondary: '#9a3412', accent: '#fdba74', kw: ['安信', 'wewa', 'earnmore', 'primecredit'] },
  { bank: 'Mox Bank', bankShort: 'Mox', primary: '#0284c7', secondary: '#0c4a6e', accent: '#38bdf8', kw: ['mox'] },
  { bank: 'sim Credit Card', bankShort: 'sim', primary: '#4f46e5', secondary: '#312e81', accent: '#a5b4fc', kw: ['sim credit', 'sim world', 'sim '] },
  { bank: 'AEON', bankShort: 'AEON', primary: '#9333ea', secondary: '#581c87', accent: '#f472b6', kw: ['aeon', 'wakuwaku'] },
  { bank: 'ZA Bank', bankShort: 'ZA', primary: '#10b981', secondary: '#065f46', accent: '#a7f3d0', kw: ['za ', '眾安'] },
  { bank: '富邦銀行', bankShort: '富邦', primary: '#0369a1', secondary: '#0c4a6e', accent: '#7dd3fc', kw: ['富邦', 'fubon'] },
  { bank: '大新銀行', bankShort: '大新', primary: '#1d4ed8', secondary: '#1e3a8a', accent: '#93c5fd', kw: ['大新', 'dah sing'] },
  { bank: '建行亞洲', bankShort: '建行', primary: '#1e40af', secondary: '#1e3a8a', accent: '#93c5fd', kw: ['建行', 'ccb'] },
  { bank: '工銀亞洲', bankShort: '工銀', primary: '#b91c1c', secondary: '#7f1d1d', accent: '#fca5a5', kw: ['工銀', 'icbc'] },
  { bank: '華僑銀行', bankShort: 'OCBC', primary: '#dc2626', secondary: '#7f1d1d', accent: '#fca5a5', kw: ['華僑', 'ocbc'] },
  { bank: 'Airwallex', bankShort: 'AWX', primary: '#4338ca', secondary: '#1e1b4b', accent: '#a5b4fc', kw: ['airwallex', '雲匯'] },
  { bank: 'Aspire', bankShort: 'Aspire', primary: '#059669', secondary: '#064e3b', accent: '#6ee7b7', kw: ['aspire'] },
];

function detectBank(title) {
  const lower = title.toLowerCase();
  for (const rule of BANK_RULES) {
    if (rule.kw.some((k) => lower.includes(k))) {
      return rule;
    }
  }
  return {
    bank: '香港信用卡',
    bankShort: 'CARD',
    primary: '#334155',
    secondary: '#0f172a',
    accent: '#94a3b8',
    kw: [],
  };
}

function detectNetwork(title) {
  const lower = title.toLowerCase();
  if (lower.includes('美國運通') || lower.includes('amex') || lower.includes('american express')) return 'AMEX';
  if (lower.includes('銀聯') || lower.includes('unionpay') || lower.includes('pulse') || lower.includes('earnmore')) return 'UP';
  if (lower.includes('mastercard') || lower.includes('world') || lower.includes('red') || lower.includes('mmpower') || lower.includes('chill') || lower.includes('國泰') || lower.includes('mox')) return 'MC';
  return 'VISA';
}

function makeSlug(title, index) {
  const ascii = title
    .toLowerCase()
    .replace(/®|™|©/g, '')
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 32);
  const hash = crypto.createHash('md5').update(title).digest('hex').slice(0, 6);
  return ascii ? `mh_${ascii}_${hash}` : `mh_card_${index}_${hash}`;
}

function extractKeywords(title, bankRule) {
  const cleaned = title
    .toLowerCase()
    .replace(/®|™|©|\(|\)|（|）|-|–|信用卡|卡/g, ' ')
    .trim();
  const tokens = cleaned
    .split(/[\s/]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
  const set = new Set([...bankRule.kw, ...tokens]);
  return Array.from(set).slice(0, 10);
}

function cleanCardName(title, bankRule) {
  let name = title.replace(/®|™|©/g, '').trim();
  // Remove redundant bank prefix if present
  const prefixes = [
    bankRule.bank,
    bankRule.bankShort,
    'Citibank',
    '花旗銀行',
    '渣打銀行',
    '渣打',
    '滙豐銀行',
    '滙豐',
    '匯豐',
    '恒生銀行',
    '恒生',
    '恆生',
    '星展銀行',
    '中銀香港',
    '中銀',
    '中信銀行(國際)',
    '信銀國際',
    '美國運通',
    '安信',
    '東亞銀行',
  ];
  for (const p of prefixes) {
    if (p && name.toLowerCase().startsWith(p.toLowerCase())) {
      const rest = name.slice(p.length).replace(/^[\s\-–·]+/, '').trim();
      if (rest.length >= 2) {
        name = rest;
        break;
      }
    }
  }
  return name || title.trim();
}

async function scrapeMoneyHero() {
  console.log(`正在啟動瀏覽器並開啟 ${TARGET_URL} ...`);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
    locale: 'zh-HK',
    viewport: { width: 1440, height: 1080 },
  });
  const page = await context.newPage();

  await page.goto(TARGET_URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForTimeout(3500);

  // Try clicking any "顯示更多" / "載入更多" buttons and scrolling down to trigger lazy-loading
  for (let round = 0; round < 12; round++) {
    await page.evaluate(() => window.scrollBy(0, window.innerHeight * 0.85));
    await page.waitForTimeout(700);

    const loadMoreBtn = page
      .locator('button, a')
      .filter({ hasText: /顯示更多|載入更多|查看更多|Load More|Show More/i })
      .first();
    if (await loadMoreBtn.isVisible().catch(() => false)) {
      await loadMoreBtn.click().catch(() => {});
      await page.waitForTimeout(1500);
    }
  }

  // Scroll back to top and sweep down once more so all lazy images resolve their src
  await page.evaluate(async () => {
    window.scrollTo(0, 0);
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 150));
    }
  });
  await page.waitForTimeout(2000);

  // Extract credit card title + image URL pairs from DOM
  const rawCards = await page.evaluate(() => {
    const results = [];
    const seenUrls = new Set();

    const imgs = Array.from(document.querySelectorAll('img'));
    for (const img of imgs) {
      const src =
        img.currentSrc ||
        img.getAttribute('src') ||
        img.getAttribute('data-src') ||
        img.getAttribute('data-lazy-src') ||
        '';
      if (!src || !src.startsWith('http')) continue;
      if (src.endsWith('.svg') || src.includes('logo') || src.includes('gift') || src.includes('banner') || src.includes('icon')) {
        continue;
      }

      const rect = img.getBoundingClientRect();
      const natW = img.naturalWidth || rect.width || 0;
      const natH = img.naturalHeight || rect.height || 0;
      if (natW < 80 || natH < 50) continue;

      const ratio = natW / natH;
      // Standard credit card aspect ratio is ~1.586 (allow 1.25 - 1.95)
      if (ratio < 1.25 || ratio > 1.95) continue;

      // Determine card title from alt or nearby heading/link
      let title = (img.getAttribute('alt') || '').trim();
      if (!title || title.length < 3 || /^card|credit|image|photo$/i.test(title)) {
        const container = img.closest('tr, article, section, [class*="card"], [class*="product"], li, div');
        if (container) {
          const heading = container.querySelector('h2, h3, h4, a[href*="credit-card"]');
          if (heading && heading.textContent) {
            title = heading.textContent.trim();
          }
        }
      }

      if (!title || title.length < 3) continue;
      // Filter out obvious non-card items
      if (/MoneyHero|Apple|Dyson|Marshall|禮品|優惠|攻略|貸款|保險|戶口/i.test(title)) continue;

      if (seenUrls.has(src)) continue;
      seenUrls.add(src);

      results.push({
        title: title.replace(/\s+/g, ' ').trim(),
        imageUrl: src,
        width: natW,
        height: natH,
      });
    }
    return results;
  });

  await browser.close();
  return rawCards;
}

async function main() {
  fs.mkdirSync(CARDS_DIR, { recursive: true });
  fs.mkdirSync(path.dirname(IMAGE_MAP_FILE), { recursive: true });

  const scraped = await scrapeMoneyHero();
  console.log(`共偵測到 ${scraped.length} 張候選信用卡縮圖。`);

  if (scraped.length === 0) {
    console.error('❌ 未能從頁面抓取到信用卡縮圖，請檢查網站結構或網路狀態。');
    process.exit(1);
  }

  // Deduplicate by title
  const uniqueMap = new Map();
  for (const item of scraped) {
    const key = item.title.toLowerCase();
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, item);
    }
  }
  const uniqueCards = Array.from(uniqueMap.values());
  console.log(`去除重複後共 ${uniqueCards.length} 張信用卡，開始下載並壓縮圖片...`);

  const catalogEntries = [];
  const imageRequires = [];

  for (let i = 0; i < uniqueCards.length; i++) {
    const item = uniqueCards[i];
    const id = makeSlug(item.title, i + 1);
    const filename = `${id}.jpg`;
    const outPath = path.join(CARDS_DIR, filename);

    try {
      const res = await fetch(item.imageUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          Referer: 'https://www.moneyhero.com.hk/',
        },
      });
      if (!res.ok) {
        console.warn(`⚠️ 下載失敗 (${res.status}): ${item.title}`);
        continue;
      }
      const buf = Buffer.from(await res.arrayBuffer());

      // Convert any format (webp/png/jpg) to optimized 480px wide JPEG for React Native
      await sharp(buf)
        .resize({ width: 480, withoutEnlargement: true })
        .flatten({ background: '#ffffff' })
        .jpeg({ quality: 84, mozjpeg: true })
        .toFile(outPath);

      const bankRule = detectBank(item.title);
      const cleanName = cleanCardName(item.title, bankRule);
      const network = detectNetwork(item.title);
      const keywords = extractKeywords(item.title, bankRule);

      catalogEntries.push({
        id,
        bank: bankRule.bank,
        bankShort: bankRule.bankShort,
        name: cleanName,
        keywords,
        primaryColor: bankRule.primary,
        secondaryColor: bankRule.secondary,
        accentColor: bankRule.accent,
        textColor: '#ffffff',
        network,
        badge: bankRule.bankShort,
      });

      imageRequires.push(`  ${JSON.stringify(id)}: require('../../assets/cards/${filename}'),`);
      console.log(`✓ [${catalogEntries.length}] ${bankRule.bank} - ${cleanName} (${filename})`);
    } catch (err) {
      console.warn(`⚠️ 處理圖片出錯 (${item.title}):`, err.message);
    }
  }

  if (catalogEntries.length === 0) {
    console.error('❌ 沒有成功下載任何卡面圖片，中止覆蓋。');
    process.exit(1);
  }

  // Write src/data/cardFaceImages.ts
  const imageMapContent = `/**
 * 自動生成：由 GitHub Actions 從 MoneyHero 同步的香港信用卡離線真實卡面（供 App 及 Widget 共用）
 * 共收錄 ${catalogEntries.length} 張卡面
 */
export const CARD_FACE_IMAGES: Record<string, number> = {
${imageRequires.join('\n')}
};
`;
  fs.writeFileSync(IMAGE_MAP_FILE, imageMapContent, 'utf8');

  // Write src/data/hkCardCatalogData.ts
  const catalogDataContent = `import type { HKCardPreset } from './hkCardCatalog';

/**
 * 自動生成：由 GitHub Actions 從 MoneyHero 同步的香港信用卡清單
 * 共收錄 ${catalogEntries.length} 張香港信用卡
 */
export const HK_CARD_CATALOG_DATA: HKCardPreset[] = ${JSON.stringify(catalogEntries, null, 2)};
`;
  fs.writeFileSync(CATALOG_DATA_FILE, catalogDataContent, 'utf8');

  console.log(`\n🎉 完成！已成功離線內建 ${catalogEntries.length} 張香港信用卡真實卡面。`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
