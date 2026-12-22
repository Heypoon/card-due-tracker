import type { HKCardPreset } from './hkCardMatcher';

/**
 * 已核實香港信用卡目錄資料（共 82 張信用卡，按銀行嚴格配對）
 */
export const HK_CARD_CATALOG_DATA: HKCardPreset[] = [
  {
    "id": "hsbc_red",
    "bank": "HSBC 滙豐",
    "bankShort": "HSBC",
    "name": "Red 信用卡",
    "keywords": [
      "red",
      "red卡",
      "red信用卡"
    ],
    "primaryColor": "#db0011",
    "secondaryColor": "#99000c",
    "accentColor": "#ff4d4f",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "HSBC"
  },
  {
    "id": "hsbc_vs",
    "bank": "HSBC 滙豐",
    "bankShort": "HSBC",
    "name": "Visa Signature 卡",
    "keywords": [
      "visa signature",
      "signature",
      "vs"
    ],
    "primaryColor": "#1f2937",
    "secondaryColor": "#111827",
    "accentColor": "#d4af37",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "HSBC"
  },
  {
    "id": "hsbc_everymile",
    "bank": "HSBC 滙豐",
    "bankShort": "HSBC",
    "name": "EveryMile 信用卡",
    "keywords": [
      "everymile",
      "every mile"
    ],
    "primaryColor": "#0f172a",
    "secondaryColor": "#1e3a8a",
    "accentColor": "#38bdf8",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "HSBC"
  },
  {
    "id": "hsbc_pulse",
    "bank": "HSBC 滙豐",
    "bankShort": "HSBC",
    "name": "Pulse 銀聯雙幣鑽石信用卡",
    "keywords": [
      "pulse",
      "銀聯雙幣鑽石"
    ],
    "primaryColor": "#111827",
    "secondaryColor": "#374151",
    "accentColor": "#ef4444",
    "textColor": "#ffffff",
    "network": "UP",
    "badge": "HSBC"
  },
  {
    "id": "hsbc_easy",
    "bank": "HSBC 滙豐",
    "bankShort": "HSBC",
    "name": "easy 信用卡（原白金 Visa）",
    "keywords": [
      "easy",
      "白金visa",
      "visa白金"
    ],
    "primaryColor": "#db0011",
    "secondaryColor": "#7f1d1d",
    "accentColor": "#fca5a5",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "HSBC"
  },
  {
    "id": "hsbc_premier",
    "bank": "HSBC 滙豐",
    "bankShort": "HSBC",
    "name": "Premier Mastercard",
    "keywords": [
      "premier",
      "卓越理財"
    ],
    "primaryColor": "#18181b",
    "secondaryColor": "#3f3f46",
    "accentColor": "#d4af37",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "HSBC"
  },
  {
    "id": "hsbc_unionpay_dual",
    "bank": "HSBC 滙豐",
    "bankShort": "HSBC",
    "name": "銀聯雙幣信用卡",
    "keywords": [
      "銀聯雙幣",
      "unionpay"
    ],
    "primaryColor": "#374151",
    "secondaryColor": "#111827",
    "accentColor": "#ef4444",
    "textColor": "#ffffff",
    "network": "UP",
    "badge": "HSBC"
  },
  {
    "id": "hsbc_gold",
    "bank": "HSBC 滙豐",
    "bankShort": "HSBC",
    "name": "滙財金卡",
    "keywords": [
      "滙財金卡",
      "金卡"
    ],
    "primaryColor": "#a16207",
    "secondaryColor": "#713f12",
    "accentColor": "#fde047",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "HSBC"
  },
  {
    "id": "hsbc_student",
    "bank": "HSBC 滙豐",
    "bankShort": "HSBC",
    "name": "滙財金卡 - 學生卡",
    "keywords": [
      "滙財金卡",
      "學生卡"
    ],
    "primaryColor": "#a16207",
    "secondaryColor": "#713f12",
    "accentColor": "#fde047",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "HSBC"
  },
  {
    "id": "sc_cathay",
    "bank": "渣打銀行",
    "bankShort": "SC",
    "name": "國泰 Mastercard",
    "keywords": [
      "國泰",
      "cathay",
      "cx"
    ],
    "primaryColor": "#006564",
    "secondaryColor": "#004241",
    "accentColor": "#5eead4",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "SC"
  },
  {
    "id": "sc_cathay_priority",
    "bank": "渣打銀行",
    "bankShort": "SC",
    "name": "國泰 Mastercard（優先理財）",
    "keywords": [
      "國泰",
      "cathay",
      "優先理財",
      "priority"
    ],
    "primaryColor": "#005a54",
    "secondaryColor": "#0f172a",
    "accentColor": "#5eead4",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "SC"
  },
  {
    "id": "sc_cathay_priority_private",
    "bank": "渣打銀行",
    "bankShort": "SC",
    "name": "國泰 Mastercard（優先私人理財）",
    "keywords": [
      "國泰",
      "cathay",
      "優先私人理財",
      "priority private"
    ],
    "primaryColor": "#0f172a",
    "secondaryColor": "#003d3b",
    "accentColor": "#94a3b8",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "SC"
  },
  {
    "id": "sc_simply_cash",
    "bank": "渣打銀行",
    "bankShort": "SC",
    "name": "Simply Cash Visa 卡",
    "keywords": [
      "simply cash",
      "simplycash"
    ],
    "primaryColor": "#047857",
    "secondaryColor": "#064e3b",
    "accentColor": "#34d399",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "SC"
  },
  {
    "id": "sc_smart",
    "bank": "渣打銀行",
    "bankShort": "SC",
    "name": "Smart 信用卡",
    "keywords": [
      "smart"
    ],
    "primaryColor": "#0284c7",
    "secondaryColor": "#0369a1",
    "accentColor": "#7dd3fc",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "SC"
  },
  {
    "id": "sc_apoint",
    "bank": "渣打銀行",
    "bankShort": "SC",
    "name": "A. Point Card",
    "keywords": [
      "a. point",
      "apoint",
      "alipay"
    ],
    "primaryColor": "#047857",
    "secondaryColor": "#1e293b",
    "accentColor": "#38bdf8",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "SC"
  },
  {
    "id": "hsb_mmpower",
    "bank": "恒生銀行",
    "bankShort": "恒生",
    "name": "MMPOWER World Mastercard",
    "keywords": [
      "mmpower",
      "mm power"
    ],
    "primaryColor": "#15803d",
    "secondaryColor": "#14532d",
    "accentColor": "#86efac",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "恒生"
  },
  {
    "id": "hsb_enjoy",
    "bank": "恒生銀行",
    "bankShort": "恒生",
    "name": "enJoy 卡",
    "keywords": [
      "enjoy",
      "yuu"
    ],
    "primaryColor": "#0d9488",
    "secondaryColor": "#115e59",
    "accentColor": "#5eead4",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "恒生"
  },
  {
    "id": "hsb_travel_plus",
    "bank": "恒生銀行",
    "bankShort": "恒生",
    "name": "Travel+ Visa Signature 卡",
    "keywords": [
      "travel+",
      "travel plus",
      "travelplus"
    ],
    "primaryColor": "#047857",
    "secondaryColor": "#0f172a",
    "accentColor": "#fbbf24",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "恒生"
  },
  {
    "id": "boc_chill_world",
    "bank": "中銀香港",
    "bankShort": "中銀",
    "name": "Chill World Mastercard",
    "keywords": [
      "chill world",
      "chill"
    ],
    "primaryColor": "#5b21b6",
    "secondaryColor": "#2e1065",
    "accentColor": "#c4b5fd",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "中銀"
  },
  {
    "id": "boc_chill_platinum",
    "bank": "中銀香港",
    "bankShort": "中銀",
    "name": "Chill Platinum Mastercard",
    "keywords": [
      "chill platinum",
      "chill白金"
    ],
    "primaryColor": "#7c3aed",
    "secondaryColor": "#4c1d95",
    "accentColor": "#c4b5fd",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "中銀"
  },
  {
    "id": "boc_cheers_infinite",
    "bank": "中銀香港",
    "bankShort": "中銀",
    "name": "Cheers Visa Infinite 卡",
    "keywords": [
      "cheers infinite",
      "cheers"
    ],
    "primaryColor": "#881337",
    "secondaryColor": "#4c0519",
    "accentColor": "#fda4af",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "中銀"
  },
  {
    "id": "boc_cheers_signature",
    "bank": "中銀香港",
    "bankShort": "中銀",
    "name": "Cheers Visa Signature 卡",
    "keywords": [
      "cheers signature"
    ],
    "primaryColor": "#9f1239",
    "secondaryColor": "#4c0519",
    "accentColor": "#fecdd3",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "中銀"
  },
  {
    "id": "boc_go_diamond",
    "bank": "中銀香港",
    "bankShort": "中銀",
    "name": "Go 銀聯鑽石卡",
    "keywords": [
      "go",
      "go卡",
      "go 銀聯",
      "go diamond",
      "go鑽石"
    ],
    "primaryColor": "#1e293b",
    "secondaryColor": "#0f172a",
    "accentColor": "#ef4444",
    "textColor": "#ffffff",
    "network": "UP",
    "badge": "中銀"
  },
  {
    "id": "boc_go_platinum",
    "bank": "中銀香港",
    "bankShort": "中銀",
    "name": "Go 銀聯白金卡",
    "keywords": [
      "go platinum",
      "go白金"
    ],
    "primaryColor": "#334155",
    "secondaryColor": "#0f172a",
    "accentColor": "#f87171",
    "textColor": "#ffffff",
    "network": "UP",
    "badge": "中銀"
  },
  {
    "id": "boc_sogo",
    "bank": "中銀香港",
    "bankShort": "中銀",
    "name": "SOGO Visa Signature 卡",
    "keywords": [
      "sogo",
      "崇光"
    ],
    "primaryColor": "#b91c1c",
    "secondaryColor": "#450a0a",
    "accentColor": "#fca5a5",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "中銀"
  },
  {
    "id": "boc_taobao",
    "bank": "中銀香港",
    "bankShort": "中銀",
    "name": "淘寶 World 萬事達卡",
    "keywords": [
      "淘寶",
      "taobao"
    ],
    "primaryColor": "#ea580c",
    "secondaryColor": "#9a3412",
    "accentColor": "#fdba74",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "中銀"
  },
  {
    "id": "boc_bliss",
    "bank": "中銀香港",
    "bankShort": "中銀",
    "name": "Bliss Card",
    "keywords": [
      "bliss",
      "旅遊賞"
    ],
    "primaryColor": "#0f766e",
    "secondaryColor": "#134e4a",
    "accentColor": "#99f6e4",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "中銀"
  },
  {
    "id": "citi_cashback",
    "bank": "Citi 花旗",
    "bankShort": "Citi",
    "name": "Cash Back 信用卡",
    "keywords": [
      "cash back",
      "cashback"
    ],
    "primaryColor": "#003b70",
    "secondaryColor": "#002244",
    "accentColor": "#38bdf8",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "Citi"
  },
  {
    "id": "citi_rewards",
    "bank": "Citi 花旗",
    "bankShort": "Citi",
    "name": "Rewards 信用卡",
    "keywords": [
      "rewards"
    ],
    "primaryColor": "#1d4ed8",
    "secondaryColor": "#1e3a8a",
    "accentColor": "#93c5fd",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "Citi"
  },
  {
    "id": "citi_rewards_up",
    "bank": "Citi 花旗",
    "bankShort": "Citi",
    "name": "Rewards 銀聯信用卡",
    "keywords": [
      "rewards銀聯",
      "rewards unionpay"
    ],
    "primaryColor": "#1e40af",
    "secondaryColor": "#1e3a8a",
    "accentColor": "#60a5fa",
    "textColor": "#ffffff",
    "network": "UP",
    "badge": "Citi"
  },
  {
    "id": "citi_premiermiles",
    "bank": "Citi 花旗",
    "bankShort": "Citi",
    "name": "PremierMiles 信用卡",
    "keywords": [
      "premiermiles",
      "premier miles",
      "pm"
    ],
    "primaryColor": "#0f172a",
    "secondaryColor": "#1e293b",
    "accentColor": "#60a5fa",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "Citi"
  },
  {
    "id": "citi_prestige",
    "bank": "Citi 花旗",
    "bankShort": "Citi",
    "name": "Prestige 信用卡",
    "keywords": [
      "prestige"
    ],
    "primaryColor": "#18181b",
    "secondaryColor": "#09090b",
    "accentColor": "#cbd5e1",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "Citi"
  },
  {
    "id": "citi_octopus",
    "bank": "Citi 花旗",
    "bankShort": "Citi",
    "name": "八達通白金卡",
    "keywords": [
      "八達通",
      "octopus"
    ],
    "primaryColor": "#1e3a8a",
    "secondaryColor": "#0f172a",
    "accentColor": "#38bdf8",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "Citi"
  },
  {
    "id": "citi_the_club",
    "bank": "Citi 花旗",
    "bankShort": "Citi",
    "name": "The Club 信用卡",
    "keywords": [
      "the club",
      "club"
    ],
    "primaryColor": "#0284c7",
    "secondaryColor": "#0c4a6e",
    "accentColor": "#7dd3fc",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "Citi"
  },
  {
    "id": "citi_plus",
    "bank": "Citi 花旗",
    "bankShort": "Citi",
    "name": "Citi Plus 信用卡",
    "keywords": [
      "citi plus"
    ],
    "primaryColor": "#0369a1",
    "secondaryColor": "#0c4a6e",
    "accentColor": "#bae6fd",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "Citi"
  },
  {
    "id": "dbs_black",
    "bank": "DBS 星展",
    "bankShort": "DBS",
    "name": "Black World Mastercard",
    "keywords": [
      "black world",
      "black card"
    ],
    "primaryColor": "#18181b",
    "secondaryColor": "#09090b",
    "accentColor": "#ef4444",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "DBS"
  },
  {
    "id": "dbs_eminent_vs",
    "bank": "DBS 星展",
    "bankShort": "DBS",
    "name": "Eminent Visa Signature Card",
    "keywords": [
      "eminent",
      "eminent visa signature",
      "eminent vs"
    ],
    "primaryColor": "#7f1d1d",
    "secondaryColor": "#18181b",
    "accentColor": "#fca5a5",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "DBS"
  },
  {
    "id": "dbs_eminent_plat",
    "bank": "DBS 星展",
    "bankShort": "DBS",
    "name": "Eminent Visa Platinum Card",
    "keywords": [
      "eminent platinum",
      "eminent visa platinum"
    ],
    "primaryColor": "#991b1b",
    "secondaryColor": "#3f0f1f",
    "accentColor": "#fca5a5",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "DBS"
  },
  {
    "id": "dbs_compass",
    "bank": "DBS 星展",
    "bankShort": "DBS",
    "name": "COMPASS VISA",
    "keywords": [
      "compass",
      "compass visa"
    ],
    "primaryColor": "#334155",
    "secondaryColor": "#1e293b",
    "accentColor": "#f87171",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "DBS"
  },
  {
    "id": "dbs_live_fresh",
    "bank": "DBS 星展",
    "bankShort": "DBS",
    "name": "Live Fresh Card",
    "keywords": [
      "live fresh",
      "livefresh"
    ],
    "primaryColor": "#dc2626",
    "secondaryColor": "#7f1d1d",
    "accentColor": "#fca5a5",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "DBS"
  },
  {
    "id": "aeon_wakuwaku",
    "bank": "AEON",
    "bankShort": "AEON",
    "name": "Card WAKUWAKU",
    "keywords": [
      "wakuwaku"
    ],
    "primaryColor": "#9333ea",
    "secondaryColor": "#581c87",
    "accentColor": "#f472b6",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "AEON"
  },
  {
    "id": "aeon_unionpay",
    "bank": "AEON",
    "bankShort": "AEON",
    "name": "銀聯信用卡 (Purple)",
    "keywords": [
      "aeon銀聯",
      "aeon unionpay",
      "銀聯"
    ],
    "primaryColor": "#7e22ce",
    "secondaryColor": "#3b0764",
    "accentColor": "#e879f9",
    "textColor": "#ffffff",
    "network": "UP",
    "badge": "AEON"
  },
  {
    "id": "aeon_visa",
    "bank": "AEON",
    "bankShort": "AEON",
    "name": "Visa 信用卡 (Purple)",
    "keywords": [
      "aeon visa",
      "purple visa"
    ],
    "primaryColor": "#9333ea",
    "secondaryColor": "#581c87",
    "accentColor": "#d8b4fe",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "AEON"
  },
  {
    "id": "aeon_mastercard",
    "bank": "AEON",
    "bankShort": "AEON",
    "name": "萬事達信用卡 (Purple)",
    "keywords": [
      "aeon mastercard",
      "purple mastercard"
    ],
    "primaryColor": "#9333ea",
    "secondaryColor": "#581c87",
    "accentColor": "#d8b4fe",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "AEON"
  },
  {
    "id": "aeon_jcb",
    "bank": "AEON",
    "bankShort": "AEON",
    "name": "JCB 信用卡 (Purple)",
    "keywords": [
      "aeon jcb",
      "purple jcb"
    ],
    "primaryColor": "#7e22ce",
    "secondaryColor": "#4c1d95",
    "accentColor": "#f0abfc",
    "textColor": "#ffffff",
    "network": "JCB",
    "badge": "AEON"
  },
  {
    "id": "aeon_spca_cat",
    "bank": "AEON",
    "bankShort": "AEON",
    "name": "愛護動物協會萬事達卡（小貓）",
    "keywords": [
      "愛護動物協會",
      "spca",
      "小貓"
    ],
    "primaryColor": "#64748b",
    "secondaryColor": "#334155",
    "accentColor": "#f472b6",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "AEON"
  },
  {
    "id": "aeon_spca_dog",
    "bank": "AEON",
    "bankShort": "AEON",
    "name": "愛護動物協會萬事達卡（小狗）",
    "keywords": [
      "愛護動物協會",
      "spca",
      "小狗"
    ],
    "primaryColor": "#78350f",
    "secondaryColor": "#451a03",
    "accentColor": "#fdba74",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "AEON"
  },
  {
    "id": "wewa_unionpay",
    "bank": "安信 PrimeCredit",
    "bankShort": "安信",
    "name": "WeWa 銀聯鑽石卡",
    "keywords": [
      "wewa",
      "wewa銀聯"
    ],
    "primaryColor": "#0f766e",
    "secondaryColor": "#115e59",
    "accentColor": "#5eead4",
    "textColor": "#ffffff",
    "network": "UP",
    "badge": "安信"
  },
  {
    "id": "wewa_vs",
    "bank": "安信 PrimeCredit",
    "bankShort": "安信",
    "name": "WeWa Visa Signature 卡",
    "keywords": [
      "wewa",
      "wewa visa signature",
      "wewa vs"
    ],
    "primaryColor": "#18181b",
    "secondaryColor": "#09090b",
    "accentColor": "#4ade80",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "安信"
  },
  {
    "id": "wewa_student",
    "bank": "安信 PrimeCredit",
    "bankShort": "安信",
    "name": "WeWa Visa 白金卡（學生）",
    "keywords": [
      "wewa",
      "wewa白金",
      "wewa學生"
    ],
    "primaryColor": "#18181b",
    "secondaryColor": "#09090b",
    "accentColor": "#4ade80",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "安信"
  },
  {
    "id": "earnmore_up",
    "bank": "安信 PrimeCredit",
    "bankShort": "安信",
    "name": "EarnMORE 銀聯鑽石卡",
    "keywords": [
      "earnmore",
      "earnmore銀聯",
      "earnmore學生",
      "學生"
    ],
    "primaryColor": "#0284c7",
    "secondaryColor": "#0c4a6e",
    "accentColor": "#bae6fd",
    "textColor": "#ffffff",
    "network": "UP",
    "badge": "安信"
  },
  {
    "id": "bea_goal",
    "bank": "東亞銀行",
    "bankShort": "BEA",
    "name": "BEA GOAL 信用卡",
    "keywords": [
      "goal"
    ],
    "primaryColor": "#b91c1c",
    "secondaryColor": "#450a0a",
    "accentColor": "#fbbf24",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "BEA"
  },
  {
    "id": "bea_world_mc",
    "bank": "東亞銀行",
    "bankShort": "BEA",
    "name": "World Mastercard",
    "keywords": [
      "world mastercard"
    ],
    "primaryColor": "#18181b",
    "secondaryColor": "#09090b",
    "accentColor": "#ef4444",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "BEA"
  },
  {
    "id": "bea_unionpay_diamond",
    "bank": "東亞銀行",
    "bankShort": "BEA",
    "name": "銀聯雙幣鑽石信用卡",
    "keywords": [
      "銀聯雙幣",
      "銀聯鑽石"
    ],
    "primaryColor": "#7f1d1d",
    "secondaryColor": "#1e293b",
    "accentColor": "#fda4af",
    "textColor": "#ffffff",
    "network": "UP",
    "badge": "BEA"
  },
  {
    "id": "bea_jcb_plat",
    "bank": "東亞銀行",
    "bankShort": "BEA",
    "name": "JCB 白金卡",
    "keywords": [
      "jcb"
    ],
    "primaryColor": "#991b1b",
    "secondaryColor": "#450a0a",
    "accentColor": "#fca5a5",
    "textColor": "#ffffff",
    "network": "JCB",
    "badge": "BEA"
  },
  {
    "id": "cncbi_motion",
    "bank": "信銀國際",
    "bankShort": "信銀",
    "name": "Motion 信用卡",
    "keywords": [
      "motion"
    ],
    "primaryColor": "#18181b",
    "secondaryColor": "#09090b",
    "accentColor": "#f87171",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "信銀"
  },
  {
    "id": "cncbi_gba",
    "bank": "信銀國際",
    "bankShort": "信銀",
    "name": "大灣區雙幣信用卡",
    "keywords": [
      "大灣區"
    ],
    "primaryColor": "#64748b",
    "secondaryColor": "#334155",
    "accentColor": "#cbd5e1",
    "textColor": "#ffffff",
    "network": "UP",
    "badge": "信銀"
  },
  {
    "id": "cncbi_jd",
    "bank": "信銀國際",
    "bankShort": "信銀",
    "name": "京東 Mastercard 卡",
    "keywords": [
      "京東",
      "jd"
    ],
    "primaryColor": "#b91c1c",
    "secondaryColor": "#450a0a",
    "accentColor": "#fca5a5",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "信銀"
  },
  {
    "id": "cncbi_hka",
    "bank": "信銀國際",
    "bankShort": "信銀",
    "name": "香港航空 Mastercard",
    "keywords": [
      "香港航空",
      "hk airlines"
    ],
    "primaryColor": "#991b1b",
    "secondaryColor": "#450a0a",
    "accentColor": "#fbbf24",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "信銀"
  },
  {
    "id": "dahsing_one",
    "bank": "大新銀行",
    "bankShort": "大新",
    "name": "ONE+ 信用卡",
    "keywords": [
      "one+"
    ],
    "primaryColor": "#1e293b",
    "secondaryColor": "#0f172a",
    "accentColor": "#93c5fd",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "大新"
  },
  {
    "id": "dahsing_myauto",
    "bank": "大新銀行",
    "bankShort": "大新",
    "name": "MyAuto 車主信用卡",
    "keywords": [
      "myauto",
      "車主"
    ],
    "primaryColor": "#0f172a",
    "secondaryColor": "#1e3a8a",
    "accentColor": "#38bdf8",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "大新"
  },
  {
    "id": "dahsing_ana",
    "bank": "大新銀行",
    "bankShort": "大新",
    "name": "ANA World 萬事達卡",
    "keywords": [
      "ana"
    ],
    "primaryColor": "#1d4ed8",
    "secondaryColor": "#1e3a8a",
    "accentColor": "#93c5fd",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "大新"
  },
  {
    "id": "dahsing_ba",
    "bank": "大新銀行",
    "bankShort": "大新",
    "name": "英國航空白金卡",
    "keywords": [
      "英國航空",
      "british airways",
      "ba"
    ],
    "primaryColor": "#475569",
    "secondaryColor": "#1e293b",
    "accentColor": "#e2e8f0",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "大新"
  },
  {
    "id": "dahsing_united",
    "bank": "大新銀行",
    "bankShort": "大新",
    "name": "聯合航空 World 萬事達卡",
    "keywords": [
      "聯合航空",
      "united",
      "mileageplus"
    ],
    "primaryColor": "#0f172a",
    "secondaryColor": "#1e3a8a",
    "accentColor": "#60a5fa",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "大新"
  },
  {
    "id": "amex_explorer",
    "bank": "American Express",
    "bankShort": "AE",
    "name": "Explorer 信用卡",
    "keywords": [
      "explorer"
    ],
    "primaryColor": "#0f172a",
    "secondaryColor": "#134e4a",
    "accentColor": "#cbd5e1",
    "textColor": "#ffffff",
    "network": "AMEX",
    "badge": "AE"
  },
  {
    "id": "amex_blue_cash",
    "bank": "American Express",
    "bankShort": "AE",
    "name": "Blue Cash 信用卡",
    "keywords": [
      "blue cash"
    ],
    "primaryColor": "#1e3a8a",
    "secondaryColor": "#0f172a",
    "accentColor": "#93c5fd",
    "textColor": "#ffffff",
    "network": "AMEX",
    "badge": "AE"
  },
  {
    "id": "amex_platinum_credit",
    "bank": "American Express",
    "bankShort": "AE",
    "name": "白金卡 / 白金信用卡",
    "keywords": [
      "白金信用卡",
      "大頭",
      "白金卡",
      "細頭"
    ],
    "primaryColor": "#64748b",
    "secondaryColor": "#334155",
    "accentColor": "#e2e8f0",
    "textColor": "#ffffff",
    "network": "AMEX",
    "badge": "AE"
  },
  {
    "id": "amex_business_gold",
    "bank": "American Express",
    "bankShort": "AE",
    "name": "商務金卡",
    "keywords": [
      "商務金卡",
      "business gold"
    ],
    "primaryColor": "#b45309",
    "secondaryColor": "#78350f",
    "accentColor": "#fde68a",
    "textColor": "#ffffff",
    "network": "AMEX",
    "badge": "AE"
  },
  {
    "id": "mox_credit",
    "bank": "Mox Bank",
    "bankShort": "Mox",
    "name": "Mox Credit",
    "keywords": [
      "mox credit",
      "cashback"
    ],
    "primaryColor": "#0284c7",
    "secondaryColor": "#0c4a6e",
    "accentColor": "#38bdf8",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "Mox"
  },
  {
    "id": "sim_credit",
    "bank": "sim Credit Card",
    "bankShort": "sim",
    "name": "sim Credit Card",
    "keywords": [
      "sim credit card"
    ],
    "primaryColor": "#eab308",
    "secondaryColor": "#a16207",
    "accentColor": "#fef08a",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "sim"
  },
  {
    "id": "sim_world",
    "bank": "sim Credit Card",
    "bankShort": "sim",
    "name": "sim World Mastercard",
    "keywords": [
      "sim world",
      "world mastercard"
    ],
    "primaryColor": "#4f46e5",
    "secondaryColor": "#312e81",
    "accentColor": "#a5b4fc",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "sim"
  },
  {
    "id": "fubon_incard",
    "bank": "富邦銀行",
    "bankShort": "富邦",
    "name": "iN ShopBack Visa 白金卡",
    "keywords": [
      "in visa",
      "in card",
      "shopback"
    ],
    "primaryColor": "#0369a1",
    "secondaryColor": "#0c4a6e",
    "accentColor": "#7dd3fc",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "富邦"
  },
  {
    "id": "fubon_plat",
    "bank": "富邦銀行",
    "bankShort": "富邦",
    "name": "富邦白金卡",
    "keywords": [
      "白金卡"
    ],
    "primaryColor": "#0369a1",
    "secondaryColor": "#0c4a6e",
    "accentColor": "#bae6fd",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "富邦"
  },
  {
    "id": "fubon_vi",
    "bank": "富邦銀行",
    "bankShort": "富邦",
    "name": "Visa Infinite 卡",
    "keywords": [
      "visa infinite"
    ],
    "primaryColor": "#0f172a",
    "secondaryColor": "#0c4a6e",
    "accentColor": "#7dd3fc",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "富邦"
  },
  {
    "id": "fubon_yata",
    "bank": "富邦銀行",
    "bankShort": "富邦",
    "name": "一田 Visa 白金卡",
    "keywords": [
      "一田",
      "yata"
    ],
    "primaryColor": "#0369a1",
    "secondaryColor": "#1e3a8a",
    "accentColor": "#93c5fd",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "富邦"
  },
  {
    "id": "ccb_eye_plus",
    "bank": "建行亞洲",
    "bankShort": "建行",
    "name": "eye+ Visa Signature 卡",
    "keywords": [
      "eye",
      "eye+"
    ],
    "primaryColor": "#1e40af",
    "secondaryColor": "#1e3a8a",
    "accentColor": "#93c5fd",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "建行"
  },
  {
    "id": "ccb_travo",
    "bank": "建行亞洲",
    "bankShort": "建行",
    "name": "TRAVO Mastercard",
    "keywords": [
      "travo"
    ],
    "primaryColor": "#1d4ed8",
    "secondaryColor": "#172554",
    "accentColor": "#60a5fa",
    "textColor": "#ffffff",
    "network": "MC",
    "badge": "建行"
  },
  {
    "id": "ccb_aia",
    "bank": "建行亞洲",
    "bankShort": "建行",
    "name": "AIA Visa 信用卡",
    "keywords": [
      "aia",
      "友邦"
    ],
    "primaryColor": "#b91c1c",
    "secondaryColor": "#1e3a8a",
    "accentColor": "#fca5a5",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "建行"
  },
  {
    "id": "icbc_horoscope",
    "bank": "工銀亞洲",
    "bankShort": "工銀",
    "name": "宇宙星座 Visa Signature",
    "keywords": [
      "星座",
      "horoscope"
    ],
    "primaryColor": "#18181b",
    "secondaryColor": "#3f0f1f",
    "accentColor": "#fca5a5",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "工銀"
  },
  {
    "id": "bocom_gogoal",
    "bank": "交通銀行",
    "bankShort": "交銀",
    "name": "Go-Goal 白金卡",
    "keywords": [
      "go-goal",
      "gogoal"
    ],
    "primaryColor": "#1d4ed8",
    "secondaryColor": "#0f172a",
    "accentColor": "#93c5fd",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "交銀"
  },
  {
    "id": "airwallex_visa",
    "bank": "Airwallex",
    "bankShort": "AWX",
    "name": "雲匯 Visa 卡",
    "keywords": [
      "雲匯"
    ],
    "primaryColor": "#4338ca",
    "secondaryColor": "#1e1b4b",
    "accentColor": "#a5b4fc",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "AWX"
  },
  {
    "id": "aspire_visa",
    "bank": "Aspire",
    "bankShort": "Aspire",
    "name": "公司 Visa 卡",
    "keywords": [
      "aspire",
      "visa"
    ],
    "primaryColor": "#059669",
    "secondaryColor": "#064e3b",
    "accentColor": "#6ee7b7",
    "textColor": "#ffffff",
    "network": "VISA",
    "badge": "Aspire"
  }
];
