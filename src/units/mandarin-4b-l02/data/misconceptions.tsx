import type { MisconceptionMeta } from '../../../types/unit';

export type Mandarin4bL02MisconceptionTag =
  | 'md_4b_l02_similar_char'
  | 'md_4b_l02_component_form'
  | 'md_4b_l02_polyphone_reading'
  | 'md_4b_l02_idiom_context'
  | 'md_4b_l02_idiom_misuse'
  | 'md_4b_l02_ventilation_principle'
  | 'md_4b_l02_solar_roof_function'
  | 'md_4b_l02_tour_sequence'
  | 'md_4b_l02_explanation_method'
  | 'md_4b_l02_causal_domino'
  | 'md_4b_l02_contradiction_court'
  | 'md_4b_l02_green_myth'
  | 'md_4b_l02_clue_deduction'
  | 'md_4b_l02_home_energy_design';

/** 翰林四下國語第 2 課《綠色魔法學校》迷思標籤對照與親子引導建議 */
export const MANDARIN_4B_L02_MISCONCEPTION_TAGS: Record<string, { label: string; tip: string }> = {
  md_4b_l02_similar_char: {
    label: '形近字部首與字義混淆（廳／聽、築／筑、葉／業、炫／眩）',
    tip: '引導孩子先看部首猜字義：广部代表建築空間（大廳）、耳部跟聲音有關（聽講）、火部指光彩（炫目）、目部指眼睛（暈眩）。',
  },
  md_4b_l02_component_form: {
    label: '相近部件字形結構易混（扇／扁、涼／諒、探／深、簾／廉）',
    tip: '陪孩子拆解左右或上下部件：推開一「扇」門裡面是羽、「涼」爽是兩點水（冰霜）、一「探」究竟用提手旁表示探索。',
  },
  md_4b_l02_polyphone_reading: {
    label: '多音字語境讀音判斷待加強（扇、轉、空、落）',
    tip: '練習用「動作還是名稱」判別讀音：一扇門唸 ㄕㄢˋ、扇風動作唸 ㄕㄢ；改方向轉動唸 ㄓㄨㄢˇ、繞圈旋轉唸 ㄓㄨㄢˋ。',
  },
  md_4b_l02_idiom_context: {
    label: '課文五大成語情境選詞混淆',
    tip: '用參觀畫面記成語：出發時興致高昂、進屋想一探究竟、屋頂花海映入眼簾且五彩繽紛、最後落實節能減碳。',
  },
  md_4b_l02_idiom_misuse: {
    label: '成語語境與感情色彩誤用辨識待鞏固',
    tip: '請孩子把成語替換成白話意思讀一遍，立刻就能察覺「五彩繽紛形容黑白色」或「興致高昂形容垂頭喪氣」哪裡怪怪的！',
  },
  md_4b_l02_ventilation_principle: {
    label: '「會呼吸的房子」自然通風對流方向混淆',
    tip: '記住冷熱空氣特性：熱空氣較輕往高處「通風塔」排出，戶外冷空氣從低處「百葉通風門」流入補位，才能循環降溫。',
  },
  md_4b_l02_solar_roof_function: {
    label: '屋頂太陽能板、船形控制臺與空中花園功能混淆',
    tip: '帶孩子區分屋頂三寶：太陽能板遮陽兼發電、船形控制臺隨季節調角度、空中花園植栽覆土隔熱降溫。',
  },
  md_4b_l02_tour_sequence: {
    label: '遊記「移步換景」參觀路線先後順序待釐清',
    tip: '讓孩子化身小導遊走一遍路線：先從樹林遠望外觀 ➔ 走進室內感受清涼聽解說 ➔ 登上屋頂看花園與太陽能板 ➔ 離開回望讚嘆。',
  },
  md_4b_l02_explanation_method: {
    label: '統整活動一說明手法（舉例・比較・數字・譬喻）混淆',
    tip: '教孩子找關鍵訊號：出現具體例子是「舉例」、兩物對照是「比較」、數據比例是「數字」、打比方（像、彷彿）是「譬喻」。',
  },
  md_4b_l02_causal_domino: {
    label: '綠建築節能因果骨牌推演順序混淆',
    tip: '陪孩子用「因為……所以……」串起四張步驟卡，檢查前一張是否真的推動下一張結果發生。',
  },
  md_4b_l02_contradiction_court: {
    label: '綠建築觀察筆記矛盾交叉比對待加強',
    tip: '先圈出四張筆記各自在談的主題，把談論同一件事卻說法完全相反的那兩張配成對，再對照理由！',
  },
  md_4b_l02_green_myth: {
    label: '綠建築與語文觀念迷思抓錯判讀待加強',
    tip: '提醒孩子別被表面字眼誤導（例如以為牆壁漆綠色就是綠建築），要回到通風、節能與環保本質判斷。',
  },
  md_4b_l02_clue_deduction: {
    label: '多重線索逐一排除推理步驟待鞏固',
    tip: '鼓勵孩子先善用「排除」按鈕把不合第一、二條線索的卡片劃掉，剩下的候選就能輕鬆核對第三條！',
  },
  md_4b_l02_home_energy_design: {
    label: '居家節能減碳方案可行性思辨待加強',
    tip: '和孩子一起巡視家裡窗戶與家電，聊聊開窗對流、遮陽隔熱與隨手關燈如何兼顧舒適與省電！',
  },
};

