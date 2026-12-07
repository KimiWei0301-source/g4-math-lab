import type { MisconceptionMeta } from '../../../types/unit';

export const ENGLISH_UNIT03_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '魔法靜音 e 拼讀工坊（Phonics: i vs i_e）',
    misconception:
      '孩子容易把字尾的靜音 e 也唸出聲音，或忽略 e 的存在，把 kite 唸成 kit、把 pine 唸成 pin。',
    parentPrompt: (
      <span>
        可以和孩子玩「魔法變身」小遊戲：「<strong>先唸短促的 kit，現在在後面悄悄加上不發音的魔法 e 變成 kite，中間的 i 聲音怎麼變了？</strong>」
      </span>
    ),
    parentPromptPlain:
      '可以和孩子玩「魔法變身」小遊戲：先唸短促的 kit，現在在後面悄悄加上不發音的魔法 e 變成 kite，中間的 i 聲音怎麼變了？',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '失物招領分類台（文具單字與 a / an）',
    misconception:
      '容易把所有文具一律配上 a（寫成「a eraser」），或把 pen 與 pencil、marker 與 ruler 的字尾音節搞混。',
    parentPrompt: (
      <span>
        整理鉛筆盒時可以順口問：「<strong>這裡面哪一樣文具前面要說 an，不能說 a？</strong>（an eraser）唸唸看哪一種比較順口！」
      </span>
    ),
    parentPromptPlain:
      '整理鉛筆盒時可以順口問：這裡面哪一樣文具前面要說 an，不能說 a？（an eraser）唸唸看哪一種比較順口！',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '近 this 遠 that 距離雷達（Is this / that your ...?）',
    misconception:
      '常只看文具名稱卻忽略距離遠近，指著遠處桌子仍習慣說 this，或把疑問句語序排成直述句「This is your pen?」。',
    parentPrompt: (
      <span>
        在家可以一近一遠演練：「<strong>把尺拿在手上要問 Is this your ruler?；放到餐桌那頭再指過去，哪一個字要換掉？</strong>」
      </span>
    ),
    parentPromptPlain:
      '在家可以一近一遠演練：把尺拿在手上要問 Is this your ruler?；放到餐桌那頭再指過去，哪一個字要換掉？',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '誠實偵探對話台（Yes, it is. / No, it\'s not.）',
    misconception:
      '看到否定可以縮寫成「No, it\'s not.」，就誤以為肯定也能寫成「Yes, it\'s.」，這是國小中年級最常見的英文簡答迷思！',
    parentPrompt: (
      <span>
        陪讀時可以用口訣提醒：「<strong>No 後面還有 not 撐住，所以能寫 it\'s not；Yes, it is. 後面沒字了，it is 站句尾不能縮寫喔！</strong>」
      </span>
    ),
    parentPromptPlain:
      '陪讀時可以用口訣提醒：No 後面還有 not 撐住，所以能寫 it\'s not；Yes, it is. 後面沒字了，it is 站句尾不能縮寫喔！',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '英語偵探總監邏輯挑戰室（跨概念推理歸還）',
    misconception:
      '閱讀多句英文短線索時，常只看到顏色符合就急著下結論，忽略「not」否定詞或文具種類不同，以及「誠實歸還」的品格情境。',
    parentPrompt: (
      <span>
        可以請孩子一邊唸英文線索一邊用手指排除：「<strong>這句裡有 not，代表哪幾張卡片可以先排掉？</strong>如果在學校撿到不是自己的漂亮鉛筆，我們會怎麼說？」
      </span>
    ),
    parentPromptPlain:
      '可以請孩子一邊唸英文線索一邊用手指排除：這句裡有 not，代表哪幾張卡片可以先排掉？如果在學校撿到不是自己的漂亮鉛筆，我們會怎麼說？',
  },
];
