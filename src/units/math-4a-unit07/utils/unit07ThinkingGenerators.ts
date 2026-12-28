import {
  buildShuffledContradictionQuestion,
  selectSolvableQuestionSet,
  thinkingPickOne,
  thinkingRandInt,
  thinkingShuffle,
  verifyUniqueContradictionWitness,
  type ContradictionCourtQuestion,
  type QuestionAskerCandidate,
  type QuestionAskerPrompt,
  type QuestionAskerQuestion,
  type ThinkingRngFn,
} from '../../../components/thinking';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import { formatCentis, splitCentis, toCentis } from '../../../utils/decimalMath';
import { pickNextStorySkin } from '../../../utils/g4s2MathStorySkins';

export type U7StorySkinId =
  | 'f1_timing'
  | 'kart_circuit'
  | 'mecha_thruster'
  | 'deep_sea_probe';

export const U7_STORY_SKIN_IDS: readonly U7StorySkinId[] = [
  'f1_timing',
  'kart_circuit',
  'mecha_thruster',
  'deep_sea_probe',
] as const;

export interface U7StorySkinSpec {
  readonly id: U7StorySkinId;
  readonly worldLabel: string;
  readonly unitLabel: string;
  readonly hintLead: string;
  readonly qaThemeBadge: string;
  readonly qaThemeTitle: string;
  readonly qaCodes: readonly [string, string, string, string, string, string];
  readonly qaItemName: string;
  readonly ccCaseBadge: string;
  readonly ccUnitSubject: string;
  readonly ccPartName: string;
  readonly ccMaterialA: string;
  readonly ccMaterialB: string;
  readonly ccRopeItem: string;
  readonly s1Pure: (display: string) => string;
  readonly s1ZeroTenths: (display: string) => string;
  readonly s1General: (display: string) => string;
  readonly s2CmPart: string;
  readonly s2CmPrompt: (cm: number) => string;
  readonly s2MPatPart: string;
  readonly s2MPrompt: (m: string) => string;
  readonly s2CompPart: string;
  readonly s2CompPrompt: (m: number, cm: number) => string;
  readonly s3Context: string;
  readonly s3Pairs: readonly [string, string][];
  readonly s4Add: (a: string, b: string) => string;
  readonly s4WholeSub: (a: string, b: string) => string;
  readonly s4BorrowSub: (a: string, b: string) => string;
  readonly s5ReverseSets: readonly [string, string, string][];
  readonly s5BallastParts: readonly [string, string, string, string];
}

