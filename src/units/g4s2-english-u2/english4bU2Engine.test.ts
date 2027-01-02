import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
  verifyUniqueContradictionWitness,
} from '../../components/thinking/thinkingGamesEngine';
import { ProgressProvider } from '../../storage/ProgressContext';
import { loadProgressStore } from '../../storage/progressStorage';
import { resetRecentDecks, type DeckStorageAdapter } from '../../utils/antiRepeatDeck';
import { g4s2AudioTestBridge } from '../english-shared/EnglishG4s2Audio';
import {
  ENGLISH_4B_U2_STAGE_COMPONENTS,
  English4bU2Badges,
  English4bU2EmblemSvg,
  English4bU2Hub,
  English4bU2Stage1,
  English4bU2Stage2,
  English4bU2Stage3,
  English4bU2Stage4,
  English4bU2Stage5,
  G4S2_ENGLISH_U2_ID,
  G4S2_ENGLISH_U2_MISCONCEPTIONS,
  G4S2_ENGLISH_U2_MISCONCEPTION_TAGS,
  G4S2_ENGLISH_U2_STAGES,
  g4s2EnglishU2Manifest,
} from './index';
import {
  G4S2_ENGLISH_U2_POOL_AUDIT,
  STAGE1_VIDEO_CALL_POOL,
  STAGE2_VING_WORKSHOP_POOL,
  STAGE3_PHONICS_POOL,
  STAGE4_DIALOGUE_POOL,
  STAGE5_COURT_SOLVED_AUDIO,
  STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  STAGE5_DOMINO_SOLVED_AUDIO,
  STAGE5_DOMINO_TEMPLATES,
  STAGE5_NEUTRAL_SPEAKERS,
  evaluateStage1Selection,
  evaluateStage2Choice,
  evaluateStage3Hoop,
  evaluateStage4Choice,
  generateEnglish4bU2Stage1Round,
  generateEnglish4bU2Stage2Round,
  generateEnglish4bU2Stage3Round,
  generateEnglish4bU2Stage4Round,
  generateEnglish4bU2Stage5Round,
} from './english4bU2Engine';

const FORBIDDEN_RED_CROSS = /[\u274c\u2716\u2717]/;
const FORBIDDEN_SLASH_FRACTION = new RegExp('\\d+\\s*' + '\\/' + '\\s*\\d+');
const FORBIDDEN_TRADEMARKS =
  /樂高|lego|多美|tomica|uber|7-11|星巴克|麥當勞|全家超商|寶可夢|pok[eé]mon|鋼彈|gundam|minecraft|迪士尼|nike|adidas|\bnba\b/i;
const FORBIDDEN_STAGE3_GRAMMAR =
  /\b(was|were|did|will|going to|bigger|faster|taller|smaller|better|worse|more\s+[a-z]+\s+than)\b/i;
const FORBIDDEN_TEMPLATE_LEAK = /undefined|NaN|\{|\}/;
const FORBIDDEN_DOMINO_SPOILER_TAG = /起點|終點|原因|結果|第\d+步|開始|最後|步驟\d+/;
const FORBIDDEN_SPEAKER_SPOILER = /糊塗|失實|造假|胡說|撒謊|錯誤|出錯|迷思|假消息|正確|偽造|假情報|說謊|迷糊/;
const CJK_REGEX = /[\u4e00-\u9fff]/;

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function createMemoryDeckStorage(): {
  adapter: DeckStorageAdapter;
  keys: () => string[];
} {
  const map = new Map<string, string>();
  return {
    adapter: {
      getItem: (k) => map.get(k) ?? null,
      setItem: (k, v) => {
        map.set(k, v);
      },
      removeItem: (k) => {
        map.delete(k);
      },
    },
    keys: () => [...map.keys()],
  };
}

function assertCleanText(text: string, label: string): void {
  expect(text, `${label} 不得含紅叉符號`).not.toMatch(FORBIDDEN_RED_CROSS);
  expect(text, `${label} 不得含斜線分數`).not.toMatch(FORBIDDEN_SLASH_FRACTION);
  expect(text, `${label} 不得含商業商標詞`).not.toMatch(FORBIDDEN_TRADEMARKS);
  expect(text, `${label} 不得含 Stage III 超綱文法`).not.toMatch(FORBIDDEN_STAGE3_GRAMMAR);
  expect(text, `${label} 不得含模板外洩`).not.toMatch(FORBIDDEN_TEMPLATE_LEAK);
}

function assertPureEnglishAudioText(text: string, label: string): void {
  expect(text.trim().length, `${label} 英文發音不可為空`).toBeGreaterThan(0);
  expect(text, `${label} 嚴禁包含中文字元`).not.toMatch(CJK_REGEX);
  assertCleanText(text, label);
}

function assertNoDuplicateSvgDefsIds(container: HTMLElement, label: string): void {
  const defsEls = container.querySelectorAll('svg defs [id]');
  const ids = Array.from(defsEls).map((el) => el.getAttribute('id') ?? '');
  expect(new Set(ids).size, `${label} 出現重複 SVG defs ID`).toBe(ids.length);
}

const STRESS_ROUNDS = 40;

