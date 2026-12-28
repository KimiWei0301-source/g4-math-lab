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
import { pickNextStorySkin } from '../../../utils/g4s2MathStorySkins';
import type { AngleType, SideType } from '../../../utils/triangleGeometry';

export type U6StorySkinId =
  | 'elf_shield'
  | 'mecha_hangar'
  | 'brick_workshop'
  | 'mushroom_jump';

export const U6_STORY_SKIN_IDS: readonly U6StorySkinId[] = [
  'elf_shield',
  'mecha_hangar',
  'brick_workshop',
  'mushroom_jump',
] as const;

export interface U6StorySkinSpec {
  readonly id: U6StorySkinId;
  readonly worldLabel: string;
  readonly objectName: string;
  readonly shortItem: string;
  readonly craftRole: string;
  readonly hintLead: string;
  readonly s1ClassifyContext: string;
  readonly s1ForgeContext: string;
  readonly s2Context: string;
  readonly s3Context: string;
  readonly s4Context: string;
  readonly s5ClueContext: string;
  readonly s5PegContext: string;
  readonly qaThemeBadge: string;
  readonly qaThemeTitle: string;
  readonly ccCaseBadge: string;
}

export const U6_STORY_SKINS: readonly U6StorySkinSpec[] = [
  {
    id: 'elf_shield',
    worldLabel: '精靈護盾鍛造所',
    objectName: '精靈護盾',
    shortItem: '護盾',
    craftRole: '鍛造學徒',
    hintLead: '檢驗精靈護盾時，',
    s1ClassifyContext: '精靈護盾鍛造所送來旋轉護盾，量測三邊長判斷三角形分類！',
    s1ForgeContext: '精靈鍛造爐備妥五根能量棒，自選三根拼出指定三角形護盾！',
    s2Context: '精靈護盾角度雷達啟動，用 90° 角尺檢驗三內角屬於哪一類！',
    s3Context: '精靈護盾鍛造所要在格點釘板畫出符合邊角條件的新護盾！',
    s4Context: '比對左右兩面全等精靈護盾，找出重合對應頂點與對應邊！',
    s5ClueContext: '精靈護盾庫藏四面護盾，依邊角線索排除並鎖定唯一真身！',
    s5PegContext: '精靈鍛造總監任務：在釘板畫出同時滿足雙條件的護盾！',
    qaThemeBadge: '精靈護盾檔案',
    qaThemeTitle: '精靈護盾鍛造所：6 面護盾 3 問推理',
    ccCaseBadge: '精靈鍛造法庭',
  },
  {
    id: 'mecha_hangar',
    worldLabel: '星際機甲整備塢',
    objectName: '機甲裝甲翼板',
    shortItem: '翼板',
    craftRole: '機甲整備員',
    hintLead: '檢修機甲翼板時，',
    s1ClassifyContext: '星際機甲整備塢拆下三角翼板，量測三邊長判斷它的分類！',
    s1ForgeContext: '機甲推進器支架備妥五根合金桿，挑三根拼出指定三角形！',
    s2Context: '機甲整備雷達掃描三角翼板，用 90° 角尺判別內角類型！',
    s3Context: '星際機甲整備塢要在格點藍圖設計符合邊角條件的裝甲片！',
    s4Context: '核對機甲左右對稱的全等裝甲翼板，找出對應頂點與對應邊！',
    s5ClueContext: '機甲機庫有四片待檢三角翼板，依邊角線索鎖定正確零件！',
    s5PegContext: '星際機甲總監任務：在藍圖釘板畫出滿足雙條件的裝甲翼板！',
    qaThemeBadge: '機甲翼板檔案',
    qaThemeTitle: '星際機甲整備塢：6 片翼板 3 問推理',
    ccCaseBadge: '機甲整備法庭',
  },
  {
    id: 'brick_workshop',
    worldLabel: '顆粒積木工坊',
    objectName: '顆粒積木桁架',
    shortItem: '積木片',
    craftRole: '積木拼裝師',
    hintLead: '拼搭顆粒積木桁架時，',
    s1ClassifyContext: '顆粒積木工坊拼好三角橋樑桁架，量測三邊判斷它的分類！',
    s1ForgeContext: '積木工坊準備五根彩色顆粒條，挑三根拼出指定三角桁架！',
    s2Context: '顆粒積木橋樑要測支撐角度，用 90° 角尺判別三角類型！',
    s3Context: '顆粒積木工坊要在底板格點拼出符合邊角條件的三角積木！',
    s4Context: '比對兩組全等的顆粒積木三角片，找出對應頂點與對應邊！',
    s5ClueContext: '積木工坊展示四組三角桁架，依線索排除找出唯一目標組！',
    s5PegContext: '顆粒積木總監任務：在底板格點畫出滿足雙條件的橋樑桁架！',
    qaThemeBadge: '積木桁架檔案',
    qaThemeTitle: '顆粒積木工坊：6 組積木 3 問推理',
    ccCaseBadge: '積木工坊法庭',
  },
  {
    id: 'mushroom_jump',
    worldLabel: '蘑菇跳台王國',
    objectName: '雲端三角跳板',
    shortItem: '跳板',
    craftRole: '跳台設計員',
    hintLead: '檢查雲端跳板斜坡時，',
    s1ClassifyContext: '蘑菇跳台王國運來雲端三角跳板，量三邊長判斷三角形分類！',
    s1ForgeContext: '蘑菇工匠備妥五根旗桿支架條，挑三根組裝指定三角跳台！',
    s2Context: '觀察蘑菇跳台與旗桿斜坡，用 90° 角尺判別銳直鈍角！',
    s3Context: '蘑菇跳台王國要在格點地圖設計符合邊角條件的新跳板！',
    s4Context: '核對兩組全等的蘑菇跳台零件，找出重合對應頂點與對應邊！',
    s5ClueContext: '雲端倉庫放著四面三角跳板，依線索排除鎖定唯一跳台零件！',
    s5PegContext: '蘑菇跳台設計任務：在格點畫出同時滿足雙條件的三角斜坡！',
    qaThemeBadge: '蘑菇跳台檔案',
    qaThemeTitle: '蘑菇跳台王國：6 面跳板 3 問推理',
    ccCaseBadge: '蘑菇王國法庭',
  },
] as const;

