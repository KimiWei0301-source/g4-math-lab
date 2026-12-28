/**
 * 康軒四上（U6～U10＋深度思考館）與康軒四下（U1～U5）數學繪本主視覺資產清單
 * 一律經由 Vite `import.meta.env.BASE_URL` 組合路徑，確保 GitHub Pages 子路徑（/g4-math-lab/）零破圖。
 * 11 張 1280×720 無字水彩繪本插畫皆扁平位於 public/math/。
 */
export const MATH_STORYBOOK_ASSETS = {
  /** 四上 第 6 單元《三角形》｜精靈護盾鍛造所 */
  u6TriangleForge: `${import.meta.env.BASE_URL}math/math-u6-triangle-forge.jpg`,
  /** 四上 第 7 單元《小數》｜F1 賽道計時塔 */
  u7F1TimingTower: `${import.meta.env.BASE_URL}math/math-u7-f1-timing-tower.jpg`,
  /** 四上 第 8 單元《整數四則計算》｜棒球隊經理指揮中心 */
  u8BaseballDugout: `${import.meta.env.BASE_URL}math/math-u8-baseball-dugout.jpg`,
  /** 四上 第 9 單元《分數》｜F1 賽車極速維修站 */
  u9F1PitGarage: `${import.meta.env.BASE_URL}math/math-u9-f1-pit-garage.jpg`,
  /** 四上 第 10 單元《統計圖》｜棒球數據情報室 */
  u10BaseballAnalytics: `${import.meta.env.BASE_URL}math/math-u10-baseball-analytics.jpg`,
  /** 四上 特別館《數學深度思考館》｜F1 × 棒球 × 精靈跨單元總決賽 */
  deepThinkingLab: `${import.meta.env.BASE_URL}math/math-deep-thinking-lab.jpg`,
  /** 四下 第 1 單元《多位數的乘與除》｜陽光果園裝箱場 */
  g4s2U1MultiDigit: `${import.meta.env.BASE_URL}math/math-4b-u01-multi-digit.jpg`,
  /** 四下 第 2 單元《四邊形》｜花窗幾何風箏工坊 */
  g4s2U2Quadrilaterals: `${import.meta.env.BASE_URL}math/math-4b-u02-quadrilaterals.jpg`,
  /** 四下 第 3 單元《概數》｜暖燈禮盒烘焙舖 */
  g4s2U3Rounding: `${import.meta.env.BASE_URL}math/math-4b-u03-rounding.jpg`,
  /** 四下 第 4 單元《數量規律》｜燈籠木棧道積木火車 */
  g4s2U4Patterns: `${import.meta.env.BASE_URL}math/math-4b-u04-patterns.jpg`,
  /** 四下 第 5 單元《小數乘法》｜鐵窗花廚房果昔桌 */
  g4s2U5DecimalMul: `${import.meta.env.BASE_URL}math/math-4b-u05-decimal-mul.jpg`,
} as const;

export type MathStorybookAssetKey = keyof typeof MATH_STORYBOOK_ASSETS;

export interface MathStorybookMeta {
  readonly key: MathStorybookAssetKey;
  readonly src: string;
  readonly alt: string;
  /** 首頁 3×2 數學卡片寬幅裁切焦點定位 */
  readonly cardObjectPosition: string;
  /** 單元大廳 16∶9 橫幅焦點定位（選填，預設居中） */
  readonly objectPositionClass?: string;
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
  g4s2U1MultiDigit: {
    key: 'g4s2U1MultiDigit',
    src: MATH_STORYBOOK_ASSETS.g4s2U1MultiDigit,
    alt: '陽光果園裝箱場：小朋友與星狐將鳳梨與橘子整齊分箱排隊裝上藍色小發財車的水彩繪本插畫',
    cardObjectPosition: 'object-[50%_60%]',
    objectPositionClass: 'object-center',
  },
  g4s2U2Quadrilaterals: {
    key: 'g4s2U2Quadrilaterals',
    src: MATH_STORYBOOK_ASSETS.g4s2U2Quadrilaterals,
    alt: '花窗幾何風箏工坊：小朋友與星狐在陽光老宅工坊拼排梯形、平行四邊形、菱形與長方形彩色木片和風箏的水彩繪本插畫',
    cardObjectPosition: 'object-[50%_54%]',
    objectPositionClass: 'object-center',
  },
  g4s2U3Rounding: {
    key: 'g4s2U3Rounding',
    src: MATH_STORYBOOK_ASSETS.g4s2U3Rounding,
    alt: '暖燈禮盒烘焙舖：小朋友與星狐在溫暖燈籠烘焙舖前整理禮盒與金幣堆、學習概數估算的水彩繪本插畫',
    cardObjectPosition: 'object-[50%_46%]',
    objectPositionClass: 'object-center',
  },
  g4s2U4Patterns: {
    key: 'g4s2U4Patterns',
    src: MATH_STORYBOOK_ASSETS.g4s2U4Patterns,
    alt: '燈籠木棧道積木火車：小朋友與星狐沿著花磚步道觀察彩色燈籠串與重複排列的木頭積木小火車的水彩繪本插畫',
    cardObjectPosition: 'object-[50%_66%]',
    objectPositionClass: 'object-center',
  },
  g4s2U5DecimalMul: {
    key: 'g4s2U5DecimalMul',
    src: MATH_STORYBOOK_ASSETS.g4s2U5DecimalMul,
    alt: '鐵窗花廚房果昔桌：小朋友與星狐在陽光廚房將芒果汁倒入等量玻璃壺、量取等長緞帶與排列小果塔的水彩繪本插畫',
    cardObjectPosition: 'object-[50%_44%]',
    objectPositionClass: 'object-center',
  },
};

export const MATH_UNIT_STORYBOOK_KEY: Record<string, MathStorybookAssetKey> = {
  'math-4a-unit06': 'u6TriangleForge',
  'math-4a-unit07': 'u7F1TimingTower',
  'math-4a-unit08': 'u8BaseballDugout',
  'math-4a-unit09': 'u9F1PitGarage',
  'math-4a-unit10': 'u10BaseballAnalytics',
  'math-4a-deep-thinking': 'deepThinkingLab',
  g4s2_math_u1: 'g4s2U1MultiDigit',
  g4s2_math_u2: 'g4s2U2Quadrilaterals',
  g4s2_math_u3: 'g4s2U3Rounding',
  g4s2_math_u4: 'g4s2U4Patterns',
  g4s2_math_u5: 'g4s2U5DecimalMul',
};

/** 依數學單元 ID 查找對應繪本主視覺設定（供 HomePage 與各數學單元大廳共用，零硬寫路徑） */
export function getMathStorybookAssetByUnitId(unitId: string): MathStorybookMeta | undefined {
  const key = MATH_UNIT_STORYBOOK_KEY[unitId];
  return key ? MATH_STORYBOOK_META[key] : undefined;
}
