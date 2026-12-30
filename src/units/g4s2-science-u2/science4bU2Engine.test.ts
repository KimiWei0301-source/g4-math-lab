import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  validateCausalDominoQuestion,
  validateContradictionCourtQuestion,
  verifyUniqueContradictionWitness,
} from '../../components/thinking/thinkingGamesEngine';
import { ProgressProvider } from '../../storage/ProgressContext';
import { loadProgressStore } from '../../storage/progressStorage';
import { resetRecentDecks, type DeckStorageAdapter } from '../../utils/antiRepeatDeck';
import {
  G4S2_SCIENCE_U2_ID,
  G4S2_SCIENCE_U2_MISCONCEPTIONS,
  G4S2_SCIENCE_U2_MISCONCEPTION_TAGS,
  G4S2_SCIENCE_U2_STAGES,
  SCIENCE_4B_U2_STAGE_COMPONENTS,
  Science4bU2EmblemSvg,
  Science4bU2Hub,
  g4s2ScienceU2Manifest,
} from './index';
import {
  G4S2_SCIENCE_U2_POOL_AUDIT,
  STAGE1_ANATOMY_POOL,
  STAGE2_LIFECYCLE_POOL,
  STAGE3_SURVIVAL_POOL,
  STAGE4_GUARDIAN_POOL,
  STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  STAGE5_DOMINO_TEMPLATES,
  evaluateScience4bU2Choice,
  generateScience4bU2Stage1Round,
  generateScience4bU2Stage2Round,
  generateScience4bU2Stage3Round,
  generateScience4bU2Stage4Round,
  generateScience4bU2Stage5Round,
} from './science4bU2Engine';
import {
  Science4bU2Stage1,
  Science4bU2Stage2,
  Science4bU2Stage3,
  Science4bU2Stage4,
  Science4bU2Stage5,
} from './Science4bU2Hub';

const FORBIDDEN_RED_CROSS = /[\u274c\u2716\u2717]/;
const FORBIDDEN_SLASH_FRACTION = new RegExp('\\d+\\s*' + '\\/' + '\\s*\\d+');
const FORBIDDEN_TRADEMARKS =
  /侏羅紀公園|侏羅紀|寶可夢|pok[eé]mon|鋼彈|gundam|樂高|lego|(?<![a-z0-9])f1(?![a-z0-9])|minecraft|tomica|多美|皇室戰爭|部落衝突|排球少年|超級瑪利歐|迪士尼/i;
const FORBIDDEN_OUT_OF_SCOPE =
  /細胞|器官系統|能量金字塔|界門綱目科屬種|節肢動物門|昆蟲綱|鞘翅目|鱗翅目/;
const FORBIDDEN_TEMPLATE_LEAK = /undefined|NaN|\{|\}/;
const FORBIDDEN_DOMINO_SPOILER_TAG = /起點|終點|原因|結果|第\d+步|開始|最後|步驟\d+/;
const FORBIDDEN_SPEAKER_SPOILER = /糊塗|失實|造假|胡說|撒謊|錯誤|偽造|假情報|說謊|迷糊/;
const EXPECTED_NEUTRAL_SPEAKERS = ['觀察員甲', '觀察員乙', '觀察員丙', '觀察員丁'];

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
  expect(text, `${label} 不得含商標詞`).not.toMatch(FORBIDDEN_TRADEMARKS);
  expect(text, `${label} 不得含超綱詞彙`).not.toMatch(FORBIDDEN_OUT_OF_SCOPE);
  expect(text, `${label} 不得含模板外洩`).not.toMatch(FORBIDDEN_TEMPLATE_LEAK);
}

const STRESS_ROUNDS = 40;

