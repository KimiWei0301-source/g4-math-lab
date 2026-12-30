/**
 * 南一四下自然期中範圍（U1《生活中有趣的力》＋ U2《昆蟲家族》）繪本主視覺資產清單
 * 一律經由 Vite `import.meta.env.BASE_URL` 動態拼接路徑，確保 GitHub Pages 子路徑（/g4-math-lab/）零破圖。
 * 2 張 1280×720 無字台灣水彩繪本插畫皆扁平置於 public/science/（零子目錄、零 __MACOSX/）。
 */
export const SCIENCE_STORYBOOK_ASSETS = {
  /** 四下 第 1 單元《生活中有趣的力》｜星際機甲整備塢 × 海研號深海浮力艙 */
  g4s2U1ForcesMechaSub: `${import.meta.env.BASE_URL}science/science-4b-u01-forces-mecha-sub.jpg`,
  /** 四下 第 2 單元《昆蟲家族》｜恐龍化石生態營 × 台灣淺山昆蟲探險 */
  g4s2U2InsectsDinoCamp: `${import.meta.env.BASE_URL}science/science-4b-u02-insects-dino-camp.jpg`,
} as const;

export type ScienceStorybookAssetKey = keyof typeof SCIENCE_STORYBOOK_ASSETS;

export interface ScienceStorybookMeta {
  readonly key: ScienceStorybookAssetKey;
  readonly src: string;
  readonly alt: string;
  /** 首頁雙欄大卡裁切焦點定位 */
  readonly cardObjectPosition: string;
  /** 單元大廳 16∶9 橫幅焦點定位 */
  readonly objectPositionClass: string;
}

export const SCIENCE_STORYBOOK_META: Record<ScienceStorybookAssetKey, ScienceStorybookMeta> = {
  g4s2U1ForcesMechaSub: {
    key: 'g4s2U1ForcesMechaSub',
    src: SCIENCE_STORYBOOK_ASSETS.g4s2U1ForcesMechaSub,
    alt: '星際機甲整備塢與海研號浮力艙：小朋友與星狐操作機械手臂測試彈簧拉力，一旁透明水槽浮著黃色迷你深海潛艇與小船',
    cardObjectPosition: 'object-center',
    objectPositionClass: 'object-center',
  },
  g4s2U2InsectsDinoCamp: {
    key: 'g4s2U2InsectsDinoCamp',
    src: SCIENCE_STORYBOOK_ASSETS.g4s2U2InsectsDinoCamp,
    alt: '恐龍化石生態營與台灣淺山林地：小朋友與星狐拿著放大鏡觀察鳳蝶、獨角仙、綠螳螂、毛毛蟲與懸掛的翠綠蛹',
    cardObjectPosition: 'object-center',
    objectPositionClass: 'object-center',
  },
};

export const SCIENCE_UNIT_STORYBOOK_KEY: Record<string, ScienceStorybookAssetKey> = {
  g4s2_science_u1: 'g4s2U1ForcesMechaSub',
  g4s2_science_u2: 'g4s2U2InsectsDinoCamp',
};

/** 依自然單元 ID 查找對應繪本主視覺設定（供 HomePage 與自然單元大廳共用，零硬寫路徑） */
export function getScienceStorybookAssetByUnitId(
  unitId: string
): ScienceStorybookMeta | undefined {
  const key = SCIENCE_UNIT_STORYBOOK_KEY[unitId];
  return key ? SCIENCE_STORYBOOK_META[key] : undefined;
}
