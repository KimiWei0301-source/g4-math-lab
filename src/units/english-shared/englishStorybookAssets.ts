/**
 * 康軒四上（U3／U4）與四下（U1／U2）英語繪本場景資產清單
 * 一律經由 Vite `import.meta.env.BASE_URL` 組合路徑，確保 GitHub Pages 子路徑（/g4-math-lab/）零破圖。
 * 其中 5 張專屬無字插畫扁平位於 public/english/（四上 3 張＋四下 2 張，零子目錄與 __MACOSX/），
 * 另 2 張直接唯讀復用既有 public/atlas/ 圖鑑底圖（零重複檔案）。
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
  /** 四下 Unit 1《小小偵探屋探案》｜剖面偵探屋六大居家空間無字繪本 */
  g4s2U1RoomsDetectiveHouse: `${import.meta.env.BASE_URL}english/english-4b-u01-rooms-detective-house.jpg`,
  /** 四下 Unit 2《熱血球社視訊特訓》｜木質體育館與中庭球社動作無字繪本 */
  g4s2U2ActionsSportsClub: `${import.meta.env.BASE_URL}english/english-4b-u02-actions-sports-club.jpg`,
} as const;

export type EnglishStorybookAssetKey = keyof typeof ENGLISH_STORYBOOK_ASSETS;

export type EnglishG4s2StorybookAssetKey =
  | 'g4s2U1RoomsDetectiveHouse'
  | 'g4s2U2ActionsSportsClub';

export interface EnglishStorybookMeta {
  readonly key: EnglishG4s2StorybookAssetKey;
  readonly src: string;
  readonly alt: string;
  /** 首頁雙欄大卡裁切焦點定位 */
  readonly cardObjectPosition: string;
  /** 單元大廳 16∶9 橫幅焦點定位 */
  readonly objectPositionClass: string;
}

export const ENGLISH_G4S2_STORYBOOK_META: Record<
  EnglishG4s2StorybookAssetKey,
  EnglishStorybookMeta
> = {
  g4s2U1RoomsDetectiveHouse: {
    key: 'g4s2U1RoomsDetectiveHouse',
    src: ENGLISH_STORYBOOK_ASSETS.g4s2U1RoomsDetectiveHouse,
    alt: '小小偵探屋剖面無字繪本：戴偵探帽拿放大鏡的小朋友與星狐站在庭院前，屋內清晰呈現臥室、浴室、客廳、餐廳、廚房與院子六大居家空間',
    cardObjectPosition: 'object-center',
    objectPositionClass: 'object-center',
  },
  g4s2U2ActionsSportsClub: {
    key: 'g4s2U2ActionsSportsClub',
    src: ENGLISH_STORYBOOK_ASSETS.g4s2U2ActionsSportsClub,
    alt: '熱血球社木質體育館無字繪本：隊員們在籃框與陽光中庭旁各自記錄寫字、閱讀書本、抱排球奔跑與吃點心，星狐開心陪伴在旁',
    cardObjectPosition: 'object-center',
    objectPositionClass: 'object-center',
  },
};

export const ENGLISH_G4S2_UNIT_STORYBOOK_KEY: Record<string, EnglishG4s2StorybookAssetKey> = {
  g4s2_english_u1: 'g4s2U1RoomsDetectiveHouse',
  g4s2_english_u2: 'g4s2U2ActionsSportsClub',
};

/** 依四下英語單元 ID 查找對應繪本主視覺設定（供 HomePage 與英語單元大廳共用，零硬寫路徑） */
export function getEnglishStorybookAssetByUnitId(
  unitId: string
): EnglishStorybookMeta | undefined {
  const key = ENGLISH_G4S2_UNIT_STORYBOOK_KEY[unitId];
  return key ? ENGLISH_G4S2_STORYBOOK_META[key] : undefined;
}