export const U7_STORY_SKINS: readonly U7StorySkinSpec[] = [
  {
    id: 'f1_timing',
    worldLabel: '極速賽道計時塔',
    unitLabel: '秒',
    hintLead: '核對賽道計時塔數據時，',
    qaThemeBadge: '極速計時晶片池',
    qaThemeTitle: '極速賽道計時塔：6 筆秒數 3 問推理',
    qaCodes: ['1 號車', '2 號車', '3 號車', '4 號車', '5 號車', '6 號車'],
    qaItemName: '計時晶片',
    ccCaseBadge: '極速計時法庭',
    ccUnitSubject: '賽車紅車',
    ccPartName: '碳纖尾翼',
    ccMaterialA: '前翼組件',
    ccMaterialB: '配重模組',
    ccRopeItem: '賽道安全帶',
    s1Pure: (d) => `極速賽道計時塔設定 ${d} 秒，點亮 1、0.1 與 0.01 晶片！`,
    s1ZeroTenths: (d) => `賽道單段計時基準為 ${d} 秒，注意十分位並點亮晶片！`,
    s1General: (d) => `計時塔目標讀數 ${d} 秒，依位值點亮對應晶片（滿 10 進位）！`,
    s2CmPart: '碳纖尾翼寬度',
    s2CmPrompt: (c) => `極速賽道整備單寫碳纖尾翼寬 ${c} 公分，換算成公尺是多少？`,
    s2MPatPart: '前鼻翼總寬',
    s2MPrompt: (m) => `極速賽車前鼻翼規格 ${m} 公尺，換算成公分是多少公分？`,
    s2CompPart: '底板擾流條長',
    s2CompPrompt: (m, c) => `技師量出底板擾流條 ${m} 公尺 ${c} 公分，寫成公尺是多少？`,
    s3Context: '極速賽道計時塔比對兩輛賽車的單圈秒數，選出正確大小關係！',
    s3Pairs: [
      ['極光 07 號', '銀箭 14 號'],
      ['閃電 22 號', '藍鯊 31 號'],
    ],
    s4Add: (a, b) => `極速進站換胎花 ${a} 秒，調前翼再花 ${b} 秒，共花幾秒？`,
    s4WholeSub: (a, b) => `標準進站目標 ${a} 秒，賽車實際花 ${b} 秒，比標準快幾秒？`,
    s4BorrowSub: (a, b) => `上一圈進站花 ${a} 秒，這圈縮短到 ${b} 秒，進步了幾秒？`,
    s5ReverseSets: [
      ['極光號', '藍箭號', '銀翼號'],
      ['閃電號', '赤隼號', '星塵號'],
    ],
    s5BallastParts: ['碳纖前翼片', '側箱導流板', '底板配重塊', '尾翼平衡片'],
  },
  {
    id: 'kart_circuit',
    worldLabel: '金幣卡丁車賽道',
    unitLabel: '秒',
    hintLead: '核對金幣卡丁車碼表時，',
    qaThemeBadge: '卡丁衝刺紀錄池',
    qaThemeTitle: '金幣卡丁車賽道：6 筆衝刺秒數推理',
    qaCodes: ['紅菇車', '藍星車', '金幣車', '雲朵車', '閃電車', '彩虹車'],
    qaItemName: '衝刺晶片',
    ccCaseBadge: '卡丁賽道法庭',
    ccUnitSubject: '紅菇卡丁車',
    ccPartName: '加速跳台尾翼',
    ccMaterialA: '加速菇燃料罐',
    ccMaterialB: '金幣電池組',
    ccRopeItem: '賽道起跑彩帶',
    s1Pure: (d) => `金幣卡丁車衝刺省下 ${d} 秒，點亮 1、0.1 與 0.01 晶片！`,
    s1ZeroTenths: (d) => `卡丁車吃加速菇計時 ${d} 秒，留意十分位 0 並點亮晶片！`,
    s1General: (d) => `卡丁車單圈衝刺紀錄 ${d} 秒，點亮對應的位值晶片組！`,
    s2CmPart: '卡丁衝刺閘門寬',
    s2CmPrompt: (c) => `金幣卡丁車衝刺閘門寬 ${c} 公分，換算成公尺是多少？`,
    s2MPatPart: '加速道起跑線',
    s2MPrompt: (m) => `卡丁車加速道起跑線寬 ${m} 公尺，換算成公分是多少公分？`,
    s2CompPart: '彎道護欄長度',
    s2CompPrompt: (m, c) => `卡丁車彎道護欄長 ${m} 公尺 ${c} 公分，寫成公尺是多少？`,
    s3Context: '金幣卡丁車賽道比較兩輛卡丁車的衝刺秒數，選出正確大小！',
    s3Pairs: [
      ['紅菇卡丁車', '藍星卡丁車'],
      ['金幣衝刺車', '彩虹漂移車'],
    ],
    s4Add: (a, b) => `卡丁車過彎花 ${a} 秒，直線衝刺花 ${b} 秒，兩段合計幾秒？`,
    s4WholeSub: (a, b) => `原本單段需 ${a} 秒，吃加速菇縮到 ${b} 秒，快了幾秒？`,
    s4BorrowSub: (a, b) => `第一圈衝刺花 ${a} 秒，第二圈進步到 ${b} 秒，相差幾秒？`,
    s5ReverseSets: [
      ['金幣車', '加速菇車', '彩虹車'],
      ['紅星車', '雲端車', '閃電車'],
    ],
    s5BallastParts: ['輕量車殼片', '卡丁穩定翼', '輪軸配重片', '彎道平衡片'],
  },
  {
    id: 'mecha_thruster',
    worldLabel: '星際機甲能量艙',
    unitLabel: '千瓦',
    hintLead: '檢視機甲能量表時，',
    qaThemeBadge: '機甲點火計時池',
    qaThemeTitle: '星際機甲能量艙：6 筆點火秒數推理',
    qaCodes: ['零號機', '一號機', '二號機', '三號機', '四號機', '五號機'],
    qaItemName: '點火晶片',
    ccCaseBadge: '機甲能量法庭',
    ccUnitSubject: '零號機甲',
    ccPartName: '機甲翼板支架',
    ccMaterialA: '主推進電池',
    ccMaterialB: '副推進電池',
    ccRopeItem: '能量艙導線',
    s1Pure: (d) => `星際機甲核心表顯示 ${d} 單位，點亮 1、0.1 與 0.01 晶片！`,
    s1ZeroTenths: (d) => `機甲能量艙感測讀數 ${d}，看清十分位 0 並點亮晶片！`,
    s1General: (d) => `機甲推進器功率輸出 ${d}，點亮對應的位值方塊組合！`,
    s2CmPart: '機甲翼板邊長',
    s2CmPrompt: (c) => `星際機甲推進器噴口寬 ${c} 公分，換算成公尺是多少？`,
    s2MPatPart: '能量艙裝甲門寬',
    s2MPrompt: (m) => `星際機甲裝甲艙門寬 ${m} 公尺，換算成公分是多少公分？`,
    s2CompPart: '推進導流翼長',
    s2CompPrompt: (m, c) => `機甲核心導流翼長 ${m} 公尺 ${c} 公分，寫成公尺是多少？`,
    s3Context: '星際機甲能量艙比對兩座推進器的功率讀數，選出大小關係！',
    s3Pairs: [
      ['左翼推進器', '右翼推進器'],
      ['零號核心艙', '二號核心艙'],
    ],
    s4Add: (a, b) => `主推進器輸出 ${a} 千瓦，副推進器輸出 ${b} 千瓦，合計幾千瓦？`,
    s4WholeSub: (a, b) => `機甲能量艙上限 ${a} 千瓦，啟動耗去 ${b} 千瓦，還剩幾千瓦？`,
    s4BorrowSub: (a, b) => `左翼推進輸出 ${a} 千瓦，右翼輸出 ${b} 千瓦，兩座相差幾千瓦？`,
    s5ReverseSets: [
      ['零號機甲', '銀翼機甲', '星盾機甲'],
      ['光束機甲', '雷霆機甲', '蒼穹機甲'],
    ],
    s5BallastParts: ['裝甲翼板片', '推進穩壓片', '核心配重片', '護盾襯墊片'],
  },
  {
    id: 'deep_sea_probe',
    worldLabel: '海研號深海探測',
    unitLabel: '公斤',
    hintLead: '讀取海研號聲納紀錄時，',
    qaThemeBadge: '深海聲納回波池',
    qaThemeTitle: '海研號深海探測：6 筆回波秒數推理',
    qaCodes: ['海研甲', '海研乙', '海研丙', '海研丁', '海研戊', '海研己'],
    qaItemName: '聲納晶片',
    ccCaseBadge: '深海探測法庭',
    ccUnitSubject: '海研一號艇',
    ccPartName: '聲納探測翼',
    ccMaterialA: '深海岩石樣本',
    ccMaterialB: '海底泥砂樣本',
    ccRopeItem: '深海測深纜繩',
    s1Pure: (d) => `海研號樣本秤顯示 ${d} 公斤，點亮 1、0.1 與 0.01 晶片！`,
    s1ZeroTenths: (d) => `深海探測聲納紀錄 ${d} 公斤，留意十分位 0 並點亮晶片！`,
    s1General: (d) => `海研號感測樣本重 ${d} 公斤，依位值點亮對應的晶片組！`,
    s2CmPart: '深海聲納天線長',
    s2CmPrompt: (c) => `海研號聲納天線長 ${c} 公分，換算成公尺是多少？`,
    s2MPatPart: '深海機械臂展開',
    s2MPrompt: (m) => `潛艇深海機械臂長 ${m} 公尺，換算成公分是多少公分？`,
    s2CompPart: '深海採樣箱寬',
    s2CompPrompt: (m, c) => `海研號深海採樣箱寬 ${m} 公尺 ${c} 公分，寫成公尺是多少？`,
    s3Context: '海研號深海探測比對兩組聲納感測數值，選出正確大小關係！',
    s3Pairs: [
      ['海研一號艙', '海研二號艙'],
      ['深潛聲納甲', '深潛聲納乙'],
    ],
    s4Add: (a, b) => `海研號採集岩樣 ${a} 公斤與泥樣 ${b} 公斤，總重幾公斤？`,
    s4WholeSub: (a, b) => `探測採樣籃上限 ${a} 公斤，已裝 ${b} 公斤樣本，還能裝幾公斤？`,
    s4BorrowSub: (a, b) => `甲區樣本重 ${a} 公斤，乙區樣本重 ${b} 公斤，兩區相差幾公斤？`,
    s5ReverseSets: [
      ['海研一號', '深潛二號', '聲納三號'],
      ['藍鯨艇', '珊瑚艇', '海馬艇'],
    ],
    s5BallastParts: ['潛艇壓載片', '聲納平衡片', '探測艙配重片', '採樣穩定片'],
  },
] as const;

