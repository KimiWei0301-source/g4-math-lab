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

export interface Unit10TeamStatPayload {
  teamName: string;
  colorHex: string;
  venue: 'home' | 'away';
  /** 3 場互不相同的安打數（皆為 5 的倍數，10～45）；UI 絕不代算總和或落差！ */
  games: [number, number, number];
}

export type Unit10QuestionAskerQuestion = QuestionAskerQuestion<Unit10TeamStatPayload>;

const TEAMS = [
  { name: '紅鷹隊', colorHex: '#dc2626' },
  { name: '藍鯨隊', colorHex: '#0284c7' },
  { name: '金獅隊', colorHex: '#d97706' },
  { name: '綠象隊', colorHex: '#0d9488' },
  { name: '橘虎隊', colorHex: '#ea580c' },
  { name: '紫豹隊', colorHex: '#7c3aed' },
] as const;

const HIT_VALUES = [10, 15, 20, 25, 30, 35, 40, 45] as const;

function sampleTeamGames(rng: ThinkingRngFn, wantTensOnly: boolean, wantIncreasing: boolean): [number, number, number] {
  const pool = wantTensOnly ? [10, 20, 30, 40] : [...HIT_VALUES];
  const three = thinkingShuffle(pool, rng).slice(0, 3);
  if (wantIncreasing) {
    three.sort((a, b) => a - b);
    return [three[0], three[1], three[2]];
  }
  // 確保不是嚴格遞增
  if (three[0] < three[1] && three[1] < three[2]) {
    return [three[1], three[2], three[0]];
  }
  return [three[0], three[1], three[2]];
}

function buildTeamPrompts(
  candidates: readonly QuestionAskerCandidate<Unit10TeamStatPayload>[]
): QuestionAskerPrompt[] {
  const sumOf = (g: readonly [number, number, number]) => g[0] + g[1] + g[2];
  const spreadOf = (g: readonly [number, number, number]) => Math.max(...g) - Math.min(...g);

  const defs: Array<{ id: string; text: string; test: (p: Unit10TeamStatPayload) => boolean }> = [
    {
      id: 'u10-q-inc',
      text: '第 1 場到第 3 場是一路越來越多嗎？',
      test: (p) => p.games[0] < p.games[1] && p.games[1] < p.games[2],
    },
    {
      id: 'u10-q-max-g3',
      text: '安打最多的那一場是第 3 場嗎？',
      test: (p) => p.games[2] > p.games[0] && p.games[2] > p.games[1],
    },
    {
      id: 'u10-q-half-five',
      text: '有出現尾數 5（半格）的場次嗎？',
      test: (p) => p.games.some((v) => v % 10 === 5),
    },
    {
      id: 'u10-q-spread-gt-15',
      text: '最高和最低那兩場相差大於 15 支嗎？',
      test: (p) => spreadOf(p.games) > 15,
    },
    {
      id: 'u10-q-spread-gt-20',
      text: '最高和最低那兩場相差大於 20 支嗎？',
      test: (p) => spreadOf(p.games) > 20,
    },
    {
      id: 'u10-q-max-ge-40',
      text: '單場最高達到 40 支以上嗎？',
      test: (p) => Math.max(...p.games) >= 40,
    },
    {
      id: 'u10-q-sum-gt-80',
      text: '三場總安打超過 80 支嗎？',
      test: (p) => sumOf(p.games) > 80,
    },
    {
      id: 'u10-q-home',
      text: '這張情報卡是「主場」紀錄嗎？',
      test: (p) => p.venue === 'home',
    },
  ];

  return defs.map((d) => ({
    id: d.id,
    text: d.text,
    truthByCandidateId: Object.fromEntries(candidates.map((c) => [c.id, d.test(c.payload)])),
  }));
}