export const U6_SKIN_MAP: Readonly<Record<U6StorySkinId, U6StorySkinSpec>> = {
  elf_shield: U6_STORY_SKINS[0],
  mecha_hangar: U6_STORY_SKINS[1],
  brick_workshop: U6_STORY_SKINS[2],
  mushroom_jump: U6_STORY_SKINS[3],
};

export interface U6ThinkingSkinOptions {
  skinId?: U6StorySkinId;
  excludeSkinId?: U6StorySkinId;
}

export interface Unit06ShieldCandidatePayload {
  archetypeId: string;
  /** 供 MiniShieldPreview 繪圖用邊長 */
  sides: [number, number, number];
  /** 純整數（十分之一公分），所有比較皆用整數零浮點誤差 */
  sidesTenths: [number, number, number];
  displaySides: string;
  sideType: SideType;
  angleType: AngleType;
  rotationDeg: number;
  maxTenths: number;
  minTenths: number;
}

export type Unit06QuestionAskerQuestion = QuestionAskerQuestion<Unit06ShieldCandidatePayload> & {
  skinId: U6StorySkinId;
  storyContext: string;
};

export type Unit06ContradictionCourtQuestion = ContradictionCourtQuestion & {
  skinId: U6StorySkinId;
  storyContext: string;
};

interface ShieldBlueprint {
  archetypeId: string;
  sides: [number, number, number];
  sidesTenths: [number, number, number];
  displaySides: string;
  sideType: SideType;
  angleType: AngleType;
}