describe('康軒四下英語 Unit 2《正在做什麼：熱血球社視訊特訓》（g4s2_english_u2）引擎、40 輪壓力與 UI 互動測試', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks(undefined, 'g4s2');
    resetRecentDecks(undefined, 'g4s1');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('Manifest、5 關卡（短標題與副標長度）、5 迷思、eng4b_u2_ 註冊標籤與題庫規模完全符合規格', () => {
    expect(G4S2_ENGLISH_U2_ID).toBe('g4s2_english_u2');
    expect(g4s2EnglishU2Manifest.id).toBe('g4s2_english_u2');
    expect(g4s2EnglishU2Manifest.semesterId).toBe('g4s2');
    expect(g4s2EnglishU2Manifest.subject).toBe('english');
    expect(g4s2EnglishU2Manifest.subjectLabel).toBe('英語');
    expect(g4s2EnglishU2Manifest.gradeLabel).toBe('康軒四下');
    expect(g4s2EnglishU2Manifest.unitCode).toBe('Unit 2');
    expect(g4s2EnglishU2Manifest.title).toBe('正在做什麼');
    expect(g4s2EnglishU2Manifest.themeTitle).toBe('熱血球社視訊特訓');
    expect(g4s2EnglishU2Manifest.hubLabel).toBe('熱血球社');
    expect(g4s2EnglishU2Manifest.accentColor).toBe('#0284c7');
    expect(Boolean(g4s2EnglishU2Manifest.themeKey)).toBe(true);

    assertCleanText(g4s2EnglishU2Manifest.title, 'manifest.title');
    assertCleanText(g4s2EnglishU2Manifest.themeTitle, 'manifest.themeTitle');
    assertCleanText(g4s2EnglishU2Manifest.description, 'manifest.description');

    expect(G4S2_ENGLISH_U2_STAGES).toHaveLength(5);
    expect(G4S2_ENGLISH_U2_STAGES.map((s) => s.id)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    expect(G4S2_ENGLISH_U2_STAGES.map((s) => s.stageNumber)).toEqual([1, 2, 3, 4, 5]);
    for (const st of G4S2_ENGLISH_U2_STAGES) {
      expect(st.badge.kind).toBe('english');
      expect(st.title.length, `${st.id}.title 須 <= 9 字避免頂部擁擠`).toBeLessThanOrEqual(9);
      expect(st.subtitle.length, `${st.id}.subtitle 須介於 12～20 字`).toBeGreaterThanOrEqual(12);
      expect(st.subtitle.length, `${st.id}.subtitle 須介於 12～20 字`).toBeLessThanOrEqual(20);
      assertCleanText(st.title, `${st.id}.title`);
      assertCleanText(st.subtitle, `${st.id}.subtitle`);
      assertCleanText(st.ruleSummary, `${st.id}.ruleSummary`);
      assertCleanText(st.badge.name, `${st.id}.badge.name`);
      assertCleanText(st.badge.subtitle, `${st.id}.badge.subtitle`);
    }

    expect(G4S2_ENGLISH_U2_MISCONCEPTIONS).toHaveLength(5);
    for (const m of G4S2_ENGLISH_U2_MISCONCEPTIONS) {
      expect(typeof m.parentPrompt).toBe('string');
      expect(typeof m.parentPromptPlain).toBe('string');
      expect(m.parentPromptPlain.length).toBeGreaterThan(15);
      assertCleanText(m.misconception, `misconception-${m.stageId}`);
      assertCleanText(m.parentPromptPlain, `parentPrompt-${m.stageId}`);
    }

    const tagKeys = Object.keys(G4S2_ENGLISH_U2_MISCONCEPTION_TAGS);
    expect(tagKeys.length).toBeGreaterThanOrEqual(10);
    for (const key of tagKeys) {
      expect(key.startsWith('eng4b_u2_'), `迷思鍵必須使用 eng4b_u2_ 前綴：${key}`).toBe(true);
      const entry = G4S2_ENGLISH_U2_MISCONCEPTION_TAGS[key];
      expect(entry.label.length).toBeGreaterThan(3);
      expect(entry.tip.length).toBeGreaterThan(10);
      assertCleanText(entry.label, `tag-${key}-label`);
      assertCleanText(entry.tip, `tag-${key}-tip`);
    }

    expect(G4S2_ENGLISH_U2_POOL_AUDIT.stage1Total).toBeGreaterThanOrEqual(8);
    expect(G4S2_ENGLISH_U2_POOL_AUDIT.stage2Total).toBeGreaterThanOrEqual(12);
    expect(G4S2_ENGLISH_U2_POOL_AUDIT.stage3Total).toBeGreaterThanOrEqual(12);
    expect(G4S2_ENGLISH_U2_POOL_AUDIT.stage4Total).toBeGreaterThanOrEqual(8);
    expect(G4S2_ENGLISH_U2_POOL_AUDIT.stage5DominoTotal).toBeGreaterThanOrEqual(6);
    expect(G4S2_ENGLISH_U2_POOL_AUDIT.stage5CourtTotal).toBeGreaterThanOrEqual(4);
  });

  it(`關卡 1～4 連續 ${STRESS_ROUNDS} 輪壓力測試：相鄰輪 0 重複、g4s2 牌庫隔離、三大 V-ing 規則與 60–100 全覆蓋`, () => {
    // Stage 1: 40 rounds
    {
      const rng = createSeededRng(20264211);
      const store = createMemoryDeckStorage();
      let prevIds = new Set<string>();
      const seenIds = new Set<string>();
      const seenActions = new Set<string>();
      const seenJerseys = new Set<number>();

      for (let r = 0; r < STRESS_ROUNDS; r += 1) {
        const qs = generateEnglish4bU2Stage1Round({ rng, storage: store.adapter });
        expect(qs).toHaveLength(4);
        const ids = qs.map((q) => q.id);
        expect(new Set(ids).size).toBe(4);
        for (const id of ids) {
          expect(prevIds.has(id), `stage-1 第 ${r + 1} 輪重複題目 ${id}`).toBe(false);
          seenIds.add(id);
        }
        prevIds = new Set(ids);

        for (const q of qs) {
          seenActions.add(q.targetAction);
          seenJerseys.add(q.targetJersey);
          assertPureEnglishAudioText(q.audioText, `${q.id}.audioText`);
          assertCleanText(q.prompt, `${q.id}.prompt`);
          assertCleanText(q.zhMeaning, `${q.id}.zhMeaning`);
          assertCleanText(q.successSummary, `${q.id}.successSummary`);

          expect(q.tiles).toHaveLength(4);
          expect(new Set(q.tiles.map((t) => t.key)).size).toBe(4);
          const correctTiles = q.tiles.filter((t) => t.isCorrect);
          expect(correctTiles).toHaveLength(1);
          expect(evaluateStage1Selection(q, null).passed).toBe(false);
          expect(evaluateStage1Selection(q, correctTiles[0].key).passed).toBe(true);

          for (const tile of q.tiles) {
            if (!tile.isCorrect) {
              expect(tile.hint.length).toBeGreaterThan(8);
              assertCleanText(tile.hint, `${q.id}.${tile.key}.hint`);
              expect(tile.misconceptionTag).toBeDefined();
              expect(G4S2_ENGLISH_U2_MISCONCEPTION_TAGS[tile.misconceptionTag!]).toBeDefined();
              const ev = evaluateStage1Selection(q, tile.key);
              expect(ev.passed).toBe(false);
              expect(ev.misconceptionTag).toBe(tile.misconceptionTag);
            }
          }
        }
      }

      expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
      expect(seenIds.size).toBe(STAGE1_VIDEO_CALL_POOL.length);
      for (const coreAction of ['cooking', 'eating', 'reading', 'sleeping', 'writing', 'running']) {
        expect(seenActions.has(coreAction), `stage-1 缺少核心動作 ${coreAction}`).toBe(true);
      }
      for (const jersey of [60, 70, 80, 90, 100]) {
        expect(seenJerseys.has(jersey), `stage-1 缺少背號 ${jersey}`).toBe(true);
      }
    }

    // Stage 2: 40 rounds — EVERY round must cover all 3 V-ing spelling rules
    {
      const rng = createSeededRng(20264212);
      const store = createMemoryDeckStorage();
      let prevIds = new Set<string>();
      const seenIds = new Set<string>();

      for (let r = 0; r < STRESS_ROUNDS; r += 1) {
        const qs = generateEnglish4bU2Stage2Round({ rng, storage: store.adapter });
        expect(qs).toHaveLength(4);
        const ids = qs.map((q) => q.id);
        expect(new Set(ids).size).toBe(4);
        for (const id of ids) {
          expect(prevIds.has(id), `stage-2 第 ${r + 1} 輪重複題目 ${id}`).toBe(false);
          seenIds.add(id);
        }
        prevIds = new Set(ids);

        const roundRules = new Set(qs.map((q) => q.rule));
        expect(roundRules.has('direct'), `stage-2 第 ${r + 1} 輪須涵蓋 direct 規則`).toBe(true);
        expect(roundRules.has('drop_e'), `stage-2 第 ${r + 1} 輪須涵蓋 drop_e 規則`).toBe(true);
        expect(roundRules.has('double_end'), `stage-2 第 ${r + 1} 輪須涵蓋 double_end 規則`).toBe(true);

        for (const q of qs) {
          assertPureEnglishAudioText(q.solvedAudioText, `${q.id}.solvedAudioText`);
          assertCleanText(q.prompt, `${q.id}.prompt`);
          assertCleanText(q.ruleExplainText, `${q.id}.ruleExplainText`);
          assertCleanText(q.successSummary, `${q.id}.successSummary`);

          expect(q.options).toHaveLength(4);
          expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
          expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
          const correctOpts = q.options.filter((o) => o.isCorrect);
          expect(correctOpts).toHaveLength(1);
          expect(evaluateStage2Choice(q, null).passed).toBe(false);
          expect(evaluateStage2Choice(q, correctOpts[0].key).passed).toBe(true);

          for (const opt of q.options) {
            assertCleanText(opt.label, `${q.id}.${opt.key}.label`);
            if (!opt.isCorrect) {
              expect(opt.hint.length).toBeGreaterThan(8);
              assertCleanText(opt.hint, `${q.id}.${opt.key}.hint`);
              expect(opt.misconceptionTag).toBeDefined();
              expect(G4S2_ENGLISH_U2_MISCONCEPTION_TAGS[opt.misconceptionTag!]).toBeDefined();
            }
          }
        }
      }

      expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
      expect(seenIds.size).toBe(STAGE2_VING_WORKSHOP_POOL.length);
    }

    // Stage 3: 40 rounds — both -ng and -nk every round, zero cue spoiler
    {
      const rng = createSeededRng(20264213);
      const store = createMemoryDeckStorage();
      let prevIds = new Set<string>();
      const seenIds = new Set<string>();
      const seenWords = new Set<string>();

      for (let r = 0; r < STRESS_ROUNDS; r += 1) {
        const qs = generateEnglish4bU2Stage3Round({ rng, storage: store.adapter });
        expect(qs).toHaveLength(4);
        const ids = qs.map((q) => q.id);
        expect(new Set(ids).size).toBe(4);
        for (const id of ids) {
          expect(prevIds.has(id), `stage-3 第 ${r + 1} 輪重複題目 ${id}`).toBe(false);
          seenIds.add(id);
        }
        prevIds = new Set(ids);

        const ngCount = qs.filter((q) => q.ending === 'ng').length;
        const nkCount = qs.filter((q) => q.ending === 'nk').length;
        expect(ngCount).toBe(2);
        expect(nkCount).toBe(2);

        for (const q of qs) {
          seenWords.add(q.word);
          assertPureEnglishAudioText(q.word, `${q.id}.word`);
          expect(q.ngCueExample).not.toBe(q.word);
          expect(q.nkCueExample).not.toBe(q.word);
          expect(`${q.stem}${q.ending}`).toBe(q.word);
          assertCleanText(q.wrongHint, `${q.id}.wrongHint`);
          assertCleanText(q.successSummary, `${q.id}.successSummary`);

          expect(evaluateStage3Hoop(q, null).passed).toBe(false);
          expect(evaluateStage3Hoop(q, q.ending).passed).toBe(true);
          const wrongHoop = q.ending === 'ng' ? 'nk' : 'ng';
          const wrongEv = evaluateStage3Hoop(q, wrongHoop);
          expect(wrongEv.passed).toBe(false);
          expect(wrongEv.misconceptionTag).toBe('eng4b_u2_phonics_ng_nk_end');
          expect(G4S2_ENGLISH_U2_MISCONCEPTION_TAGS[wrongEv.misconceptionTag!]).toBeDefined();
        }
      }

      expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
      expect(seenIds.size).toBe(STAGE3_PHONICS_POOL.length);
      for (const word of ['sing', 'king', 'song', 'wing', 'ring', 'long', 'pink', 'sink', 'bank', 'wink', 'dunk', 'link']) {
        expect(seenWords.has(word), `stage-3 缺少單字 ${word}`).toBe(true);
      }
    }

    // Stage 4: 40 rounds — all question patterns + 60–100 numbers
    {
      const rng = createSeededRng(20264214);
      const store = createMemoryDeckStorage();
      let prevIds = new Set<string>();
      const seenIds = new Set<string>();
      const seenQuestions = new Set<string>();
      const seenJerseys = new Set<number>();

      for (let r = 0; r < STRESS_ROUNDS; r += 1) {
        const qs = generateEnglish4bU2Stage4Round({ rng, storage: store.adapter });
        expect(qs).toHaveLength(4);
        const ids = qs.map((q) => q.id);
        expect(new Set(ids).size).toBe(4);
        for (const id of ids) {
          expect(prevIds.has(id), `stage-4 第 ${r + 1} 輪重複題目 ${id}`).toBe(false);
          seenIds.add(id);
        }
        prevIds = new Set(ids);

        for (const q of qs) {
          seenQuestions.add(q.questionEn);
          seenJerseys.add(q.jerseyNumber);
          assertPureEnglishAudioText(q.questionEn, `${q.id}.questionEn`);
          assertPureEnglishAudioText(q.correctReplyEn, `${q.id}.correctReplyEn`);
          assertCleanText(q.scenarioNote, `${q.id}.scenarioNote`);
          assertCleanText(q.dialogueZhSummary, `${q.id}.dialogueZhSummary`);
          assertCleanText(q.successSummary, `${q.id}.successSummary`);

          expect(q.options).toHaveLength(4);
          expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
          expect(new Set(q.options.map((o) => o.label)).size).toBe(4);
          const correctOpts = q.options.filter((o) => o.isCorrect);
          expect(correctOpts).toHaveLength(1);
          expect(evaluateStage4Choice(q, null).passed).toBe(false);
          expect(evaluateStage4Choice(q, correctOpts[0].key).passed).toBe(true);

          for (const opt of q.options) {
            assertCleanText(opt.label, `${q.id}.${opt.key}.label`);
            if (!opt.isCorrect) {
              expect(opt.hint.length).toBeGreaterThan(8);
              assertCleanText(opt.hint, `${q.id}.${opt.key}.hint`);
              expect(opt.misconceptionTag).toBeDefined();
              expect(G4S2_ENGLISH_U2_MISCONCEPTION_TAGS[opt.misconceptionTag!]).toBeDefined();
            }
          }
        }
      }

      expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
      expect(seenIds.size).toBe(STAGE4_DIALOGUE_POOL.length);
      for (const qEn of [
        'What are you doing?',
        "What's he doing?",
        "What's she doing?",
        'What are they doing?',
      ]) {
        expect(seenQuestions.has(qEn), `stage-4 缺少句型 ${qEn}`).toBe(true);
      }
      for (const jersey of [60, 70, 80, 90, 100]) {
        expect(seenJerseys.has(jersey), `stage-4 缺少背號 ${jersey}`).toBe(true);
      }
    }
  });

  it(`關卡 5（因果骨牌＋矛盾法庭）連續 ${STRESS_ROUNDS} 輪壓力測試與全題庫雙見證世界驗證`, () => {
    for (const tpl of STAGE5_DOMINO_TEMPLATES) {
      assertCleanText(tpl.chainBadge, `${tpl.templateId}.chainBadge`);
      assertCleanText(tpl.chainTitle, `${tpl.templateId}.chainTitle`);
      assertCleanText(tpl.summaryText, `${tpl.templateId}.summaryText`);
      assertPureEnglishAudioText(tpl.solvedAudioText, `${tpl.templateId}.solvedAudioText`);
      expect(STAGE5_DOMINO_SOLVED_AUDIO[tpl.templateId]).toBe(tpl.solvedAudioText);
      for (const step of tpl.orderedSteps) {
        assertCleanText(step.text, `${tpl.templateId}.${step.id}.text`);
        if (step.tag) {
          assertCleanText(step.tag, `${tpl.templateId}.${step.id}.tag`);
          expect(step.tag).not.toMatch(FORBIDDEN_DOMINO_SPOILER_TAG);
        }
      }
      for (const hint of tpl.slotHints) {
        assertCleanText(hint, `${tpl.templateId}.slotHint`);
      }
    }

    for (const tpl of STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
      assertCleanText(tpl.caseBadge, `${tpl.templateId}.caseBadge`);
      assertCleanText(tpl.caseTitle, `${tpl.templateId}.caseTitle`);
      assertCleanText(tpl.resolutionSummary, `${tpl.templateId}.resolutionSummary`);
      assertPureEnglishAudioText(tpl.solvedAudioText, `${tpl.templateId}.solvedAudioText`);
      expect(STAGE5_COURT_SOLVED_AUDIO[tpl.templateId]).toBe(tpl.solvedAudioText);
      for (const clue of tpl.rawClues) {
        assertCleanText(clue.text, `${tpl.templateId}.${clue.id}.text`);
      }
      for (const reason of tpl.rawReasons) {
        assertCleanText(reason.text, `${tpl.templateId}.${reason.id}.text`);
      }

      const witness = verifyUniqueContradictionWitness(
        tpl.rawClues.map((c) => ({ id: c.id, satisfies: c.satisfies })),
        tpl.conflictPair,
        tpl.worldWithFirst,
        tpl.worldWithSecond,
        tpl.sampleWorlds
      );
      expect(witness.valid, `${tpl.templateId} 雙見證失敗：${witness.errors.join('；')}`).toBe(
        true
      );
    }

    const rng = createSeededRng(20264215);
    const store = createMemoryDeckStorage();
    let prevDominoIds = new Set<string>();
    let prevCourtIds = new Set<string>();
    const allSeenDomino = new Set<string>();
    const allSeenCourt = new Set<string>();

    for (let r = 0; r < STRESS_ROUNDS; r += 1) {
      const tasks = generateEnglish4bU2Stage5Round({ rng, storage: store.adapter });
      expect(tasks).toHaveLength(3);
      expect(tasks.map((t) => t.kind)).toEqual([
        'causal_domino',
        'contradiction_court',
        'causal_domino',
      ]);

      const dominoes = tasks.filter((t) => t.kind === 'causal_domino');
      const courts = tasks.filter((t) => t.kind === 'contradiction_court');

      const curDominoIds = dominoes.map((d) => d.templateId);
      const curCourtIds = courts.map((c) => c.templateId);
      expect(new Set(curDominoIds).size).toBe(2);
      expect(new Set(curCourtIds).size).toBe(1);

      for (const id of curDominoIds) {
        expect(prevDominoIds.has(id), `第 ${r + 1} 輪骨牌與前輪重複 ${id}`).toBe(false);
        allSeenDomino.add(id);
      }
      for (const id of curCourtIds) {
        expect(prevCourtIds.has(id), `第 ${r + 1} 輪法庭與前輪重複 ${id}`).toBe(false);
        allSeenCourt.add(id);
      }
      prevDominoIds = new Set(curDominoIds);
      prevCourtIds = new Set(curCourtIds);

      for (const d of dominoes) {
        const v = validateCausalDominoQuestion(d);
        expect(v.valid, `骨牌驗證失敗：${v.errors.join('；')}`).toBe(true);
        expect(d.shuffledSteps.map((s) => s.id)).not.toEqual(d.correctOrder);
        for (const step of d.shuffledSteps) {
          if (step.tag) {
            expect(step.tag).not.toMatch(FORBIDDEN_DOMINO_SPOILER_TAG);
          }
        }
      }

      for (const c of courts) {
        const v = validateContradictionCourtQuestion(c);
        expect(v.valid, `矛盾法庭驗證失敗：${v.errors.join('；')}`).toBe(true);
        expect(c.witnessVerified).toBe(true);
        expect(c.clues.map((cl) => cl.speaker)).toEqual([...STAGE5_NEUTRAL_SPEAKERS]);
        for (const cl of c.clues) {
          expect(cl.speaker ?? '').not.toMatch(FORBIDDEN_SPEAKER_SPOILER);
        }
      }
    }

    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
    expect(allSeenDomino.size).toBe(STAGE5_DOMINO_TEMPLATES.length);
    expect(allSeenCourt.size).toBe(STAGE5_COURT_TEMPLATES_FOR_AUDIT.length);
  });

  it('English4bU2Hub、Emblem、Badges 渲染、零自動播放、繪本防拖曳、副標無截斷、零 Tooltip 與唯一 SVG IDs', () => {
    const speakSpy = vi.spyOn(g4s2AudioTestBridge, 'speakEnglish').mockReturnValue(true);

    expect(Object.keys(ENGLISH_4B_U2_STAGE_COMPONENTS)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);

    const onSelectStage = vi.fn();
    const { container, unmount } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(
          React.Fragment,
          null,
          React.createElement(English4bU2EmblemSvg),
          React.createElement(English4bU2Hub, {
            unit: g4s2EnglishU2Manifest,
            onSelectStage,
          })
        ),
      })
    );

    expect(speakSpy).not.toHaveBeenCalled();

    expect(screen.getByTestId('g4s2-eng-u2-hub-root')).toBeInTheDocument();
    const heroArt = screen.getByTestId('g4s2-eng-u2-hub-hero-art');
    expect(heroArt).toHaveAttribute('data-storybook-asset', 'g4s2U2ActionsSportsClub');

    // 切換語速鍵絕不觸發自動播放
    fireEvent.click(screen.getByTestId('english-speech-speed-slow'));
    fireEvent.click(screen.getByTestId('english-speech-speed-normal'));
    expect(speakSpy).not.toHaveBeenCalled();

    const imgs = container.querySelectorAll('img');
    expect(imgs.length).toBeGreaterThanOrEqual(1);
    for (const img of imgs) {
      expect(img).toHaveAttribute('draggable', 'false');
    }

    expect(container.querySelectorAll('svg title')).toHaveLength(0);
    expect(container.querySelectorAll('[title], [data-tooltip]')).toHaveLength(0);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    assertNoDuplicateSvgDefsIds(container, 'English4bU2Hub');
    assertCleanText(container.textContent ?? '', 'English4bU2Hub.textContent');

    for (let s = 1; s <= 5; s += 1) {
      const btn = screen.getByTestId(`g4s2-eng-u2-enter-stage-${s}`);
      expect(btn).toHaveAttribute('id', `btn-g4s2-eng-u2-enter-stage-${s}`);
      const subP = btn.querySelector('p');
      expect(subP).not.toBeNull();
      expect(subP!.className).not.toContain('truncate');
      expect(screen.getByTestId(`g4s2-eng-u2-badge-slot-stage-${s}`)).toBeInTheDocument();
    }

    fireEvent.click(screen.getByTestId('g4s2-eng-u2-enter-stage-2'));
    expect(onSelectStage).toHaveBeenCalledWith('stage-2');
    unmount();

    const badgesView = render(
      React.createElement(English4bU2Badges, {
        stages: G4S2_ENGLISH_U2_STAGES,
        unlockedMap: {
          'stage-1': true,
          'stage-2': true,
          'stage-3': true,
          'stage-4': true,
          'stage-5': true,
        },
      })
    );
    expect(badgesView.container.querySelectorAll('svg title')).toHaveLength(0);
    assertNoDuplicateSvgDefsIds(badgesView.container, 'English4bU2Badges');
    for (let s = 1; s <= 5; s += 1) {
      expect(screen.getByTestId(`g4s2-eng-u2-badge-slot-stage-${s}`)).toHaveAttribute(
        'data-unlocked',
        'true'
      );
    }
    badgesView.unmount();
  });

  it('關卡 1～5 完整互動驗證：零自動播放、手動純英發音、作答前零破梗、首錯寫入 g4s2 不污染 g4s1 與通關', () => {
    const speakSpy = vi.spyOn(g4s2AudioTestBridge, 'speakEnglish').mockReturnValue(true);

    // 1. 關卡 1【球社視訊格】：零自動播放、零破梗、手動點發音、首錯保留選取、g4s2 隔離與完整通關
    {
      window.localStorage.clear();
      resetRecentDecks(undefined, 'g4s2');
      resetRecentDecks(undefined, 'g4s1');
      speakSpy.mockClear();

      const s1 = render(
        React.createElement(ProgressProvider, {
          semesterId: 'g4s2',
          children: React.createElement(English4bU2Stage1, {
            unit: g4s2EnglishU2Manifest,
            onBackToHub: () => {},
            rng: createSeededRng(8101),
          }),
        })
      );
      fireEvent.click(screen.getByText('我讀懂任務了，出發！'));

      expect(speakSpy).not.toHaveBeenCalled();
      expect(s1.container.querySelectorAll('svg title')).toHaveLength(0);
      expect(s1.container.querySelectorAll('[title], [data-tooltip]')).toHaveLength(0);
      expect(s1.container.querySelectorAll('button button')).toHaveLength(0);
      assertNoDuplicateSvgDefsIds(s1.container, 'Stage1');

      const rootEl = screen.getByTestId('g4s2-eng-u2-stage-1-root');
      const qId = rootEl.getAttribute('data-question-id')!;
      const qSpec = STAGE1_VIDEO_CALL_POOL.find((q) => q.id === qId)!;

      // 作答前零破梗：目標英文動作詞與完整指令不得出現在畫面文字或按鈕無障礙標籤中
      expect(s1.container.textContent ?? '').not.toContain(qSpec.targetAction);
      expect(s1.container.textContent ?? '').not.toContain(qSpec.audioText);
      const audioBtn = screen.getByTestId('g4s2-eng-u2-s1-audio');
      expect(audioBtn.getAttribute('aria-label')).toBe('聽球社視訊指令');

      // 手動點擊才觸發純英文發音
      fireEvent.click(audioBtn);
      expect(speakSpy).toHaveBeenCalledTimes(1);
      assertPureEnglishAudioText(String(speakSpy.mock.calls[0][0]), 'Stage1.spoken');
      expect(speakSpy.mock.calls[0][0]).toBe(qSpec.audioText);

      // 首錯測試
      const wrongTile = [0, 1, 2, 3]
        .map((i) => screen.getByTestId(`g4s2-eng-u2-s1-tile-${i}`))
        .find((b) => b.getAttribute('data-tile-key') !== 'tile-a')!;
      fireEvent.click(wrongTile);
      fireEvent.click(screen.getByTestId('g4s2-eng-u2-s1-submit'));
      expect(wrongTile).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');
      expect(screen.queryByTestId('g4s2-eng-u2-s1-next')).not.toBeInTheDocument();

      const g4s2Mistake = loadProgressStore(window.localStorage, 'g4s2');
      const g4s1Mistake = loadProgressStore(window.localStorage, 'g4s1');
      const s1Rec = g4s2Mistake.units[G4S2_ENGLISH_U2_ID]?.stages['stage-1'];
      expect(s1Rec?.totalMistakes).toBe(1);
      expect(Object.keys(s1Rec?.mistakeReasons ?? {}).every((t) => Boolean(G4S2_ENGLISH_U2_MISCONCEPTION_TAGS[t]))).toBe(true);
      expect(g4s1Mistake.units[G4S2_ENGLISH_U2_ID]).toBeUndefined();

      // 完成全部 4 題通關
      for (let step = 0; step < 4; step += 1) {
        const rightTile = [0, 1, 2, 3]
          .map((i) => screen.getByTestId(`g4s2-eng-u2-s1-tile-${i}`))
          .find((b) => b.getAttribute('data-tile-key') === 'tile-a')!;
        fireEvent.click(rightTile);
        fireEvent.click(screen.getByTestId('g4s2-eng-u2-s1-submit'));
        expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-emerald-100');
        fireEvent.click(screen.getByTestId('g4s2-eng-u2-s1-next'));
      }

      expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
      expect(
        loadProgressStore(window.localStorage, 'g4s2').units[G4S2_ENGLISH_U2_ID]?.stages['stage-1']
          ?.badgeUnlocked
      ).toBe(true);
      expect(loadProgressStore(window.localStorage, 'g4s1').units[G4S2_ENGLISH_U2_ID]).toBeUndefined();
      s1.unmount();
    }

    // 2. 關卡 2【V-ing 變身坊】：零自動播放、首錯、答對後手動發音與通關
    {
      window.localStorage.clear();
      resetRecentDecks(undefined, 'g4s2');
      speakSpy.mockClear();

      const s2 = render(
        React.createElement(ProgressProvider, {
          semesterId: 'g4s2',
          children: React.createElement(English4bU2Stage2, {
            unit: g4s2EnglishU2Manifest,
            onBackToHub: () => {},
            rng: createSeededRng(8102),
          }),
        })
      );
      fireEvent.click(screen.getByText('我讀懂任務了，出發！'));
      expect(speakSpy).not.toHaveBeenCalled();
      expect(s2.container.querySelectorAll('svg title')).toHaveLength(0);
      expect(s2.container.querySelectorAll('[title], [data-tooltip]')).toHaveLength(0);
      expect(s2.container.querySelectorAll('button button')).toHaveLength(0);
      assertNoDuplicateSvgDefsIds(s2.container, 'Stage2');

      // 首錯不洩答
      const wrongChoice = [0, 1, 2, 3]
        .map((i) => screen.getByTestId(`g4s2-eng-u2-s2-choice-${i}`))
        .find((b) => b.getAttribute('data-option-key') !== 'a')!;
      fireEvent.click(wrongChoice);
      fireEvent.click(screen.getByTestId('g4s2-eng-u2-s2-submit'));
      expect(wrongChoice).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');

      // 答對第 1 題後點選正確句子小喇叭，接著完成全 4 題通關
      for (let step = 0; step < 4; step += 1) {
        const rightChoice = [0, 1, 2, 3]
          .map((i) => screen.getByTestId(`g4s2-eng-u2-s2-choice-${i}`))
          .find((b) => b.getAttribute('data-option-key') === 'a')!;
        fireEvent.click(rightChoice);
        fireEvent.click(screen.getByTestId('g4s2-eng-u2-s2-submit'));
        if (step === 0) {
          expect(speakSpy).not.toHaveBeenCalled();
          fireEvent.click(screen.getByTestId('g4s2-eng-u2-s2-solved-audio'));
          expect(speakSpy).toHaveBeenCalledTimes(1);
          assertPureEnglishAudioText(String(speakSpy.mock.calls[0][0]), 'Stage2.solvedAudio');
        }
        fireEvent.click(screen.getByTestId('g4s2-eng-u2-s2-next'));
      }
      expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
      expect(
        loadProgressStore(window.localStorage, 'g4s2').units[G4S2_ENGLISH_U2_ID]?.stages['stage-2']
          ?.badgeUnlocked
      ).toBe(true);
      expect(loadProgressStore(window.localStorage, 'g4s1').units[G4S2_ENGLISH_U2_ID]).toBeUndefined();
      // 再挑戰一輪新題目絕不觸發自動播放
      const callsBeforeReplay = speakSpy.mock.calls.length;
      fireEvent.click(screen.getByText('再挑戰一輪新題目'));
      expect(speakSpy).toHaveBeenCalledTimes(callsBeforeReplay);
      s2.unmount();
    }

    // 3. 關卡 3【ng／nk 灌籃】：純聽辨零破梗、手動發音、首錯與全 4 題解鎖通關
    {
      window.localStorage.clear();
      resetRecentDecks(undefined, 'g4s2');
      resetRecentDecks(undefined, 'g4s1');
      speakSpy.mockClear();

      const s3 = render(
        React.createElement(ProgressProvider, {
          semesterId: 'g4s2',
          children: React.createElement(English4bU2Stage3, {
            unit: g4s2EnglishU2Manifest,
            onBackToHub: () => {},
            rng: createSeededRng(8103),
          }),
        })
      );
      fireEvent.click(screen.getByText('我讀懂任務了，出發！'));
      expect(speakSpy).not.toHaveBeenCalled();
      expect(s3.container.querySelectorAll('svg title')).toHaveLength(0);
      expect(s3.container.querySelectorAll('[title], [data-tooltip]')).toHaveLength(0);
      expect(s3.container.querySelectorAll('button button')).toHaveLength(0);
      assertNoDuplicateSvgDefsIds(s3.container, 'Stage3');

      for (let step = 0; step < 4; step += 1) {
        const qId = screen.getByTestId('g4s2-eng-u2-stage-3-root').getAttribute('data-question-id')!;
        const qSpec = STAGE3_PHONICS_POOL.find((q) => q.id === qId)!;

        // 作答前嚴格零破梗：目標英文單字與中文不得出現在 DOM 文字或喇叭 aria-label
        expect(s3.container.textContent ?? '').not.toContain(qSpec.word);
        expect(s3.container.textContent ?? '').not.toContain(qSpec.zhMeaning);
        const audioBtn = screen.getByTestId('g4s2-eng-u2-s3-audio');
        expect(audioBtn.getAttribute('aria-label')).toBe('聽英文單字尾音');

        if (step === 0) {
          fireEvent.click(audioBtn);
          expect(speakSpy).toHaveBeenCalledTimes(1);
          expect(speakSpy.mock.calls[0][0]).toBe(qSpec.word);

          // 首錯保留選取＋寫入 eng4b_u2_phonics_ng_nk_end
          const wrongHoopId =
            qSpec.ending === 'ng' ? 'g4s2-eng-u2-s3-hoop-nk' : 'g4s2-eng-u2-s3-hoop-ng';
          fireEvent.click(screen.getByTestId(wrongHoopId));
          fireEvent.click(screen.getByTestId('g4s2-eng-u2-s3-submit'));
          expect(screen.getByTestId(wrongHoopId)).toHaveAttribute('aria-pressed', 'true');
          expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');
          expect(
            loadProgressStore(window.localStorage, 'g4s2').units[G4S2_ENGLISH_U2_ID]?.stages['stage-3']
              ?.mistakeReasons?.eng4b_u2_phonics_ng_nk_end
          ).toBe(1);
          expect(loadProgressStore(window.localStorage, 'g4s1').units[G4S2_ENGLISH_U2_ID]).toBeUndefined();
        }

        const rightHoopId =
          qSpec.ending === 'ng' ? 'g4s2-eng-u2-s3-hoop-ng' : 'g4s2-eng-u2-s3-hoop-nk';
        fireEvent.click(screen.getByTestId(rightHoopId));
        fireEvent.click(screen.getByTestId('g4s2-eng-u2-s3-submit'));
        expect(screen.getByTestId('g4s2-eng-u2-s3-revealed-word')).toHaveTextContent(qSpec.word);
        fireEvent.click(screen.getByTestId('g4s2-eng-u2-s3-next'));
      }

      expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
      expect(
        loadProgressStore(window.localStorage, 'g4s2').units[G4S2_ENGLISH_U2_ID]?.stages['stage-3']
          ?.badgeUnlocked
      ).toBe(true);
      expect(loadProgressStore(window.localStorage, 'g4s1').units[G4S2_ENGLISH_U2_ID]).toBeUndefined();
      s3.unmount();
    }

    // 4. 關卡 4【賽前視訊連線】：零自動播放、提問與解鎖答句手動發音、首錯保留與全 4 題通關
    {
      window.localStorage.clear();
      resetRecentDecks(undefined, 'g4s2');
      resetRecentDecks(undefined, 'g4s1');
      speakSpy.mockClear();

      const s4 = render(
        React.createElement(ProgressProvider, {
          semesterId: 'g4s2',
          children: React.createElement(English4bU2Stage4, {
            unit: g4s2EnglishU2Manifest,
            onBackToHub: () => {},
            rng: createSeededRng(8104),
          }),
        })
      );
      fireEvent.click(screen.getByText('我讀懂任務了，出發！'));
      expect(speakSpy).not.toHaveBeenCalled();
      expect(s4.container.querySelectorAll('svg title')).toHaveLength(0);
      expect(s4.container.querySelectorAll('[title], [data-tooltip]')).toHaveLength(0);
      expect(s4.container.querySelectorAll('button button')).toHaveLength(0);
      assertNoDuplicateSvgDefsIds(s4.container, 'Stage4');

      fireEvent.click(screen.getByTestId('g4s2-eng-u2-s4-question-audio'));
      expect(speakSpy).toHaveBeenCalledTimes(1);
      assertPureEnglishAudioText(String(speakSpy.mock.calls[0][0]), 'Stage4.questionAudio');

      const wrongChoice = [0, 1, 2, 3]
        .map((i) => screen.getByTestId(`g4s2-eng-u2-s4-choice-${i}`))
        .find((b) => b.getAttribute('data-option-key') !== 'a')!;
      fireEvent.click(wrongChoice);
      fireEvent.click(screen.getByTestId('g4s2-eng-u2-s4-submit'));
      expect(wrongChoice).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');

      for (let step = 0; step < 4; step += 1) {
        const rightChoice = [0, 1, 2, 3]
          .map((i) => screen.getByTestId(`g4s2-eng-u2-s4-choice-${i}`))
          .find((b) => b.getAttribute('data-option-key') === 'a')!;
        fireEvent.click(rightChoice);
        fireEvent.click(screen.getByTestId('g4s2-eng-u2-s4-submit'));
        if (step === 0) {
          fireEvent.click(screen.getByTestId('g4s2-eng-u2-s4-solved-audio'));
          expect(speakSpy).toHaveBeenCalledTimes(2);
          assertPureEnglishAudioText(String(speakSpy.mock.calls[1][0]), 'Stage4.solvedAudio');
        }
        fireEvent.click(screen.getByTestId('g4s2-eng-u2-s4-next'));
      }
      expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
      expect(
        loadProgressStore(window.localStorage, 'g4s2').units[G4S2_ENGLISH_U2_ID]?.stages['stage-4']
          ?.badgeUnlocked
      ).toBe(true);
      expect(loadProgressStore(window.localStorage, 'g4s1').units[G4S2_ENGLISH_U2_ID]).toBeUndefined();
      s4.unmount();
    }

    // 5. 關卡 5【球社總動員破案】：骨牌首錯＋矛盾法庭解鎖後發音＋完整 3 題通關
    {
      window.localStorage.clear();
      resetRecentDecks(undefined, 'g4s2');
      resetRecentDecks(undefined, 'g4s1');
      speakSpy.mockClear();

      const s5 = render(
        React.createElement(ProgressProvider, {
          semesterId: 'g4s2',
          children: React.createElement(English4bU2Stage5, {
            unit: g4s2EnglishU2Manifest,
            onBackToHub: () => {},
            rng: createSeededRng(8105),
          }),
        })
      );
      fireEvent.click(screen.getByText('我讀懂任務了，出發！'));
      expect(speakSpy).not.toHaveBeenCalled();
      expect(s5.container.querySelectorAll('svg title')).toHaveLength(0);
      expect(s5.container.querySelectorAll('[title], [data-tooltip]')).toHaveLength(0);
      expect(s5.container.querySelectorAll('button button')).toHaveLength(0);
      assertNoDuplicateSvgDefsIds(s5.container, 'Stage5');

      for (let taskIdx = 0; taskIdx < 3; taskIdx += 1) {
        const cdBoard = screen.queryByTestId('cd-board');
        if (cdBoard) {
          const correctOrder = JSON.parse(cdBoard.getAttribute('data-correct-order')!) as [
            string,
            string,
            string,
            string,
          ];
          const findCard = (stepId: string) => {
            for (const code of ['A', 'B', 'C', 'D'] as const) {
              const btn = screen.getByTestId(`cd-card-${code}`);
              if (btn.getAttribute('data-step-id') === stepId) return btn;
            }
            throw new Error(`找不到步驟卡 ${stepId}`);
          };

          if (taskIdx === 0) {
            fireEvent.click(findCard(correctOrder[1]));
            fireEvent.click(findCard(correctOrder[0]));
            fireEvent.click(findCard(correctOrder[2]));
            fireEvent.click(findCard(correctOrder[3]));
            fireEvent.click(screen.getByTestId('g4s2-eng-u2-s5-submit'));
            expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');
            fireEvent.click(screen.getByTestId('g4s2-eng-u2-s5-reset'));
          }

          for (const stepId of correctOrder) {
            fireEvent.click(findCard(stepId));
          }
          fireEvent.click(screen.getByTestId('g4s2-eng-u2-s5-submit'));
          expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-emerald-100');
          // 骨牌完成後可手動點擊聽完整英文回報
          fireEvent.click(screen.getByTestId('g4s2-eng-u2-s5-domino-audio'));
          const lastSpoken = String(speakSpy.mock.calls[speakSpy.mock.calls.length - 1][0]);
          assertPureEnglishAudioText(lastSpoken, 'Stage5.dominoAudio');
          fireEvent.click(screen.getByTestId('g4s2-eng-u2-s5-next'));
        } else {
          const ccBoard = screen.getByTestId('cc-board');
          // 作答前絕不出現任何破案後朗讀鈕（不朗讀錯誤英文線索）
          expect(screen.queryByTestId('g4s2-eng-u2-s5-solved-audio')).not.toBeInTheDocument();

          const conflictPair = JSON.parse(ccBoard.getAttribute('data-conflict-pair')!) as [
            string,
            string,
          ];
          const clueButtons = ['A', 'B', 'C', 'D'].map((c) => screen.getByTestId(`cc-clue-${c}`));
          const wrongClues = clueButtons.filter(
            (b) => !conflictPair.includes(b.getAttribute('data-clue-id')!)
          );
          const rightClues = clueButtons.filter((b) =>
            conflictPair.includes(b.getAttribute('data-clue-id')!)
          );
          const rightReason = [0, 1, 2]
            .map((i) => screen.getByTestId(`cc-reason-${i}`))
            .find((b) => b.getAttribute('data-correct') === 'true')!;

          // 首錯測試
          fireEvent.click(wrongClues[0]);
          fireEvent.click(wrongClues[1]);
          fireEvent.click(rightReason);
          fireEvent.click(screen.getByTestId('g4s2-eng-u2-s5-submit'));
          expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');
          fireEvent.click(screen.getByTestId('g4s2-eng-u2-s5-reset'));

          // 正確破案
          fireEvent.click(rightClues[0]);
          fireEvent.click(rightClues[1]);
          fireEvent.click(rightReason);
          fireEvent.click(screen.getByTestId('g4s2-eng-u2-s5-submit'));
          expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-emerald-100');

          // 破案後出現正確英文示範句小喇叭，手動點擊才觸發純英文朗讀
          const solvedBtn = screen.getByTestId('g4s2-eng-u2-s5-solved-audio');
          fireEvent.click(solvedBtn);
          const lastSpoken = String(speakSpy.mock.calls[speakSpy.mock.calls.length - 1][0]);
          assertPureEnglishAudioText(lastSpoken, 'Stage5.courtSolvedAudio');
          fireEvent.click(screen.getByTestId('g4s2-eng-u2-s5-next'));
        }
      }

      expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
      const finalG4s2 = loadProgressStore(window.localStorage, 'g4s2');
      const finalG4s1 = loadProgressStore(window.localStorage, 'g4s1');
      const s5Rec = finalG4s2.units[G4S2_ENGLISH_U2_ID]?.stages['stage-5'];
      expect(s5Rec?.badgeUnlocked).toBe(true);
      expect(s5Rec?.mistakeReasons?.eng4b_u2_domino_causal_order).toBe(1);
      expect(s5Rec?.mistakeReasons?.eng4b_u2_court_contradiction).toBe(1);
      expect(finalG4s1.units[G4S2_ENGLISH_U2_ID]).toBeUndefined();
      s5.unmount();
    }
  });
});
