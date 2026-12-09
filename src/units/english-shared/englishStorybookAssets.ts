/**
 * 康軒四上英語《Wonder World 3》U3／U4 繪本場景資產清單
 * 一律經由 Vite `import.meta.env.BASE_URL` 組合路徑，確保 GitHub Pages 子路徑（/g4-math-lab/）零破圖。
 * 其中 3 張專屬無字插畫位於 public/english/，另 2 張直接唯讀復用既有 public/atlas/ 圖鑑底圖（零重複檔案）。
 */
export const ENGLISH_STORYBOOK_ASSETS = {
  /** 走廊誠實歸還藍色筆袋與鉛筆，前台木桌擺放五種文具（無字繪本） */
  u3HonestReturn: `${import.meta.env.BASE_URL}english/english-u3-honest-return.jpg`,
  /** 魔法 e 雙岸金色木橋：左岸短母音（pig / box / top）、右岸長母音（bike / kite / home / rose）（無字繪本） */
  u3MagicEForest: `${import.meta.env.BASE_URL}english/english-u3-magic-e-forest.jpg`,
  /** 直接復用圖鑑底圖：教室近處 this 與遠處 that 失物招領場景 */
  u3LostFound: `${import.meta.env.BASE_URL}atlas/english-u3-lost-found.jpg`,
  /** 直接復用圖鑑底圖：教室置物箱內、桌面上、椅子下立體尋寶地圖 */
  u4ClassroomMap: `${import.meta.env.BASE_URL}atlas/english-u4-classroom-map.jpg`,
  /** 教室地震防災演練無字繪本（冷靜護頭穩住桌腳與老師引導） */
  u4EarthquakeDrill: `${import.meta.env.BASE_URL}english/english-u4-earthquake-drill.jpg`,
} as const;

export type EnglishStorybookAssetKey = keyof typeof ENGLISH_STORYBOOK_ASSETS;