const SHIELD_POOL: readonly ShieldBlueprint[] = [
  { archetypeId: 'eq-5', sides: [5, 5, 5], sidesTenths: [50, 50, 50], displaySides: '5・5・5', sideType: 'equilateral', angleType: 'acute' },
  { archetypeId: 'eq-8', sides: [8, 8, 8], sidesTenths: [80, 80, 80], displaySides: '8・8・8', sideType: 'equilateral', angleType: 'acute' },
  { archetypeId: 'eq-9', sides: [9, 9, 9], sidesTenths: [90, 90, 90], displaySides: '9・9・9', sideType: 'equilateral', angleType: 'acute' },
  { archetypeId: 'iso-a-664', sides: [6, 6, 4], sidesTenths: [60, 60, 40], displaySides: '6・6・4', sideType: 'isosceles', angleType: 'acute' },
  { archetypeId: 'iso-a-885', sides: [8, 8, 5], sidesTenths: [80, 80, 50], displaySides: '8・8・5', sideType: 'isosceles', angleType: 'acute' },
  { archetypeId: 'iso-a-996', sides: [9, 9, 6], sidesTenths: [90, 90, 60], displaySides: '9・9・6', sideType: 'isosceles', angleType: 'acute' },
  { archetypeId: 'iso-r-6', sides: [6, 6, 8.5], sidesTenths: [60, 60, 85], displaySides: '6・6・約8.5', sideType: 'isosceles', angleType: 'right' },
  { archetypeId: 'iso-r-7', sides: [7, 7, 9.9], sidesTenths: [70, 70, 99], displaySides: '7・7・約9.9', sideType: 'isosceles', angleType: 'right' },
  { archetypeId: 'iso-o-558', sides: [5, 5, 8], sidesTenths: [50, 50, 80], displaySides: '5・5・8', sideType: 'isosceles', angleType: 'obtuse' },
  { archetypeId: 'iso-o-6610', sides: [6, 6, 10], sidesTenths: [60, 60, 100], displaySides: '6・6・10', sideType: 'isosceles', angleType: 'obtuse' },
  { archetypeId: 'sca-a-567', sides: [5, 6, 7], sidesTenths: [50, 60, 70], displaySides: '5・6・7', sideType: 'scalene', angleType: 'acute' },
  { archetypeId: 'sca-a-678', sides: [6, 7, 8], sidesTenths: [60, 70, 80], displaySides: '6・7・8', sideType: 'scalene', angleType: 'acute' },
  { archetypeId: 'sca-a-789', sides: [7, 8, 9], sidesTenths: [70, 80, 90], displaySides: '7・8・9', sideType: 'scalene', angleType: 'acute' },
  { archetypeId: 'sca-r-345', sides: [3, 4, 5], sidesTenths: [30, 40, 50], displaySides: '3・4・5', sideType: 'scalene', angleType: 'right' },
  { archetypeId: 'sca-r-6810', sides: [6, 8, 10], sidesTenths: [60, 80, 100], displaySides: '6・8・10', sideType: 'scalene', angleType: 'right' },
  { archetypeId: 'sca-o-468', sides: [4, 6, 8], sidesTenths: [40, 60, 80], displaySides: '4・6・8', sideType: 'scalene', angleType: 'obtuse' },
  { archetypeId: 'sca-o-5710', sides: [5, 7, 10], sidesTenths: [50, 70, 100], displaySides: '5・7・10', sideType: 'scalene', angleType: 'obtuse' },
];

const CARD_CODES = ['甲', '乙', '丙', '丁', '戊', '己'] as const;
const ROTATIONS = [0, 20, -22, 38, -36, 145, 180, -140] as const;

function buildShieldPrompts(
  candidates: readonly QuestionAskerCandidate<Unit06ShieldCandidatePayload>[]
): QuestionAskerPrompt[] {
  const defs: Array<{ id: string; text: string; test: (p: Unit06ShieldCandidatePayload) => boolean }> = [
    {
      id: 'u6-q-two-eq',
      text: '至少有兩條邊一樣長嗎？',
      test: (p) => p.sideType === 'isosceles' || p.sideType === 'equilateral',
    },
    {
      id: 'u6-q-all-eq',
      text: '三條邊全部一樣長嗎？',
      test: (p) => p.sideType === 'equilateral',
    },
    {
      id: 'u6-q-all-diff',
      text: '三條邊長通通不一樣嗎？',
      test: (p) => p.sideType === 'scalene',
    },
    {
      id: 'u6-q-right',
      text: '裡面有一個剛好 90° 的直角嗎？',
      test: (p) => p.angleType === 'right',
    },
    {
      id: 'u6-q-obtuse',
      text: '最大的角大於 90°（鈍角）嗎？',
      test: (p) => p.angleType === 'obtuse',
    },
    {
      id: 'u6-q-acute',
      text: '三個角全部都小於 90° 嗎？',
      test: (p) => p.angleType === 'acute',
    },
    {
      id: 'u6-q-max-ge-8',
      text: '最長邊大於或等於 8 公分嗎？',
      test: (p) => p.maxTenths >= 80,
    },
    {
      id: 'u6-q-max-ge-9',
      text: '最長邊大於或等於 9 公分嗎？',
      test: (p) => p.maxTenths >= 90,
    },
    {
      id: 'u6-q-min-le-5',
      text: '最短邊小於或等於 5 公分嗎？',
      test: (p) => p.minTenths <= 50,
    },
    {
      id: 'u6-q-min-le-6',
      text: '最短邊小於或等於 6 公分嗎？',
      test: (p) => p.minTenths <= 60,
    },
  ];

  return defs.map((d) => ({
    id: d.id,
    text: d.text,
    truthByCandidateId: Object.fromEntries(candidates.map((c) => [c.id, d.test(c.payload)])),
  }));
}

