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
import type { AngleType, SideType } from '../../../utils/triangleGeometry';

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

export type Unit06QuestionAskerQuestion = QuestionAskerQuestion<Unit06ShieldCandidatePayload>;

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
  rng: ThinkingRngFn
): QuestionAskerCandidate<Unit06ShieldCandidatePayload>[] {
  return blueprints.map((bp, idx) => ({
    id: `u6-qa-c-${idx}`,
    code: `${CARD_CODES[idx]} 號`,
    label: `護盾（${bp.displaySides}）`,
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
  prevSignatures?: ReadonlySet<string>
): Unit06QuestionAskerQuestion {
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
        const candidates = toCandidates(picked6, r);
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
          themeBadge: '精靈護盾檔案',
          themeTitle: '6 面三角形護盾・點卡面手動排除',
          maxQuestions: 3,
          candidates,
          questions: selected.questions,
          targetId: target.id,
          witnessQuestionIds: selected.witnessQuestionIds,
          revealSummary: `秘密護盾就是「${target.code}」（三邊 ${target.payload.displaySides} 公分）！`,
        };
      }

      // 驗證過的決定性保底組合
      const fallbackIds = ['eq-8', 'iso-a-664', 'iso-r-7', 'iso-o-558', 'sca-r-6810', 'sca-o-468'];
      const fallbackBps = thinkingShuffle(
        fallbackIds.map((id) => SHIELD_POOL.find((b) => b.archetypeId === id)!),
        r
      );
      const candidates = toCandidates(fallbackBps, r);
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
        themeBadge: '精靈護盾檔案',
        themeTitle: '6 面三角形護盾・點卡面手動排除',
        maxQuestions: 3,
        candidates,
        questions: selected.questions,
        targetId: target.id,
        witnessQuestionIds: selected.witnessQuestionIds,
        revealSummary: `秘密護盾就是「${target.code}」（三邊 ${target.payload.displaySides} 公分）！`,
      };
    },
  });
  return question;
}