export const MANDARIN_4B_L02_MISCONCEPTIONS: MisconceptionMeta[] = [
  {
    stageId: 'stage-1',
    stageNumber: 1,
    stageTitle: '形近字＆多音字建築師站',
    misconception:
      '容易把「大廳／聽講」「建築／筑」「百葉／作業」「炫目／暈眩」「一扇門／扁平」寫混，也常把多音字「扇（ㄕㄢˋ／ㄕㄢ）」「轉（ㄓㄨㄢˇ／ㄓㄨㄢˋ）」「空（ㄎㄨㄥ／ㄎㄨㄥˋ）」「落（ㄌㄨㄛˋ／ㄌㄠˋ）」讀音唸反。',
    parentPrompt: (
      <span>
        可以和孩子玩「部首＋詞性快問快答」：問問他「『一扇門』和『拿扇子扇風』讀音哪裡不一樣？『大廳』為什麼是广部、『聽講』為什麼是耳部？」用意思記字形最牢固！
      </span>
    ),
    parentPromptPlain:
      '可以和孩子玩「部首＋詞性快問快答」：問問他「『一扇門』和『拿扇子扇風』讀音哪裡不一樣？『大廳』為什麼是广部、『聽講』為什麼是耳部？」用意思記字形最牢固！',
  },
  {
    stageId: 'stage-2',
    stageNumber: 2,
    stageTitle: '綠建築語詞＆成語活用台',
    misconception:
      '記憶「興致高昂、一探究竟、映入眼簾、五彩繽紛、節能減碳」時若只背字面，容易在造句中誤用情境（例如把「映入眼簾」用在聽聲音，或把「五彩繽紛」形容單一顏色）。',
    parentPrompt: (
      <span>
        日常出遊或散步時可以玩成語接力：「我們今天出門心情怎麼樣？（興致高昂！）轉角看到一大片花海，怎麼形容？（映入眼簾、五彩繽紛！）」把成語用進生活就不會忘！
      </span>
    ),
    parentPromptPlain:
      '日常出遊或散步時可以玩成語接力：「我們今天出門心情怎麼樣？（興致高昂！）轉角看到一大片花海，怎麼形容？（映入眼簾、五彩繽紛！）」把成語用進生活就不會忘！',
  },
  {
    stageId: 'stage-3',
    stageNumber: 3,
    stageTitle: '會呼吸的房子 SVG 剖面實驗室',
    misconception:
      '常誤以為熱空氣會往下沉、或以為把門窗緊閉才能保持室內涼爽，也容易忽略屋頂太陽能板同時具備「遮陽隔熱」與「再生發電」雙重效益。',
    parentPrompt: (
      <span>
        在家開窗通風或煮湯看到白煙往上飄時，可以問孩子：「熱空氣往上還是往下跑？如果房子高處有通風塔、低處有百葉門，冷熱空氣會怎麼流動？」親眼觀察馬上懂！
      </span>
    ),
    parentPromptPlain:
      '在家開窗通風或煮湯看到白煙往上飄時，可以問孩子：「熱空氣往上還是往下跑？如果房子高處有通風塔、低處有百葉門，冷熱空氣會怎麼流動？」親眼觀察馬上懂！',
  },
  {
    stageId: 'stage-4',
    stageNumber: 4,
    stageTitle: '遊記順序與說明手法偵探',
    misconception:
      '閱讀記敘與說明並行的文章時，容易搞混「移步換景」的空間移動順序，或把「譬喻說明（打比方）」與「舉例說明（舉具體實例）」「比較說明」「數字說明」混為一談。',
    parentPrompt: (
      <span>
        讀完課文或參觀博物館後，可以請孩子當小導遊，依照「遠望外觀 ➔ 進入室內 ➔ 參觀頂樓 ➔ 離開回望」說一遍，再找一句課文猜猜作者用了哪一種說明手法！
      </span>
    ),
    parentPromptPlain:
      '讀完課文或參觀博物館後，可以請孩子當小導遊，依照「遠望外觀 ➔ 進入室內 ➔ 參觀頂樓 ➔ 離開回望」說一遍，再找一句課文猜猜作者用了哪一種說明手法！',
  },
  {
    stageId: 'stage-5',
    stageNumber: 5,
    stageTitle: '節能減碳邏輯挑戰室',
    misconception:
      '常以為「綠建築」一定要花大錢或牆壁漆成綠色才做得到，尚未體會從家裡開窗對流、善用窗簾遮陽、隨手關燈與重複使用環保物品，就能人人實踐節能減碳。',
    parentPrompt: (
      <span>
        週末可以和孩子一起做「小小居家綠建築體檢」：看看家裡哪扇窗打開最通風、西曬窗怎麼遮陽、哪些電器沒用時可以隨手關掉，讓孩子設計屬於全家的節能公約！
      </span>
    ),
    parentPromptPlain:
      '週末可以和孩子一起做「小小居家綠建築體檢」：看看家裡哪扇窗打開最通風、西曬窗怎麼遮陽、哪些電器沒用時可以隨手關掉，讓孩子設計屬於全家的節能公約！',
  },
];
