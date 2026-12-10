/**
 * 康軒四上數學第 6～10 單元與特別館【數學深度思考館】繪本主視覺資產清單
 * 一律經由 Vite `import.meta.env.BASE_URL` 組合路徑，確保 GitHub Pages 子路徑（/g4-math-lab/）零破圖。
 * 6 張 1280×720 無字水彩繪本插畫皆位於 public/math/。
 */
export const MATH_STORYBOOK_ASSETS = {
  /** 第 6 單元《三角形》｜精靈護盾鍛造所 */
  u6TriangleForge: `${import.meta.env.BASE_URL}math/math-u6-triangle-forge.jpg`,
  /** 第 7 單元《小數》｜F1 賽道計時塔 */
  u7F1TimingTower: `${import.meta.env.BASE_URL}math/math-u7-f1-timing-tower.jpg`,
  /** 第 8 單元《整數四則計算》｜棒球隊經理指揮中心 */
  u8BaseballDugout: `${import.meta.env.BASE_URL}math/math-u8-baseball-dugout.jpg`,
  /** 第 9 單元《分數》｜F1 賽車極速維修站 */
  u9F1PitGarage: `${import.meta.env.BASE_URL}math/math-u9-f1-pit-garage.jpg`,
  /** 第 10 單元《統計圖》｜棒球數據情報室 */
  u10BaseballAnalytics: `${import.meta.env.BASE_URL}math/math-u10-baseball-analytics.jpg`,
  /** 特別館《數學深度思考館》｜F1 × 棒球 × 精靈跨單元總決賽 */
  deepThinkingLab: `${import.meta.env.BASE_URL}math/math-deep-thinking-lab.jpg`,
} as const;

export type MathStorybookAssetKey = keyof typeof MATH_STORYBOOK_ASSETS;

export interface MathStorybookMeta {
  readonly key: MathStorybookAssetKey;
  readonly src: string;
  readonly alt: string;
  /** 首頁 3×2 數學卡片寬幅裁切焦點定位 */
  readonly cardObjectPosition: string;
}

export const MATH_STORYBOOK_META: Record<MathStorybookAssetKey, MathStorybookMeta> = {
  u6TriangleForge: {
    key: 'u6TriangleForge',
    src: MATH_STORYBOOK_ASSETS.u6TriangleForge,
    alt: '學徒與藍色精靈狐在木工坊鍛造發光三角形護盾與釘板的水彩繪本插畫',
    cardObjectPosition: 'object-[50%_38%]',
  },
  u7F1TimingTower: {
    key: 'u7F1TimingTower',
    src: MATH_STORYBOOK_ASSETS.u7F1TimingTower,
    alt: '紅藍 F1 賽車高速衝過方格終點線與木造計時塔小計時員手持碼表的水彩繪本插畫',
    cardObjectPosition: 'object-[50%_88%]',
  },
  u8BaseballDugout: {
    key: 'u8BaseballDugout',
    src: MATH_STORYBOOK_ASSETS.u8BaseballDugout,
    alt: '小球隊經理在棒球場休息區清點棒球籃、手套與點心並與隊友互動的水彩繪本插畫',
    cardObjectPosition: 'object-[50%_42%]',
  },
  u9F1PitGarage: {
    key: 'u9F1PitGarage',
    src: MATH_STORYBOOK_ASSETS.u9F1PitGarage,
    alt: '維修站小技師圍繞藍金 F1 賽車整備並檢視透明刻度油桶與量杯的水彩繪本插畫',
    cardObjectPosition: 'object-[50%_58%]',
  },
  u10BaseballAnalytics: {
    key: 'u10BaseballAnalytics',
    src: MATH_STORYBOOK_ASSETS.u10BaseballAnalytics,
    alt: '兩位小球探在球場觀測室堆疊彩色積木長條圖並繪製折線紀錄的水彩繪本插畫',
    cardObjectPosition: 'object-[50%_54%]',
  },
  deepThinkingLab: {
    key: 'deepThinkingLab',
    src: MATH_STORYBOOK_ASSETS.deepThinkingLab,
    alt: '三位小探索家與藍色精靈狐在圓頂實驗室共探 F1 賽道、棒球場與幾何晶體模型的水彩繪本插畫',
    cardObjectPosition: 'object-[50%_56%]',
  },
};

export const MATH_UNIT_STORYBOOK_KEY: Record<string, MathStorybookAssetKey> = {
  'math-4a-unit06': 'u6TriangleForge',
  'math-4a-unit07': 'u7F1TimingTower',
  'math-4a-unit08': 'u8BaseballDugout',
  'math-4a-unit09': 'u9F1PitGarage',
  'math-4a-unit10': 'u10BaseballAnalytics',
  'math-4a-deep-thinking': 'deepThinkingLab',
};
