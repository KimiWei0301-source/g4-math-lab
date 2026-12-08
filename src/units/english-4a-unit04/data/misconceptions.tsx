import type { MisconceptionMeta } from '../../../types/unit';

export const ENGLISH_UNIT04_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '魔法靜音 o_e 拼讀工坊（Phonics: o vs o_e）',
    misconception:
      '容易忽略字尾不發音的 e，把 note 唸成 not、把 hope 唸成 hop，或以為每個有 o 的字都是短母音 o。',
    parentPrompt: (
      <span>
        可以和孩子對比唸唸看：「<strong>not 是短促的「不要」，加上靜音魔法 e 變成 note，嘴巴形狀怎麼變成圓圓的字母 O 音？</strong>」
      </span>
    ),
    parentPromptPlain:
      '可以和孩子對比唸唸看：not 是短促的「不要」，加上靜音魔法 e 變成 note，嘴巴形狀怎麼變成圓圓的字母 O 音？',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '教室方位與防災裝備箱（in / on / under）',
    misconception:
      '常把「裝在開口箱子裡（in the box）」與「放在箱子上方（on the box）」搞混，或拼 chair 時漏掉 ch / air、把 desk 拼成 dask。',
    parentPrompt: (
      <span>
        在家用馬克杯或收納盒就能玩：「<strong>我把筆放進盒子裡是 in 還是 on？放到桌子底下呢？</strong>」讓孩子用手比出接觸面與包圍感。
      </span>
    ),
    parentPromptPlain:
      '在家用馬克杯或收納盒就能玩：我把筆放進盒子裡是 in 還是 on？放到桌子底下呢？讓孩子用手比出接觸面與包圍感。',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: "Where's 尋寶雷達站（Where's the ...?）",
    misconception:
      "問位置時容易把 Where's（在哪裡）與 What's（是什麼）混淆，或回答時忘記放冠詞 the（漏說成 It's under desk.）。",
    parentPrompt: (
      <span>
        找家裡遙控器或橡皮擦時可以順口問：「<strong>Where&apos;s the eraser?</strong>」鼓勵孩子用完整句「<strong>It&apos;s on / under the desk.</strong>」回答！
      </span>
    ),
    parentPromptPlain:
      "找家裡遙控器或橡皮擦時可以順口問：Where's the eraser? 鼓勵孩子用完整句 It's on / under the desk. 回答！",
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '地震防災演練指揮官（Drop, Cover, Hold on）',
    misconception:
      '遇到地震時誤以為應該「立刻衝去開門或跑向窗邊看外面」，或顛倒「趴下 ➔ 掩護 ➔ 穩住」的順序。',
    parentPrompt: (
      <span>
        可以一起檢查家裡客廳與書房：「<strong>如果現在搖晃，哪張桌子最堅固可以 under the desk？</strong>我們一起演練一次 Drop, Cover, Hold on！」
      </span>
    ),
    parentPromptPlain:
      '可以一起檢查家裡客廳與書房：如果現在搖晃，哪張桌子最堅固可以 under the desk？我們一起演練一次 Drop, Cover, Hold on！',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '英語防災總監邏輯挑戰室（動態 5 選 3 推理）',
    misconception:
      "讀多條英文指令時，常完成前兩條肯定指令後忘記否定限制（例如 Don't put anything on the chair.），或在尋寶提問時沒有善用 in／on／under 與家具大範圍切半、混用 on／under／in 造成線索矛盾。",
    parentPrompt: (
      <span>
        玩「3 問猜真相」時可鼓勵孩子先問 on／under 或家具等大範圍英文問句做「<strong>二分排除</strong>」；玩「矛盾法庭」時一起「<strong>交叉比對</strong>」方位圖、o／o_e 規則與地震遠離窗邊原則！陪玩部署題時再問：「<strong>每放好 1 樣物資，我們回頭唸一次 Don&apos;t 那一句</strong>，看看還有哪幾個合法空位？」
      </span>
    ),
    parentPromptPlain:
      "玩「3 問猜真相」時可鼓勵孩子先問 on／under 或家具等大範圍英文問句做「二分排除」；玩「矛盾法庭」時一起「交叉比對」方位圖、o／o_e 規則與地震遠離窗邊原則！陪玩部署題時再問：每放好 1 樣物資，我們回頭唸一次 Don't 那一句，看看還有哪幾個合法空位？",
  },
];