/** 6 種第 6 單元動態隨機矛盾模板（嚴守零 180° 內角和，皆附雙見證世界驗證） */
export function generateUnit06ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): ContradictionCourtQuestion {
  const templatePool: readonly {
    templateId: string;
    build: (r: ThinkingRngFn) => ContradictionCourtQuestion;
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
        return buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u6_obtuse_vs_all_acute',
          caseBadge: '道館矛盾法庭',
          caseTitle: '神秘精靈護盾的角度紀錄打架了！',
          rawClues: [
            { id: 'c1', speaker: '角度雷達員', text: '這面護盾是一個「鈍角三角形」。' },
            { id: 'c2', speaker: '量角記錄員', text: '我用直角尺量過，它的三個角全部都小於 90°。' },
            { id: 'n1', speaker: '鍛造鐵匠', text: `護盾至少有兩條邊一樣長，都是 ${leg} 公分。` },
            { id: 'n2', speaker: '展示台紀錄', text: `這面護盾被斜斜旋轉了 ${rot}° 掛在牆上。` },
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
              text: `護盾只要旋轉了 ${rot}°，裡面的角就會全部變大或變小。`,
            },
          ],
          resolutionSummary: '鈍角三角形一定含 1 個大於 90° 的角，與「三角全小於 90°」互相矛盾！',
          witnessVerified: witness.valid,
          rng: r,
        });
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
        return buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u6_equilateral_vs_unequal',
          caseBadge: '道館矛盾法庭',
          caseTitle: '水晶護盾的邊長驗收單打架了！',
          rawClues: [
            { id: 'c1', speaker: '品管組長', text: `這是一面正三角形護盾，三條邊都是 ${side} 公分。` },
            { id: 'c2', speaker: '捲尺助手', text: `護盾的最長邊比最短邊剛好長了 ${diff} 公分。` },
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
        return buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u6_triangle_inequality',
          caseBadge: '道館矛盾法庭',
          caseTitle: '能量棒鍛造紀錄出現不可能的三角形！',
          rawClues: [
            { id: 'c1', speaker: '鍛造員', text: '我用這三根能量棒，成功頭尾相接圍成一個三角形！' },
            { id: 'c2', speaker: '領料清單', text: `這三根能量棒的長度分別是 ${a} 公分、${b} 公分和 ${c} 公分。` },
            { id: 'n1', speaker: '雷射尺', text: `最長的那一根能量棒長度是 ${c} 公分。` },
            { id: 'n2', speaker: '材料室', text: '三根能量棒的長度全都是整數公分。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `兩根短棒加起來只有 ${a} ＋ ${b} ＝ ${a + b} 公分，沒有比最長邊 ${c} 公分長，根本接不到一起！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '三根能量棒只要都是整數公分，就無法圍成三角形。',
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
      },
    },

    // 模板 4：全等護盾可疊合 vs 最長邊長度不同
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
        return buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u6_congruent_diff_edge',
          caseBadge: '道館矛盾法庭',
          caseTitle: '疊合祭壇的全等鑑定書打架了！',
          rawClues: [
            { id: 'c1', speaker: '祭壇守衛', text: '甲、乙兩面護盾是全等三角形，翻轉後可以完全重疊。' },
            { id: 'c2', speaker: '能量尺紀錄', text: `甲護盾的最長邊是 ${l1} 公分，乙護盾的最長邊是 ${l2} 公分。` },
            { id: 'n1', speaker: '鏡像紀錄', text: '乙護盾擺放時有經過左右鏡像翻轉。' },
            { id: 'n2', speaker: '圖鑑編號', text: '甲護盾和乙護盾都是三邊閉合的三角形。' },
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
      },
    },

    // 模板 5：直角三角形 vs 三個角都沒有 90° 直角
    {
      templateId: 'u6_right_vs_no_right',
      build: (r) => {
        const base = thinkingPickOne([6, 8, 10], r);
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
            { id: 'n1', satisfies: (w) => w.baseCm === base },
            { id: 'n2', satisfies: (w) => w.isTriangle },
          ],
          ['c1', 'c2'],
          { angleType: 'right', hasRight: true, baseCm: base, isTriangle: true },
          { angleType: 'acute', hasRight: false, baseCm: base, isTriangle: true },
          (['acute', 'right', 'obtuse'] as const).map((angleType) => ({
            angleType,
            hasRight: angleType === 'right',
            baseCm: base,
            isTriangle: true,
          }))
        );
        const sig = `u6-cc-right-noright-${base}`;
        return buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u6_right_vs_no_right',
          caseBadge: '道館矛盾法庭',
          caseTitle: 'F1 賽道三角旗的直角驗收單打架了！',
          rawClues: [
            { id: 'c1', speaker: '賽道工程師', text: '這面賽道三角旗是標準的「直角三角形」。' },
            { id: 'c2', speaker: '三角板巡檢', text: '我拿三角板的直角三個角都比對過，沒有任何一個角是 90°。' },
            { id: 'n1', speaker: '布料裁縫師', text: `三角旗最長的那條邊剛好是 ${base} 公分。` },
            { id: 'n2', speaker: '車庫管理員', text: '這面旗子有三條筆直的邊和三個頂點。' },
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
              text: `最長邊為 ${base} 公分的三角形一定全部都是鈍角三角形。`,
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: '用三角板比對時只要旗子斜放，90° 的直角就會消失。',
            },
          ],
          resolutionSummary: '直角三角形必有 1 個 90° 直角，與「沒有任何一個角是 90°」互相矛盾！',
          witnessVerified: witness.valid,
          rng: r,
        });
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
        return buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u6_isosceles_vs_scalene',
          caseBadge: '道館矛盾法庭',
          caseTitle: '烘焙坊三角形餅乾模的尺寸卡打架了！',
          rawClues: [
            { id: 'c1', speaker: '烘焙師傅', text: '這個餅乾模是「等腰三角形」，有兩條邊一樣長。' },
            { id: 'c2', speaker: '尺規紀錄員', text: `實際量出三條邊分別是 ${s1} 公分、${s2} 公分和 ${s3} 公分，通通不一樣長。` },
            { id: 'n1', speaker: '模具標籤', text: `這個三角形餅乾模最短的邊是 ${s1} 公分。` },
            { id: 'n2', speaker: '品管紀錄', text: '模具三條邊都有接緊，壓出來是完整的三角形餅乾。' },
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
              text: '只要是完整的三角形餅乾，就一定是等腰三角形。',
            },
          ],
          resolutionSummary: '等腰三角形必有兩條邊等長，與「三條邊長度通通不同」互相矛盾！',
          witnessVerified: witness.valid,
          rng: r,
        });
      },
    },
  ];

  const [question] = generateFreshProcedural<ContradictionCourtQuestion>({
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
