import type {
  G4s2FeynmanLessonSpec,
  G4s2MathScienceFeynmanLessonId,
} from './g4s2FeynmanTypes';

/**
 * 四下期中（g4s2）《星狐費曼小老師》數理自然組 10 堂課（純資料，零語音相依）
 *
 * - 數學（康軒四下 U1–U5，共 6 堂，order 1–6）
 * - 自然（南一四下 U1–U2，共 4 堂，order 7–10）
 * - 嚴格零 audioPhrase、零 englishChips、零紅叉、零斜線分數、零商業商標、零國中超綱詞彙
 * - 全文採台灣國小四年級白話繁體中文（zh-TW），字數節奏對齊 1024×768 單屏零捲動規格
 */
export const G4S2_MATH_SCIENCE_FEYNMAN_LESSONS: readonly G4s2FeynmanLessonSpec<G4s2MathScienceFeynmanLessonId>[] =
  [
    /* ===================== 數學（6 堂，康軒四下 U1–U5） ===================== */
    {
      id: 'feyn_g4s2_math_u1_mul',
      semesterId: 'g4s2',
      order: 1,
      subject: 'math',
      subjectLabel: '數學',
      unitTag: 'U1 乘與除',
      title: '240 × 300 只補兩個 0？',
      teaser: '末尾的 0 要怎麼數？十位乘完對齊哪？',
      theme: 'amber',
      scenarioPrompt: '星狐練習直式算 240 × 300 與 24 × 13 時，記下 3 句計算筆記：',
      foxIntroLine: '24 × 3 是 72，看到 300 有兩個 0 就補兩個吧？快幫我抓哪句想歪了！',
      statements: [
        {
          id: 's1-true-shift',
          text: '用直式算 24 × 13 時，十位的 1 乘上 24 得到的積，個位要往左移一格對齊十位。',
          isMisconception: false,
          wrongHint:
            '這句對齊觀念很正確喔！十位的 1 其實代表 10，所以乘出來的積要往左移一格對齊十位，再看另外兩句！',
        },
        {
          id: 's2-misconception',
          text: '算 240 × 300 時，先算 24 × 3 = 72，後面只補兩個 0 得 7200 就完成了。',
          isMisconception: true,
          wrongHint: '',
        },
        {
          id: 's3-true-place',
          text: '直式乘法裡，十位乘出來的積代表「幾個十」，不能和個位的積都靠右對齊。',
          isMisconception: false,
          wrongHint:
            '這句沒有想歪喔！十位和個位的位值不同，直式相加前一定要對準位值，試著檢查末尾補 0 那一句！',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-one-side',
          text: '算末尾有 0 的乘法時，只要挑較大那個數的 0 個數來補，另一邊的 0 不用算。',
          isCorrect: false,
          wrongHint:
            '想想看 20 × 30，如果只看一邊的 1 個 0 會變成 60，但 20 個 30 明明是 600 喔！再選一張！',
        },
        {
          id: 'r2-correct',
          text: '先算非零數字 24 × 3 = 72，再數兩數末尾共有 3 個 0 一起補回得 72000；十位相乘積的個位要對齊十位。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r3-wrong-right-align',
          text: '直式乘法每一層積都要靠最右邊對齊個位相加，末尾的 0 最後再隨便補就好。',
          isCorrect: false,
          wrongHint:
            '如果十位乘出來的積也靠右對齊個位，24 × 10 會被當成 24 × 1 喔！位值要對齊才不會算少！',
        },
      ],
      teacherSummary:
        '先算非零數字 24 × 3 = 72，再數兩數末尾共有幾個 0 一起補回；十位相乘積的個位要對齊十位。',
      speakingMission:
        '不看螢幕，用 30 秒出題反問爸媽「240 × 300 和 320 × 20 各要補幾個 0」，再說明直式十位相乘為何要往左移一格！',
      parentCheckPoint:
        '孩子有說到「先算非零數字、數齊兩數末尾的 0 一起補回」與「十位積對齊十位」即過關。',
      parentCheckKeywords: ['非零先乘', '數齊末尾的 0', '十位左移對齊'],
    },
    {
      id: 'feyn_g4s2_math_u1_div',
      semesterId: 'g4s2',
      order: 2,
      subject: 'math',
      subjectLabel: '數學',
      unitTag: 'U1 乘與除',
      title: '餘數比除數大沒關係嗎？',
      teaser: '估商算完有剩，怎麼看商夠不夠大？',
      theme: 'orange',
      scenarioPrompt: '星狐算 200 ÷ 28 時，把 28 先看成 30 估商 6，算完後寫下 3 句筆記：',
      foxIntroLine: '28 × 6 = 168，減完還剩 32 就直接當餘數寫上去，這樣應該沒問題吧？',
      statements: [
        {
          id: 's1-misconception',
          text: '算 200 ÷ 28 估商 6 後剩下 32，既然已經減完了，直接寫「商 6 餘 32」就行。',
          isMisconception: true,
          wrongHint: '',
        },
        {
          id: 's2-true-estimate',
          text: '除數 28 很接近整十的 30，計算時可以先用 30 來估估看商大約是多少。',
          isMisconception: false,
          wrongHint:
            '這句估商技巧很聰明喔！用接近的整十來估商能加快速度，但估完還要檢查剩下的數，再看看另外兩句！',
        },
        {
          id: 's3-true-verify',
          text: '除法驗算時，用「除數 × 商 ＋ 餘數」算出來要剛好等於原來的被除數。',
          isMisconception: false,
          wrongHint:
            '這句驗算方法完全正確喔！不過就算加回來等於 200，還要確認餘數有沒有分乾淨，去檢查估商那一句吧！',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-minus-one',
          text: '因為把 28 看成 30 估商，如果算出來的餘數太大，應該要把商減 1 才對。',
          isCorrect: false,
          wrongHint:
            '如果把商減 1 變成 5，減完剩下的數量會變得更多喔！剩下的還夠再分 1 份，商應該往哪個方向調？',
        },
        {
          id: 'r2-wrong-no-remainder',
          text: '兩位數除法只要估出整數商，最後一定會剛剛好整除，不能留下任何餘數。',
          isCorrect: false,
          wrongHint:
            '生活裡分糖果常常會剩下幾顆呀！除法可以有餘數，只是餘數的大小有一條重要規定喔！',
        },
        {
          id: 'r3-correct',
          text: '除數接近整十可先估商，算出餘數後一定要檢查「餘數必須嚴格小於除數」，剩下的 32 還夠再分 1 個 28，商要加 1。',
          isCorrect: true,
          wrongHint: '',
        },
      ],
      teacherSummary:
        '除數接近整十可先估商，算出餘數後一定要檢查「餘數必須嚴格小於除數」，否則商要加 1。',
      speakingMission:
        '不看螢幕，用 30 秒問爸媽：「把 200 顆糖果每 28 顆裝一袋，裝了 6 袋還剩 32 顆，能不能再裝一袋？」說出餘數檢查鐵則！',
      parentCheckPoint: '孩子有說到「餘數必須嚴格小於除數，否則還夠再分、商要加 1」即過關。',
      parentCheckKeywords: ['整十估商', '餘數小於除數', '商要加 1'],
    },
    {
      id: 'feyn_g4s2_math_u2_quad',
      semesterId: 'g4s2',
      order: 3,
      subject: 'math',
      subjectLabel: '數學',
      unitTag: 'U2 四邊形',
      title: '長方形算平行四邊形嗎？',
      teaser: '圖形轉個角度放，身分就會改變嗎？',
      theme: 'violet',
      scenarioPrompt: '星狐把四邊形圖卡排在桌上分類，看到擺正的菱形與長方形，寫了 3 句筆記：',
      foxIntroLine: '這張菱形沒有歪歪斜斜的，長方形又方方正正，它們應該都不算同家族吧？',
      statements: [
        {
          id: 's1-true-trapezoid',
          text: '如果一個四邊形「只有一組對邊互相平行」，那它就是梯形。',
          isMisconception: false,
          wrongHint:
            '這句定義完全正確喔！梯形正是只有一組對邊平行，試著找出把圖形家族關係搞混的那一句！',
        },
        {
          id: 's2-true-rhombus',
          text: '菱形的四條邊一樣長，而且兩組對邊也互相平行，所以菱形也是平行四邊形。',
          isMisconception: false,
          wrongHint:
            '這句判斷很準確喔！只要符合兩組對邊平行的定義，就是平行四邊形家族成員，再看看另外兩句！',
        },
        {
          id: 's3-misconception',
          text: '菱形一定要斜斜的才算，而且長方形有直角，所以長方形不是平行四邊形。',
          isMisconception: true,
          wrongHint: '',
        },
      ],
      reasons: [
        {
          id: 'r1-correct',
          text: '看定義不看擺放角度：兩組對邊平行就是平行四邊形（含長方形、正方形、菱形），只有一組對邊平行才是梯形。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r2-wrong-tilt',
          text: '只要把任何四邊形紙卡斜著擺放，它的四條邊就會自動變成兩組平行。',
          isCorrect: false,
          wrongHint:
            '把一張梯形紙卡歪著放，原本不平行的兩條邊會突然變平行嗎？圖形的邊角關係不會因轉動改變喔！',
        },
        {
          id: 'r3-wrong-right-angle',
          text: '平行四邊形規定四個角都不可以是直角，所以出現直角的圖形就只能算梯形。',
          isCorrect: false,
          wrongHint:
            '梯形是「只有一組」對邊平行喔！長方形上下平行、左右也平行，這樣共有幾組對邊平行呢？再選一次！',
        },
      ],
      teacherSummary:
        '看定義不看擺放角度：兩組對邊平行是平行四邊形（含長方形、正方形、菱形）；只有一組對邊平行才是梯形。',
      speakingMission:
        '不看螢幕，用 30 秒指著家裡的桌面或課本反問爸媽：「長方形算不算平行四邊形？正方形是不是菱形？」再用對邊平行來解釋！',
      parentCheckPoint:
        '孩子能說出「看定義不看擺放角度：兩組對邊平行是平行四邊形、只有一組才是梯形」即過關。',
      parentCheckKeywords: ['兩組對邊平行', '看定義不看角度', '只有一組是梯形'],
    },
    {
      id: 'feyn_g4s2_math_u3_round',
      semesterId: 'g4s2',
      order: 4,
      subject: 'math',
      subjectLabel: '數學',
      unitTag: 'U3 概數',
      title: '生活概數都用四捨五入？',
      teaser: '帶錢結帳和裝箱出貨，取法一樣嗎？',
      theme: 'sky',
      scenarioPrompt: '星狐去文具店買 324 元彩筆組（只帶百元鈔），又去水果行裝箱，寫下 3 句筆記：',
      foxIntroLine: '四捨五入最常考也最方便，那不管買東西還是裝箱出貨，通通四捨五入就對了吧？',
      statements: [
        {
          id: 's1-true-ceil',
          text: '買 324 元的彩筆組只用百元鈔付款，為了確保錢夠付，要無條件進入帶 400 元。',
          isMisconception: false,
          wrongHint:
            '這句非常務實喔！只帶 300 元會少 24 元買不到，付錢本來就要多進一位，再看看另外兩句！',
        },
        {
          id: 's2-misconception',
          text: '不管是帶錢買東西還是湊滿整箱賣水果，所有生活概數題通通套用四捨五入就對了。',
          isMisconception: true,
          wrongHint: '',
        },
        {
          id: 's3-true-floor',
          text: '286 顆蘋果每 10 顆裝一盒賣，沒湊滿一盒的不算，要無條件捨去算成 280 顆（28 盒）。',
          isMisconception: false,
          wrongHint:
            '這句觀念正確喔！剩下的 6 顆湊不滿一整盒不能多算一盒，試著找出把取法一概套死的那一句！',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-always-up',
          text: '四捨五入太容易算錯了，其實所有生活題都改用無條件進入法，數字越大就越保險。',
          isCorrect: false,
          wrongHint:
            '如果只有 286 顆蘋果要裝滿 10 顆一盒，用進入法說成 290 顆，多出來的 4 顆要從哪裡變出來呢？',
        },
        {
          id: 'r2-correct',
          text: '概數要看情境決定：帶錢買東西要夠付用無條件進入、湊滿整箱賣用無條件捨去、估計人數或距離用四捨五入。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r3-wrong-always-down',
          text: '只要看到尾數不是 0 就一律用無條件捨去法，這樣數字好算，買東西時也省事。',
          isCorrect: false,
          wrongHint:
            '去買 324 元的彩筆卻捨去只帶 300 元，結帳時會少 24 元買不到喔！想想看不同生活情境的需求！',
        },
      ],
      teacherSummary:
        '帶錢買東西要夠付用無條件進入、湊滿整箱賣用無條件捨去、估計人數或距離用四捨五入。',
      speakingMission:
        '不看螢幕，用 30 秒出兩題生活考題問爸媽：① 買 415 元文具只帶百元鈔要帶幾張？② 37 顆水餃每 10 顆一盒可裝幾盒？說明各用哪種取法！',
      parentCheckPoint:
        '孩子能正確對應「帶錢夠付＝無條件進入、湊整箱＝無條件捨去、估人數距離＝四捨五入」即過關。',
      parentCheckKeywords: ['夠付用進入', '湊箱用捨去', '估值四捨五入'],
    },
    {
      id: 'feyn_g4s2_math_u4_pattern',
      semesterId: 'g4s2',
      order: 5,
      subject: 'math',
      subjectLabel: '數學',
      unitTag: 'U4 數量規律',
      title: '整除餘 0 是第一個圖案？',
      teaser: '剛好排滿整輪時，應該對應哪一個？',
      theme: 'emerald',
      scenarioPrompt: '星狐將彩旗按「紅、黃、藍、綠」4 個一輪重複排成一排，算第 24 面旗子寫下 3 句筆記：',
      foxIntroLine: '24 ÷ 4 = 6 餘 0，既然餘數是 0，那第 24 面應該是每輪排頭的紅色對吧？',
      statements: [
        {
          id: 's1-true-cycle',
          text: '「紅、黃、藍、綠」4 個顏色不斷重複出現，所以這串彩旗的週期長度是 4。',
          isMisconception: false,
          wrongHint:
            '這句抓對週期囉！先數清楚每幾個重複一次，就能用除法推算位置，再看看另外兩句！',
        },
        {
          id: 's2-true-rem1',
          text: '算第 25 面旗子時，25 ÷ 4 = 6 餘 1，多出來的第 1 面剛好輪到新一輪的紅旗。',
          isMisconception: false,
          wrongHint:
            '這句推理完全正確喔！排滿 6 輪後再多出 1 面，自然是新一輪的第 1 個，去檢查整除那一句吧！',
        },
        {
          id: 's3-misconception',
          text: '算第 24 面旗子得到 24 ÷ 4 = 6 餘 0，看到餘 0 就代表對應週期第 1 個的紅旗。',
          isMisconception: true,
          wrongHint: '',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-empty',
          text: '算出來餘 0 代表那格剛好空出來，所以第 24 個位置根本沒有掛任何彩旗。',
          isCorrect: false,
          wrongHint:
            '彩旗是一面接著一面排下去的，第 4、8、12 面都有旗子喔！數數看第 4 面是什麼顏色？',
        },
        {
          id: 'r2-wrong-quotient',
          text: '找週期圖案要看商是多少，因為商是 6，所以應該從頭數第 6 面旗子當答案。',
          isCorrect: false,
          wrongHint:
            '商 6 代表「排滿了 6 整輪」，不是指第 6 面旗子喔！真正決定輪到哪個顏色的是「餘數」！',
        },
        {
          id: 'r3-correct',
          text: '餘數 1、2、3 對應第 1、2、3 個；整除（餘 0）代表剛好排滿整輪沒有多出，對應週期的最後一個（綠旗）。',
          isCorrect: true,
          wrongHint: '',
        },
      ],
      teacherSummary:
        '餘數 1、2、3 對應第 1、2、3 個；整除（餘 0）代表剛好排滿整輪，對應週期的最後一個。',
      speakingMission:
        '不看螢幕，用 30 秒按「紅、黃、藍、綠」考爸媽第 12 面和第 13 面各是什麼顏色，並說清楚為什麼整除餘 0 是週期最後一個！',
      parentCheckPoint:
        '孩子有說到「整除（餘 0）代表剛好排滿整輪，對應週期的最後一個」即過關。',
      parentCheckKeywords: ['排滿整輪', '整除餘 0', '週期最後一個'],
    },
    {
      id: 'feyn_g4s2_math_u5_decimal',
      semesterId: 'g4s2',
      order: 6,
      subject: 'math',
      subjectLabel: '數學',
      unitTag: 'U5 小數乘法',
      title: '0.25 × 4 答案是 100 嗎？',
      teaser: '整數乘完，小數點要從哪邊數回來？',
      theme: 'crimson',
      scenarioPrompt: '星狐買了 4 瓶各 0.25 公升的果汁，用直式算 0.25 × 4 後寫下 3 句筆記：',
      foxIntroLine: '25 × 4 算出來是 100，看起來超整齊的，我就直接寫 100 公升當答案了吧？',
      statements: [
        {
          id: 's1-misconception',
          text: '算 0.25 × 4 先算 25 × 4 = 100，末尾都是 0 很整齊，不用點回小數點就是 100。',
          isMisconception: true,
          wrongHint: '',
        },
        {
          id: 's2-true-estimate',
          text: '0.25 比 1 小很多，乘以 4 之後不可能突然變成 100，可以用估算檢查合不合理。',
          isMisconception: false,
          wrongHint:
            '這句估算習慣非常棒喔！4 瓶不滿 1 公升的果汁絕不會變成 100 公升，再找找哪一句算錯了！',
        },
        {
          id: 's3-true-trim-zero',
          text: '點好小數點得到 1.00 之後，小數點後末尾的 0 可以省略，簡記成 1。',
          isMisconception: false,
          wrongHint:
            '這句化簡規則沒錯喔！記得要「先點回小數點，再省略末尾的 0」，看看另一句漏了哪一步！',
        },
      ],
      reasons: [
        {
          id: 'r1-correct',
          text: '先當整數算 25 × 4 = 100，原數 0.25 有兩位小數，積就從右邊數回 2 位點小數點成 1.00，再省尾零得 1。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r2-wrong-from-left',
          text: '點小數點要從積的最左邊數兩位點下去，所以 100 會點成 10.0，答案是 10。',
          isCorrect: false,
          wrongHint:
            '想想看，4 瓶 0.25 公升（不到半公升）合起來能倒滿 10 公升大水桶嗎？小數點要從哪一側往回數呢？',
        },
        {
          id: 'r3-wrong-drop-first',
          text: '算完 25 × 4 = 100 要先把末尾兩個 0 劃掉變 1，再往前點兩位小數變成 0.01。',
          isCorrect: false,
          wrongHint:
            '步驟順序顛倒囉！4 瓶 0.25 公升反而比 1 瓶還少（0.01）就不合理了，應該先點小數點還是先劃 0？',
        },
      ],
      teacherSummary:
        '先當整數相乘，再看原本小數有幾位就從積的右邊數回幾位點上小數點；小數點後末尾的 0 可省略。',
      speakingMission:
        '不看螢幕，用 30 秒請爸媽口算「0.5 × 6」和「0.25 × 4」，並提醒爸媽一定要「先從右邊點回小數點，最後再省略末尾的 0」！',
      parentCheckPoint:
        '孩子有說到「先當整數乘、從右邊數回原小數位數點小數點、點完再省略末尾 0」即過關。',
      parentCheckKeywords: ['先當整數乘', '從右數回位數', '點完再省尾零'],
    },

    /* ===================== 自然（4 堂，南一四下 U1–U2） ===================== */
    {
      id: 'feyn_g4s2_science_u1_force',
      semesterId: 'g4s2',
      order: 7,
      subject: 'science',
      subjectLabel: '自然',
      unitTag: 'U1 有趣的力',
      title: '沒碰到就沒有力？彈簧無限長？',
      teaser: '隔空能吸迴紋針嗎？砝碼能一直掛嗎？',
      theme: 'teal',
      scenarioPrompt: '星狐在自然教室做磁鐵吸迴紋針和彈簧掛砝碼的實驗，寫下 3 句觀察筆記：',
      foxIntroLine: '磁鐵沒碰到迴紋針怎麼會有力？而且砝碼越重，彈簧一定能永遠一直拉長吧？',
      statements: [
        {
          id: 's1-true-contact',
          text: '用手推椅子或拉彈力帶，必須直接接觸物體才能產生作用，這類叫做接觸力。',
          isMisconception: false,
          wrongHint:
            '這句分類完全正確喔！推力和拉力都要碰到才起作用，再檢查看看磁鐵與彈簧那一句！',
        },
        {
          id: 's2-misconception',
          text: '磁鐵一定要碰到迴紋針才有吸力，而且砝碼越重彈簧一定能無限拉長不會壞。',
          isMisconception: true,
          wrongHint: '',
        },
        {
          id: 's3-true-gravity',
          text: '成熟的蘋果離開樹枝就會往下掉，這是地球的重力隔著一段距離產生的作用。',
          isMisconception: false,
          wrongHint:
            '這句觀察得很正確喔！地球重力不用碰觸也能把物體往下拉，找出另外一句想歪的說法吧！',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-wind',
          text: '磁鐵沒碰到迴紋針也能吸過來，其實是磁鐵會吹出一股看不見的風把它吹過去。',
          isCorrect: false,
          wrongHint:
            '如果中間隔一張薄紙片擋住風，磁鐵還是吸得住迴紋針喔！這不是風力，而是一種隔空作用的力！',
        },
        {
          id: 'r2-correct',
          text: '推力、拉力要接觸才作用；磁力、重力是超距力。彈性限度內受力越大彈簧伸越長，超過限度會彈性疲乏。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r3-wrong-forever',
          text: '金屬彈簧非常堅固，不管掛 1 個還是 100 個重砝碼，放手後永遠都會縮回原長。',
          isCorrect: false,
          wrongHint:
            '把原子筆裡的小彈簧用力扯太長過嗎？一旦拉超過承受範圍，放手後彈簧就會鬆掉拉不回原狀囉！',
        },
      ],
      teacherSummary:
        '推力、拉力要接觸才作用；磁力、重力是超距力。彈性限度內受力越大彈簧伸長越長，超過限度會彈性疲乏。',
      speakingMission:
        '不看螢幕，用 30 秒跟爸媽各舉 1 個「接觸力」和「超距力」的生活例子，再反問爸媽為什麼小彈簧秤不能拿去秤大西瓜！',
      parentCheckPoint:
        '孩子能分辨接觸力（推／拉）與超距力（磁力／重力），並說出超過彈性限度會彈性疲乏即過關。',
      parentCheckKeywords: ['接觸力／超距力', '彈性限度', '彈性疲乏'],
    },
    {
      id: 'feyn_g4s2_science_u1_buoyancy',
      semesterId: 'g4s2',
      order: 8,
      subject: 'science',
      subjectLabel: '自然',
      unitTag: 'U1 有趣的力',
      title: '重的東西一定會沉下去嗎？',
      teaser: '同一塊油土，改變形狀就能浮起來？',
      theme: 'blue',
      scenarioPrompt: '星狐把一團實心油土放進水盆，看它立刻沉到盆底，於是寫了 3 句實驗筆記：',
      foxIntroLine: '這塊油土一放下去就沉底了，不管怎麼捏重量都不變，所以絕對浮不起來吧？',
      statements: [
        {
          id: 's1-true-buoyancy',
          text: '把木塊或氣球壓進水裡時，手會感覺到水有一股往上托的力量，這就是浮力。',
          isMisconception: false,
          wrongHint:
            '這句體驗得很準確喔！水確實會給水中物體一股向上的托力，再看看哪一句太早下定論了！',
        },
        {
          id: 's2-true-ship',
          text: '很重的鋼鐵大輪船做成中空船身，就能穩穩浮在海面上載運貨物與乘客。',
          isMisconception: false,
          wrongHint:
            '這句生活觀察完全正確喔！想想看，既然大輪船浮得起來，那另一句說油土怎麼捏都會沉的話對嗎？',
        },
        {
          id: 's3-misconception',
          text: '重的東西一定沉、輕的一定浮，這塊實心油土重量沒減輕，怎麼捏都會沉下去。',
          isMisconception: true,
          wrongHint: '',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-lighter',
          text: '把油土捏成空心碗狀時，油土變薄所以重量瞬間變輕了一半，才會跟著浮起來。',
          isCorrect: false,
          wrongHint:
            '捏形狀時我們沒有切掉任何油土，拿去秤秤看重量是一樣的喔！改變的是它能排開多少水！',
        },
        {
          id: 'r2-wrong-warm',
          text: '油土能浮起來是因為手的溫度讓水變暖和，跟油土捏成什麼形狀完全沒有關係。',
          isCorrect: false,
          wrongHint:
            '在同一盆冷水裡，把油土捏成實心球立刻沉、捏成碗狀就浮起，關鍵就在形狀改變帶來的影響喔！',
        },
        {
          id: 'r3-correct',
          text: '物體能不能浮不只看重量，還看排開水的體積；把實心油土捏成空心碗狀，能排開更多水、獲得更大浮力而浮起。',
          isCorrect: true,
          wrongHint: '',
        },
      ],
      teacherSummary:
        '物體能不能浮不只看重量，還看排開水的體積；把實心油土捏成空心碗狀，能排開更多水、獲得更大浮力而浮起。',
      speakingMission:
        '不看螢幕，用 30 秒問爸媽：「為什麼一小顆鐵釘會沉進水裡，超重的鋼鐵大輪船卻浮得起來？」再用油土捏成碗的例子說明！',
      parentCheckPoint:
        '孩子有說到「不只看重量，捏成空心碗狀能排開更多水的體積、獲得更大浮力」即過關。',
      parentCheckKeywords: ['排開水的體積', '空心碗狀', '獲得更大浮力'],
    },
    {
      id: 'feyn_g4s2_science_u2_anatomy',
      semesterId: 'g4s2',
      order: 9,
      subject: 'science',
      subjectLabel: '自然',
      unitTag: 'U2 昆蟲家族',
      title: '蜘蛛和馬陸也算是昆蟲嗎？',
      teaser: '小小隻又有好多隻腳，就都是昆蟲？',
      theme: 'emerald',
      scenarioPrompt: '星狐在校園花圃看到獨角仙、蜘蛛和馬陸，拿著放大鏡寫下 3 句觀察筆記：',
      foxIntroLine: '蜘蛛和馬陸都小小隻又長了很多腳，還跟甲蟲住同一個花圃，應該都是昆蟲吧？',
      statements: [
        {
          id: 's1-misconception',
          text: '蜘蛛和馬陸都小小隻又有腳，常在草叢裡爬來爬去，所以它們也都是昆蟲。',
          isMisconception: true,
          wrongHint: '',
        },
        {
          id: 's2-true-three-parts',
          text: '觀察蜜蜂和螞蟻時，可以發現牠們的身體清楚分成頭、胸、腹三個部分。',
          isMisconception: false,
          wrongHint:
            '這句觀察完全正確喔！「頭、胸、腹三部分」正是昆蟲的重要身體特徵，再看看哪一句認錯親戚了！',
        },
        {
          id: 's3-true-wings',
          text: '工蟻或跳蚤雖然沒有翅膀，但身體構造完全符合昆蟲條件，所以依然是昆蟲。',
          isMisconception: false,
          wrongHint:
            '這句判斷很準確喔！有沒有翅膀不是唯一條件，關鍵要看身體分節、腳和觸角，找找看另一句！',
        },
      ],
      reasons: [
        {
          id: 'r1-correct',
          text: '真正的昆蟲必須同時符合：身體分頭、胸、腹三部分、6 隻腳長在胸部、頭部有一對觸角（蜘蛛 8 隻腳不是昆蟲）。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r2-wrong-fly',
          text: '因為蜘蛛和馬陸不會飛，而自然課規定只要會飛的小動物就是昆蟲，不會飛的都不是。',
          isCorrect: false,
          wrongHint:
            '小鳥和蝙蝠會飛但不是昆蟲，工蟻不會飛卻是昆蟲喔！判別昆蟲要看「頭胸腹、腳與觸角」三大構造！',
        },
        {
          id: 'r3-wrong-belly-legs',
          text: '只要腳的數量是偶數，而且全部長在腹部下面，不管是 6 隻、8 隻或 20 隻都算昆蟲。',
          isCorrect: false,
          wrongHint:
            '翻開昆蟲圖鑑數數看，昆蟲的腳數是固定不變的，而且是長在身體中間的哪一區呢？再挑一張！',
        },
      ],
      teacherSummary:
        '真正的昆蟲必須同時符合：身體分頭、胸、腹三部分、6 隻腳長在胸部、頭部有一對觸角（蜘蛛 8 隻腳不是昆蟲）。',
      speakingMission:
        '不看螢幕，用 30 秒請爸媽猜「蜘蛛、蝴蝶、馬陸哪幾個是昆蟲」，再像小偵探一樣唸出昆蟲三大身體構造判定鐵則！',
      parentCheckPoint:
        '孩子能完整說出「頭、胸、腹三部分，6 隻腳長在胸部，頭部有一對觸角」並排除蜘蛛即過關。',
      parentCheckKeywords: ['頭、胸、腹', '胸部 6 隻腳', '頭部一對觸角'],
    },
    {
      id: 'feyn_g4s2_science_u2_metamorphosis',
      semesterId: 'g4s2',
      order: 10,
      subject: 'science',
      subjectLabel: '自然',
      unitTag: 'U2 昆蟲家族',
      title: '所有昆蟲長大都會結蛹嗎？',
      teaser: '蝗蟲小時候有蛹期嗎？叫幼蟲還若蟲？',
      theme: 'sky',
      scenarioPrompt: '星狐同時觀察蝴蝶與蝗蟲的成長過程，畫完生長圖後寫下 3 句飼養筆記：',
      foxIntroLine: '毛毛蟲會結蛹變成蝴蝶，那小蝗蟲長大變成大蝗蟲前，應該也會先結一個蛹吧？',
      statements: [
        {
          id: 's1-true-butterfly',
          text: '蝴蝶和獨角仙小時候長得和成蟲差很多，會先結蛹再羽化成蟲。',
          isMisconception: false,
          wrongHint:
            '這句觀察完全正確喔！蝴蝶與獨角仙確實都會經過不進食的蛹期，再看看另外兩句！',
        },
        {
          id: 's2-true-nymph',
          text: '剛孵化的小蝗蟲和蜻蜓水蠆沒有蛹期，經過幾次蛻皮就會直接長成成蟲。',
          isMisconception: false,
          wrongHint:
            '這句說得很正確喔！這類昆蟲跳過蛹期直接蛻皮長大，試著找出把兩種成長混為一談的那一句！',
        },
        {
          id: 's3-misconception',
          text: '所有昆蟲長大前都會先結蛹，剛孵出的小蝗蟲和毛毛蟲一樣都會變蛹再羽化。',
          isMisconception: true,
          wrongHint: '',
        },
      ],
      reasons: [
        {
          id: 'r1-wrong-size',
          text: '只有體型小的昆蟲才需要結蛹，像獨角仙這麼大的甲蟲殼很硬所以沒有蛹期。',
          isCorrect: false,
          wrongHint:
            '獨角仙幼蟲（雞母蟲）會在土裡做蛹室結蛹喔！有沒有蛹期不是看體型大小，而是看哪兩種變態類型！',
        },
        {
          id: 'r2-correct',
          text: '完全變態經歷「卵→幼蟲→蛹→成蟲」（如蝴蝶、獨角仙）；不完全變態沒有蛹期，為「卵→若蟲→成蟲」（如蝗蟲、蜻蜓）。',
          isCorrect: true,
          wrongHint: '',
        },
        {
          id: 'r3-wrong-no-molt',
          text: '不完全變態的蝗蟲出生時就已經是成蟲，成長過程既不結蛹、也完全不需要蛻皮。',
          isCorrect: false,
          wrongHint:
            '小蝗蟲（若蟲）剛孵出時沒有完整翅膀，必須靠一次次蛻皮才能慢慢長大變成有翅膀的成蟲喔！',
        },
      ],
      teacherSummary:
        '完全變態有蛹期：卵→幼蟲→蛹→成蟲（如蝴蝶、獨角仙）；不完全變態無蛹期：卵→若蟲→成蟲（如蝗蟲、蜻蜓）。',
      speakingMission:
        '不看螢幕，用 30 秒請爸媽說出蝴蝶和蝗蟲長大的差別，再反問爸媽「完全變態和不完全變態最大的關鍵差異是什麼（有沒有蛹期）」！',
      parentCheckPoint:
        '孩子能說出完全變態（有蛹期、幼蟲）與不完全變態（無蛹期、若蟲），並各舉 1 例即過關。',
      parentCheckKeywords: ['完全變態有蛹', '不完全無蛹', '幼蟲 vs. 若蟲'],
    },
  ];
