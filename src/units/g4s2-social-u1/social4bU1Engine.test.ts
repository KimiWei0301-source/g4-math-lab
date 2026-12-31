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
  G4S2_SOCIAL_U1_ID,
  G4S2_SOCIAL_U1_MISCONCEPTION_TAGS,
  G4S2_SOCIAL_U1_MISCONCEPTIONS,
  G4S2_SOCIAL_U1_STAGES,
  SOCIAL_4B_U1_STAGE_COMPONENTS,
  Social4bU1Badges,
  Social4bU1EmblemSvg,
  Social4bU1Hub,
  Social4bU1Stage1,
  Social4bU1Stage2,
  Social4bU1Stage3,
  Social4bU1Stage4,
  Social4bU1Stage5,
  g4s2SocialU1Manifest,
} from './index';
import {
  SOCIAL_4B_U1_POOL_AUDIT,
  SOCIAL_4B_U1_STAGE1_POOL_FOR_AUDIT,
  SOCIAL_4B_U1_STAGE2_POOL_FOR_AUDIT,
  SOCIAL_4B_U1_STAGE3_POOL_FOR_AUDIT,
  SOCIAL_4B_U1_STAGE4_POOL_FOR_AUDIT,
  SOCIAL_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT,
  SOCIAL_4B_U1_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT,
  buildVerifiedContradictionQuestionFromTemplate,
  evaluateSocial4bU1Choice,
  generateSocial4bU1Stage1Round,
  generateSocial4bU1Stage2Round,
  generateSocial4bU1Stage3Round,
  generateSocial4bU1Stage4Round,
  generateSocial4bU1Stage5Round,
} from './social4bU1Engine';

const FORBIDDEN_RED_CROSS = /[\u274c\u2716\u2717]/;
const FORBIDDEN_SLASH_FRACTION = new RegExp('\\d+\\s*' + '\\/' + '\\s*\\d+');
const FORBIDDEN_TRADEMARKS =
  /樂高|LEGO|多美|TOMICA|7-11|7-ELEVEN|全家|星巴克|麥當勞|黑貓|蝦皮|Uber|Foodpanda/i;
const FORBIDDEN_OUT_OF_SCOPE =
  /憲法|立法院|行政院|司法院|監察院|考試院|五權分立|政府組織|第一級產業|第二級產業|第三級產業|產值百分比|\bGDP\b|國內生產毛額|日治時期|十大建設/;
const FORBIDDEN_DOMINO_TAG = /起點|結果|第1步|第2步|第3步|第4步|開頭|結尾|第一步|最後/;
const NEUTRAL_COURT_SPEAKER = /^(鎮民|觀察員)[甲乙丙丁]$/;
const FORBIDDEN_COURT_SPOILER = /錯誤|迷思|假消息|正確|糊塗|說謊|撒謊|造假|失實|胡說|假情報|騙人/;

const STRESS_ROUNDS = 40;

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