/** 生成第 10 單元《統計圖》【3 問猜真相】題目（球隊統計特徵卡＋零 Tooltip 迷你長條圖） */
export function generateUnit10QuestionAsker(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): Unit10QuestionAskerQuestion {
  const [question] = generateFreshProcedural<Unit10QuestionAskerQuestion>({
    deckKey: 'math-4a-unit10:stage5:qa',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 28,
    getSignature: (q) => q.signature,
    generator: (r) => {
      for (let attempt = 0; attempt < 120; attempt++) {
        const shuffledTeams = thinkingShuffle(TEAMS, r);
        const venues = thinkingShuffle<'home' | 'away'>(
          ['home', 'home', 'home', 'away', 'away', 'away'],
          r
        );
        const patterns = thinkingShuffle(
          [
            { tensOnly: true, inc: true },
            { tensOnly: true, inc: false },
            { tensOnly: false, inc: true },
            { tensOnly: false, inc: true },
            { tensOnly: false, inc: false },
            { tensOnly: false, inc: false },
          ],
          r
        );

        const seenGames = new Set<string>();
        const payloads: Unit10TeamStatPayload[] = [];
        for (let i = 0; i < 6; i++) {
          let games = sampleTeamGames(r, patterns[i].tensOnly, patterns[i].inc);
          for (let retry = 0; retry < 10 && seenGames.has(games.join(',')); retry++) {
            games = sampleTeamGames(r, patterns[i].tensOnly, patterns[i].inc);
          }
          seenGames.add(games.join(','));
          payloads.push({
            teamName: shuffledTeams[i].name,
            colorHex: shuffledTeams[i].colorHex,
            venue: venues[i],
            games,
          });
        }

        const candidates: QuestionAskerCandidate<Unit10TeamStatPayload>[] = payloads.map(
          (payload, idx) => ({
            id: `u10-qa-c-${idx}`,
            code: payload.teamName,
            label: `${payload.venue === 'home' ? '主場' : '客場'} ${payload.games.join('・')}`,
            payload,
          })
        );
        const candIds = candidates.map((c) => c.id);
        const target = thinkingPickOne(candidates, r);
        const selected = selectSolvableQuestionSet(
          candIds,
          buildTeamPrompts(candidates),
          target.id,
          r,
          5
        );
        if (!selected) continue;

        const sig = `u10-qa-${payloads.map((p) => `${p.venue[0]}${p.games.join('_')}`).sort().join('|')}-t-${target.payload.teamName}`;
        return {
          kind: 'question_asker' as const,
          id: sig,
          signature: sig,
          themeBadge: '球隊情報卡池',
          themeTitle: '6 隊三場安打紀錄・點卡面手動排除',
          maxQuestions: 3,
          candidates,
          questions: selected.questions,
          targetId: target.id,
          witnessQuestionIds: selected.witnessQuestionIds,
          revealSummary: `秘密球隊是「${target.payload.teamName}」（${target.payload.venue === 'home' ? '主場' : '客場'}：${target.payload.games.join('・')} 支）！`,
        };
      }

      const fbPayloads: Unit10TeamStatPayload[] = thinkingShuffle(
        [
          { teamName: '紅鷹隊', colorHex: '#dc2626', venue: 'home', games: [10, 20, 40] },
          { teamName: '藍鯨隊', colorHex: '#0284c7', venue: 'away', games: [30, 40, 20] },
          { teamName: '金獅隊', colorHex: '#d97706', venue: 'home', games: [15, 25, 35] },
          { teamName: '綠象隊', colorHex: '#0d9488', venue: 'away', games: [20, 35, 45] },
          { teamName: '橘虎隊', colorHex: '#ea580c', venue: 'home', games: [35, 20, 15] },
          { teamName: '紫豹隊', colorHex: '#7c3aed', venue: 'away', games: [25, 15, 30] },
        ],
        r
      );
      const candidates = fbPayloads.map((payload, idx) => ({
        id: `u10-qa-c-${idx}`,
        code: payload.teamName,
        label: `${payload.venue === 'home' ? '主場' : '客場'} ${payload.games.join('・')}`,
        payload,
      }));
      const target = candidates[0];
      const selected = selectSolvableQuestionSet(
        candidates.map((c) => c.id),
        buildTeamPrompts(candidates),
        target.id,
        r,
        5
      )!;
      const sig = `u10-qa-fb-${target.payload.teamName}`;
      return {
        kind: 'question_asker' as const,
        id: sig,
        signature: sig,
        themeBadge: '球隊情報卡池',
        themeTitle: '6 隊三場安打紀錄・點卡面手動排除',
        maxQuestions: 3,
        candidates,
        questions: selected.questions,
        targetId: target.id,
        witnessQuestionIds: selected.witnessQuestionIds,
        revealSummary: `秘密球隊是「${target.payload.teamName}」（${target.payload.venue === 'home' ? '主場' : '客場'}：${target.payload.games.join('・')} 支）！`,
      };
    },
  });
  return question;
}