function toCandidates(
  blueprints: readonly ShieldBlueprint[],
  rng: ThinkingRngFn,
  shortItem: string
): QuestionAskerCandidate<Unit06ShieldCandidatePayload>[] {
  return blueprints.map((bp, idx) => ({
    id: `u6-qa-c-${idx}`,
    code: `${CARD_CODES[idx]} 號`,
    label: `${shortItem}（${bp.displaySides}）`,
    payload: {
      archetypeId: bp.archetypeId,
      sides: [...bp.sides] as [number, number, number],
      sidesTenths: [...bp.sidesTenths] as [number, number, number],
      displaySides: bp.displaySides,
      sideType: bp.sideType,
      angleType: bp.angleType,
      rotationDeg: thinkingPickOne(ROTATIONS, rng),
      maxTenths: Math.max(...bp.sidesTenths),
      minTenths: Math.min(...bp.sidesTenths),
    },
  }));
}

/** 生成第 6 單元《三角形》【3 問猜真相】題目（經決策樹驗證必可於 3 問內唯一鎖定） */
export function generateUnit06QuestionAsker(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  skinOptions?: U6ThinkingSkinOptions
): Unit06QuestionAskerQuestion {
  const skin = skinOptions?.skinId
    ? U6_SKIN_MAP[skinOptions.skinId]
    : pickNextStorySkin(U6_STORY_SKINS, skinOptions?.excludeSkinId, rng);

  const [question] = generateFreshProcedural<Unit06QuestionAskerQuestion>({
    deckKey: 'math-4a-unit06:stage5:qa',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 28,
    getSignature: (q) => q.signature,
    generator: (r) => {
      for (let attempt = 0; attempt < 120; attempt++) {
        const picked6 = thinkingShuffle(SHIELD_POOL, r).slice(0, 6);
        const candidates = toCandidates(picked6, r, skin.shortItem);
        const candIds = candidates.map((c) => c.id);
        const target = thinkingPickOne(candidates, r);
        const allPrompts = buildShieldPrompts(candidates);
        const selected = selectSolvableQuestionSet(candIds, allPrompts, target.id, r, 5);
        if (!selected) continue;

        const sig = `u6-qa-${picked6.map((b) => b.archetypeId).sort().join('_')}-t-${target.payload.archetypeId}`;
        return {
          kind: 'question_asker' as const,
          id: sig,
          signature: sig,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}從 6 片${skin.shortItem}中藏了 1 片，3 問內鎖定真相！`,
          themeBadge: skin.qaThemeBadge,
          themeTitle: skin.qaThemeTitle,
          maxQuestions: 3,
          candidates,
          questions: selected.questions,
          targetId: target.id,
          witnessQuestionIds: selected.witnessQuestionIds,
          revealSummary: `秘密${skin.objectName}就是「${target.code}」（三邊 ${target.payload.displaySides} 公分）！`,
        };
      }

      // 驗證過的決定性保底組合
      const fallbackIds = ['eq-8', 'iso-a-664', 'iso-r-7', 'iso-o-558', 'sca-r-6810', 'sca-o-468'];
      const fallbackBps = thinkingShuffle(
        fallbackIds.map((id) => SHIELD_POOL.find((b) => b.archetypeId === id)!),
        r
      );
      const candidates = toCandidates(fallbackBps, r, skin.shortItem);
      const candIds = candidates.map((c) => c.id);
      const target = candidates[0];
      const selected = selectSolvableQuestionSet(
        candIds,
        buildShieldPrompts(candidates),
        target.id,
        r,
        5
      )!;
      const sig = `u6-qa-fb-${target.payload.archetypeId}`;
      return {
        kind: 'question_asker' as const,
        id: sig,
        signature: sig,
        skinId: skin.id,
        storyContext: `${skin.worldLabel}從 6 片${skin.shortItem}中藏了 1 片，3 問內鎖定真相！`,
        themeBadge: skin.qaThemeBadge,
        themeTitle: skin.qaThemeTitle,
        maxQuestions: 3,
        candidates,
        questions: selected.questions,
        targetId: target.id,
        witnessQuestionIds: selected.witnessQuestionIds,
        revealSummary: `秘密${skin.objectName}就是「${target.code}」（三邊 ${target.payload.displaySides} 公分）！`,
      };
    },
  });
  return question;
}

/** 6 種第 6 單元動態隨機矛盾模板（嚴守零 180° 內角和，皆附雙見證世界驗證） */
export function generateUnit06ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  skinOptions?: U6ThinkingSkinOptions
): Unit06ContradictionCourtQuestion {
  const skin = skinOptions?.skinId
    ? U6_SKIN_MAP[skinOptions.skinId]
    : pickNextStorySkin(U6_STORY_SKINS, skinOptions?.excludeSkinId, rng);

  const templatePool: readonly {
    templateId: string;
    build: (r: ThinkingRngFn) => Unit06ContradictionCourtQuestion;
  }[] = [
    // 模板 1：鈍角三角形 vs 三個角全部小於 90°
    {
      templateId: 'u6_obtuse_vs_all_acute',
      build: (r) => {
        const leg = thinkingPickOne([6, 7, 8, 9], r);
        const rot = thinkingPickOne([30, 45, 60, 120, 150], r);
        interface World {
          angleType: AngleType;
          hasEqualLegs: number;
          rotatedDeg: number;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => w.angleType === 'obtuse' },
            { id: 'c2', satisfies: (w) => w.angleType === 'acute' },
            { id: 'n1', satisfies: (w) => w.hasEqualLegs === leg },
            { id: 'n2', satisfies: (w) => w.rotatedDeg === rot },
          ],
          ['c1', 'c2'],
          { angleType: 'obtuse', hasEqualLegs: leg, rotatedDeg: rot },
          { angleType: 'acute', hasEqualLegs: leg, rotatedDeg: rot },
          (['acute', 'right', 'obtuse'] as const).map((angleType) => ({
            angleType,
            hasEqualLegs: leg,
            rotatedDeg: rot,
          }))
        );
        const sig = `u6-cc-obtuse-acute-${leg}-${rot}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u6_obtuse_vs_all_acute',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：${skin.objectName}角度紀錄打架了！`,
          rawClues: [
            { id: 'c1', speaker: '角度雷達員', text: `這片${skin.objectName}是一個「鈍角三角形」。` },
            { id: 'c2', speaker: '量角記錄員', text: '我用直角尺量過，它的三個角全部都小於 90°。' },
            { id: 'n1', speaker: skin.craftRole, text: `${skin.shortItem}至少有兩條邊一樣長，都是 ${leg} 公分。` },
            { id: 'n2', speaker: '展示台紀錄', text: `這片${skin.shortItem}被斜斜旋轉了 ${rot}° 固定在架上。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: '鈍角三角形一定要有 1 個大於 90° 的鈍角，不可能三個角全部都小於 90°！',
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `有兩條邊都是 ${leg} 公分的等腰三角形，絕對不可能出現鈍角。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `${skin.shortItem}只要旋轉了 ${rot}°，裡面的角就會全部變大或變小。`,
            },
          ],
          resolutionSummary: '鈍角三角形一定含 1 個大於 90° 的角，與「三角全小於 90°」互相矛盾！',
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}收到四張角度線索，揪出互相矛盾的兩張！`,
        };
      },
    },

    // 模板 2：正三角形 vs 最長邊比最短邊多 d 公分
    {
      templateId: 'u6_equilateral_vs_unequal',
      build: (r) => {
        const side = thinkingPickOne([5, 6, 7, 8, 9], r);
        const diff = thinkingPickOne([2, 3, 4], r);
        interface World {
          allEqual: boolean;
          maxMinusMin: number;
          hasSideK: boolean;
          isClosed: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => w.allEqual && w.maxMinusMin === 0 },
            { id: 'c2', satisfies: (w) => w.maxMinusMin === diff },
            { id: 'n1', satisfies: (w) => w.hasSideK },
            { id: 'n2', satisfies: (w) => w.isClosed },
          ],
          ['c1', 'c2'],
          { allEqual: true, maxMinusMin: 0, hasSideK: true, isClosed: true },
          { allEqual: false, maxMinusMin: diff, hasSideK: true, isClosed: true },
          [0, 1, 2, 3, 4].flatMap((mm) => [
            { allEqual: mm === 0, maxMinusMin: mm, hasSideK: true, isClosed: true },
          ])
        );
        const sig = `u6-cc-eq-diff-${side}-${diff}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u6_equilateral_vs_unequal',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：${skin.objectName}邊長驗收單打架！`,
          rawClues: [
            { id: 'c1', speaker: '品管組長', text: `這是正三角形${skin.objectName}，三條邊都是 ${side} 公分。` },
            { id: 'c2', speaker: '捲尺助手', text: `${skin.shortItem}的最長邊比最短邊剛好長了 ${diff} 公分。` },
            { id: 'n1', speaker: '倉庫管理員', text: `我確定它其中一條邊剛好量出 ${side} 公分。` },
            { id: 'n2', speaker: '安全巡檢', text: '三條邊頭尾都有接緊，是完整的三角形。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `正三角形的三條邊必須完全一樣長（相差 0 公分），不可能最長邊比最短邊多 ${diff} 公分！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `正三角形的邊長不能剛好是 ${side} 公分，必須是 10 公分以上。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: '只要三條邊頭尾接緊，就一定會變成三邊不一樣長。',
            },
          ],
          resolutionSummary: `正三角形三邊完全相等，與「最長邊比最短邊多 ${diff} 公分」互相矛盾！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}核對三邊驗收單，找出打架的兩條紀錄！`,
        };
      },
    },

    // 模板 3：成功圍成三角形 vs 兩短邊和 <= 最長邊（三角不等式）
    {
      templateId: 'u6_triangle_inequality',
      build: (r) => {
        const a = thinkingRandInt(2, 5, r);
        const b = thinkingRandInt(2, 5, r);
        const gap = thinkingPickOne([0, 1, 2], r);
        const c = a + b + gap;
        interface World {
          canClose: boolean;
          sides: [number, number, number];
          longestIsC: boolean;
          allIntegers: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => w.canClose && w.sides[0] + w.sides[1] > w.sides[2] },
            {
              id: 'c2',
              satisfies: (w) =>
                w.sides[0] === Math.min(a, b) && w.sides[1] === Math.max(a, b) && w.sides[2] === c,
            },
            { id: 'n1', satisfies: (w) => w.longestIsC && w.sides[2] === c },
            { id: 'n2', satisfies: (w) => w.allIntegers },
          ],
          ['c1', 'c2'],
          { canClose: true, sides: [c - 1, c - 1, c], longestIsC: true, allIntegers: true },
          {
            canClose: false,
            sides: [Math.min(a, b), Math.max(a, b), c],
            longestIsC: true,
            allIntegers: true,
          },
          [
            {
              canClose: true,
              sides: [Math.min(a, b), Math.max(a, b), c],
              longestIsC: true,
              allIntegers: true,
            },
          ]
        );
        const sig = `u6-cc-ineq-${a}-${b}-${c}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u6_triangle_inequality',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：拼裝單出現不可能的三角形！`,
          rawClues: [
            { id: 'c1', speaker: skin.craftRole, text: `我用這三根邊條，成功頭尾相接拼成三角${skin.shortItem}！` },
            { id: 'c2', speaker: '領料清單', text: `這三根邊條的長度分別是 ${a} 公分、${b} 公分和 ${c} 公分。` },
            { id: 'n1', speaker: '雷射尺', text: `最長的那一根邊條長度是 ${c} 公分。` },
            { id: 'n2', speaker: '材料室', text: '三根邊條的長度全都是整數公分。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `兩根短邊加起來只有 ${a} ＋ ${b} ＝ ${a + b} 公分，沒有比最長邊 ${c} 公分長，根本接不到一起！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '三根邊條只要都是整數公分，就無法圍成三角形。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `三角形最長的邊一定要剛好等於兩根短邊相加（${a + b} 公分）。`,
            },
          ],
          resolutionSummary: `兩短邊和（${a + b} 公分）必須大於最長邊（${c} 公分）才能圍成三角形！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}檢查領料紀錄，揪出無法圍合的矛盾線索！`,
        };
      },
    },

    // 模板 4：全等圖形可疊合 vs 最長邊長度不同
    {
      templateId: 'u6_congruent_diff_edge',
      build: (r) => {
        const l1 = thinkingRandInt(6, 10, r);
        const delta = thinkingPickOne([2, 3, 4], r);
        const l2 = l1 + delta;
        interface World {
          congruent: boolean;
          maxA: number;
          maxB: number;
          flipped: boolean;
          bothTriangles: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => w.congruent && w.maxA === w.maxB },
            { id: 'c2', satisfies: (w) => w.maxA === l1 && w.maxB === l2 },
            { id: 'n1', satisfies: (w) => w.flipped },
            { id: 'n2', satisfies: (w) => w.bothTriangles },
          ],
          ['c1', 'c2'],
          { congruent: true, maxA: l1, maxB: l1, flipped: true, bothTriangles: true },
          { congruent: false, maxA: l1, maxB: l2, flipped: true, bothTriangles: true },
          [{ congruent: true, maxA: l1, maxB: l2, flipped: true, bothTriangles: true }]
        );
        const sig = `u6-cc-cong-${l1}-${l2}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u6_congruent_diff_edge',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：全等零件鑑定書打架了！`,
          rawClues: [
            { id: 'c1', speaker: '品管守衛', text: `甲、乙兩片${skin.shortItem}是全等三角形，翻轉後可完全重疊。` },
            { id: 'c2', speaker: '量尺紀錄', text: `甲${skin.shortItem}最長邊是 ${l1} 公分，乙${skin.shortItem}最長邊是 ${l2} 公分。` },
            { id: 'n1', speaker: '鏡像紀錄', text: `乙${skin.shortItem}擺放時有經過左右鏡像翻轉。` },
            { id: 'n2', speaker: '圖鑑編號', text: `甲${skin.shortItem}和乙${skin.shortItem}都是三邊閉合的三角形。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `全等三角形的對應邊一定一樣長，最長邊 ${l1} 公分和 ${l2} 公分不同，疊在一起會多出來！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '只要經過左右鏡像翻轉，兩個三角形就不可能是全等圖形。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: '全等只要三個角大概長得像就好，邊長差幾公分沒關係。',
            },
          ],
          resolutionSummary: `全等三角形對應邊必等長，最長邊 ${l1} 與 ${l2} 公分不同不可能完全疊合！`,
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}比對全等鑑定單，找出矛盾的兩張卡片！`,
        };
      },
    },

    // 模板 5：直角三角形 vs 三個角都沒有 90° 直角
    {
      templateId: 'u6_right_vs_no_right',
      build: (r) => {
        const baseLen = thinkingPickOne([6, 8, 10], r);
        interface World {
          angleType: AngleType;
          hasRight: boolean;
          baseCm: number;
          isTriangle: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => w.angleType === 'right' && w.hasRight },
            { id: 'c2', satisfies: (w) => !w.hasRight },
            { id: 'n1', satisfies: (w) => w.baseCm === baseLen },
            { id: 'n2', satisfies: (w) => w.isTriangle },
          ],
          ['c1', 'c2'],
          { angleType: 'right', hasRight: true, baseCm: baseLen, isTriangle: true },
          { angleType: 'acute', hasRight: false, baseCm: baseLen, isTriangle: true },
          (['acute', 'right', 'obtuse'] as const).map((angleType) => ({
            angleType,
            hasRight: angleType === 'right',
            baseCm: baseLen,
            isTriangle: true,
          }))
        );
        const sig = `u6-cc-right-noright-${baseLen}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u6_right_vs_no_right',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：${skin.objectName}直角驗收單打架！`,
          rawClues: [
            { id: 'c1', speaker: skin.craftRole, text: `這片${skin.objectName}是標準的「直角三角形」。` },
            { id: 'c2', speaker: '角尺巡檢', text: '我拿 90° 直角尺三個角都比對過，沒有任何一個角是 90°。' },
            { id: 'n1', speaker: '規格清單', text: `${skin.shortItem}最長的那條邊剛好是 ${baseLen} 公分。` },
            { id: 'n2', speaker: '結構紀錄', text: `這片${skin.shortItem}有三條筆直的邊和三個頂點。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: '直角三角形一定恰好有 1 個 90° 的直角，不可能三個角比對後都沒有直角！',
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `最長邊為 ${baseLen} 公分的三角形一定全部都是鈍角三角形。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `用角尺比對時只要${skin.shortItem}斜放，90° 的直角就會消失。`,
            },
          ],
          resolutionSummary: '直角三角形必有 1 個 90° 直角，與「沒有任何一個角是 90°」互相矛盾！',
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}檢驗直角規格卡，揪出打架的兩條線索！`,
        };
      },
    },

    // 模板 6：等腰三角形 vs 三條邊長全都不一樣
    {
      templateId: 'u6_isosceles_vs_scalene',
      build: (r) => {
        const s1 = thinkingPickOne([5, 6, 7], r);
        const s2 = s1 + 2;
        const s3 = s1 + 3;
        interface World {
          sideType: SideType;
          allDiff: boolean;
          shortest: number;
          isClosed: boolean;
        }
        const witness = verifyUniqueContradictionWitness<World>(
          [
            { id: 'c1', satisfies: (w) => w.sideType === 'isosceles' && !w.allDiff },
            { id: 'c2', satisfies: (w) => w.allDiff },
            { id: 'n1', satisfies: (w) => w.shortest === s1 },
            { id: 'n2', satisfies: (w) => w.isClosed },
          ],
          ['c1', 'c2'],
          { sideType: 'isosceles', allDiff: false, shortest: s1, isClosed: true },
          { sideType: 'scalene', allDiff: true, shortest: s1, isClosed: true },
          (['equilateral', 'isosceles', 'scalene'] as const).map((sideType) => ({
            sideType,
            allDiff: sideType === 'scalene',
            shortest: s1,
            isClosed: true,
          }))
        );
        const sig = `u6-cc-iso-sca-${s1}-${s2}-${s3}`;
        const base = buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u6_isosceles_vs_scalene',
          caseBadge: skin.ccCaseBadge,
          caseTitle: `${skin.worldLabel}：${skin.objectName}尺寸卡打架了！`,
          rawClues: [
            { id: 'c1', speaker: skin.craftRole, text: `這片${skin.objectName}是「等腰三角形」，有兩條邊一樣長。` },
            { id: 'c2', speaker: '尺規紀錄員', text: `實際量出三條邊分別是 ${s1} 公分、${s2} 公分和 ${s3} 公分，通通不一樣長。` },
            { id: 'n1', speaker: '零件標籤', text: `這片三角形${skin.shortItem}最短的邊是 ${s1} 公分。` },
            { id: 'n2', speaker: '品管紀錄', text: `零件三條邊都有接緊，是完整的三角形${skin.shortItem}。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `等腰三角形至少要有兩條邊一樣長，不可能三邊分別是 ${s1}、${s2}、${s3} 公分全都不一樣！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: `最短邊是 ${s1} 公分的三角形一定三條邊都要一樣長。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `只要是完整的三角形${skin.shortItem}，就一定是等腰三角形。`,
            },
          ],
          resolutionSummary: '等腰三角形必有兩條邊等長，與「三條邊長度通通不同」互相矛盾！',
          witnessVerified: witness.valid,
          rng: r,
        });
        return {
          ...base,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}比對等腰邊長卡，找出互相打架的兩條！`,
        };
      },
    },
  ];

  const [question] = generateFreshProcedural<Unit06ContradictionCourtQuestion>({
    deckKey: 'math-4a-unit06:stage5:cc',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 24,
    getSignature: (q) => q.signature,
    generator: (r) => {
      const [chosen] = drawFreshItems({
        deckKey: 'math-4a-unit06:stage5:cc:templates',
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
