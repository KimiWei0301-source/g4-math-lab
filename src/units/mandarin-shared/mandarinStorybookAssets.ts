/**
 * 翰林四年級國語（四上 L7–L12 ＋ 四下 L1–L6）「一課一館」繪本主視覺資產清單
 * 一律經由 Vite `import.meta.env.BASE_URL` 組合路徑，確保 GitHub Pages 子路徑（/g4-math-lab/）零破圖。
 * 無字水彩繪本插畫皆扁平位於 public/mandarin/（共 12 張 JPG）。
 */
export const MANDARIN_STORYBOOK_ASSETS = {
  /** 四下第 1 課《稻間鴨》｜翠綠梯田稻間白鴨與小黃鴨穿梭巡田水彩繪本插畫 */
  l01RiceDucks: `${import.meta.env.BASE_URL}mandarin/mandarin-4b-l01-rice-ducks.jpg`,
  /** 四下第 2 課《綠色魔法學校》｜船首造型綠建築、屋頂太陽能板、通風塔與清風穿梭水彩繪本插畫 */
  l02GreenMagicSchool: `${import.meta.env.BASE_URL}mandarin/mandarin-4b-l02-green-magic-school.jpg`,
  /** 四下第 3 課《石虎兄妹》｜暮色淺山林間相依的台灣石虎兄妹與點點螢火蟲水彩繪本插畫 */
  l03LeopardCats: `${import.meta.env.BASE_URL}mandarin/mandarin-4b-l03-leopard-cats.jpg`,
  /** 四下第 4 課《阿里棒棒》｜蘭嶼晨曦海灣達悟族拼板舟與躍出海面的飛魚群水彩繪本插畫 */
  l04FlyingFish: `${import.meta.env.BASE_URL}mandarin/mandarin-4b-l04-flying-fish.jpg`,
  /** 四下第 5 課《快樂兒童日》｜春日草地飄揚的彩色鯉魚旗、風箏與戴紙頭盔歡笑的多元文化孩童水彩繪本插畫 */
  l05ChildrensDay: `${import.meta.env.BASE_URL}mandarin/mandarin-4b-l05-childrens-day.jpg`,
  /** 四下第 6 課《阿公的祕密》｜滿山雪白油桐花環繞的木涼亭內，阿公帶全家一起磨製客家擂茶水彩繪本插畫 */
  l06GrandpaSecret: `${import.meta.env.BASE_URL}mandarin/mandarin-4b-l06-grandpa-secret.jpg`,
  /** 四上第 7 課《松鼠先生的麵包》｜麵包樹上的烘焙屋（松鼠先生、貓小姐揉麵與狗先生試吃） */
  l07SquirrelBakery: `${import.meta.env.BASE_URL}mandarin/mandarin-l07-squirrel-bakery.jpg`,
  /** 四上第 8 課《平凡的大俠》｜雨天騎樓贈紅傘（熱心大姐姐折返遞出紅色折疊傘給躲雨小男孩） */
  l08OrdinaryHero: `${import.meta.env.BASE_URL}mandarin/mandarin-l08-ordinary-hero.jpg`,
  /** 四上第 9 課《王子折箭》｜王宮折箭團結劇本（國王與王后見證四位王子合力挑戰十枝箭） */
  l09PrinceArrows: `${import.meta.env.BASE_URL}mandarin/mandarin-l09-prince-arrows.jpg`,
  /** 四上第 10 課《海中的熱帶雨林》｜陽光穿透清澈海水的繽紛珊瑚礁、海龜與熱帶魚生態 */
  l10CoralReef: `${import.meta.env.BASE_URL}mandarin/mandarin-l10-coral-reef.jpg`,
  /** 四上第 11 課《美食島》｜黃昏星月下漂浮塑膠垃圾島與海鳥、海龜、小燈籠魚、翻車魚水彩插畫 */
  l11FoodIsland: `${import.meta.env.BASE_URL}mandarin/mandarin-l11-food-island.jpg`,
  /** 四上第 12 課《寧靜的音樂會》｜陽光灑入寧靜深海，微笑章魚指揮珊瑚、海星、魚群、海豚與鯨魚共譜無聲音樂會的水彩插畫 */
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
  l01RiceDucks: {
    key: 'l01RiceDucks',
    src: MANDARIN_STORYBOOK_ASSETS.l01RiceDucks,
    alt: '翠綠梯田稻苗間白鴨與小黃鴨排隊穿梭巡田、遠方山巒與紅磚三合院相伴的水彩繪本插畫',
    objectPositionClass: 'object-[50%_62%]',
    cardObjectPosition: 'object-[50%_65%]',
  },
  l02GreenMagicSchool: {
    key: 'l02GreenMagicSchool',
    src: MANDARIN_STORYBOOK_ASSETS.l02GreenMagicSchool,
    alt: '綠樹成蔭中的船首造型綠建築，屋頂設有太陽能板、空中花園與造型通風塔，清涼氣流穿梭百葉窗的水彩繪本插畫',
    objectPositionClass: 'object-[50%_46%]',
    cardObjectPosition: 'object-[50%_48%]',
  },
  l03LeopardCats: {
    key: 'l03LeopardCats',
    src: MANDARIN_STORYBOOK_ASSETS.l03LeopardCats,
    alt: '暮色金光灑落淺山林地，一對眼間有白紋、耳後帶白斑的台灣石虎兄妹相依望向山谷與螢火蟲的水彩繪本插畫',
    objectPositionClass: 'object-[46%_46%]',
    cardObjectPosition: 'object-[46%_48%]',
  },
  l04FlyingFish: {
    key: 'l04FlyingFish',
    src: MANDARIN_STORYBOOK_ASSETS.l04FlyingFish,
    alt: '蘭嶼晨曦海灣旁達悟族人乘著紅白黑雕紋拼板舟熱情揮手，成群銀白飛魚展翅躍過海浪的水彩繪本插畫',
    objectPositionClass: 'object-[50%_54%]',
    cardObjectPosition: 'object-[50%_56%]',
  },
  l05ChildrensDay: {
    key: 'l05ChildrensDay',
    src: MANDARIN_STORYBOOK_ASSETS.l05ChildrensDay,
    alt: '藍天櫻花草地上高掛飄揚的紅藍黃綠鯉魚旗與風箏，來自多元文化背景的孩童戴紙頭盔玩風車與摺紙的水彩繪本插畫',
    objectPositionClass: 'object-[50%_54%]',
    cardObjectPosition: 'object-[50%_50%]',
  },
  l06GrandpaSecret: {
    key: 'l06GrandpaSecret',
    src: MANDARIN_STORYBOOK_ASSETS.l06GrandpaSecret,
    alt: '滿山雪白油桐花紛飛的山徑木涼亭內，阿公笑著帶阿嬤、爸媽與小孫子一起用擂缽磨製客家擂茶的水彩繪本插畫',
    objectPositionClass: 'object-[50%_56%]',
    cardObjectPosition: 'object-[50%_60%]',
  },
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
  'mandarin-4b-l01': 'l01RiceDucks',
  'mandarin-4b-l02': 'l02GreenMagicSchool',
  'mandarin-4b-l03': 'l03LeopardCats',
  'mandarin-4b-l04': 'l04FlyingFish',
  'mandarin-4b-l05': 'l05ChildrensDay',
  'mandarin-4b-l06': 'l06GrandpaSecret',
  'mandarin-4a-l07': 'l07SquirrelBakery',
  'mandarin-4a-l08': 'l08OrdinaryHero',
  'mandarin-4a-l09': 'l09PrinceArrows',
  'mandarin-4a-l10': 'l10CoralReef',
  'mandarin-4a-l11': 'l11FoodIsland',
  'mandarin-4a-l12': 'l12QuietConcert',
};