export const U7_SKIN_MAP: Readonly<Record<U7StorySkinId, U7StorySkinSpec>> = {
  f1_timing: U7_STORY_SKINS[0],
  kart_circuit: U7_STORY_SKINS[1],
  mecha_thruster: U7_STORY_SKINS[2],
  deep_sea_probe: U7_STORY_SKINS[3],
};

export interface U7ThinkingSkinOptions {
  skinId?: U7StorySkinId;
  excludeSkinId?: U7StorySkinId;
}

export interface Unit07DecimalCandidatePayload {
  /** 純百分位整數，絕不使用浮點數比較 */
  centis: number;
  display: string;
}

export type Unit07QuestionAskerQuestion = QuestionAskerQuestion<Unit07DecimalCandidatePayload> & {
  skinId: U7StorySkinId;
  storyContext: string;
};

export type Unit07ContradictionCourtQuestion = ContradictionCourtQuestion & {
  skinId: U7StorySkinId;
  storyContext: string;
};

function buildDecimalPrompts(
  candidates: readonly QuestionAskerCandidate<Unit07DecimalCandidatePayload>[]
): QuestionAskerPrompt[] {
  const defs: Array<{ id: string; text: string; test: (centis: number) => boolean }> = [
    {
      id: 'u7-q-fast-150',
      text: '比 1.50 秒快（秒數小於 1.50）嗎？',
      test: (c) => c < 150,
    },
    {
      id: 'u7-q-fast-200',
      text: '比 2.00 秒快（秒數小於 2.00）嗎？',
      test: (c) => c < 200,
    },
    {
      id: 'u7-q-fast-250',
      text: '比 2.50 秒快（秒數小於 2.50）嗎？',
      test: (c) => c < 250,
    },
    {
      id: 'u7-q-t-zero',
      text: '十分位數字是 0 嗎？',
      test: (c) => splitCentis(c).tenths === 0,
    },
    {
      id: 'u7-q-t-ge5',
      text: '十分位數字大於或等於 5 嗎？',
      test: (c) => splitCentis(c).tenths >= 5,
    },
    {
      id: 'u7-q-h-zero',
      text: '百分位數字是 0（末尾為 0）嗎？',
      test: (c) => splitCentis(c).hundredths === 0,
    },
    {
      id: 'u7-q-h-ge5',
      text: '百分位數字大於或等於 5 嗎？',
      test: (c) => splitCentis(c).hundredths >= 5,
    },
    {
      id: 'u7-q-h-gt-t',
      text: '百分位數字比十分位數字大嗎？',
      test: (c) => {
        const s = splitCentis(c);
        return s.hundredths > s.tenths;
      },
    },
    {
      id: 'u7-q-h-even',
      text: '百分位數字是雙數（0、2、4、6、8）嗎？',
      test: (c) => splitCentis(c).hundredths % 2 === 0,
    },
  ];

  return defs.map((d) => ({
    id: d.id,
    text: d.text,
    truthByCandidateId: Object.fromEntries(candidates.map((c) => [c.id, d.test(c.payload.centis)])),
  }));
}