function collectAllStaticTexts(): string[] {
  const texts: string[] = [
    g4s2SocialU1Manifest.title,
    g4s2SocialU1Manifest.themeTitle,
    g4s2SocialU1Manifest.description,
    g4s2SocialU1Manifest.hubLabel ?? '',
    g4s2SocialU1Manifest.gradeLabel,
    g4s2SocialU1Manifest.unitCode,
  ];
  for (const s of G4S2_SOCIAL_U1_STAGES) {
    texts.push(s.sectionCode, s.title, s.subtitle, s.ruleSummary, s.badge.name, s.badge.subtitle);
  }
  for (const m of G4S2_SOCIAL_U1_MISCONCEPTIONS) {
    texts.push(m.stageTitle, m.misconception, m.parentPromptPlain, String(m.parentPrompt));
  }
  for (const entry of Object.values(G4S2_SOCIAL_U1_MISCONCEPTION_TAGS)) {
    texts.push(entry.label, entry.tip);
  }
  for (const q of SOCIAL_4B_U1_STAGE1_POOL_FOR_AUDIT) {
    texts.push(q.badgeLabel, q.prompt, q.scenario, q.sceneCaption, q.successFeedback);
    for (const o of q.options) texts.push(o.label, o.sublabel ?? '', o.wrongHint);
  }
  for (const q of SOCIAL_4B_U1_STAGE2_POOL_FOR_AUDIT) {
    texts.push(q.badgeLabel, q.prompt, q.scenario, q.sceneCaption, q.successFeedback);
    for (const o of q.options) texts.push(o.label, o.sublabel ?? '', o.wrongHint);
  }
  for (const q of SOCIAL_4B_U1_STAGE3_POOL_FOR_AUDIT) {
    texts.push(q.badgeLabel, q.prompt, q.scenario, q.sceneCaption, q.successFeedback);
    for (const o of q.options) texts.push(o.label, o.sublabel ?? '', o.wrongHint);
  }
  for (const q of SOCIAL_4B_U1_STAGE4_POOL_FOR_AUDIT) {
    texts.push(q.badgeLabel, q.productName, q.prompt, q.scenario, q.successFeedback);
    for (const o of q.options) texts.push(o.label, o.sublabel ?? '', o.wrongHint);
  }
  for (const d of SOCIAL_4B_U1_STAGE5_DOMINO_TEMPLATES_FOR_AUDIT) {
    texts.push(d.chainBadge, d.chainTitle, d.summaryText, ...d.slotHints);
    for (const st of d.orderedSteps) texts.push(st.tag ?? '', st.text);
  }
  for (const c of SOCIAL_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
    texts.push(c.caseBadge, c.caseTitle, c.resolutionSummary);
    for (const cl of c.rawClues) texts.push(cl.speaker ?? '', cl.badgeText ?? '', cl.text);
    for (const r of c.rawReasons) texts.push(r.text);
  }
  return texts;
}

function startMissionIfOpen() {
  const startBtn = document.getElementById('btn-mission-start');
  if (startBtn) fireEvent.click(startBtn);
}