/** 4 種第 10 單元動態隨機矛盾模板（雙見證世界驗證） */
export function generateUnit10ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>
): ContradictionCourtQuestion {
  const builders: Array<() => ContradictionCourtQuestion> = [
    // 模板 1：長條圖 1 格代表 step 支 vs 3 格當 3 支
    () => {
      const step = thinkingPickOne([2, 5, 10], rng);
      const bars = thinkingRandInt(3, 6, rng);
      const realHits = step * bars;
      const player = thinkingPickOne(['阿翔', '小凱', '大志', '子豪'], rng);

      interface World {
        step: number;
        bars: number;
        hits: number;
        isVertical: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.step === step && w.hits === w.bars * step },
          { id: 'c2', satisfies: (w) => w.bars === bars && w.hits === bars },
          { id: 'n1', satisfies: (w) => w.isVertical },
          { id: 'n2', satisfies: (w) => w.hits > 0 },
        ],
        ['c1', 'c2'],
        { step, bars, hits: realHits, isVertical: true },
        { step: 1, bars, hits: bars, isVertical: true },
        [{ step, bars, hits: bars, isVertical: true }]
      );
      const sig = `u10-cc-step-${step}-${bars}`;
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u10_grid_unit_as_one',
        caseBadge: '情報室矛盾法庭',
        caseTitle: `${player}的安打長條圖讀數打架了！`,
        rawClues: [
          {
            id: 'c1',
            speaker: '縱軸刻度表',
            text: `這張長條圖從 0 開始，縱軸 1 格代表 ${step} 支安打。`,
          },
          {
            id: 'c2',
            speaker: '菜鳥播報員',
            text: `${player}的柱子剛好高 ${bars} 格，所以我記他打了 ${bars} 支安打！`,
          },
          { id: 'n1', speaker: '製圖說明', text: '這是一張不含省略符號的直式長條圖。' },
          { id: 'n2', speaker: '出賽紀錄', text: `${player}本季確定有擊出安打。` },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `1 格代表 ${step} 支，高 ${bars} 格應該算 ${bars} × ${step} ＝ ${realHits} 支，不能直接把格數當成 1 來數！`,
          },
          {
            id: 'r-d1',
            isCorrect: false,
            text: '只要長條圖沒有省略符號，1 格就永遠只能代表 1。',
          },
          {
            id: 'r-d2',
            isCorrect: false,
            text: `高 ${bars} 格應該用 ${bars} ＋ ${step} ＝ ${bars + step} 支來算。`,
          },
        ],
        resolutionSummary: `1 格代表 ${step} 支時，${bars} 格其實是 ${realHits} 支安打！`,
        witnessVerified: witness.valid,
        rng,
      });
    },

    // 模板 2：省略符號柱高 2 倍誤認數值 2 倍
    () => {
      const omit = thinkingPickOne([50, 60, 80, 100], rng);
      const step = thinkingPickOne([5, 10], rng);
      const v2 = omit + step;
      const v1 = omit + step * 2;

      interface World {
        hasOmission: boolean;
        valA: number;
        valB: number;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.hasOmission && w.valA === v1 && w.valB === v2 },
          { id: 'c2', satisfies: (w) => w.valA === w.valB * 2 },
          { id: 'n1', satisfies: (w) => w.valA > w.valB },
          { id: 'n2', satisfies: (w) => w.valB > 0 },
        ],
        ['c1', 'c2'],
        { hasOmission: true, valA: v1, valB: v2 },
        { hasOmission: false, valA: 20, valB: 10 },
        [{ hasOmission: true, valA: v1, valB: v2 }]
      );
      const sig = `u10-cc-omit-${omit}-${step}`;
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u10_omission_double_height',
        caseBadge: '情報室矛盾法庭',
        caseTitle: '雙倍柱高的視覺報導打架了！',
        rawClues: [
          {
            id: 'c1',
            speaker: '縱軸刻度員',
            text: `縱軸底部有波浪省略符號直接跳到 ${omit}（1 格＝${step}），甲是 ${v1} 分、乙是 ${v2} 分。`,
          },
          {
            id: 'c2',
            speaker: '誇張主播',
            text: '甲柱看起來是乙柱的 2 倍高，所以甲的實際分數一定是乙的 2 倍！',
          },
          { id: 'n1', speaker: '戰績看板', text: '甲隊的實際分數確實比乙隊高。' },
          { id: 'n2', speaker: '圖表確認', text: '甲、乙兩隊畫在同一張長條圖上。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `有省略符號會截掉底下的 0～${omit}，${v1} 和 ${v2} 只差 ${step} 分，並不是 2 倍（${v2 * 2} 分）！`,
          },
          {
            id: 'r-d1',
            isCorrect: false,
            text: '不管有沒有省略符號，柱子高 2 倍就一定是數值 2 倍。',
          },
          {
            id: 'r-d2',
            isCorrect: false,
            text: '甲隊的分數其實比乙隊低，只是圖畫反了。',
          },
        ],
        resolutionSummary: `省略符號會放大高度差，${v1} 與 ${v2} 只差 ${step} 分，並不是 2 倍！`,
        witnessVerified: witness.valid,
        rng,
      });
    },

    // 模板 3：尾數 5 半格數值畫到整格刻度線
    () => {
      const baseTen = thinkingPickOne([10, 20, 30, 40], rng);
      const actual = baseTen + 5;
      const snapped = baseTen + 10;

      interface World {
        score: number;
        drawnVal: number;
        noOmission: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.score === actual && w.drawnVal === actual },
          { id: 'c2', satisfies: (w) => w.drawnVal === snapped },
          { id: 'n1', satisfies: (w) => w.score >= baseTen && w.score <= snapped },
          { id: 'n2', satisfies: (w) => w.noOmission },
        ],
        ['c1', 'c2'],
        { score: actual, drawnVal: actual, noOmission: true },
        { score: snapped, drawnVal: snapped, noOmission: true },
        [{ score: actual, drawnVal: snapped, noOmission: true }]
      );
      const sig = `u10-cc-half-${actual}`;
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u10_half_grid_snapped',
        caseBadge: '情報室矛盾法庭',
        caseTitle: '小宇的半格長條圖畫法打架了！',
        rawClues: [
          {
            id: 'c1',
            speaker: '正式成績表',
            text: `縱軸 1 格代表 10 分，小宇實際得到 ${actual} 分。`,
          },
          {
            id: 'c2',
            speaker: '繪圖助手',
            text: `我把小宇的柱子頂端剛好對齊 ${snapped} 的整格刻度線，這樣才完全正確！`,
          },
          {
            id: 'n1',
            speaker: '區間確認',
            text: `這支數據落在 ${baseTen} 到 ${snapped} 分的範圍內。`,
          },
          { id: 'n2', speaker: '座標軸', text: '縱軸從 0 開始（0、10、20、30…），沒有省略符號。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `1 格代表 10 分時，半格是 5 分！${actual} 分應停在 ${baseTen} 和 ${snapped} 正中間，不能畫成 ${snapped} 分！`,
          },
          {
            id: 'r-d1',
            isCorrect: false,
            text: '長條圖規定一定要畫到整格線，遇到尾數 5 都要直接多畫 5 分。',
          },
          {
            id: 'r-d2',
            isCorrect: false,
            text: `${actual} 分比 ${baseTen} 分小，應該畫在 ${baseTen} 下面。`,
          },
        ],
        resolutionSummary: `1 格＝10 分時，${actual} 分要畫在 ${baseTen} 與 ${snapped} 正中間的半格位置！`,
        witnessVerified: witness.valid,
        rng,
      });
    },

    // 模板 4：折線圖最高點 vs 變化最大段
    () => {
      const s1 = thinkingPickOne([96, 100, 104], rng);
      const jump = thinkingPickOne([16, 18, 20], rng);
      const tiny = thinkingPickOne([2, 3], rng);
      const s2 = s1 + jump;
      const s3 = s2 + tiny; // 第 3 局最高，但 2->3 只升 tiny！
      const s4 = s3 - thinkingPickOne([6, 8], rng);

      interface World {
        speeds: [number, number, number, number];
        steepestIs2to3: boolean;
        isLineChart: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          {
            id: 'c1',
            satisfies: (w) =>
              w.speeds[0] === s1 && w.speeds[1] === s2 && w.speeds[2] === s3 && w.speeds[3] === s4 && !w.steepestIs2to3,
          },
          { id: 'c2', satisfies: (w) => w.steepestIs2to3 },
          { id: 'n1', satisfies: (w) => w.isLineChart },
          { id: 'n2', satisfies: (w) => w.speeds.length === 4 },
        ],
        ['c1', 'c2'],
        { speeds: [s1, s2, s3, s4], steepestIs2to3: false, isLineChart: true },
        { speeds: [100, 102, 124, 118], steepestIs2to3: true, isLineChart: true },
        [{ speeds: [s1, s2, s3, s4], steepestIs2to3: true, isLineChart: true }]
      );
      const sig = `u10-cc-line-${s1}-${jump}-${tiny}`;
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u10_line_highest_vs_steepest',
        caseBadge: '情報室矛盾法庭',
        caseTitle: '投手球速折線圖的變化分析打架了！',
        rawClues: [
          {
            id: 'c1',
            speaker: '測速雷達',
            text: `第 1～4 局球速依序是 ${s1}、${s2}、${s3}、${s4} 公里。`,
          },
          {
            id: 'c2',
            speaker: '菜鳥球評',
            text: '因為第 3 局球速最高，所以「第 2 局到第 3 局」的變化一定是全場最大！',
          },
          { id: 'n1', speaker: '圖表類型', text: '這份資料畫成一張逐局球速折線圖。' },
          { id: 'n2', speaker: '完整度', text: '前 4 局每一局都有留下完整球速紀錄。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `變化最大要看相鄰兩局相差多少！第 1 ➔ 2 局差了 ${jump} 公里，第 2 ➔ 3 局只差 ${tiny} 公里！`,
          },
          {
            id: 'r-d1',
            isCorrect: false,
            text: '在折線圖裡，最高點那一段的變化永遠是最大的。',
          },
          {
            id: 'r-d2',
            isCorrect: false,
            text: '球速折線圖不能用來比較相鄰兩局的差距。',
          },
        ],
        resolutionSummary: `第 1 ➔ 2 局暴增 ${jump} 公里，比第 2 ➔ 3 局的 ${tiny} 公里變化大得多！`,
        witnessVerified: witness.valid,
        rng,
      });
    },

    // 模板 5：並列長條圖把紅藍圖例看反
    () => {
      const step = thinkingPickOne([2, 5], rng);
      const redScore = 2 * step;
      const blueScore = 5 * step;

      interface World {
        redVal: number;
        blueVal: number;
        redWon: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.redVal === redScore && w.blueVal === blueScore && !w.redWon },
          { id: 'c2', satisfies: (w) => w.redWon },
          { id: 'n1', satisfies: (w) => w.redVal !== w.blueVal },
          { id: 'n2', satisfies: (w) => w.redVal > 0 && w.blueVal > 0 },
        ],
        ['c1', 'c2'],
        { redVal: redScore, blueVal: blueScore, redWon: false },
        { redVal: blueScore, blueVal: redScore, redWon: true },
        [{ redVal: redScore, blueVal: blueScore, redWon: true }]
      );
      const sig = `u10-cc-legend-${step}`;
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u10_grouped_legend_swap',
        caseBadge: '情報室矛盾法庭',
        caseTitle: '並列長條圖的勝負速報打架了！',
        rawClues: [
          {
            id: 'c1',
            speaker: '圖例紀錄表',
            text: `這場並列長條圖中，紅色代表紅隊（${redScore} 分）、藍色代表藍隊（${blueScore} 分）。`,
          },
          {
            id: 'c2',
            speaker: '看台記者',
            text: `最高那支 ${blueScore} 分的長條一定是紅隊，所以這場由紅隊大幅領先獲勝！`,
          },
          { id: 'n1', speaker: '計分板', text: '這場比賽兩隊得分並不相同，沒有打成平手。' },
          { id: 'n2', speaker: '場邊確認', text: '紅隊和藍隊在這場比賽都有成功得分。' },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `看並列長條圖一定要先核對圖例！拿到 ${blueScore} 分最高的是藍色「藍隊」，紅隊只有 ${redScore} 分！`,
          },
          {
            id: 'r-d1',
            isCorrect: false,
            text: '只要長條圖裡有一支特別高，就一律代表紅隊得分。',
          },
          {
            id: 'r-d2',
            isCorrect: false,
            text: '並列長條圖無法同時顯示紅隊與藍隊的分數。',
          },
        ],
        resolutionSummary: `對照圖例可知藍隊 ${blueScore} 分大於紅隊 ${redScore} 分，最高長條屬於藍隊！`,
        witnessVerified: witness.valid,
        rng,
      });
    },

    // 模板 6：水平折線（持平）卻宣稱球速上升
    () => {
      const flatSpeed = thinkingPickOne([125, 130, 135], rng);
      const prevSpeed = flatSpeed - 5;
      const nextSpeed = flatSpeed + 5;

      interface World {
        inning2: number;
        inning3: number;
        increased2to3: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.inning2 === flatSpeed && w.inning3 === flatSpeed && !w.increased2to3 },
          { id: 'c2', satisfies: (w) => w.increased2to3 },
          { id: 'n1', satisfies: (w) => w.inning2 >= prevSpeed },
          { id: 'n2', satisfies: (w) => w.inning3 <= nextSpeed },
        ],
        ['c1', 'c2'],
        { inning2: flatSpeed, inning3: flatSpeed, increased2to3: false },
        { inning2: prevSpeed, inning3: flatSpeed, increased2to3: true },
        [{ inning2: flatSpeed, inning3: flatSpeed, increased2to3: true }]
      );
      const sig = `u10-cc-flat-${flatSpeed}`;
      return buildShuffledContradictionQuestion({
        id: sig,
        signature: sig,
        templateId: 'u10_flat_line_increase',
        caseBadge: '情報室矛盾法庭',
        caseTitle: '水平折線的球速變化判讀打架了！',
        rawClues: [
          {
            id: 'c1',
            speaker: '折線圖刻度',
            text: `第 2 局與第 3 局球速都是 ${flatSpeed} 公里，兩點之間連成一條完全水平的線。`,
          },
          {
            id: 'c2',
            speaker: '實習球探',
            text: '折線從第 2 局往右延伸到第 3 局，代表投手的球速明顯持續上升！',
          },
          { id: 'n1', speaker: '前段紀錄', text: `第 1 局球速是 ${prevSpeed} 公里，第 2 局已經達到 ${flatSpeed} 公里。` },
          { id: 'n2', speaker: '後段紀錄', text: `第 4 局球速最高來到 ${nextSpeed} 公里。` },
        ],
        conflictPair: ['c1', 'c2'],
        rawReasons: [
          {
            id: 'r-ok',
            isCorrect: true,
            text: `往右只是時間往前進！第 2 局和第 3 局高度都在 ${flatSpeed} 公里形成水平線，代表球速「持平沒變」！`,
          },
          {
            id: 'r-d1',
            isCorrect: false,
            text: '只要折線往右畫，就一定代表數值越來越高。',
          },
          {
            id: 'r-d2',
            isCorrect: false,
            text: '水平線代表投手在第 3 局沒有上場投球。',
          },
        ],
        resolutionSummary: `水平線代表相鄰兩局數值相同（都是 ${flatSpeed} 公里），球速完全持平沒有上升！`,
        witnessVerified: witness.valid,
        rng,
      });
    },
  ];

  const templateIndices = builders.map((_, idx) => idx);
  const [picked] = generateFreshProcedural<ContradictionCourtQuestion>({
    deckKey: 'math-u10:thinking:contradiction-court',
    count: 1,
    rng,
    prevSignatures,
    maxHistorySize: 10,
    generator: () => {
      const [pickedIdx] = drawFreshItems({
        deckKey: 'math-u10:thinking:cc-template',
        pool: templateIndices,
        count: 1,
        getId: (i) => `tpl-${i}`,
        rng,
      });
      return builders[pickedIdx]();
    },
    getSignature: (q) => q.signature,
  });
  return picked;
}