function sampleSixDistinctCentis(rng: ThinkingRngFn): number[] {
  const chosen = new Set<number>();
  // 刻意混入 1 個十分位為 0（如 1.08）與 1 個末尾為 0（如 2.40，避開 1.50/2.00/2.50 門檻）強化位值感
  chosen.add(toCentis(thinkingPickOne([1, 2, 3], rng), 0, thinkingRandInt(2, 9, rng)));
  chosen.add(toCentis(thinkingPickOne([1, 2, 3], rng), thinkingPickOne([1, 2, 3, 4, 6, 7, 8, 9], rng), 0));

  while (chosen.size < 6) {
    const ones = thinkingPickOne([0, 1, 2, 3], rng);
    const tenths = thinkingRandInt(0, 9, rng);
    const hundredths = thinkingRandInt(0, 9, rng);
    const val = toCentis(ones, tenths, hundredths);
    if (val < 30 || val === 150 || val === 200 || val === 250) continue;
    chosen.add(val);
  }
  return thinkingShuffle(Array.from(chosen), rng);
}

/** 生成第 7 單元《小數》【3 問猜真相】題目（純 centis 整數零浮點誤差） */
export function generateUnit07QuestionAsker(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  skinOptions?: U7ThinkingSkinOptions
): Unit07QuestionAskerQuestion {
  const skin = skinOptions?.skinId
    ? U7_SKIN_MAP[skinOptions.skinId]
    : pickNextStorySkin(U7_STORY_SKINS, skinOptions?.excludeSkinId, rng);

  const [question] = generateFreshProcedural<Unit07QuestionAskerQuestion>({
    deckKey: 'math-4a-unit07:stage5:qa',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 28,
    getSignature: (q) => q.signature,
    generator: (r) => {
      for (let attempt = 0; attempt < 120; attempt++) {
        const values = sampleSixDistinctCentis(r);
        const candidates: QuestionAskerCandidate<Unit07DecimalCandidatePayload>[] = values.map(
          (centis, idx) => {
            const display = formatCentis(centis, { fixedTwo: true });
            return {
              id: `u7-qa-c-${idx}`,
              code: skin.qaCodes[idx],
              label: `${display} 秒`,
              payload: { centis, display },
            };
          }
        );
        const candIds = candidates.map((c) => c.id);
        const target = thinkingPickOne(candidates, r);
        const selected = selectSolvableQuestionSet(
          candIds,
          buildDecimalPrompts(candidates),
          target.id,
          r,
          5
        );
        if (!selected) continue;

        const sig = `u7-qa-${[...values].sort((a, b) => a - b).join('_')}-t-${target.payload.centis}`;
        return {
          kind: 'question_asker' as const,
          id: sig,
          signature: sig,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}從 6 筆二位小數秒數藏了 1 筆，3 問內鎖定！`,
          themeBadge: skin.qaThemeBadge,
          themeTitle: skin.qaThemeTitle,
          maxQuestions: 3,
          candidates,
          questions: selected.questions,
          targetId: target.id,
          witnessQuestionIds: selected.witnessQuestionIds,
          revealSummary: `秘密${skin.qaItemName}是「${target.code}（${target.payload.display} 秒）」！`,
        };
      }

      // 驗證過的決定性保底組合
      const fbVals = thinkingShuffle([84, 108, 165, 207, 240, 362], r);
      const candidates = fbVals.map((centis, idx) => {
        const display = formatCentis(centis, { fixedTwo: true });
        return {
          id: `u7-qa-c-${idx}`,
          code: skin.qaCodes[idx],
          label: `${display} 秒`,
          payload: { centis, display },
        };
      });
      const target = candidates[0];
      const selected = selectSolvableQuestionSet(
        candidates.map((c) => c.id),
        buildDecimalPrompts(candidates),
        target.id,
        r,
        5
      )!;
      const sig = `u7-qa-fb-${target.payload.centis}`;
      return {
        kind: 'question_asker' as const,
        id: sig,
        signature: sig,
        skinId: skin.id,
        storyContext: `${skin.worldLabel}從 6 筆二位小數秒數藏了 1 筆，3 問內鎖定！`,
        themeBadge: skin.qaThemeBadge,
        themeTitle: skin.qaThemeTitle,
        maxQuestions: 3,
        candidates,
        questions: selected.questions,
        targetId: target.id,
        witnessQuestionIds: selected.witnessQuestionIds,
        revealSummary: `秘密${skin.qaItemName}是「${target.code}（${target.payload.display} 秒）」！`,
      };
    },
  });
  return question;
}

/** 6 種第 7 單元動態隨機矛盾模板（純 centis 整數零浮點，皆附雙見證世界驗證） */
export function generateUnit07ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  skinOptions?: U7ThinkingSkinOptions
): Unit07ContradictionCourtQuestion {
  const skin = skinOptions?.skinId
    ? U7_SKIN_MAP[skinOptions.skinId]
    : pickNextStorySkin(U7_STORY_SKINS, skinOptions?.excludeSkinId, rng);

  const templatePool: readonly {
    templateId: string;
    build: (r: ThinkingRngFn) => Unit07ContradictionCourtQuestion;
  }[] = [
    // 模板 1：比基準 1.2 秒快 vs 實際跑了 1.25 秒
    {
      templateId: 'u7_faster_but_larger_sec',
      build: (r) => {
        const whole = thinkingPickOne([1, 2, 3], r);
        const tenths = thinkingRandInt(1, 8, r);
        const baseCentis = toCentis(whole, tenths, 0);
        const extra = thinkingRandInt(3, 9, r);
        const slowerCentis = baseCentis + extra;
        const baseText = `${whole}.${tenths}`;
        const slowerText = formatCentis(slowerCentis, { fixedTwo: true });

        interface World {
          redCentis: number;
          sameTrack: boolean;
          precisionHundredth: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => w.redCentis < baseCentis },
            { id: 'c2', satisfies: (w) => w.redCentis === slowerCentis },
            { id: 'n1', satisfies: (w) => w.sameTrack },
            { id: 'n2', satisfies: (w) => w.precisionHundredth },
          ],
          ['c1', 'c2'],
          { redCentis: baseCentis - 4, sameTrack: true, precisionHundredth: true },
          { redCentis: slowerCentis, sameTrack: true, precisionHundredth: true },
          [baseCentis - 10, baseCentis, slowerCentis, slowerCentis + 5].map((redCentis) => ({
            redCentis,
            sameTrack: true,
            precisionHundredth: true,
          }))
        );
        const sig = `u7-cc-fast-${baseCentis}-${slowerCentis}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u7_faster_but_larger_sec',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：${skin.ccUnitSubject}快慢紀錄打架！`,
          rawClues: [
            { id: 'c1', speaker: '廣播通報', text: `${skin.ccUnitSubject}這一段比基準時間 ${baseText} 秒還要快！` },
            { id: 'c2', speaker: '電子碼表', text: `${skin.ccUnitSubject}這一段實際耗時 ${slowerText} 秒。` },
            { id: 'n1', speaker: '測時裁判', text: '基準時間與這次測試都是測量同一段距離。' },
            { id: 'n2', speaker: '計時工程師', text: '計時器精準到百分位（0.01 秒）。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `跑越快代表花的秒數越少！${slowerText} 秒比 ${baseText}0 秒多（比較慢），不可能比 ${baseText} 秒快！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `${baseText} 秒只有一位小數，不能和二位小數 ${slowerText} 秒比大小。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: '速度越快，碼表顯示的秒數應該越大才對。',
            },
          ],
          resolutionSummary: `速度越快秒數越少，${slowerText} 秒比 ${baseText}0 秒多，所以比較慢！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}比對秒數快慢線索，揪出矛盾的兩張卡！`,
        };
      },
    },

    // 模板 2：公尺公分換算漏寫十分位 0（如 1 公尺 6 公分 vs 1.6 公尺）
    {
      templateId: 'u7_meter_cm_missing_zero',
      build: (r) => {
        const m = thinkingPickOne([1, 2, 3], r);
        const cm = thinkingRandInt(2, 9, r);
        const trueCentis = m * 100 + cm;
        const wrongCentis = m * 100 + cm * 10;

        interface World {
          lengthCm: number;
          longerThanM: boolean;
          rulerInCm: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => w.lengthCm === trueCentis },
            { id: 'c2', satisfies: (w) => w.lengthCm === wrongCentis },
            { id: 'n1', satisfies: (w) => w.longerThanM && w.lengthCm > m * 100 },
            { id: 'n2', satisfies: (w) => w.rulerInCm },
          ],
          ['c1', 'c2'],
          { lengthCm: trueCentis, longerThanM: true, rulerInCm: true },
          { lengthCm: wrongCentis, longerThanM: true, rulerInCm: true },
          [trueCentis, wrongCentis].map((lengthCm) => ({
            lengthCm,
            longerThanM: true,
            rulerInCm: true,
          }))
        );
        const sig = `u7-cc-cmzero-${m}-${cm}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u7_meter_cm_missing_zero',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：${skin.ccPartName}捲尺換算單打架！`,
          rawClues: [
            { id: 'c1', speaker: '捲尺實測', text: `這件${skin.ccPartName}長度剛好是 ${m} 公尺 ${cm} 公分。` },
            { id: 'c2', speaker: '整備記錄單', text: `換算成公尺後，這件${skin.ccPartName}是 ${m}.${cm} 公尺。` },
            { id: 'n1', speaker: '檢修技師', text: `${skin.ccPartName}總長度確實比 ${m} 公尺長一些。` },
            { id: 'n2', speaker: '工具紀錄', text: '1 公尺等於 100 公分，捲尺以 1 公分為一格。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `${cm} 公分是 0.0${cm} 公尺，應寫成 ${m}.0${cm} 公尺；${m}.${cm} 公尺其實是 ${m} 公尺 ${cm}0 公分！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `1 公尺只有 10 公分，所以 ${cm} 公分不能換成小數。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `長度既然比 ${m} 公尺長，就一定超過 ${m + 1} 公尺。`,
            },
          ],
          resolutionSummary: `${m} 公尺 ${cm} 公分是 ${m}.0${cm} 公尺，十分位一定要補 0 佔位！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}核對長度換算紀錄，揪出打架的兩張！`,
        };
      },
    },

    // 模板 3：字數越多越大迷思（如 1.3 比 1.28 輕）
    {
      templateId: 'u7_more_digits_bigger_myth',
      build: (r) => {
        const w = thinkingPickOne([1, 2, 3], r);
        const t = thinkingRandInt(2, 8, r);
        const h = thinkingRandInt(5, 9, r);
        const aCentis = toCentis(w, t, 0);
        const bCentis = toCentis(w, t - 1, h);
        const aText = `${w}.${t}`;
        const bText = formatCentis(bCentis, { fixedTwo: true });

        interface World {
          partA: number;
          partB: number;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (x) => x.partA === aCentis && x.partA < x.partB },
            { id: 'c2', satisfies: (x) => x.partB === bCentis },
            { id: 'n1', satisfies: (x) => x.partA > w * 100 && x.partB > w * 100 },
            { id: 'n2', satisfies: (x) => x.partA < (w + 1) * 100 && x.partB < (w + 1) * 100 },
          ],
          ['c1', 'c2'],
          { partA: aCentis, partB: aCentis + 8 },
          { partA: bCentis - 3, partB: bCentis },
          [{ partA: aCentis, partB: bCentis }]
        );
        const sig = `u7-cc-cmp-${aCentis}-${bCentis}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u7_more_digits_bigger_myth',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：兩組零件重量比較報告打架！`,
          rawClues: [
            { id: 'c1', speaker: '配重紀錄員', text: `${skin.ccMaterialA}重 ${aText} 公斤，而且比${skin.ccMaterialB}還輕。` },
            { id: 'c2', speaker: '電子磅秤', text: `${skin.ccMaterialB}的實際重量是 ${bText} 公斤。` },
            { id: 'n1', speaker: '領料單', text: `${skin.ccMaterialA}和${skin.ccMaterialB}都超過 ${w} 公斤。` },
            { id: 'n2', speaker: '上限規定', text: `${skin.ccMaterialA}和${skin.ccMaterialB}都不滿 ${w + 1} 公斤。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `比大小要從左邊一格格比！${aText} ＝ ${aText}0，十分位 ${t} 比 ${t - 1} 大，所以${skin.ccMaterialA}其實比較重！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `小數點後面字數越長就一定越大，${bText} 應該比 ${aText} 重。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `兩組零件都在 ${w} 到 ${w + 1} 公斤之間，所以一定一樣重。`,
            },
          ],
          resolutionSummary: `${aText} 公斤等於 ${aText}0 公斤，比 ${bText} 公斤重，不能只看字數長短！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}檢驗重量大小報告，找出互相衝突的兩張！`,
        };
      },
    },

    // 模板 4：末尾 0 等值矛盾（2.5 vs 2.50 宣稱比較大）
    {
      templateId: 'u7_trailing_zero_value',
      build: (r) => {
        const w = thinkingPickOne([1, 2, 3, 4], r);
        const t = thinkingRandInt(1, 9, r);
        const val = toCentis(w, t, 0);

        interface World {
          chipA: number;
          chipB: number;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (x) => x.chipA === val && x.chipB === val },
            { id: 'c2', satisfies: (x) => x.chipB > x.chipA },
            { id: 'n1', satisfies: (x) => splitCentis(x.chipA).whole === w && splitCentis(x.chipB).whole === w },
            { id: 'n2', satisfies: (x) => splitCentis(x.chipA).tenths === t && splitCentis(x.chipB).tenths === t },
          ],
          ['c1', 'c2'],
          { chipA: val, chipB: val },
          { chipA: val, chipB: val + 5 },
          [{ chipA: val, chipB: val }]
        );
        const sig = `u7-cc-trail0-${w}-${t}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u7_trailing_zero_value',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：雙晶片末尾 0 數值報告打架！`,
          rawClues: [
            { id: 'c1', speaker: '螢幕顯示', text: `甲${skin.qaItemName}數值是 ${w}.${t}，乙${skin.qaItemName}數值是 ${w}.${t}0。` },
            { id: 'c2', speaker: '檢核紀錄員', text: `乙${skin.qaItemName}後面多了一個 0，所以數值比甲還要大！` },
            { id: 'n1', speaker: '位值檢查', text: `兩顆${skin.qaItemName}的個位數字都是 ${w}。` },
            { id: 'n2', speaker: '十分位檢查', text: `兩顆${skin.qaItemName}的十分位數字都是 ${t}。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `小數最後面的 0 表示百分位是 0 顆，${w}.${t} 和 ${w}.${t}0 大小完全相等，沒有誰比較大！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '任何數字後面多寫一個 0，就一定會變成原來的 10 倍。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `只要個位和十分位一樣，所有二位小數就全部相等（像 ${w}.${t}5 也一樣）。`,
            },
          ],
          resolutionSummary: `小數末尾補 0 不改變數值大小，${w}.${t} 與 ${w}.${t}0 完全相等！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}比對末尾 0 晶片紀錄，揪出矛盾的兩條！`,
        };
      },
    },

    // 模板 5：小數直式加法小數點未對齊（如 1.2 + 0.35 宣稱結果為 0.47）
    {
      templateId: 'u7_decimal_add_misaligned',
      build: (r) => {
        const aOnes = thinkingPickOne([1, 2, 3], r);
        const aTenths = thinkingRandInt(2, 6, r);
        const bTenths = thinkingRandInt(1, 3, r);
        const bHund = thinkingRandInt(2, 7, r);
        const aCentis = toCentis(aOnes, aTenths, 0);
        const bCentis = toCentis(0, bTenths, bHund);
        const trueSum = aCentis + bCentis;
        const wrongSum = aOnes * 10 + aTenths + bCentis; // 錯把 a 當成百分位對齊

        interface World {
          totalCentis: number;
          exceedsA: boolean;
          usesTwoDp: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (x) => x.totalCentis === trueSum },
            { id: 'c2', satisfies: (x) => x.totalCentis === wrongSum },
            { id: 'n1', satisfies: (x) => x.exceedsA && x.totalCentis > bCentis },
            { id: 'n2', satisfies: (x) => x.usesTwoDp },
          ],
          ['c1', 'c2'],
          { totalCentis: trueSum, exceedsA: true, usesTwoDp: true },
          { totalCentis: wrongSum, exceedsA: true, usesTwoDp: true },
          [trueSum, wrongSum].map((totalCentis) => ({
            totalCentis,
            exceedsA: true,
            usesTwoDp: true,
          }))
        );
        const aText = `${aOnes}.${aTenths}`;
        const bText = formatCentis(bCentis, { fixedTwo: true });
        const trueText = formatCentis(trueSum, { fixedTwo: true });
        const wrongText = formatCentis(wrongSum, { fixedTwo: true });
        const sig = `u7-cc-add-align-${aCentis}-${bCentis}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u7_decimal_add_misaligned',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：兩組裝備總重紀錄打架了！`,
          rawClues: [
            { id: 'c1', speaker: '電子磅秤', text: `${skin.ccMaterialA} ${aText} 公斤加${skin.ccMaterialB} ${bText} 公斤，總重 ${trueText} 公斤。` },
            { id: 'c2', speaker: '手抄帳本', text: `我把 ${aText} 和 ${bText} 靠右對齊相加，算出的總重是 ${wrongText} 公斤。` },
            { id: 'n1', speaker: '整備助手', text: `合併後的總重一定比單獨的 ${bText} 公斤${skin.ccMaterialB}重。` },
            { id: 'n2', speaker: '秤重說明', text: '電子秤可精準顯示到小數點後兩位（百分位）。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `小數加減必須「對齊小數點」！${aText} 等於 ${aText}0，加上 ${bText} 應是 ${trueText}，靠右對齊會把位值算錯！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '所有直式加法都要把最右邊的數字上下對齊，不需要管小數點。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `${aText} 只有一位小數，不能和二位小數 ${bText} 直接相加。`,
            },
          ],
          resolutionSummary: `小數直式相加必先對齊小數點，${aText}0 ＋ ${bText} ＝ ${trueText} 公斤！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}查驗小數加法總重表，找出打架的兩條！`,
        };
      },
    },

    // 模板 6：整數減二位小數忘了向個位退位（如 5 - 1.25 算成 4.25）
    {
      templateId: 'u7_whole_minus_copy_down',
      build: (r) => {
        const topOnes = thinkingPickOne([4, 5, 6, 7], r);
        const bOnes = thinkingRandInt(1, topOnes - 2, r);
        const bTenths = thinkingRandInt(2, 7, r);
        const bHund = thinkingRandInt(3, 8, r);
        const topCentis = toCentis(topOnes, 0, 0);
        const bCentis = toCentis(bOnes, bTenths, bHund);
        const trueDiff = topCentis - bCentis;
        const wrongDiff = toCentis(topOnes - bOnes, bTenths, bHund);

        interface World {
          remainCentis: number;
          lessThanTop: boolean;
          positive: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (x) => x.remainCentis === trueDiff },
            { id: 'c2', satisfies: (x) => x.remainCentis === wrongDiff },
            { id: 'n1', satisfies: (x) => x.lessThanTop && x.remainCentis < topCentis },
            { id: 'n2', satisfies: (x) => x.positive && x.remainCentis > 0 },
          ],
          ['c1', 'c2'],
          { remainCentis: trueDiff, lessThanTop: true, positive: true },
          { remainCentis: wrongDiff, lessThanTop: true, positive: true },
          [trueDiff, wrongDiff].map((remainCentis) => ({
            remainCentis,
            lessThanTop: true,
            positive: true,
          }))
        );
        const bText = formatCentis(bCentis, { fixedTwo: true });
        const trueText = formatCentis(trueDiff, { fixedTwo: true });
        const wrongText = formatCentis(wrongDiff, { fixedTwo: true });
        const sig = `u7-cc-wsub-${topOnes}-${bCentis}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u7_whole_minus_copy_down',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：${skin.ccRopeItem}剩餘長度打架！`,
          rawClues: [
            { id: 'c1', speaker: '雷射捲尺', text: `${topOnes} 公尺長的${skin.ccRopeItem}剪掉 ${bText} 公尺後，剩下 ${trueText} 公尺。` },
            { id: 'c2', speaker: '紀錄筆記', text: `算式 ${topOnes} － ${bText}，直接寫下來得到剩下 ${wrongText} 公尺。` },
            { id: 'n1', speaker: '器材組長', text: `剪掉一段之後，剩下的長度一定比原本的 ${topOnes} 公尺短。` },
            { id: 'n2', speaker: '安全紀錄', text: '剪完後還有剩下線材，長度大於 0 公尺。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `${topOnes} 要補寫成 ${topOnes}.00 再退位減 ${bText}，結果是 ${trueText}；不能把小數部分直接照抄下來！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '整數減小數只要整數減整數，後面小數點的部分照抄就好。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `因為 ${topOnes} 沒有小數點，所以不能減去二位小數 ${bText}。`,
            },
          ],
          resolutionSummary: `整數減小數應補上 .00 再借位，${topOnes}.00 － ${bText} ＝ ${trueText} 公尺！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}比對整數減小數紀錄，揪出矛盾的兩張卡！`,
        };
      },
    },
  ];

  const [question] = generateFreshProcedural<Unit07ContradictionCourtQuestion>({
    deckKey: 'math-4a-unit07:stage5:cc',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 24,
    getSignature: (q) => q.signature,
    generator: (r) => {
      const [chosen] = drawFreshItems({
        deckKey: 'math-4a-unit07:stage5:cc:templates',
        pool: templatePool,
        getId: (t) => t.templateId,
        count: 1,
        rng: r,
      });
      return chosen.build(r);
    },
  });
  return question;
}
