/**
 * 康軒四上（U3／U4）與四下（U1／U2）社會繪本場景資產清單
 * 一律經由 Vite `import.meta.env.BASE_URL` 組合路徑，確保 GitHub Pages 子路徑（/g4-math-lab/）零破圖。
 * 其中 6 張專屬插畫扁平位於 public/social/（四上 4 張＋四下 2 張，零子目錄與 __MACOSX/），
 * 另 3 張直接唯讀復用既有 public/atlas/ 圖鑑底圖（零重複檔案）。
 */
export const SOCIAL_STORYBOOK_ASSETS = {
  /** 廟口環保敬神（雙手合十、鮮花與以米代金、大榕樹下鄰里聚會） */
  u3FaithTemple: `${import.meta.env.BASE_URL}social/social-u3-faith-temple.jpg`,
  /** 老街活化與共生市集（紅磚巴洛克立面、竹編／陶藝／茶行工坊、徒步石板老街與親子單車） */
  u3OldStreetRevival: `${import.meta.env.BASE_URL}social/social-u3-oldstreet-revival.jpg`,
  /** 直接復用圖鑑底圖：老街街屋剖面與廟埕廣場 */
  u3OldStreetCrossSection: `${import.meta.env.BASE_URL}atlas/social-u3-oldstreet.jpg`,
  /** 古今作息 24 小時對比全景（左：梯田水牛三合院；右：學校、圖書館、捷運、超商與夜間診所） */
  u4PastPresentClock: `${import.meta.env.BASE_URL}social/social-u4-past-present-clock.jpg`,
  /** 多元文化與新住民／原住民／感恩節日大聚會 */
  u4MulticulturalFestivals: `${import.meta.env.BASE_URL}social/social-u4-multicultural-festivals.jpg`,
  /** 直接復用圖鑑底圖：家鄉四季節慶時鐘輪 */
  u4SeasonalWheel: `${import.meta.env.BASE_URL}atlas/social-u4-seasonal-wheel.jpg`,
  /** 直接復用圖鑑底圖：直立朝正北台灣原住民族祭典地圖 */
  u4IndigenousMap: `${import.meta.env.BASE_URL}atlas/social-u4-indigenous-map.jpg`,
  /** 四下 第 1 單元《家鄉的產業》｜顆粒積木產業城市 × 迷你合金車物流城 */
  g4s2U1IndustriesBrickCity: `${import.meta.env.BASE_URL}social/social-4b-u01-industries-brick-city.jpg`,
  /** 四下 第 2 單元《家鄉的人口》｜環島鐵道調度站 × 迷你城鄉交通網 */
  g4s2U2PopulationRailDispatch: `${import.meta.env.BASE_URL}social/social-4b-u02-population-rail-dispatch.jpg`,
} as const;

export type SocialStorybookAssetKey = keyof typeof SOCIAL_STORYBOOK_ASSETS;

export type SocialG4s2StorybookAssetKey =
  | 'g4s2U1IndustriesBrickCity'
  | 'g4s2U2PopulationRailDispatch';

export interface SocialStorybookMeta {
  readonly key: SocialG4s2StorybookAssetKey;
  readonly src: string;
  readonly alt: string;
  /** 首頁雙欄大卡裁切焦點定位 */
  readonly cardObjectPosition: string;
  /** 單元大廳 16∶9 橫幅焦點定位 */
  readonly objectPositionClass: string;
}

export const SOCIAL_G4S2_STORYBOOK_META: Record<SocialG4s2StorybookAssetKey, SocialStorybookMeta> = {
  g4s2U1IndustriesBrickCity: {
    key: 'g4s2U1IndustriesBrickCity',
    src: SOCIAL_STORYBOOK_ASSETS.g4s2U1IndustriesBrickCity,
    alt: '顆粒積木產業城市與迷你合金車物流城：小朋友與星狐在桌上拼搭梯田魚塭、現代工廠輸送帶與商店街小貨車',
    cardObjectPosition: 'object-center',
    objectPositionClass: 'object-center',
  },
  g4s2U2PopulationRailDispatch: {
    key: 'g4s2U2PopulationRailDispatch',
    src: SOCIAL_STORYBOOK_ASSETS.g4s2U2PopulationRailDispatch,
    alt: '環島鐵道調度站與城鄉遠眺：戴著站長帽的小朋友與星狐看著紅白火車從山坡農舍開往熱鬧的平原城市與公園',
    cardObjectPosition: 'object-center',
    objectPositionClass: 'object-center',
  },
};

export const SOCIAL_G4S2_UNIT_STORYBOOK_KEY: Record<string, SocialG4s2StorybookAssetKey> = {
  g4s2_social_u1: 'g4s2U1IndustriesBrickCity',
  g4s2_social_u2: 'g4s2U2PopulationRailDispatch',
};

/** 依四下社會單元 ID 查找對應繪本主視覺設定（供 HomePage 與社會單元大廳共用，零硬寫路徑） */
export function getSocialStorybookAssetByUnitId(
  unitId: string
): SocialStorybookMeta | undefined {
  const key = SOCIAL_G4S2_UNIT_STORYBOOK_KEY[unitId];
  return key ? SOCIAL_G4S2_STORYBOOK_META[key] : undefined;
}
