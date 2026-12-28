import { beforeEach, describe, expect, it } from 'vitest';
import {
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
} from '../../components/thinking/thinkingGamesEngine';
import { getSemesterStorageKey } from '../../core/semesterPacks';
import {
  RECENT_DECKS_STORAGE_KEY,
  resetRecentDecks,
} from '../../utils/antiRepeatDeck';
import {
  MANDARIN_4B_L06_ID,
  MANDARIN_4B_L06_MISCONCEPTION_TAGS,
  MANDARIN_4B_L06_STAGES,
  mandarin4bL06Manifest,
} from './index';
import {
  evaluateL06Stage1Answer,
  evaluateL06Stage2Answer,
  evaluateL06Stage3Answer,
  evaluateL06Stage4Answer,
  evaluateL06Stage5Decision,
  evaluateL06Stage5Deduction,
  evaluateL06Stage5Myth,
  generateMandarin4bL06Stage1Round,
  generateMandarin4bL06Stage2Round,
  generateMandarin4bL06Stage3Round,
  generateMandarin4bL06Stage4Round,
  generateMandarin4bL06Stage5Round,
  MANDARIN_4B_L06_POOLS_FOR_AUDIT,
  MANDARIN_4B_L06_STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  MANDARIN_4B_L06_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT,
  shuffleWithoutOriginalOrder,
} from './mandarin4bL06Engine';

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const FORBIDDEN_RED_X = /[\u274c\u2716\u2717]/;
const FORBIDDEN_SLASH_DIGITS = /\d+\s*\u002f\s*\d+/;
const VALID_MISCONCEPTION_KEYS = new Set(Object.keys(MANDARIN_4B_L06_MISCONCEPTION_TAGS));

