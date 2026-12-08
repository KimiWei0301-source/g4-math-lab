import type { MisconceptionMeta } from '../../../types/unit';

export const SCIENCE_UNIT04_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '燈泡點亮工程師（通路、斷路、接點與短路）',
    misconception:
      '常常以為「只要把兩條電線都貼到燈泡亮亮的金屬螺紋上就會亮」，忽略必須一端接螺紋、另一端接底部灰色錫點，且沒經過燈絲直接跨接正負極反而會造成短路發燙。',
    parentPrompt: (
      <span>
        拿一顆小燈泡和孩子一起觀察燈頭，問他：「<strong>你看這顆燈泡最下面灰色的點，和旁邊一圈圈的金屬螺紋中間有黑色隔開，猜猜為什麼兩條線要分開接這兩個地方？</strong>」
      </span>
    ),
    parentPromptPlain:
      '拿一顆小燈泡和孩子一起觀察燈頭，問他：你看這顆燈泡最下面灰色的點，和旁邊一圈圈的金屬螺紋中間有黑色隔開，猜猜為什麼兩條線要分開接這兩個地方？',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '材質導電測試台（導體與不良導體）',
    misconception:
      '以為「只有亮晶晶的金屬才能導電」，看到黑灰色的鉛筆芯（石墨）常直接誤判為不良導體，或把有金屬光澤包裝的塑膠誤認成導體。',
    parentPrompt: (
      <span>
        寫功課拿鉛筆時可以輕鬆問孩子：「<strong>我們測過這麼多東西，哪一樣『不是金屬』卻能讓小燈泡發亮？</strong>它裡面藏著什麼特別的材料呢？」
      </span>
    ),
    parentPromptPlain:
      '寫功課拿鉛筆時可以輕鬆問孩子：我們測過這麼多東西，哪一樣不是金屬卻能讓小燈泡發亮？它裡面藏著什麼特別的材料呢？',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '棒球場串並聯照明台（串並聯亮度與 LED 極性）',
    misconception:
      '容易把「電池串聯變亮」和「燈泡串聯變暗」搞混，以為只要有兩顆燈泡串在一起就會變兩倍亮；也容易忘記 LED 長腳要接正極。',
    parentPrompt: (
      <span>
        抬頭看看家裡客廳的電燈，問孩子：「<strong>如果家裡一顆電燈泡壞了，其他房間的燈會跟著全部熄滅嗎？</strong>那代表家裡的電燈是串聯還是並聯呢？」
      </span>
    ),
    parentPromptPlain:
      '抬頭看看家裡客廳的電燈，問孩子：如果家裡一顆電燈泡壞了，其他房間的燈會跟著全部熄滅嗎？那代表家裡的電燈是串聯還是並聯呢？',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '用電安全與電池回收站（廢電池回收與居家安全）',
    misconception:
      '以為小小的手錶鈕扣電池或沒電的 3 號乾電池體積很小，可以直接丟進一般垃圾桶；或以為手稍微濕濕的只要動作快就不會觸電。',
    parentPrompt: (
      <span>
        幫遙控器或玩具換電池時可以邀請孩子一起收好舊電池並問：「<strong>這顆小小沒電的電池為什麼不能丟一般垃圾桶？我們去超商買東西時可以交給誰回收？</strong>」
      </span>
    ),
    parentPromptPlain:
      '幫遙控器或玩具換電池時可以邀請孩子一起收好舊電池並問：這顆小小沒電的電池為什麼不能丟一般垃圾桶？我們去超商買東西時可以交給誰回收？',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '首席電機工程師邏輯挑戰室（動態 5 選 3 推理）',
    misconception:
      '遇到同時要滿足「亮度夠、單燈壞掉不熄燈、開關能導電」的配電需求時，容易忽略串聯拔燈即斷路的因果順序，或把電池並聯誤以為亮度變兩倍。',
    parentPrompt: (
      <span>
        玩「因果骨牌」時請孩子用「因為……所以……」說出電路通斷的「<strong>因果排序</strong>」；玩「矛盾法庭」時一起「<strong>交叉比對</strong>」串並聯、絕緣體與 LED 極性線索！看夜間球賽時也可聊聊：「<strong>要讓兩座大燈塔非常亮，而且一顆壞掉時比賽還能繼續打，電池和燈泡各自該怎麼接？</strong>」
      </span>
    ),
    parentPromptPlain:
      '玩「因果骨牌」時請孩子用「因為……所以……」說出電路通斷的「因果排序」；玩「矛盾法庭」時一起「交叉比對」串並聯、絕緣體與 LED 極性線索！看夜間球賽時也可聊聊：要讓兩座大燈塔非常亮，而且一顆壞掉時比賽還能繼續打，電池和燈泡各自該怎麼接？',
  },
];
