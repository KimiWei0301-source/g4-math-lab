/**
 * 翰林四上國語「一課一館」繪本主視覺資產清單
 * 一律經由 Vite `import.meta.env.BASE_URL` 組合路徑，確保 GitHub Pages 子路徑（/g4-math-lab/）零破圖。
 * 無字水彩繪本插畫皆位於 public/mandarin/。
 */
export const MANDARIN_STORYBOOK_ASSETS = {
  /** 第 7 課《松鼠先生的麵包》｜麵包樹上的烘焙屋（松鼠先生、貓小姐揉麵與狗先生試吃） */
  l07SquirrelBakery: `${import.meta.env.BASE_URL}mandarin/mandarin-l07-squirrel-bakery.jpg`,
  /** 第 8 課《平凡的大俠》｜雨天騎樓贈紅傘（熱心大姐姐折返遞出紅色折疊傘給躲雨小男孩） */
  l08OrdinaryHero: `${import.meta.env.BASE_URL}mandarin/mandarin-l08-ordinary-hero.jpg`,
  /** 第 9 課《王子折箭》｜王宮折箭團結劇本（國王與王后見證四位王子合力挑戰十枝箭） */
  l09PrinceArrows: `${import.meta.env.BASE_URL}mandarin/mandarin-l09-prince-arrows.jpg`,
  /** 第 10 課《海中的熱帶雨林》｜陽光穿透清澈海水的繽紛珊瑚礁、海龜與熱帶魚生態 */
  l10CoralReef: `${import.meta.env.BASE_URL}mandarin/mandarin-l10-coral-reef.jpg`,
  /** 第 11 課《美食島》｜黃昏星月下漂浮塑膠垃圾島與海鳥、海龜、小燈籠魚、翻車魚水彩插畫 */
  l11FoodIsland: `${import.meta.env.BASE_URL}mandarin/mandarin-l11-food-island.jpg`,
  /** 第 12 課《寧靜的音樂會》｜陽光灑入寧靜深海，微笑章魚指揮珊瑚、海星、魚群、海豚與鯨魚共譜無聲音樂會的水彩插畫 */
  l12QuietConcert: `${import.meta.env.BASE_URL}mandarin/mandarin-l12-quiet-concert.jpg`,
} as const;

export type MandarinStorybookAssetKey = keyof typeof MANDARIN_STORYBOOK_ASSETS;

export interface MandarinStorybookMeta {
  readonly key: MandarinStorybookAssetKey;
  readonly src: string;
  readonly alt: string;
  readonly objectPositionClass: string;
  /** 首頁 3×2 國語寬幅卡片裁切焦點定位 */
  readonly cardObjectPosition: string;
}

export const MANDARIN_STORYBOOK_META: Record<MandarinStorybookAssetKey, MandarinStorybookMeta> = {
  l07SquirrelBakery: {
    key: 'l07SquirrelBakery',
    src: MANDARIN_STORYBOOK_ASSETS.l07SquirrelBakery,
    alt: '麵包樹樹屋烘焙坊裡松鼠先生端出熱騰騰麵包籃、貓小姐擀麵團與狗先生開心試吃的水彩繪本插畫',
    objectPositionClass: 'object-center',
    cardObjectPosition: 'object-[50%_55%]',
  },
  l08OrdinaryHero: {
    key: 'l08OrdinaryHero',
    src: MANDARIN_STORYBOOK_ASSETS.l08OrdinaryHero,
    alt: '傍晚大雨傾盆的騎樓下，撐傘微笑的大姐姐從背包遞出紅色折疊傘給背書包躲雨小男孩的水彩繪本插畫',
    objectPositionClass: 'object-[50%_42%]',
    cardObjectPosition: 'object-[50%_40%]',
  },
  l09PrinceArrows: {
    key: 'l09PrinceArrows',
    src: MANDARIN_STORYBOOK_ASSETS.l09PrinceArrows,
    alt: '古風木造王宮裡國王與王后微笑注視四位王子輪流挑戰折斷十枝箭、前方托盤放著已折斷一枝箭的水彩繪本插畫',
    objectPositionClass: 'object-[50%_45%]',
    cardObjectPosition: 'object-[50%_44%]',
  },
  l10CoralReef: {
    key: 'l10CoralReef',
    src: MANDARIN_STORYBOOK_ASSETS.l10CoralReef,
    alt: '陽光灑進清澈蔚藍海洋，海龜自在悠游於繽紛紅橘黃藍珊瑚礁、小丑魚、蝴蝶魚與海星間的水彩繪本插畫',
    objectPositionClass: 'object-[50%_54%]',
    cardObjectPosition: 'object-[50%_54%]',
  },
  l11FoodIsland: {
    key: 'l11FoodIsland',
    src: MANDARIN_STORYBOOK_ASSETS.l11FoodIsland,
    alt: '黃昏星月映照的海面上漂浮著紅白塑膠袋、白色湯匙、寶特瓶與廢棄漁網，海鳥俯衝而下，海面下的海龜、發光小燈籠魚與翻車魚好奇靠近的水彩繪本插畫',
    objectPositionClass: 'object-[50%_54%]',
    cardObjectPosition: 'object-[50%_55%]',
  },
  l12QuietConcert: {
    key: 'l12QuietConcert',
    src: MANDARIN_STORYBOOK_ASSETS.l12QuietConcert,
    alt: '光束穿透寧靜深海，微笑的小章魚與珊瑚、海星、魚群、螃蟹在海底舞台共舞，上方海豚與鯨魚自在悠游的水彩繪本插畫',
    objectPositionClass: 'object-[50%_56%]',
    cardObjectPosition: 'object-[50%_60%]',
  },
};

export const MANDARIN_UNIT_STORYBOOK_KEY: Record<string, MandarinStorybookAssetKey> = {
  'mandarin-4a-l07': 'l07SquirrelBakery',
  'mandarin-4a-l08': 'l08OrdinaryHero',
  'mandarin-4a-l09': 'l09PrinceArrows',
  'mandarin-4a-l10': 'l10CoralReef',
  'mandarin-4a-l11': 'l11FoodIsland',
  'mandarin-4a-l12': 'l12QuietConcert',
};