describe('南一四下自然 U2《昆蟲家族》（g4s2_science_u2）引擎、40 輪壓力與 UI 互動測試', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks(undefined, 'g4s2');
  });

  it('Manifest、5 關卡、純文字迷思、註冊標籤與題庫規模完全符合 Phase 1 匯出契約', () => {
    expect(G4S2_SCIENCE_U2_ID).toBe('g4s2_science_u2');
    expect(g4s2ScienceU2Manifest.id).toBe('g4s2_science_u2');
    expect(g4s2ScienceU2Manifest.semesterId).toBe('g4s2');
    expect(g4s2ScienceU2Manifest.subject).toBe('science');
    expect(g4s2ScienceU2Manifest.subjectLabel).toBe('自然');
    expect(g4s2ScienceU2Manifest.gradeLabel).toBe('南一四下');
    expect(g4s2ScienceU2Manifest.unitCode).toBe('第 2 單元');
    expect(g4s2ScienceU2Manifest.title).toBe('昆蟲家族');
    expect(g4s2ScienceU2Manifest.themeTitle).toBe('恐龍化石生態營 × 台灣淺山昆蟲探險');
    expect(g4s2ScienceU2Manifest.hubLabel).toBe('昆蟲生態營');
    expect(g4s2ScienceU2Manifest.accentColor).toBe('#059669');
    expect(g4s2ScienceU2Manifest.themeKey).toBe('insectcamp');

    assertCleanText(g4s2ScienceU2Manifest.title, 'manifest.title');
    assertCleanText(g4s2ScienceU2Manifest.themeTitle, 'manifest.themeTitle');
    assertCleanText(g4s2ScienceU2Manifest.description, 'manifest.description');

    expect(G4S2_SCIENCE_U2_STAGES).toHaveLength(5);
    expect(G4S2_SCIENCE_U2_STAGES.map((s) => s.id)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    expect(G4S2_SCIENCE_U2_STAGES.map((s) => s.stageNumber)).toEqual([1, 2, 3, 4, 5]);
    for (const st of G4S2_SCIENCE_U2_STAGES) {
      expect(st.badge.kind).toBe('science');
      assertCleanText(st.title, `${st.id}.title`);
      assertCleanText(st.subtitle, `${st.id}.subtitle`);
      assertCleanText(st.ruleSummary, `${st.id}.ruleSummary`);
      assertCleanText(st.badge.name, `${st.id}.badge.name`);
      assertCleanText(st.badge.subtitle, `${st.id}.badge.subtitle`);
    }

    expect(G4S2_SCIENCE_U2_MISCONCEPTIONS).toHaveLength(5);
    for (const m of G4S2_SCIENCE_U2_MISCONCEPTIONS) {
      expect(typeof m.parentPrompt).toBe('string');
      expect(typeof m.parentPromptPlain).toBe('string');
      expect(m.parentPromptPlain.length).toBeGreaterThan(10);
      assertCleanText(m.misconception, `misconception-${m.stageId}`);
      assertCleanText(m.parentPromptPlain, `parentPrompt-${m.stageId}`);
    }

    const tagKeys = Object.keys(G4S2_SCIENCE_U2_MISCONCEPTION_TAGS);
    expect(tagKeys.length).toBeGreaterThanOrEqual(12);
    for (const key of tagKeys) {
      expect(key.startsWith('sci4b_u2_'), `迷思鍵必須使用 sci4b_u2_ 前綴：${key}`).toBe(true);
      const entry = G4S2_SCIENCE_U2_MISCONCEPTION_TAGS[key];
      expect(entry.label.length).toBeGreaterThan(3);
      expect(entry.tip.length).toBeGreaterThan(10);
      assertCleanText(entry.label, `tag-${key}-label`);
      assertCleanText(entry.tip, `tag-${key}-tip`);
    }

    // 題庫規模下限檢查
    expect(G4S2_SCIENCE_U2_POOL_AUDIT.stage1Total).toBeGreaterThanOrEqual(14);
    expect(G4S2_SCIENCE_U2_POOL_AUDIT.stage2Total).toBeGreaterThanOrEqual(14);
    expect(G4S2_SCIENCE_U2_POOL_AUDIT.stage3Total).toBeGreaterThanOrEqual(12);
    expect(G4S2_SCIENCE_U2_POOL_AUDIT.stage4Total).toBeGreaterThanOrEqual(12);
    expect(G4S2_SCIENCE_U2_POOL_AUDIT.stage5DominoTotal).toBeGreaterThanOrEqual(6);
    expect(G4S2_SCIENCE_U2_POOL_AUDIT.stage5CourtTotal).toBeGreaterThanOrEqual(6);
  });

  it(`關卡 1～4 連續 ${STRESS_ROUNDS} 輪壓力測試：相鄰輪 0 重複、g4s2 牌庫隔離、4 選項互斥且零禁詞`, () => {
    const stages = [
      {
        name: 'stage-1',
        poolSize: STAGE1_ANATOMY_POOL.length,
        gen: generateScience4bU2Stage1Round,
        seed: 20262101,
      },
      {
        name: 'stage-2',
        poolSize: STAGE2_LIFECYCLE_POOL.length,
        gen: generateScience4bU2Stage2Round,
        seed: 20262102,
      },
      {
        name: 'stage-3',
        poolSize: STAGE3_SURVIVAL_POOL.length,
        gen: generateScience4bU2Stage3Round,
        seed: 20262103,
      },
      {
        name: 'stage-4',
        poolSize: STAGE4_GUARDIAN_POOL.length,
        gen: generateScience4bU2Stage4Round,
        seed: 20262104,
      },
    ] as const;

    for (const stage of stages) {
      const rng = createSeededRng(stage.seed);
      const store = createMemoryDeckStorage();
      let prevIds = new Set<string>();
      const allSeen = new Set<string>();

      for (let r = 0; r < STRESS_ROUNDS; r += 1) {
        const qs = stage.gen({ rng, storage: store.adapter });
        expect(qs).toHaveLength(5);

        const ids = qs.map((q) => q.id);
        expect(new Set(ids).size, `${stage.name} 單輪內不得重複`).toBe(5);

        for (const id of ids) {
          expect(prevIds.has(id), `${stage.name} 第 ${r + 1} 輪與前輪重複題目 ${id}`).toBe(false);
          allSeen.add(id);
        }
        prevIds = new Set(ids);

        for (const q of qs) {
          assertCleanText(q.badgeLabel, `${q.id}.badgeLabel`);
          assertCleanText(q.scenario, `${q.id}.scenario`);
          assertCleanText(q.prompt, `${q.id}.prompt`);
          assertCleanText(q.successSummary, `${q.id}.successSummary`);

          expect(q.options).toHaveLength(4);
          expect(new Set(q.options.map((o) => o.key)).size).toBe(4);
          expect(new Set(q.options.map((o) => o.label)).size).toBe(4);

          const correctOpts = q.options.filter((o) => o.isCorrect);
          expect(correctOpts).toHaveLength(1);

          expect(evaluateScience4bU2Choice(q, null).passed).toBe(false);
          expect(evaluateScience4bU2Choice(q, correctOpts[0].key).passed).toBe(true);

          for (const opt of q.options) {
            assertCleanText(opt.label, `${q.id}.${opt.key}.label`);
            if (!opt.isCorrect) {
              expect(opt.hint.length).toBeGreaterThan(8);
              assertCleanText(opt.hint, `${q.id}.${opt.key}.hint`);
              expect(opt.misconceptionTag).toBeDefined();
              expect(
                G4S2_SCIENCE_U2_MISCONCEPTION_TAGS[opt.misconceptionTag!],
                `${q.id}.${opt.key} 使用未註冊標籤 ${opt.misconceptionTag}`
              ).toBeDefined();

              const evalRes = evaluateScience4bU2Choice(q, opt.key);
              expect(evalRes.passed).toBe(false);
              expect(evalRes.misconceptionTag).toBe(opt.misconceptionTag);
            }
          }
        }
      }

      expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
      expect(allSeen.size, `${stage.name} 40 輪須完整涵蓋全部靜態題庫`).toBe(stage.poolSize);
    }
  });

  it(`關卡 5（因果骨牌＋矛盾法庭）連續 ${STRESS_ROUNDS} 輪壓力測試與全題庫雙見證世界驗證`, () => {
    // 1. 全量稽核 8 組因果骨牌模板
    for (const tpl of STAGE5_DOMINO_TEMPLATES) {
      assertCleanText(tpl.chainBadge, `${tpl.templateId}.chainBadge`);
      assertCleanText(tpl.chainTitle, `${tpl.templateId}.chainTitle`);
      assertCleanText(tpl.summaryText, `${tpl.templateId}.summaryText`);
      for (const step of tpl.orderedSteps) {
        assertCleanText(step.text, `${tpl.templateId}.${step.id}.text`);
        if (step.tag) {
          assertCleanText(step.tag, `${tpl.templateId}.${step.id}.tag`);
          expect(step.tag, `${tpl.templateId} 步驟標籤不得破梗`).not.toMatch(
            FORBIDDEN_DOMINO_SPOILER_TAG
          );
        }
      }
      for (const hint of tpl.slotHints) {
        assertCleanText(hint, `${tpl.templateId}.slotHint`);
      }
    }

    // 2. 全量稽核 8 組矛盾法庭模板雙見證世界唯一衝突對
    for (const tpl of STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
      assertCleanText(tpl.caseBadge, `${tpl.templateId}.caseBadge`);
      assertCleanText(tpl.caseTitle, `${tpl.templateId}.caseTitle`);
      assertCleanText(tpl.resolutionSummary, `${tpl.templateId}.resolutionSummary`);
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

    // 3. 40 輪抽題壓力測試
    const rng = createSeededRng(20262105);
    const store = createMemoryDeckStorage();
    let prevDominoIds = new Set<string>();
    let prevCourtIds = new Set<string>();
    const allSeenDomino = new Set<string>();
    const allSeenCourt = new Set<string>();

    for (let r = 0; r < STRESS_ROUNDS; r += 1) {
      const tasks = generateScience4bU2Stage5Round({ rng, storage: store.adapter });
      expect(tasks).toHaveLength(4);

      const dominoes = tasks.filter((t) => t.kind === 'causal_domino');
      const courts = tasks.filter((t) => t.kind === 'contradiction_court');
      expect(dominoes).toHaveLength(2);
      expect(courts).toHaveLength(2);

      const curDominoIds = dominoes.map((d) => d.templateId);
      const curCourtIds = courts.map((c) => c.templateId);
      expect(new Set(curDominoIds).size).toBe(2);
      expect(new Set(curCourtIds).size).toBe(2);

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
        expect(v.valid, `骨牌檢驗失敗：${v.errors.join('；')}`).toBe(true);
        for (const step of d.shuffledSteps) {
          if (step.tag) {
            expect(step.tag).not.toMatch(FORBIDDEN_DOMINO_SPOILER_TAG);
          }
        }
      }

      for (const c of courts) {
        const v = validateContradictionCourtQuestion(c);
        expect(v.valid, `矛盾法庭檢驗失敗：${v.errors.join('；')}`).toBe(true);
        expect(c.witnessVerified).toBe(true);
        expect(c.clues.map((cl) => cl.speaker)).toEqual(EXPECTED_NEUTRAL_SPEAKERS);
        for (const cl of c.clues) {
          expect(cl.speaker ?? '').not.toMatch(FORBIDDEN_SPEAKER_SPOILER);
        }
      }
    }

    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
    expect(allSeenDomino.size).toBe(STAGE5_DOMINO_TEMPLATES.length);
    expect(allSeenCourt.size).toBe(STAGE5_COURT_TEMPLATES_FOR_AUDIT.length);
  });

  it('Science4bU2Hub 與標章渲染、繪本防拖曳、零 Tooltip 與零巢狀按鈕驗證', () => {
    expect(Object.keys(SCIENCE_4B_U2_STAGE_COMPONENTS)).toEqual([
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
          React.createElement(Science4bU2EmblemSvg),
          React.createElement(Science4bU2Hub, {
            unit: g4s2ScienceU2Manifest,
            onSelectStage,
          })
        ),
      })
    );

    expect(screen.getByTestId('g4s2-sci-u2-hub-root')).toBeInTheDocument();
    const heroArt = screen.getByTestId('g4s2-sci-u2-hub-hero-art');
    expect(heroArt).toHaveAttribute('data-storybook-asset', 'g4s2U2InsectsDinoCamp');

    const imgs = container.querySelectorAll('img');
    expect(imgs.length).toBeGreaterThanOrEqual(1);
    for (const img of imgs) {
      expect(img).toHaveAttribute('draggable', 'false');
    }

    expect(container.querySelectorAll('svg title')).toHaveLength(0);
    expect(container.querySelectorAll('[title], [data-tooltip]')).toHaveLength(0);
    expect(container.querySelectorAll('button button')).toHaveLength(0);
    assertCleanText(container.textContent ?? '', 'Science4bU2Hub.textContent');

    for (let s = 1; s <= 5; s += 1) {
      const btn = screen.getByTestId(`g4s2-sci-u2-enter-stage-${s}`);
      expect(btn).toHaveAttribute('id', `btn-g4s2-sci-u2-enter-stage-${s}`);
      expect(screen.getByTestId(`g4s2-sci-u2-badge-slot-stage-${s}`)).toBeInTheDocument();
    }

    fireEvent.click(screen.getByTestId('g4s2-sci-u2-enter-stage-2'));
    expect(onSelectStage).toHaveBeenCalledWith('stage-2');
    unmount();
  });

  it('全 5 關卡互動渲染、放大鏡／輪盤切換、首錯不洩答保留選取與過關解鎖驗證', () => {
    const stageComponents = [
      Science4bU2Stage1,
      Science4bU2Stage2,
      Science4bU2Stage3,
      Science4bU2Stage4,
      Science4bU2Stage5,
    ];

    // 1. 驗證全部 5 關卡皆可安全渲染、零 <title>、零 [title]/[data-tooltip]、零巢狀 button
    for (const [idx, Comp] of stageComponents.entries()) {
      const rendered = render(
        React.createElement(ProgressProvider, {
          semesterId: 'g4s2',
          children: React.createElement(Comp, {
            unit: g4s2ScienceU2Manifest,
            onBackToHub: () => {},
            rng: createSeededRng(8100 + idx),
          }),
        })
      );
      fireEvent.click(screen.getByText('我讀懂任務了，出發！'));

      expect(rendered.container.querySelectorAll('svg title')).toHaveLength(0);
      expect(rendered.container.querySelectorAll('[title], [data-tooltip]')).toHaveLength(0);
      expect(rendered.container.querySelectorAll('button button')).toHaveLength(0);
      for (const img of rendered.container.querySelectorAll('img')) {
        expect(img).toHaveAttribute('draggable', 'false');
      }
      assertCleanText(rendered.container.textContent ?? '', `Stage${idx + 1}.textContent`);

      // 驗證各關互動 SVG 切換鈕皆正常運作
      if (idx === 0) {
        fireEvent.click(screen.getByTestId('sci-u2-s1-lens-thorax'));
        fireEvent.click(screen.getByTestId('sci-u2-s1-lens-compare'));
        expect(rendered.container.querySelectorAll('svg title')).toHaveLength(0);
      } else if (idx === 1) {
        fireEvent.click(screen.getByTestId('sci-u2-s2-wheel-four_stage'));
        fireEvent.click(screen.getByTestId('sci-u2-s2-wheel-three_stage'));
        expect(rendered.container.querySelectorAll('svg title')).toHaveLength(0);
      } else if (idx === 2) {
        fireEvent.click(screen.getByTestId('sci-u2-s3-lens-pattern'));
        expect(rendered.container.querySelectorAll('svg title')).toHaveLength(0);
      } else if (idx === 3) {
        fireEvent.click(screen.getByTestId('sci-u2-s4-view-terrarium'));
        fireEvent.click(screen.getByTestId('sci-u2-s4-view-ecosystem'));
        expect(rendered.container.querySelectorAll('svg title')).toHaveLength(0);
      }

      rendered.unmount();
    }

    // 2. 關卡 1 首錯不洩答、保留選取、琥珀引導、記錄迷思與完整通關驗證
    window.localStorage.clear();
    resetRecentDecks(undefined, 'g4s2');

    const s1 = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(Science4bU2Stage1, {
          unit: g4s2ScienceU2Manifest,
          onBackToHub: () => {},
          rng: createSeededRng(9001),
        }),
      })
    );
    fireEvent.click(screen.getByText('我讀懂任務了，出發！'));

    const submitBtn1 = screen.getByTestId('g4s2-sci-u2-submit') as HTMLButtonElement;
    expect(submitBtn1.disabled).toBe(true);

    // 故意點選一個錯誤選項（key !== 'a'）
    const wrongBtn = [0, 1, 2, 3]
      .map((i) => screen.getByTestId(`g4s2-sci-u2-choice-${i}`))
      .find((b) => b.getAttribute('data-option-key') !== 'a')!;

    fireEvent.click(wrongBtn);
    expect(wrongBtn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(submitBtn1);

    // 首錯後：保留選取、顯示琥珀引導、不出現下一題鈕、不公布正解
    expect(wrongBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');
    expect(screen.queryByTestId('g4s2-sci-u2-next')).not.toBeInTheDocument();

    const storeAfterMistake = loadProgressStore(window.localStorage, 'g4s2');
    const s1Rec = storeAfterMistake.units[G4S2_SCIENCE_U2_ID]?.stages['stage-1'];
    expect(s1Rec?.totalMistakes).toBe(1);
    const recordedTags = Object.keys(s1Rec?.mistakeReasons ?? {});
    expect(recordedTags.every((t) => Boolean(G4S2_SCIENCE_U2_MISCONCEPTION_TAGS[t]))).toBe(true);

    // 依序答對 5 題通關
    for (let step = 0; step < 5; step += 1) {
      const rightBtn = [0, 1, 2, 3]
        .map((i) => screen.getByTestId(`g4s2-sci-u2-choice-${i}`))
        .find((b) => b.getAttribute('data-option-key') === 'a')!;
      fireEvent.click(rightBtn);
      fireEvent.click(screen.getByTestId('g4s2-sci-u2-submit'));
      expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-emerald-100');
      fireEvent.click(screen.getByTestId('g4s2-sci-u2-next'));
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    expect(screen.getByText('再挑戰一輪新題目')).toBeInTheDocument();
    const storeAfterS1 = loadProgressStore(window.localStorage, 'g4s2');
    expect(storeAfterS1.units[G4S2_SCIENCE_U2_ID]?.stages['stage-1']?.badgeUnlocked).toBe(true);
    s1.unmount();

    // 3. 關卡 5 因果骨牌首錯＋矛盾法庭首錯＋完整 4 題通關驗證
    window.localStorage.clear();
    resetRecentDecks(undefined, 'g4s2');

    const s5 = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(Science4bU2Stage5, {
          unit: g4s2ScienceU2Manifest,
          onBackToHub: () => {},
          rng: createSeededRng(9005),
        }),
      })
    );
    fireEvent.click(screen.getByText('我讀懂任務了，出發！'));

    for (let taskIdx = 0; taskIdx < 4; taskIdx += 1) {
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
          // 首錯測試：放反前兩步
          fireEvent.click(findCard(correctOrder[1]));
          fireEvent.click(findCard(correctOrder[0]));
          fireEvent.click(findCard(correctOrder[2]));
          fireEvent.click(findCard(correctOrder[3]));
          fireEvent.click(screen.getByTestId('g4s2-sci-u2-s5-submit'));
          expect(screen.getByTestId('cd-slot-0')).toHaveAttribute('data-flagged', 'true');
          expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');
          expect(screen.queryByTestId('g4s2-sci-u2-s5-next')).not.toBeInTheDocument();

          // 重設後排正解
          fireEvent.click(screen.getByTestId('g4s2-sci-u2-s5-reset'));
        }

        for (const sid of correctOrder) {
          fireEvent.click(findCard(sid));
        }
        fireEvent.click(screen.getByTestId('g4s2-sci-u2-s5-submit'));
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('骨牌全數漂亮推倒');
        fireEvent.click(screen.getByTestId('g4s2-sci-u2-s5-next'));
      } else {
        const ccBoard = screen.getByTestId('cc-board');
        const [cA, cB] = JSON.parse(ccBoard.getAttribute('data-conflict-pair')!) as [
          string,
          string,
        ];
        const allClues = (['A', 'B', 'C', 'D'] as const).map((code) =>
          screen.getByTestId(`cc-clue-${code}`)
        );
        const neutralClues = allClues.filter((b) => {
          const cid = b.getAttribute('data-clue-id')!;
          return cid !== cA && cid !== cB;
        });
        const conflictClues = allClues.filter((b) => {
          const cid = b.getAttribute('data-clue-id')!;
          return cid === cA || cid === cB;
        });

        if (taskIdx === 1) {
          // 首錯測試：故意選兩個中性線索與錯誤理由
          fireEvent.click(neutralClues[0]);
          fireEvent.click(neutralClues[1]);
          const wrongReason = [0, 1, 2]
            .map((i) => screen.getByTestId(`cc-reason-${i}`))
            .find((b) => b.getAttribute('data-correct') === 'false')!;
          fireEvent.click(wrongReason);
          fireEvent.click(screen.getByTestId('g4s2-sci-u2-s5-submit'));
          expect(screen.getByTestId('engineer-feedback-bar').className).toContain('bg-amber-100');
          expect(screen.queryByTestId('g4s2-sci-u2-s5-next')).not.toBeInTheDocument();
          // 保留選取不清空
          expect(neutralClues[0]).toHaveAttribute('aria-pressed', 'true');
          fireEvent.click(screen.getByTestId('g4s2-sci-u2-s5-reset'));
        }

        fireEvent.click(conflictClues[0]);
        fireEvent.click(conflictClues[1]);
        const rightReason = [0, 1, 2]
          .map((i) => screen.getByTestId(`cc-reason-${i}`))
          .find((b) => b.getAttribute('data-correct') === 'true')!;
        fireEvent.click(rightReason);
        fireEvent.click(screen.getByTestId('g4s2-sci-u2-s5-submit'));
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('矛盾法庭破案成功');
        fireEvent.click(screen.getByTestId('g4s2-sci-u2-s5-next'));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    const storeAfterS5 = loadProgressStore(window.localStorage, 'g4s2');
    const s5Rec = storeAfterS5.units[G4S2_SCIENCE_U2_ID]?.stages['stage-5'];
    expect(s5Rec?.badgeUnlocked).toBe(true);
    expect(s5Rec?.mistakeReasons['sci4b_u2_domino_causal_order']).toBe(1);
    expect(s5Rec?.mistakeReasons['sci4b_u2_court_contradiction']).toBe(1);
    s5.unmount();
  });
});
