export interface HKCardPreset {
  id: string;
  bank: string;
  bankShort: string;
  name: string;
  keywords: string[];
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  textColor: string;
  network: 'VISA' | 'MC' | 'UP' | 'AMEX' | 'JCB';
  badge: string;
}

interface BankMeta {
  canonical: string;
  bankShort: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  aliases: string[];
}

const BANK_META: BankMeta[] = [
  {
    canonical: 'HSBC 滙豐',
    bankShort: 'HSBC',
    primaryColor: '#db0011',
    secondaryColor: '#99000c',
    accentColor: '#ff4d4f',
    aliases: ['hsbc', '滙豐', '匯豐', 'hongkong and shanghai'],
  },
  {
    canonical: '渣打銀行',
    bankShort: 'SC',
    primaryColor: '#047857',
    secondaryColor: '#064e3b',
    accentColor: '#34d399',
    aliases: ['standard chartered', '渣打銀行', '渣打', 'scb', 'sc'],
  },
  {
    canonical: '恒生銀行',
    bankShort: '恒生',
    primaryColor: '#15803d',
    secondaryColor: '#14532d',
    accentColor: '#86efac',
    aliases: ['hang seng', '恒生銀行', '恆生銀行', '恒生', '恆生', 'hase'],
  },
  {
    canonical: '中銀香港',
    bankShort: '中銀',
    primaryColor: '#9f1239',
    secondaryColor: '#4c0519',
    accentColor: '#fda4af',
    aliases: ['bank of china', '中銀香港', '中國銀行', 'bochk', '中銀', 'boc'],
  },
  {
    canonical: 'Citi 花旗',
    bankShort: 'Citi',
    primaryColor: '#003b70',
    secondaryColor: '#002244',
    accentColor: '#38bdf8',
    aliases: ['citibank', '花旗銀行', 'citi 花旗', '花旗', 'citi'],
  },
  {
    canonical: 'DBS 星展',
    bankShort: 'DBS',
    primaryColor: '#dc2626',
    secondaryColor: '#7f1d1d',
    accentColor: '#fca5a5',
    aliases: ['星展銀行', 'dbs 星展', '星展', 'dbs'],
  },
  {
    canonical: 'AEON',
    bankShort: 'AEON',
    primaryColor: '#9333ea',
    secondaryColor: '#581c87',
    accentColor: '#f472b6',
    aliases: ['aeon credit', 'aeon'],
  },
  {
    canonical: '安信 PrimeCredit',
    bankShort: '安信',
    primaryColor: '#ea580c',
    secondaryColor: '#9a3412',
    accentColor: '#fdba74',
    aliases: ['安信 primecredit', 'primecredit', '安信信貸', '安信'],
  },
  {
    canonical: '東亞銀行',
    bankShort: 'BEA',
    primaryColor: '#b91c1c',
    secondaryColor: '#450a0a',
    accentColor: '#fbbf24',
    aliases: ['bank of east asia', '東亞銀行', '東亞', 'bea'],
  },
  {
    canonical: '信銀國際',
    bankShort: '信銀',
    primaryColor: '#b91c1c',
    secondaryColor: '#450a0a',
    accentColor: '#fca5a5',
    aliases: ['中信銀行(國際)', '信銀國際', '中信銀行', 'cncbi', 'citic', '信銀', '中信'],
  },
  {
    canonical: '大新銀行',
    bankShort: '大新',
    primaryColor: '#1d4ed8',
    secondaryColor: '#1e3a8a',
    accentColor: '#93c5fd',
    aliases: ['dah sing', '大新銀行', '大新'],
  },
  {
    canonical: 'American Express',
    bankShort: 'AE',
    primaryColor: '#0f766e',
    secondaryColor: '#134e4a',
    accentColor: '#cbd5e1',
    aliases: ['american express', '美國運通', 'amex', 'ae'],
  },
  {
    canonical: 'Mox Bank',
    bankShort: 'Mox',
    primaryColor: '#0284c7',
    secondaryColor: '#0c4a6e',
    accentColor: '#38bdf8',
    aliases: ['mox bank', 'mox'],
  },
  {
    canonical: 'sim Credit Card',
    bankShort: 'sim',
    primaryColor: '#4f46e5',
    secondaryColor: '#312e81',
    accentColor: '#a5b4fc',
    aliases: ['sim credit card', 'sim credit', 'sim'],
  },
  {
    canonical: '富邦銀行',
    bankShort: '富邦',
    primaryColor: '#0369a1',
    secondaryColor: '#0c4a6e',
    accentColor: '#7dd3fc',
    aliases: ['fubon bank', '富邦銀行', 'fubon', '富邦'],
  },
  {
    canonical: '建行亞洲',
    bankShort: '建行',
    primaryColor: '#1e40af',
    secondaryColor: '#1e3a8a',
    accentColor: '#93c5fd',
    aliases: ['建行(亞洲)', '建行亞洲', '中國建設銀行', 'ccb asia', 'ccb', '建行'],
  },
  {
    canonical: '工銀亞洲',
    bankShort: '工銀',
    primaryColor: '#b91c1c',
    secondaryColor: '#7f1d1d',
    accentColor: '#fca5a5',
    aliases: ['工銀亞洲', '中國工商銀行', 'icbc asia', 'icbc', '工銀'],
  },
  {
    canonical: '交通銀行',
    bankShort: '交銀',
    primaryColor: '#1d4ed8',
    secondaryColor: '#0f172a',
    accentColor: '#93c5fd',
    aliases: ['交通銀行', 'bocom', '交銀'],
  },
  {
    canonical: 'Airwallex',
    bankShort: 'AWX',
    primaryColor: '#4338ca',
    secondaryColor: '#1e1b4b',
    accentColor: '#a5b4fc',
    aliases: ['airwallex', '雲匯'],
  },
  {
    canonical: 'Aspire',
    bankShort: 'Aspire',
    primaryColor: '#059669',
    secondaryColor: '#064e3b',
    accentColor: '#6ee7b7',
    aliases: ['aspire'],
  },
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Matches a keyword against text.
 * Short ASCII-only tokens (<= 3 chars, e.g. sc/ae/vs/pm/cx/ba/jd/go/mc) require word/non-ASCII
 * boundaries so "sc" never matches "cash", "ae" never matches "aeon", "go" never matches "sogo", etc.
 */
function matchesToken(textLower: string, tokenRaw: string): boolean {
  const token = tokenRaw.toLowerCase().trim();
  if (!token) return false;
  if (/^[a-z0-9]{1,3}$/.test(token)) {
    const re = new RegExp(`(^|[^a-z0-9])${escapeRegex(token)}([^a-z0-9]|$)`);
    return re.test(textLower);
  }
  return textLower.includes(token);
}

function normalizeCardName(str: string): string {
  return str
    .toLowerCase()
    .replace(/信用卡|credit\s*card|card|卡/g, '')
    .replace(/[\s\-_—–·()（）\[\]\/\\®™©+.,]/g, '')
    .trim();
}

function detectBankMeta(text: string): BankMeta | null {
  const lower = text.toLowerCase().trim();
  if (!lower) return null;

  let bestMeta: BankMeta | null = null;
  let bestLen = 0;

  for (const meta of BANK_META) {
    if (lower === meta.canonical.toLowerCase()) {
      return meta;
    }
    for (const alias of meta.aliases) {
      if (matchesToken(lower, alias) && alias.length > bestLen) {
        bestLen = alias.length;
        bestMeta = meta;
      }
    }
  }

  return bestMeta;
}

function detectRequestedNetwork(nameLower: string): HKCardPreset['network'] | null {
  if (nameLower.includes('銀聯') || nameLower.includes('unionpay')) return 'UP';
  if (
    nameLower.includes('mastercard') ||
    nameLower.includes('萬事達') ||
    matchesToken(nameLower, 'master') ||
    matchesToken(nameLower, 'mc')
  ) {
    return 'MC';
  }
  if (nameLower.includes('visa')) return 'VISA';
  if (matchesToken(nameLower, 'jcb')) return 'JCB';
  if (
    nameLower.includes('amex') ||
    nameLower.includes('american express') ||
    nameLower.includes('美國運通')
  ) {
    return 'AMEX';
  }
  return null;
}

function makeCustomPreset(
  bank: string,
  name: string,
  fallbackColor: string,
  bankMeta: BankMeta | null
): HKCardPreset {
  const label = bankMeta ? bankMeta.bankShort : (bank || 'CARD').slice(0, 4).toUpperCase();
  return {
    id: 'custom',
    bank: bank || bankMeta?.canonical || '自訂銀行',
    bankShort: label,
    name: name || '信用卡',
    keywords: [],
    primaryColor: bankMeta ? bankMeta.primaryColor : fallbackColor,
    secondaryColor: bankMeta ? bankMeta.secondaryColor : '#0f172a',
    accentColor: bankMeta ? bankMeta.accentColor : '#ffffff',
    textColor: '#ffffff',
    network: 'VISA',
    badge: label,
  };
}

/**
 * 根據銀行與卡名嚴格配對香港信用卡視覺樣式：
 * - 先鎖定發卡銀行，絕不會錯配至其他銀行卡面
 * - 同銀行內必須匹配專屬卡名／關鍵字／卡種網絡才顯示真實卡面，否則顯示銀行專屬配色預設卡面
 */
export function matchHKCardFromCatalog(
  catalog: HKCardPreset[],
  bank: string,
  name: string,
  fallbackColor = '#2563eb'
): HKCardPreset {
  const bankTrimmed = bank.trim();
  const nameTrimmed = name.trim();
  const nameLower = nameTrimmed.toLowerCase();
  const combinedLower = `${bankTrimmed} ${nameTrimmed}`.toLowerCase().trim();

  if (!combinedLower) {
    return makeCustomPreset(bankTrimmed, nameTrimmed, fallbackColor, null);
  }

  let matchedBank: BankMeta | null = null;
  let candidates: HKCardPreset[];

  if (bankTrimmed) {
    matchedBank = detectBankMeta(bankTrimmed);
    if (!matchedBank) {
      // Unknown bank explicitly entered: never guess another HK bank's card face
      return makeCustomPreset(bankTrimmed, nameTrimmed, fallbackColor, null);
    }
    candidates = catalog.filter((c) => c.bank === matchedBank!.canonical);
  } else {
    matchedBank = detectBankMeta(nameTrimmed);
    candidates = matchedBank
      ? catalog.filter((c) => c.bank === matchedBank!.canonical)
      : catalog;
  }

  // Single-card bank shortcut (e.g. Mox Bank, Airwallex, Aspire)
  if (matchedBank && candidates.length === 1 && bankTrimmed) {
    return candidates[0];
  }

  const normInput = normalizeCardName(nameTrimmed);
  const reqNet = detectRequestedNetwork(nameLower);
  const inputIsStudent = nameLower.includes('學生') || nameLower.includes('student');
  const inputIsPriorityPrivate =
    nameLower.includes('優先私人') || nameLower.includes('priority private');
  const inputIsPriority =
    !inputIsPriorityPrivate &&
    (nameLower.includes('優先理財') || nameLower.includes('priority'));

  const tierGroups: { keys: string[]; key: string }[] = [
    { key: 'infinite', keys: ['infinite'] },
    { key: 'signature', keys: ['signature'] },
    { key: 'platinum', keys: ['platinum', '白金'] },
    { key: 'world', keys: ['world'] },
    { key: 'diamond', keys: ['diamond', '鑽石'] },
  ];
  const inputTiers = tierGroups
    .filter((tg) => tg.keys.some((k) => nameLower.includes(k)))
    .map((tg) => tg.key);

  const kwTarget = nameLower || combinedLower;

  let bestMatch: HKCardPreset | null = null;
  let bestScore = -999;

  for (const preset of candidates) {
    const presetNameLower = preset.name.toLowerCase();
    const normPresetName = normalizeCardName(preset.name);
    let score = 0;

    if (normInput && normInput === normPresetName) {
      score += 100;
    } else if (normInput && normPresetName.length >= 3 && normInput.includes(normPresetName)) {
      score += 40;
    }

    for (const kw of preset.keywords) {
      if (matchesToken(kwTarget, kw)) {
        score += 10 + kw.length;
      }
    }

    // Network disambiguation
    if (reqNet) {
      score += preset.network === reqNet ? 14 : -25;
    }

    // Student variant disambiguation
    const presetIsStudent =
      presetNameLower.includes('學生') || presetNameLower.includes('student');
    if (inputIsStudent && presetIsStudent) {
      score += 12;
    } else if (!inputIsStudent && presetIsStudent) {
      score -= 8;
    }

    // Priority Private vs Priority Banking disambiguation
    const presetIsPriorityPrivate =
      presetNameLower.includes('優先私人') || presetNameLower.includes('priority private');
    const presetIsPriority =
      !presetIsPriorityPrivate &&
      (presetNameLower.includes('優先理財') || presetNameLower.includes('priority'));

    if (inputIsPriorityPrivate && presetIsPriorityPrivate) {
      score += 16;
    } else if (!inputIsPriorityPrivate && presetIsPriorityPrivate) {
      score -= 8;
    }

    if (inputIsPriority && presetIsPriority) {
      score += 14;
    } else if (!inputIsPriority && presetIsPriority) {
      score -= 8;
    }

    // Tier word disambiguation
    const presetTiers = tierGroups
      .filter((tg) => tg.keys.some((k) => presetNameLower.includes(k)))
      .map((tg) => tg.key);

    if (inputTiers.length > 0) {
      const matchedTier = inputTiers.some((t) => presetTiers.includes(t));
      if (matchedTier) {
        score += 10;
      } else if (presetTiers.length > 0) {
        score -= 4;
      }
    }

    if (score > bestScore) {
      bestScore = score;
      bestMatch = preset;
    }
  }

  if (bestMatch && bestScore >= 10) {
    return bestMatch;
  }

  return makeCustomPreset(bankTrimmed, nameTrimmed, fallbackColor, matchedBank);
}
