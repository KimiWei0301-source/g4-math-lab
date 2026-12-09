/**
 * 康軒四上社會 U3／U4 繪本場景資產清單
 * 一律經由 Vite `import.meta.env.BASE_URL` 組合路徑，確保 GitHub Pages 子路徑（/g4-math-lab/）零破圖。
 * 其中 4 張專屬插畫位於 public/social/，另 3 張直接唯讀復用既有 public/atlas/ 圖鑑底圖（零重複檔案）。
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
} as const;

export type SocialStorybookAssetKey = keyof typeof SOCIAL_STORYBOOK_ASSETS;
