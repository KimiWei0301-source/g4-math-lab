/**
 * 翰林四上國語「一課一館」繪本主視覺資產清單
 * 一律經由 Vite `import.meta.env.BASE_URL` 組合路徑，確保 GitHub Pages 子路徑（/g4-math-lab/）零破圖。
 * 無字水彩繪本插畫位於 public/mandarin/。
 */
export const MANDARIN_STORYBOOK_ASSETS = {
  /** 第 7 課《松鼠先生的麵包》｜麵包樹上的烘焙屋（松鼠先生、貓小姐揉麵與狗先生試吃） */
  l07SquirrelBakery: `${import.meta.env.BASE_URL}mandarin/mandarin-l07-squirrel-bakery.jpg`,
} as const;

export type MandarinStorybookAssetKey = keyof typeof MANDARIN_STORYBOOK_ASSETS;

export interface MandarinStorybookMeta {
  readonly key: MandarinStorybookAssetKey;
  readonly src: string;
  readonly alt: string;
}

export const MANDARIN_STORYBOOK_META: Record<MandarinStorybookAssetKey, MandarinStorybookMeta> = {
  l07SquirrelBakery: {
    key: 'l07SquirrelBakery',
    src: MANDARIN_STORYBOOK_ASSETS.l07SquirrelBakery,
    alt: '麵包樹樹屋烘焙坊裡松鼠先生端出熱騰騰麵包籃、貓小姐擀麵團與狗先生開心試吃的水彩繪本插畫',
  },
};