describe('翰林四下國語第 6 課《阿公的祕密》純邏輯引擎與合規審計（mandarin4bL06Engine）', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks(undefined, 'g4s2');
    resetRecentDecks(undefined, 'g4s1');
  });

  it('Manifest 與固定匯出契約：完整對齊 g4s2、5 關徽章種類與單元基本規格', () => {
    expect(MANDARIN_4B_L06_ID).toBe('mandarin-4b-l06');
    expect(mandarin4bL06Manifest.id).toBe('mandarin-4b-l06');
    expect(mandarin4bL06Manifest.semesterId).toBe('g4s2');
    expect(mandarin4bL06Manifest.subject).toBe('mandarin');
    expect(mandarin4bL06Manifest.subjectLabel).toBe('國語');
    expect(mandarin4bL06Manifest.gradeLabel).toBe('翰林四下');
    expect(mandarin4bL06Manifest.unitCode).toBe('第 6 課');
    expect(mandarin4bL06Manifest.title).toBe('阿公的祕密');
    expect(mandarin4bL06Manifest.themeTitle).toBe('桐花擂茶故事屋');
    expect(mandarin4bL06Manifest.hubLabel).toBe('阿公祕密');
    expect(mandarin4bL06Manifest.accentColor).toBe('#7c3aed');
    expect(mandarin4bL06Manifest.themeKey).toBe('tungblossom');

    expect(MANDARIN_4B_L06_STAGES).toHaveLength(5);
    expect(MANDARIN_4B_L06_STAGES.map((s) => s.id)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    for (let i = 0; i < 4; i += 1) {
      expect(MANDARIN_4B_L06_STAGES[i].badge.kind).toBe('mandarin');
    }
    expect(MANDARIN_4B_L06_STAGES[4].badge.kind).toBe('trophy');
    expect(mandarin4bL06Manifest.misconceptions).toHaveLength(5);
  });

  it('靜態題庫規模審計：每關與每個子池皆滿足 >= 2 倍單輪抽題數，且所有迷思標籤皆登記於字典', () => {
    const { stage1, stage2, stage3, stage4, stage5 } = MANDARIN_4B_L06_POOLS_FOR_AUDIT;

    // Stage 1: draw 4 (sim 2, comp 1, poly 1), total >= 10
    expect(stage1.similarChar.length).toBeGreaterThanOrEqual(4);
    expect(stage1.componentRadical.length).toBeGreaterThanOrEqual(2);
    expect(stage1.polyphone.length).toBeGreaterThanOrEqual(2);
    expect(
      stage1.similarChar.length + stage1.componentRadical.length + stage1.polyphone.length
    ).toBeGreaterThanOrEqual(10);

    // Stage 2: draw 4 (red 1, voc 2, mis 1), total >= 10
    expect(stage2.reduplication.length).toBeGreaterThanOrEqual(2);
    expect(stage2.vocabContext.length).toBeGreaterThanOrEqual(4);
    expect(stage2.misuse.length).toBeGreaterThanOrEqual(2);
    expect(
      stage2.reduplication.length + stage2.vocabContext.length + stage2.misuse.length
    ).toBeGreaterThanOrEqual(10);

    // Stage 3: draw 4 (dist 2, eff 2), total >= 8
    expect(stage3.distinguish.length).toBeGreaterThanOrEqual(4);
    expect(stage3.effect.length).toBeGreaterThanOrEqual(4);
    expect(stage3.distinguish.length + stage3.effect.length).toBeGreaterThanOrEqual(8);

    // Stage 4: draw 3 (sus 1, lei 1, char 1), total >= 8
    expect(stage4.suspense.length).toBeGreaterThanOrEqual(2);
    expect(stage4.leicha.length).toBeGreaterThanOrEqual(2);
    expect(stage4.character.length).toBeGreaterThanOrEqual(2);
    expect(
      stage4.suspense.length + stage4.leicha.length + stage4.character.length
    ).toBeGreaterThanOrEqual(8);

    // Stage 5: domino >= 3, court >= 3, myth >= 3, deduction >= 3, decision >= 4
    expect(stage5.domino.length).toBeGreaterThanOrEqual(3);
    expect(stage5.court.length).toBeGreaterThanOrEqual(3);
    expect(stage5.myth.length).toBeGreaterThanOrEqual(3);
    expect(stage5.deduction.length).toBeGreaterThanOrEqual(3);
    expect(stage5.decision.length).toBeGreaterThanOrEqual(4);

    // 所有靜態題目的 misconceptionTag 與 Stage 5 思維元件標籤皆必須存在於 MANDARIN_4B_L06_MISCONCEPTION_TAGS
    const allTaggedTasks = [
      ...stage1.similarChar,
      ...stage1.componentRadical,
      ...stage1.polyphone,
      ...stage2.reduplication,
      ...stage2.vocabContext,
      ...stage2.misuse,
      ...stage3.distinguish,
      ...stage3.effect,
      ...stage4.suspense,
      ...stage4.leicha,
      ...stage4.character,
      ...stage5.myth,
      ...stage5.deduction,
      ...stage5.decision,
    ];
    for (const item of allTaggedTasks) {
      expect(
        VALID_MISCONCEPTION_KEYS.has(item.misconceptionTag),
        `未登記的迷思標籤：${item.misconceptionTag}`
      ).toBe(true);
    }
    expect(VALID_MISCONCEPTION_KEYS.has('l06_s5_domino_order')).toBe(true);
    expect(VALID_MISCONCEPTION_KEYS.has('l06_s5_court_conflict')).toBe(true);
  });

  it('防原序洗牌 shuffleWithoutOriginalOrder 在隨機與恆常 RNG 下永不維持原序', () => {
    const items = ['a', 'b', 'c', 'd'];
    const rng = createSeededRng(20260601);
    for (let i = 0; i < 60; i += 1) {
      const shuffled = shuffleWithoutOriginalOrder(items, rng);
      expect([...shuffled].sort()).toEqual(items);
      expect(shuffled).not.toEqual(items);
    }
    const fallback = shuffleWithoutOriginalOrder(items, () => 0.999999);
    expect([...fallback].sort()).toEqual(items);
    expect(fallback).not.toEqual(items);
  });

  it('第 1 關（形近字＆多音字山林站）60 輪壓力測試：相鄰 2 輪 0 重複、三大題型俱全且答錯不洩答', () => {
    const rng = createSeededRng(20260602);
    let prevIds = new Set<string>();
    const allSeenIds = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const tasks = generateMandarin4bL06Stage1Round(rng);
      expect(tasks).toHaveLength(4);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);

      for (const id of ids) {
        expect(prevIds.has(id), `第 ${round + 1} 輪與前一輪重疊題目：${id}`).toBe(false);
        allSeenIds.add(id);
      }
      prevIds = new Set(ids);

      expect(tasks.filter((t) => t.category === 'similar_char')).toHaveLength(2);
      expect(tasks.filter((t) => t.category === 'component_radical')).toHaveLength(1);
      expect(tasks.filter((t) => t.category === 'polyphone')).toHaveLength(1);

      for (const task of tasks) {
        expect(task.options).toHaveLength(3);
        expect(evaluateL06Stage1Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL06Stage1Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback.length).toBeGreaterThan(8);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_RED_X);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_SLASH_DIGITS);
        expect(wrongRes.misconceptionTag && VALID_MISCONCEPTION_KEYS.has(wrongRes.misconceptionTag)).toBe(
          true
        );

        const rightRes = evaluateL06Stage1Answer(task, task.correctOptionId);
        expect(rightRes.passed).toBe(true);
      }
    }

    expect(allSeenIds.has('l06-s1-sim-mi-secret')).toBe(true);
    expect(allSeenIds.has('l06-s1-sim-tong-tree')).toBe(true);
    expect(allSeenIds.has('l06-s1-sim-lei-grind')).toBe(true);
    expect(allSeenIds.has('l06-s1-poly-luo-4')).toBe(true);
    expect(allSeenIds.has('l06-s1-poly-mo-2')).toBe(true);
    expect(allSeenIds.has('l06-s1-poly-chong-1')).toBe(true);
    expect(allSeenIds.has('l06-s1-poly-sheng-4')).toBe(true);
  });

  it('第 2 關（賞花語詞＆疊詞品味台）60 輪壓力測試：相鄰 2 輪 0 重複且涵蓋疊詞、語境與誤用抓錯', () => {
    const rng = createSeededRng(20260603);
    let prevIds = new Set<string>();
    const allSeenIds = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const tasks = generateMandarin4bL06Stage2Round(rng);
      expect(tasks).toHaveLength(4);
      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);

      for (const id of ids) {
        expect(prevIds.has(id), `第 ${round + 1} 輪與前一輪重疊題目：${id}`).toBe(false);
        allSeenIds.add(id);
      }
      prevIds = new Set(ids);

      expect(tasks.filter((t) => t.category === 'reduplication')).toHaveLength(1);
      expect(tasks.filter((t) => t.category === 'vocab_context')).toHaveLength(2);
      expect(tasks.filter((t) => t.category === 'misuse_detective')).toHaveLength(1);

      for (const task of tasks) {
        expect(evaluateL06Stage2Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL06Stage2Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_RED_X);
        expect(wrongRes.misconceptionTag && VALID_MISCONCEPTION_KEYS.has(wrongRes.misconceptionTag)).toBe(
          true
        );
        expect(evaluateL06Stage2Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(allSeenIds.has('l06-s2-red-cucu')).toBe(true);
    expect(allSeenIds.has('l06-s2-red-qiuqiu')).toBe(true);
    expect(allSeenIds.has('l06-s2-voc-manshan')).toBe(true);
    expect(allSeenIds.has('l06-s2-voc-kaikuo')).toBe(true);
    expect(allSeenIds.has('l06-s2-voc-shihou')).toBe(true);
    expect(allSeenIds.has('l06-s2-mis-manshan')).toBe(true);
  });

  it('第 3 關（油桐花譬喻＆擬人魔法屋）60 輪壓力測試：相鄰 2 輪 0 重複、涵蓋白紗與踮腳起舞經典修辭', () => {
    const rng = createSeededRng(20260604);
    let prevIds = new Set<string>();
    const allSeenIds = new Set<string>();
    const seenFocus = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const tasks = generateMandarin4bL06Stage3Round(rng);
      expect(tasks).toHaveLength(4);
      expect(tasks[0].kind).toBe('distinguish_rhetoric');
      expect(tasks[1].kind).toBe('distinguish_rhetoric');
      expect(tasks[2].kind).toBe('rhetoric_effect');
      expect(tasks[3].kind).toBe('rhetoric_effect');

      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(4);
      for (const id of ids) {
        expect(prevIds.has(id), `第 ${round + 1} 輪與前一輪重疊題目：${id}`).toBe(false);
        allSeenIds.add(id);
      }
      prevIds = new Set(ids);

      for (const task of tasks) {
        seenFocus.add(task.trailFocus);
        expect(evaluateL06Stage3Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL06Stage3Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback.length).toBeGreaterThan(8);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_RED_X);
        expect(wrongRes.misconceptionTag && VALID_MISCONCEPTION_KEYS.has(wrongRes.misconceptionTag)).toBe(
          true
        );
        expect(evaluateL06Stage3Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(Array.from(seenFocus).sort()).toEqual(['branches', 'canopy', 'petals']);
    expect(allSeenIds.has('l06-s3-dist-white-veil')).toBe(true);
    expect(allSeenIds.has('l06-s3-dist-tiptoe-dancer')).toBe(true);
    expect(allSeenIds.has('l06-s3-dist-nod-dance')).toBe(true);
  });

  it('第 4 關（阿公的祕密與客家擂茶解碼）60 輪壓力測試：相鄰 2 輪 0 重複且懸念／擂茶／性格舉證各 1 題', () => {
    const rng = createSeededRng(20260605);
    let prevIds = new Set<string>();
    const allSeenIds = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const tasks = generateMandarin4bL06Stage4Round(rng);
      expect(tasks).toHaveLength(3);
      expect(tasks[0].kind).toBe('suspense_clue');
      expect(tasks[1].kind).toBe('leicha_ingredients');
      expect(tasks[2].kind).toBe('character_evidence');

      const ids = tasks.map((t) => t.id);
      expect(new Set(ids).size).toBe(3);
      for (const id of ids) {
        expect(prevIds.has(id), `第 ${round + 1} 輪與前一輪重疊題目：${id}`).toBe(false);
        allSeenIds.add(id);
      }
      prevIds = new Set(ids);

      for (const task of tasks) {
        expect(evaluateL06Stage4Answer(task, null).passed).toBe(false);
        const wrongOpt = task.options.find((o) => o.id !== task.correctOptionId)!;
        const wrongRes = evaluateL06Stage4Answer(task, wrongOpt.id);
        expect(wrongRes.passed).toBe(false);
        expect(wrongRes.feedback).not.toMatch(FORBIDDEN_RED_X);
        expect(wrongRes.misconceptionTag && VALID_MISCONCEPTION_KEYS.has(wrongRes.misconceptionTag)).toBe(
          true
        );
        expect(evaluateL06Stage4Answer(task, task.correctOptionId).passed).toBe(true);
      }
    }

    expect(allSeenIds.has('l06-s4-sus-not-yet')).toBe(true);
    expect(allSeenIds.has('l06-s4-lei-three-ingredients')).toBe(true);
    expect(allSeenIds.has('l06-s4-char-loving-evidence')).toBe(true);
  });

  it('第 5 關（桐花親情邏輯挑戰室）60 輪壓力測試：骨牌與矛盾法庭交錯、雙見證唯一衝突且全題可解', () => {
    const rng = createSeededRng(20260606);
    let lastKind: 'causal_domino' | 'contradiction_court' | undefined;
    let prevDecId = '';
    const seenKinds = new Set<string>();
    const seenClassic = new Set<string>();
    const seenDecIds = new Set<string>();

    for (let round = 0; round < 60; round += 1) {
      const r = generateMandarin4bL06Stage5Round(rng, { lastNewKind: lastKind });
      if (lastKind) {
        expect(r.newKind).not.toBe(lastKind);
      }
      lastKind = r.newKind;
      seenKinds.add(r.newKind);
      seenClassic.add(r.classicTask.kind);
      expect(r.decisionTask.id).not.toBe(prevDecId);
      prevDecId = r.decisionTask.id;
      seenDecIds.add(r.decisionTask.id);

      if (r.newTask.kind === 'causal_domino') {
        const val = validateCausalDominoQuestion(r.newTask);
        expect(val.valid, val.errors.join('; ')).toBe(true);
        expect(r.newTask.shuffledSteps.map((s) => s.id)).not.toEqual(r.newTask.correctOrder);
      } else {
        const val = validateContradictionCourtQuestion(r.newTask);
        expect(val.valid, val.errors.join('; ')).toBe(true);
        expect(r.newTask.witnessVerified).toBe(true);
      }

      if (r.classicTask.kind === 'story_myth') {
        const myth = r.classicTask;
        expect(evaluateL06Stage5Myth(myth, null, null).passed).toBe(false);
        const wrongVerdict = evaluateL06Stage5Myth(myth, 'correct', myth.correctReasonId);
        expect(wrongVerdict.passed).toBe(false);
        expect(
          wrongVerdict.misconceptionTag && VALID_MISCONCEPTION_KEYS.has(wrongVerdict.misconceptionTag)
        ).toBe(true);

        const wrongReason = myth.reasons.find((x) => x.id !== myth.correctReasonId)!;
        const wrongRes = evaluateL06Stage5Myth(myth, 'wrong', wrongReason.id);
        expect(wrongRes.passed).toBe(false);
        expect(evaluateL06Stage5Myth(myth, 'wrong', myth.correctReasonId).passed).toBe(true);
      } else {
        const ded = r.classicTask;
        expect(evaluateL06Stage5Deduction(ded, null).passed).toBe(false);
        const wrongCard = ded.cards.find((c) => c.id !== ded.correctCardId)!;
        const wrongRes = evaluateL06Stage5Deduction(ded, wrongCard.id);
        expect(wrongRes.passed).toBe(false);
        expect(
          wrongRes.misconceptionTag && VALID_MISCONCEPTION_KEYS.has(wrongRes.misconceptionTag)
        ).toBe(true);
        expect(evaluateL06Stage5Deduction(ded, ded.correctCardId).passed).toBe(true);
      }

      expect(evaluateL06Stage5Decision(r.decisionTask, null).passed).toBe(false);
      const wrongDec = r.decisionTask.options.find(
        (o) => o.id !== r.decisionTask.correctOptionId
      )!;
      const wrongDecRes = evaluateL06Stage5Decision(r.decisionTask, wrongDec.id);
      expect(wrongDecRes.passed).toBe(false);
      expect(
        wrongDecRes.misconceptionTag && VALID_MISCONCEPTION_KEYS.has(wrongDecRes.misconceptionTag)
      ).toBe(true);
      expect(evaluateL06Stage5Decision(r.decisionTask, r.decisionTask.correctOptionId).passed).toBe(
        true
      );
    }

    expect(Array.from(seenKinds).sort()).toEqual(['causal_domino', 'contradiction_court']);
    expect(Array.from(seenClassic).sort()).toEqual(['story_deduction', 'story_myth']);
    expect(seenDecIds.size).toBe(4);
  });

  it('g4s2 學期獨立牌庫儲存隔離：所有抽題僅寫入 g4s2 鍵，絕不污染 g4s1 牌庫鍵', () => {
    const rng = createSeededRng(20260607);
    generateMandarin4bL06Stage1Round(rng);
    generateMandarin4bL06Stage2Round(rng);
    generateMandarin4bL06Stage3Round(rng);
    generateMandarin4bL06Stage4Round(rng);
    generateMandarin4bL06Stage5Round(rng, { forceNewKind: 'causal_domino', forceClassicKind: 'detective' });
    generateMandarin4bL06Stage5Round(rng, { forceNewKind: 'contradiction_court', forceClassicKind: 'reverse_or_elim' });

    const g4s2Key = getSemesterStorageKey('g4s2', RECENT_DECKS_STORAGE_KEY);
    const g4s1Key = getSemesterStorageKey('g4s1', RECENT_DECKS_STORAGE_KEY);

    expect(g4s2Key).not.toBe(g4s1Key);
    const rawG4s2 = window.localStorage.getItem(g4s2Key);
    expect(rawG4s2).not.toBeNull();
    expect(window.localStorage.getItem(g4s1Key)).toBeNull();

    const parsed = JSON.parse(rawG4s2!) as { decks: Record<string, unknown> };
    expect(Object.keys(parsed.decks)).toEqual(
      expect.arrayContaining([
        'mandarin-4b-l06-s1-sim',
        'mandarin-4b-l06-s1-comp',
        'mandarin-4b-l06-s1-poly',
        'mandarin-4b-l06-s2-red',
        'mandarin-4b-l06-s2-voc',
        'mandarin-4b-l06-s2-mis',
        'mandarin-4b-l06-s3-dist',
        'mandarin-4b-l06-s3-eff',
        'mandarin-4b-l06-s4-sus',
        'mandarin-4b-l06-s4-lei',
        'mandarin-4b-l06-s4-char',
        'mandarin-4b-l06-s5-domino',
        'mandarin-4b-l06-s5-court',
        'mandarin-4b-l06-s5-myth',
        'mandarin-4b-l06-s5-deduction',
        'mandarin-4b-l06-s5-decision',
      ])
    );
  });

  it('矛盾法庭中性標籤防破梗與全題庫零紅叉零斜線數字審計', () => {
    const spoilerRegex = /糊塗|失實|造假|胡說|撒謊|錯誤|偽造|假情報|說謊/;

    for (const tpl of MANDARIN_4B_L06_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
      for (const clue of tpl.rawClues) {
        expect(clue.speaker, `speaker "${clue.speaker}" 必須保持完全中性`).not.toMatch(spoilerRegex);
        expect(clue.badgeText, `badgeText "${clue.badgeText}" 必須保持完全中性`).not.toMatch(
          spoilerRegex
        );
        expect(clue.text).not.toMatch(FORBIDDEN_RED_X);
        expect(clue.text).not.toMatch(FORBIDDEN_SLASH_DIGITS);
      }
      expect(tpl.caseTitle).not.toMatch(FORBIDDEN_RED_X);
      expect(tpl.caseTitle).not.toMatch(FORBIDDEN_SLASH_DIGITS);
      expect(tpl.resolutionSummary).not.toMatch(FORBIDDEN_RED_X);
      expect(tpl.resolutionSummary).not.toMatch(FORBIDDEN_SLASH_DIGITS);
    }

    for (const tpl of MANDARIN_4B_L06_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT) {
      expect(tpl.chainTitle).not.toMatch(FORBIDDEN_RED_X);
      expect(tpl.chainTitle).not.toMatch(FORBIDDEN_SLASH_DIGITS);
      for (const step of tpl.orderedSteps) {
        expect(step.text).not.toMatch(FORBIDDEN_RED_X);
        expect(step.text).not.toMatch(FORBIDDEN_SLASH_DIGITS);
        expect(step.tag ?? '').not.toMatch(/起點|終點|結果|第[1-4]步/);
      }
    }
  });
});