describe('康軒四下社會 U1《家鄉的產業》（g4s2_social_u1）純邏輯引擎與 40 輪壓力測試', () => {
  it('Manifest、5 關卡、精簡副標、徽章、家長引導與迷思標籤註冊契約完全合規', () => {
    expect(G4S2_SOCIAL_U1_ID).toBe('g4s2_social_u1');
    expect(g4s2SocialU1Manifest.id).toBe('g4s2_social_u1');
    expect(g4s2SocialU1Manifest.semesterId).toBe('g4s2');
    expect(g4s2SocialU1Manifest.subject).toBe('social');
    expect(g4s2SocialU1Manifest.subjectLabel).toBe('社會');
    expect(g4s2SocialU1Manifest.gradeLabel).toBe('康軒四下');
    expect(g4s2SocialU1Manifest.unitCode).toBe('第 1 單元');
    expect(g4s2SocialU1Manifest.title).toBe('家鄉的產業');
    expect(g4s2SocialU1Manifest.themeTitle).toBe('顆粒積木產業城市 × 迷你合金車物流城');
    expect(g4s2SocialU1Manifest.hubLabel).toBe('積木產業城');
    expect(g4s2SocialU1Manifest.accentColor).toBe('#c2410c');
    expect(g4s2SocialU1Manifest.themeKey).toBe('brickcity');

    expect(G4S2_SOCIAL_U1_STAGES).toHaveLength(5);
    expect(G4S2_SOCIAL_U1_STAGES.map((s) => s.id)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    for (const stage of G4S2_SOCIAL_U1_STAGES) {
      expect(stage.badge.kind).toBe('social');
      expect(stage.subtitle.length, `${stage.id} 副標需精簡於 22 字內`).toBeLessThanOrEqual(22);
      expect(stage.subtitle.length).toBeGreaterThanOrEqual(12);
    }

    expect(G4S2_SOCIAL_U1_MISCONCEPTIONS).toHaveLength(5);
    for (const m of G4S2_SOCIAL_U1_MISCONCEPTIONS) {
      expect(typeof m.parentPrompt).toBe('string');
      expect(typeof m.parentPromptPlain).toBe('string');
      expect(m.parentPromptPlain.length).toBeGreaterThan(10);
    }

    // 所有迷思標籤皆以 soc4b_u1_ 前綴註冊且完整覆蓋題庫
    for (const tagKey of Object.keys(G4S2_SOCIAL_U1_MISCONCEPTION_TAGS)) {
      expect(tagKey.startsWith('soc4b_u1_')).toBe(true);
    }
    for (const usedTag of SOCIAL_4B_U1_POOL_AUDIT.allMisconceptionTagsUsed) {
      expect(usedTag.startsWith('soc4b_u1_')).toBe(true);
      expect(G4S2_SOCIAL_U1_MISCONCEPTION_TAGS[usedTag], `缺少迷思標籤：${usedTag}`).toBeDefined();
      expect(G4S2_SOCIAL_U1_MISCONCEPTION_TAGS[usedTag].label.length).toBeGreaterThan(3);
      expect(G4S2_SOCIAL_U1_MISCONCEPTION_TAGS[usedTag].tip.length).toBeGreaterThan(8);
    }

    // 題庫規模門檻：前 4 關 >= 12、第 5 關骨牌 >= 8、法庭 >= 8
    expect(SOCIAL_4B_U1_POOL_AUDIT.stage1Total).toBeGreaterThanOrEqual(12);
    expect(SOCIAL_4B_U1_POOL_AUDIT.stage2Total).toBeGreaterThanOrEqual(12);
    expect(SOCIAL_4B_U1_POOL_AUDIT.stage3Total).toBeGreaterThanOrEqual(12);
    expect(SOCIAL_4B_U1_POOL_AUDIT.stage4Total).toBeGreaterThanOrEqual(12);
    expect(SOCIAL_4B_U1_POOL_AUDIT.stage5DominoTotal).toBeGreaterThanOrEqual(8);
    expect(SOCIAL_4B_U1_POOL_AUDIT.stage5CourtTotal).toBeGreaterThanOrEqual(8);
  });

  it('全單元靜態題庫與文案：零商標原名、零紅叉、零斜線數字、零超綱禁區', () => {
    const allTexts = collectAllStaticTexts();
    expect(allTexts.length).toBeGreaterThan(200);
    for (const text of allTexts) {
      expect(text, `出現商標詞：${text}`).not.toMatch(FORBIDDEN_TRADEMARKS);
      expect(text, `出現斜線數字：${text}`).not.toMatch(FORBIDDEN_SLASH_FRACTION);
      expect(text, `出現紅叉：${text}`).not.toMatch(FORBIDDEN_RED_CROSS);
      expect(text, `出現超綱禁區詞彙：${text}`).not.toMatch(FORBIDDEN_OUT_OF_SCOPE);
    }
  });

  it(`關卡 1～4 各 ${STRESS_ROUNDS} 輪壓力測試：相鄰輪 0 重複、g4s2 牌庫隔離、4 選項互斥且唯一正解`, () => {
    const generators = [
      { name: '關卡 1', fn: generateSocial4bU1Stage1Round, seed: 61001 },
      { name: '關卡 2', fn: generateSocial4bU1Stage2Round, seed: 61002 },
      { name: '關卡 3', fn: generateSocial4bU1Stage3Round, seed: 61003 },
      { name: '關卡 4', fn: generateSocial4bU1Stage4Round, seed: 61004 },
    ] as const;

    for (const { name, fn, seed } of generators) {
      const rng = createSeededRng(seed);
      const store = createMemoryDeckStorage();
      let prevIds = new Set<string>();
      const seenIds = new Set<string>();

      for (let r = 0; r < STRESS_ROUNDS; r += 1) {
        const round = fn({ rng, storage: store.adapter });
        expect(round, `${name} 每輪必須抽 5 題`).toHaveLength(5);
        const ids = round.map((q) => q.id);
        expect(new Set(ids).size, `${name} 第 ${r + 1} 輪不可有重複題`).toBe(5);

        for (const id of ids) {
          expect(prevIds.has(id), `${name} 第 ${r + 1} 輪出現相鄰重複題 ${id}`).toBe(false);
          seenIds.add(id);
        }
        prevIds = new Set(ids);

        for (const q of round) {
          expect(q.options).toHaveLength(4);
          const optIds = q.options.map((o) => o.id);
          const optLabels = q.options.map((o) => o.label);
          expect(new Set(optIds).size).toBe(4);
          expect(new Set(optLabels).size).toBe(4);

          const corrects = q.options.filter((o) => o.isCorrect);
          expect(corrects).toHaveLength(1);

          const okRes = evaluateSocial4bU1Choice(q.options, corrects[0].id, q.successFeedback);
          expect(okRes.passed).toBe(true);
          expect(okRes.feedbackText).toBe(q.successFeedback);

          for (const wrong of q.options.filter((o) => !o.isCorrect)) {
            const wrongRes = evaluateSocial4bU1Choice(q.options, wrong.id, q.successFeedback);
            expect(wrongRes.passed).toBe(false);
            expect(wrongRes.feedbackText.length).toBeGreaterThan(8);
            expect(G4S2_SOCIAL_U1_MISCONCEPTION_TAGS[wrongRes.misconceptionTag]).toBeDefined();
          }
        }
      }

      // 驗證 deck 嚴格隔離於 g4s2
      expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
      expect(seenIds.size).toBeGreaterThanOrEqual(12);
    }
  });

  it(`關卡 5（2 骨牌＋2 法庭）${STRESS_ROUNDS} 輪壓力測試：相鄰 0 重複、洗牌不等於原序、法庭中性見證人且 witnessVerified === true`, () => {
    const rng = createSeededRng(61005);
    const store = createMemoryDeckStorage();

    // 逐一驗證 8 組矛盾法庭範本均通過 verifyUniqueContradictionWitness
    for (const tpl of SOCIAL_4B_U1_STAGE5_COURT_TEMPLATES_FOR_AUDIT) {
      type SimpleWorld = { claimA: boolean; factC: boolean; factD: boolean };
      const predicates = [
        { id: tpl.rawClues[0].id, satisfies: (w: SimpleWorld) => w.claimA },
        { id: tpl.rawClues[1].id, satisfies: (w: SimpleWorld) => !w.claimA },
        { id: tpl.rawClues[2].id, satisfies: (w: SimpleWorld) => w.factC },
        { id: tpl.rawClues[3].id, satisfies: (w: SimpleWorld) => w.factD },
      ];
      const allWorlds: SimpleWorld[] = [];
      for (const a of [false, true]) {
        for (const c of [false, true]) {
          for (const d of [false, true]) {
            allWorlds.push({ claimA: a, factC: c, factD: d });
          }
        }
      }
      const witness = verifyUniqueContradictionWitness(
        predicates,
        tpl.conflictPair,
        { claimA: true, factC: true, factD: true },
        { claimA: false, factC: true, factD: true },
        allWorlds
      );
      expect(witness.valid, `法庭題 ${tpl.templateId} 雙見證驗證失敗：${witness.errors.join(';')}`).toBe(
        true
      );
      const built = buildVerifiedContradictionQuestionFromTemplate(tpl, rng);
      expect(built.witnessVerified).toBe(true);
      expect(validateContradictionCourtQuestion(built).valid).toBe(true);
    }

    let prevDominoIds = new Set<string>();
    let prevCourtIds = new Set<string>();
    const seenDomino = new Set<string>();
    const seenCourt = new Set<string>();

    for (let r = 0; r < STRESS_ROUNDS; r += 1) {
      const round = generateSocial4bU1Stage5Round({ rng, storage: store.adapter });
      expect(round.tasks).toHaveLength(4);
      expect(round.tasks.map((t) => t.kind)).toEqual([
        'causal_domino',
        'contradiction_court',
        'causal_domino',
        'contradiction_court',
      ]);

      const dominos = round.tasks.filter((t) => t.kind === 'causal_domino');
      const courts = round.tasks.filter((t) => t.kind === 'contradiction_court');

      const dIds = dominos.map((d) => d.templateId);
      const cIds = courts.map((c) => c.templateId);
      expect(new Set(dIds).size).toBe(2);
      expect(new Set(cIds).size).toBe(2);

      for (const id of dIds) {
        expect(prevDominoIds.has(id), `第 ${r + 1} 輪因果骨牌出現相鄰重複 ${id}`).toBe(false);
        seenDomino.add(id);
      }
      for (const id of cIds) {
        expect(prevCourtIds.has(id), `第 ${r + 1} 輪矛盾法庭出現相鄰重複 ${id}`).toBe(false);
        seenCourt.add(id);
      }
      prevDominoIds = new Set(dIds);
      prevCourtIds = new Set(cIds);

      for (const d of dominos) {
        const res = validateCausalDominoQuestion(d);
        expect(res.valid, `骨牌驗證失敗：${res.errors.join(';')}`).toBe(true);
        // 驗證洗牌後嚴格不等於正確原序
        const shIds = d.shuffledSteps.map((s) => s.id);
        expect(shIds).not.toEqual(d.correctOrder);
        for (const st of d.shuffledSteps) {
          if (st.tag) {
            expect(st.tag).not.toMatch(FORBIDDEN_DOMINO_TAG);
          }
        }
      }

      for (const c of courts) {
        const res = validateContradictionCourtQuestion(c);
        expect(res.valid, `法庭驗證失敗：${res.errors.join(';')}`).toBe(true);
        expect(c.witnessVerified).toBe(true);
        for (const cl of c.clues) {
          expect(cl.speaker ?? '').toMatch(NEUTRAL_COURT_SPEAKER);
          expect(cl.speaker ?? '').not.toMatch(FORBIDDEN_COURT_SPOILER);
          expect(cl.badgeText ?? '').not.toMatch(FORBIDDEN_COURT_SPOILER);
        }
      }
    }

    expect(store.keys()).toEqual(['g4s2_g4_math_lab_recent_decks_v1']);
    expect(seenDomino.size).toBe(SOCIAL_4B_U1_POOL_AUDIT.stage5DominoTotal);
    expect(seenCourt.size).toBe(SOCIAL_4B_U1_POOL_AUDIT.stage5CourtTotal);
  });
});

describe('康軒四下社會 U1 大廳、徽章櫃、Emblem 與全 5 關 RTL 互動渲染測試', () => {
  beforeEach(() => {
    window.localStorage.clear();
    resetRecentDecks(undefined, 'g4s2');
  });

  it('Social4bU1Hub、Social4bU1EmblemSvg、Social4bU1Badges 與 STAGE_COMPONENTS 契約全數過關', () => {
    expect(Object.keys(SOCIAL_4B_U1_STAGE_COMPONENTS)).toEqual([
      'stage-1',
      'stage-2',
      'stage-3',
      'stage-4',
      'stage-5',
    ]);
    expect(Social4bU1Badges).toBeDefined();

    const onSelectStage = vi.fn();
    const { container } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(
          React.Fragment,
          null,
          React.createElement(Social4bU1EmblemSvg),
          React.createElement(Social4bU1Hub, {
            unit: g4s2SocialU1Manifest,
            onSelectStage,
          })
        ),
      })
    );

    expect(screen.getByTestId('g4s2-soc-u1-hub-root')).toBeInTheDocument();
    const heroArt = screen.getByTestId('g4s2-soc-u1-hub-hero-art');
    expect(heroArt).toHaveAttribute('data-storybook-asset', 'g4s2U1IndustriesBrickCity');
    const heroImg = heroArt.querySelector('img');
    expect(heroImg).not.toBeNull();
    expect(heroImg).toHaveAttribute('draggable', 'false');

    for (let s = 1; s <= 5; s += 1) {
      const btn = screen.getByTestId(`g4s2-soc-u1-enter-stage-${s}`);
      expect(btn).toBeInTheDocument();
      expect(btn.id).toBe(`btn-g4s2-soc-u1-enter-stage-${s}`);
      // 副標不使用 truncate，避免 1024×768 出現截斷省略號
      const subtitleEl = btn.querySelector('p');
      expect(subtitleEl).not.toBeNull();
      expect(subtitleEl?.className ?? '').not.toContain('truncate');

      fireEvent.click(btn);
      expect(onSelectStage).toHaveBeenCalledWith(`stage-${s}`);

      const badgeSlot = screen.getByTestId(`g4s2-soc-u1-badge-slot-stage-${s}`);
      expect(badgeSlot).toBeInTheDocument();
      expect(badgeSlot).toHaveAttribute('data-unlocked', 'false');
    }

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
    expect(container.textContent ?? '').not.toMatch(FORBIDDEN_RED_CROSS);
    expect(container.textContent ?? '').not.toMatch(FORBIDDEN_SLASH_FRACTION);
  });

  it('關卡 1～4 互動 SVG 切換、首錯保留選取與琥珀引導、寫入 g4s2 迷思標籤（不污染 g4s1）與通關解鎖', () => {
    const stages = [
      {
        id: 'stage-1',
        Comp: Social4bU1Stage1,
        seed: 7101,
        svgTabs: [
          'g4s2-soc-u1-s1-tab-land',
          'g4s2-soc-u1-s1-tab-coast',
          'g4s2-soc-u1-s1-tab-ranch',
          'g4s2-soc-u1-s1-tab-overview',
        ],
        checkNoInitialPressed: false,
      },
      {
        id: 'stage-2',
        Comp: Social4bU1Stage2,
        seed: 7102,
        svgTabs: [
          'g4s2-soc-u1-s2-tab-craft',
          'g4s2-soc-u1-s2-tab-modern',
          'g4s2-soc-u1-s2-tab-compare',
        ],
        checkNoInitialPressed: false,
      },
      {
        id: 'stage-3',
        Comp: Social4bU1Stage3,
        seed: 7103,
        svgTabs: [
          'g4s2-soc-u1-s3-tab-retail',
          'g4s2-soc-u1-s3-tab-logistics',
          'g4s2-soc-u1-s3-tab-care',
          'g4s2-soc-u1-s3-tab-all',
        ],
        checkNoInitialPressed: false,
      },
      {
        id: 'stage-4',
        Comp: Social4bU1Stage4,
        seed: 7104,
        svgTabs: [
          'g4s2-soc-u1-s4-station-farm',
          'g4s2-soc-u1-s4-station-factory',
          'g4s2-soc-u1-s4-station-logistics',
          'g4s2-soc-u1-s4-station-retail',
        ],
        checkNoInitialPressed: true,
      },
    ] as const;

    for (const { id, Comp, seed, svgTabs, checkNoInitialPressed } of stages) {
      window.localStorage.clear();
      resetRecentDecks(undefined, 'g4s2');

      const { container, unmount } = render(
        React.createElement(ProgressProvider, {
          semesterId: 'g4s2',
          children: React.createElement(Comp, {
            unit: g4s2SocialU1Manifest,
            onBackToHub: vi.fn(),
            onNextStage: vi.fn(),
            rng: createSeededRng(seed),
          }),
        })
      );

      startMissionIfOpen();

      // 驗證零巢狀按鈕、零 tooltip/title、零紅叉
      expect(container.querySelectorAll('button button')).toHaveLength(0);
      expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);
      expect(container.textContent ?? '').not.toMatch(FORBIDDEN_RED_CROSS);

      // 關卡 4 額外驗證：作答前絕不預先亮起任何供應鏈答案站點
      if (checkNoInitialPressed) {
        for (const tabId of svgTabs) {
          expect(screen.getByTestId(tabId)).toHaveAttribute('aria-pressed', 'false');
        }
      }

      // 驗證左側互動 SVG 切換鈕皆可正常操作
      for (const tabId of svgTabs) {
        const tabBtn = screen.getByTestId(tabId);
        fireEvent.click(tabBtn);
        expect(tabBtn).toHaveAttribute('aria-pressed', 'true');
      }

      // 第 1 題驗證首錯不洩答、保留選取並記誤
      const choiceBtns = [0, 1, 2, 3].map((idx) => screen.getByTestId(`g4s2-soc-u1-choice-${idx}`));
      const wrongBtn = choiceBtns.find((b) => b.getAttribute('data-correct') === 'false')!;
      const correctBtn = choiceBtns.find((b) => b.getAttribute('data-correct') === 'true')!;

      fireEvent.click(wrongBtn);
      fireEvent.click(screen.getByTestId('g4s2-soc-u1-submit'));

      expect(wrongBtn).toHaveAttribute('aria-pressed', 'true');
      expect(wrongBtn).toHaveAttribute('data-wrong-marked', 'true');
      expect(screen.queryByTestId('g4s2-soc-u1-next')).not.toBeInTheDocument();

      const feedbackBar = screen.getByTestId('engineer-feedback-bar');
      expect(feedbackBar.className).toContain('bg-amber-100');
      const feedbackText = feedbackBar.textContent ?? '';
      expect(feedbackText.length).toBeGreaterThan(8);
      expect(feedbackText).not.toMatch(FORBIDDEN_RED_CROSS);

      // 確認寫入 g4s2 註冊迷思標籤，且完全不污染 g4s1
      const midStoreG4s2 = loadProgressStore(window.localStorage, 'g4s2');
      const recAfterMistake = midStoreG4s2.units[G4S2_SOCIAL_U1_ID]?.stages[id];
      expect(recAfterMistake).toBeDefined();
      expect(recAfterMistake.totalMistakes).toBeGreaterThanOrEqual(1);
      expect(
        Object.keys(recAfterMistake.mistakeReasons).every((k) =>
          Boolean(G4S2_SOCIAL_U1_MISCONCEPTION_TAGS[k])
        )
      ).toBe(true);

      const midStoreG4s1 = loadProgressStore(window.localStorage, 'g4s1');
      expect(midStoreG4s1.units[G4S2_SOCIAL_U1_ID]).toBeUndefined();

      // 改選正解並順利完成全 5 題
      fireEvent.click(correctBtn);
      fireEvent.click(screen.getByTestId('g4s2-soc-u1-submit'));
      fireEvent.click(screen.getByTestId('g4s2-soc-u1-next'));

      for (let step = 1; step < 5; step += 1) {
        const btns = [0, 1, 2, 3].map((idx) => screen.getByTestId(`g4s2-soc-u1-choice-${idx}`));
        const okBtn = btns.find((b) => b.getAttribute('data-correct') === 'true')!;
        fireEvent.click(okBtn);
        fireEvent.click(screen.getByTestId('g4s2-soc-u1-submit'));
        fireEvent.click(screen.getByTestId('g4s2-soc-u1-next'));
      }

      expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
      expect(document.getElementById('btn-rule-replay-new')).toBeInTheDocument();

      const doneStore = loadProgressStore(window.localStorage, 'g4s2');
      expect(doneStore.units[G4S2_SOCIAL_U1_ID]?.stages[id]?.badgeUnlocked).toBe(true);

      unmount();
    }
  });

  it('關卡 5 互動流程：完整通關 2 題因果骨牌 ＋ 2 題矛盾法庭（含首錯驗證、解鎖徽章與零污染 g4s1）', () => {
    const { container } = render(
      React.createElement(ProgressProvider, {
        semesterId: 'g4s2',
        children: React.createElement(Social4bU1Stage5, {
          unit: g4s2SocialU1Manifest,
          onBackToHub: vi.fn(),
          rng: createSeededRng(7105),
        }),
      })
    );

    startMissionIfOpen();

    expect(container.querySelectorAll('button button')).toHaveLength(0);
    expect(container.querySelectorAll('svg title, [title], [data-tooltip]')).toHaveLength(0);

    for (let step = 0; step < 4; step += 1) {
      const cdBoard = screen.queryByTestId('cd-board');
      if (cdBoard) {
        const correctOrder = JSON.parse(cdBoard.getAttribute('data-correct-order')!) as [
          string,
          string,
          string,
          string,
        ];
        const findCardByStepId = (stepId: string) => {
          for (const code of ['A', 'B', 'C', 'D'] as const) {
            const btn = screen.getByTestId(`cd-card-${code}`);
            if (btn.getAttribute('data-step-id') === stepId) return btn;
          }
          throw new Error(`找不到步驟卡 ${stepId}`);
        };

        // 首題驗證排反前兩張觸發琥珀框與記誤
        if (step === 0) {
          fireEvent.click(findCardByStepId(correctOrder[1]));
          fireEvent.click(findCardByStepId(correctOrder[0]));
          fireEvent.click(findCardByStepId(correctOrder[2]));
          fireEvent.click(findCardByStepId(correctOrder[3]));
          fireEvent.click(screen.getByTestId('g4s2-soc-u1-s5-submit'));
          expect(screen.getByTestId('cd-slot-0')).toHaveAttribute('data-flagged', 'true');
          expect(screen.queryByTestId('g4s2-soc-u1-s5-next')).not.toBeInTheDocument();
          fireEvent.click(screen.getByTestId('g4s2-soc-u1-s5-reset'));
        }

        for (const sid of correctOrder) {
          fireEvent.click(findCardByStepId(sid));
        }
        fireEvent.click(screen.getByTestId('g4s2-soc-u1-s5-submit'));
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('骨牌全數漂亮推倒');
        fireEvent.click(screen.getByTestId('g4s2-soc-u1-s5-next'));
      } else {
        const ccBoard = screen.getByTestId('cc-board');
        const [cA, cB] = JSON.parse(ccBoard.getAttribute('data-conflict-pair')!) as [
          string,
          string,
        ];

        // 驗證矛盾法庭首錯（選對衝突對但故意選錯理由）保留選取並記誤
        if (step === 1) {
          for (const code of ['A', 'B', 'C', 'D'] as const) {
            const btn = screen.getByTestId(`cc-clue-${code}`);
            const cid = btn.getAttribute('data-clue-id')!;
            if (cid === cA || cid === cB) fireEvent.click(btn);
          }
          const wrongReason = [0, 1, 2]
            .map((i) => screen.getByTestId(`cc-reason-${i}`))
            .find((b) => b.getAttribute('data-correct') === 'false')!;
          fireEvent.click(wrongReason);
          fireEvent.click(screen.getByTestId('g4s2-soc-u1-s5-submit'));
          expect(screen.queryByTestId('g4s2-soc-u1-s5-next')).not.toBeInTheDocument();
          expect(wrongReason).toHaveAttribute('aria-pressed', 'true');
        } else {
          for (const code of ['A', 'B', 'C', 'D'] as const) {
            const btn = screen.getByTestId(`cc-clue-${code}`);
            const cid = btn.getAttribute('data-clue-id')!;
            if (cid === cA || cid === cB) fireEvent.click(btn);
          }
        }

        const okReason = [0, 1, 2]
          .map((i) => screen.getByTestId(`cc-reason-${i}`))
          .find((b) => b.getAttribute('data-correct') === 'true')!;
        fireEvent.click(okReason);
        fireEvent.click(screen.getByTestId('g4s2-soc-u1-s5-submit'));
        expect(screen.getByTestId('engineer-feedback-bar')).toHaveTextContent('矛盾法庭破案成功');
        fireEvent.click(screen.getByTestId('g4s2-soc-u1-s5-next'));
      }
    }

    expect(screen.getByTestId('rule-banner-overlay')).toBeInTheDocument();
    const storeG4s2 = loadProgressStore(window.localStorage, 'g4s2');
    const s5Rec = storeG4s2.units[G4S2_SOCIAL_U1_ID]?.stages['stage-5'];
    expect(s5Rec?.badgeUnlocked).toBe(true);
    expect(s5Rec?.mistakeReasons['soc4b_u1_domino_order']).toBeGreaterThanOrEqual(1);
    expect(s5Rec?.mistakeReasons['soc4b_u1_court_conflict']).toBeGreaterThanOrEqual(1);

    const storeG4s1 = loadProgressStore(window.localStorage, 'g4s1');
    expect(storeG4s1.units[G4S2_SOCIAL_U1_ID]).toBeUndefined();
  });
});
