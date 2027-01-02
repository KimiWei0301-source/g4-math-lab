import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  evaluateStep1Choice,
  evaluateStep2Choice,
  shuffleFeynmanOptions,
  type FeynmanLessonSpec,
} from '../../components/feynman/feynmanEngine';
import type { G4s2LangSocialFeynmanLessonId } from './g4s2FeynmanTypes';
import { G4S2_LANG_SOCIAL_FEYNMAN_LESSONS } from './g4s2LangSocialFeynman';

const RED_CROSS_RE = /[\u274c\u2716\u2717]/;
const ASCII_SLASH_NUM_RE = new RegExp('(?<![a-zA-Z0-9_-])\\d+\\s*' + '\\/' + '\\s*\\d+(?![a-zA-Z0-9_-])');
const CJK_CHAR_RE = /[\u4e00-\u9fff\u3400-\u4dbf\u3100-\u312f]/;
const FORBIDDEN_ENGLISH_GRAMMAR_RE =
  /\b(was|were|did|didn't|went|ate|saw|will|won't|going\s+to|bigger|smaller|faster|taller|better|worse|more\s+[a-z]+\s+than)\b/i;
const FORBIDDEN_TRADEMARKS_RE =
  /樂高|lego|寶可夢|pok[eé]mon|迪士尼|disney|麥當勞|星巴克|nike|adidas|iphone|youtube|\bline\b|多美|tomica|uber|7-11|全家超商|鋼彈|gundam|minecraft|barbie|芭比|ikea|宜家|柯南|哆啦a夢|hello\s*kitty/i;
const FORBIDDEN_TTS_API_RE = new RegExp(
  [
    'speech' + 'Synthesis',
    'Speech' + 'Synthesis' + 'Utterance',
    '\\benglish' + 'Speech\\b',
    '\\bSpeak' + 'Button\\b',
    '\\bEnglish' + 'SpeechSpeed' + 'Toggle\\b',
  ].join('|'),
  'i'
);

const EXPECTED_SPECS: readonly {
  id: G4s2LangSocialFeynmanLessonId;
  order: number;
  subject: 'social' | 'english' | 'mandarin';
  subjectLabel: '社會' | '英語' | '國語';
  unitTag: string;
  theme: string;
}[] = [
  {
    id: 'feyn_g4s2_social_u1_industry',
    order: 11,
    subject: 'social',
    subjectLabel: '社會',
    unitTag: 'U1 家鄉產業',
    theme: 'amber',
  },
  {
    id: 'feyn_g4s2_social_u1_upgrade',
    order: 12,
    subject: 'social',
    subjectLabel: '社會',
    unitTag: 'U1 產業轉型',
    theme: 'orange',
  },
  {
    id: 'feyn_g4s2_social_u2_population',
    order: 13,
    subject: 'social',
    subjectLabel: '社會',
    unitTag: 'U2 家鄉人口',
    theme: 'rose',
  },
  {
    id: 'feyn_g4s2_english_u1_where',
    order: 14,
    subject: 'english',
    subjectLabel: '英語',
    unitTag: 'U1 居家空間',
    theme: 'indigo',
  },
  {
    id: 'feyn_g4s2_english_u2_ving',
    order: 15,
    subject: 'english',
    subjectLabel: '英語',
    unitTag: 'U2 正在做什麼',
    theme: 'indigo',
  },
  {
    id: 'feyn_g4s2_english_phonics',
    order: 16,
    subject: 'english',
    subjectLabel: '英語',
    unitTag: 'U1＆2 Phonics',
    theme: 'cyan',
  },
  {
    id: 'feyn_g4s2_mandarin_l1',
    order: 17,
    subject: 'mandarin',
    subjectLabel: '國語',
    unitTag: 'L1 稻間鴨',
    theme: 'emerald',
  },
  {
    id: 'feyn_g4s2_mandarin_l2',
    order: 18,
    subject: 'mandarin',
    subjectLabel: '國語',
    unitTag: 'L2 綠色魔法',
    theme: 'teal',
  },
  {
    id: 'feyn_g4s2_mandarin_l3',
    order: 19,
    subject: 'mandarin',
    subjectLabel: '國語',
    unitTag: 'L3 石虎兄妹',
    theme: 'amber',
  },
  {
    id: 'feyn_g4s2_mandarin_l4',
    order: 20,
    subject: 'mandarin',
    subjectLabel: '國語',
    unitTag: 'L4 阿里棒棒',
    theme: 'sky',
  },
  {
    id: 'feyn_g4s2_mandarin_l5',
    order: 21,
    subject: 'mandarin',
    subjectLabel: '國語',
    unitTag: 'L5 快樂兒童日',
    theme: 'rose',
  },
  {
    id: 'feyn_g4s2_mandarin_l6',
    order: 22,
    subject: 'mandarin',
    subjectLabel: '國語',
    unitTag: 'L6 阿公的祕密',
    theme: 'violet',
  },
];

function collectStrings(value: unknown, acc: string[] = []): string[] {
  if (typeof value === 'string') {
    acc.push(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, acc);
  } else if (value && typeof value === 'object') {
    for (const v of Object.values(value)) collectStrings(v, acc);
  }
  return acc;
}

describe('g4s2LangSocialFeynman（四下期中語文社會組 12 堂費曼課資料模組）', () => {
  it('完整收錄 12 堂（社會 3＋英語 3＋國語 6），ID 唯一、order 為 11..22、semesterId 皆為 g4s2 且規格完全對齊', () => {
    expect(G4S2_LANG_SOCIAL_FEYNMAN_LESSONS).toHaveLength(12);

    const ids = G4S2_LANG_SOCIAL_FEYNMAN_LESSONS.map((l) => l.id);
    expect(new Set(ids).size).toBe(12);

    expect(
      G4S2_LANG_SOCIAL_FEYNMAN_LESSONS.map((l) => ({
        id: l.id,
        order: l.order,
        subject: l.subject,
        subjectLabel: l.subjectLabel,
        unitTag: l.unitTag,
        theme: l.theme,
      }))
    ).toEqual(EXPECTED_SPECS);

    for (const lesson of G4S2_LANG_SOCIAL_FEYNMAN_LESSONS) {
      expect(lesson.semesterId).toBe('g4s2');
    }

    const countBy = (s: 'social' | 'english' | 'mandarin') =>
      G4S2_LANG_SOCIAL_FEYNMAN_LESSONS.filter((l) => l.subject === s).length;
    expect(countBy('social')).toBe(3);
    expect(countBy('english')).toBe(3);
    expect(countBy('mandarin')).toBe(6);
  });

  it('完全符合 FeynmanLessonSpec Schema：每題 3 句 statements（恰 1 迷思）與 3 張 reasons（恰 1 正解），文字與 ID 零重複', () => {
    for (const lesson of G4S2_LANG_SOCIAL_FEYNMAN_LESSONS) {
      expect(lesson.title.trim().length, `${lesson.id} 標題過短`).toBeGreaterThanOrEqual(8);
      expect(lesson.title.trim().length, `${lesson.id} 標題過長恐溢出卡片`).toBeLessThanOrEqual(24);
      expect(lesson.teaser.trim().length, `${lesson.id} 副標過短`).toBeGreaterThanOrEqual(10);
      expect(lesson.teaser.trim().length, `${lesson.id} 副標過長恐截斷`).toBeLessThanOrEqual(24);
      expect(lesson.scenarioPrompt.trim().length).toBeGreaterThan(10);
      expect(lesson.foxIntroLine.trim().length).toBeGreaterThan(10);
      expect(lesson.teacherSummary.trim().length).toBeGreaterThan(10);

      expect(lesson.statements).toHaveLength(3);
      expect(lesson.statements.filter((s) => s.isMisconception)).toHaveLength(1);
      expect(new Set(lesson.statements.map((s) => s.id)).size).toBe(3);
      expect(new Set(lesson.statements.map((s) => s.text.trim())).size).toBe(3);

      expect(lesson.reasons).toHaveLength(3);
      expect(lesson.reasons.filter((r) => r.isCorrect)).toHaveLength(1);
      expect(new Set(lesson.reasons.map((r) => r.id)).size).toBe(3);
      expect(new Set(lesson.reasons.map((r) => r.text.trim())).size).toBe(3);

      for (const s of lesson.statements) {
        expect(s.text.trim().length).toBeGreaterThan(10);
        if (s.isMisconception) {
          expect(s.wrongHint).toBe('');
        } else {
          expect(s.wrongHint.trim().length, `${lesson.id}/${s.id} 提示須超過 10 字`).toBeGreaterThan(
            10
          );
        }
      }

      for (const r of lesson.reasons) {
        expect(r.text.trim().length).toBeGreaterThan(10);
        if (r.isCorrect) {
          expect(r.wrongHint).toBe('');
        } else {
          expect(r.wrongHint.trim().length, `${lesson.id}/${r.id} 提示須超過 10 字`).toBeGreaterThan(
            10
          );
        }
      }
    }
  });

  it('首錯提示非空且零破梗（絕不含迷思／正確 ID 與原文），且無縫相容既有洗牌與判定引擎', () => {
    for (const lesson of G4S2_LANG_SOCIAL_FEYNMAN_LESSONS) {
      const misconception = lesson.statements.find((s) => s.isMisconception)!;
      const correctReason = lesson.reasons.find((r) => r.isCorrect)!;
      const engineLesson = lesson as unknown as FeynmanLessonSpec;

      const shuffledStmts = shuffleFeynmanOptions(lesson.statements, () => 0.42);
      expect(shuffledStmts.map((s) => s.id)).not.toEqual(lesson.statements.map((s) => s.id));
      expect(new Set(shuffledStmts.map((s) => s.id)).size).toBe(3);

      const shuffledReasons = shuffleFeynmanOptions(lesson.reasons, () => 0.42);
      expect(shuffledReasons.map((r) => r.id)).not.toEqual(lesson.reasons.map((r) => r.id));
      expect(new Set(shuffledReasons.map((r) => r.id)).size).toBe(3);

      for (const s of lesson.statements.filter((x) => !x.isMisconception)) {
        const res = evaluateStep1Choice(engineLesson, s.id);
        expect(res.passed).toBe(false);
        expect(res.reasonKey).toBe('wrong_statement');
        const serialized = JSON.stringify(res);
        expect(serialized).not.toContain(misconception.id);
        expect(serialized).not.toContain(misconception.text);
      }
      expect(evaluateStep1Choice(engineLesson, misconception.id)).toMatchObject({
        passed: true,
        reasonKey: 'caught_misconception',
      });

      for (const r of lesson.reasons.filter((x) => !x.isCorrect)) {
        const res = evaluateStep2Choice(engineLesson, r.id);
        expect(res.passed).toBe(false);
        expect(res.reasonKey).toBe('wrong_reason');
        const serialized = JSON.stringify(res);
        expect(serialized).not.toContain(correctReason.id);
        expect(serialized).not.toContain(correctReason.text);
      }
      expect(evaluateStep2Choice(engineLesson, correctReason.id)).toMatchObject({
        passed: true,
        reasonKey: 'explained_correctly',
        summaryText: lesson.teacherSummary,
      });
    }
  });

  it('每題口說任務含「30 秒」、家長檢核點精簡明確且 parentCheckKeywords 至少 3 項', () => {
    for (const lesson of G4S2_LANG_SOCIAL_FEYNMAN_LESSONS) {
      expect(lesson.speakingMission, `${lesson.id} 口說任務須含 30 秒`).toContain('30 秒');
      expect(lesson.parentCheckPoint.trim().length).toBeGreaterThan(10);
      expect(lesson.parentCheckKeywords.length).toBeGreaterThanOrEqual(3);
      expect(new Set(lesson.parentCheckKeywords.map((k) => k.trim())).size).toBe(
        lesson.parentCheckKeywords.length
      );
      for (const kw of lesson.parentCheckKeywords) {
        expect(kw.trim().length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('分科語音隔離：社會 3 堂與國語 6 堂嚴格零 audioPhrase、零 englishChips', () => {
    const nonEnglishLessons = G4S2_LANG_SOCIAL_FEYNMAN_LESSONS.filter(
      (l) => l.subject === 'social' || l.subject === 'mandarin'
    );
    expect(nonEnglishLessons).toHaveLength(9);

    for (const lesson of nonEnglishLessons) {
      expect(lesson.englishChips, `${lesson.id} 不可設 englishChips`).toBeUndefined();
      for (const s of lesson.statements) {
        expect(s.audioPhrase, `${lesson.id}/${s.id} 不可設 audioPhrase`).toBeUndefined();
      }
      for (const r of lesson.reasons) {
        expect(r.audioPhrase, `${lesson.id}/${r.id} 不可設 audioPhrase`).toBeUndefined();
      }
    }
  });

  it('英語 3 堂附純英文 audioPhrase 與 englishChips（零中文、零超綱語法），Phonics 3 張 chip 皆設 rate: 0.65', () => {
    const englishLessons = G4S2_LANG_SOCIAL_FEYNMAN_LESSONS.filter((l) => l.subject === 'english');
    expect(englishLessons).toHaveLength(3);

    for (const lesson of englishLessons) {
      // 3 句 statements 皆須附純英文 audioPhrase
      for (const s of lesson.statements) {
        expect(typeof s.audioPhrase, `${lesson.id}/${s.id} 缺少 audioPhrase`).toBe('string');
        expect(s.audioPhrase!.trim().length).toBeGreaterThan(0);
        expect(s.audioPhrase, `${lesson.id}/${s.id} 含中文字元`).not.toMatch(CJK_CHAR_RE);
        expect(s.audioPhrase, `${lesson.id}/${s.id} 含超綱語法`).not.toMatch(
          FORBIDDEN_ENGLISH_GRAMMAR_RE
        );
      }

      // 正確 reason 須附純英文 audioPhrase
      const correctReason = lesson.reasons.find((r) => r.isCorrect)!;
      expect(typeof correctReason.audioPhrase, `${lesson.id} 正確理由缺少 audioPhrase`).toBe(
        'string'
      );
      expect(correctReason.audioPhrase!.trim().length).toBeGreaterThan(0);
      expect(correctReason.audioPhrase).not.toMatch(CJK_CHAR_RE);
      expect(correctReason.audioPhrase).not.toMatch(FORBIDDEN_ENGLISH_GRAMMAR_RE);

      // 所有 reason 若有 audioPhrase 亦須純英文、零超綱語法
      for (const r of lesson.reasons) {
        if (typeof r.audioPhrase === 'string') {
          expect(r.audioPhrase).not.toMatch(CJK_CHAR_RE);
          expect(r.audioPhrase).not.toMatch(FORBIDDEN_ENGLISH_GRAMMAR_RE);
        }
      }

      // englishChips 須有 2–3 張，且皆為純英文、ID 唯一
      expect(lesson.englishChips).toBeDefined();
      const chips = lesson.englishChips!;
      expect(chips.length).toBeGreaterThanOrEqual(2);
      expect(chips.length).toBeLessThanOrEqual(3);
      expect(new Set(chips.map((c) => c.id)).size).toBe(chips.length);

      for (const chip of chips) {
        expect(chip.label.trim().length).toBeGreaterThan(0);
        expect(chip.audioPhrase.trim().length).toBeGreaterThan(0);
        expect(chip.audioPhrase, `${lesson.id}/${chip.id} 含中文字元`).not.toMatch(CJK_CHAR_RE);
        expect(chip.audioPhrase, `${lesson.id}/${chip.id} 含超綱語法`).not.toMatch(
          FORBIDDEN_ENGLISH_GRAMMAR_RE
        );
      }

      // 全英語課所有字串（含敘述、提示與口說任務）皆嚴禁過去式、未來式與比較級超綱語法
      for (const text of collectStrings(lesson)) {
        expect(text, `${lesson.id} 含超綱英語語法：${text}`).not.toMatch(
          FORBIDDEN_ENGLISH_GRAMMAR_RE
        );
      }
    }

    const phonicsLesson = englishLessons.find((l) => l.id === 'feyn_g4s2_english_phonics')!;
    expect(phonicsLesson.englishChips).toHaveLength(3);
    for (const chip of phonicsLesson.englishChips!) {
      expect(chip.rate, `Phonics ${chip.id} 必須鎖定慢速 0.65`).toBe(0.65);
    }
    const phonicsPhrases = phonicsLesson.englishChips!.map((c) => c.audioPhrase);
    expect(phonicsPhrases).toEqual([
      'bath, math, three',
      'this, that, mother',
      'sing, wing, pink, dunk',
    ]);
  });

  it('靜態守門：資料檔零瀏覽器語音介面呼叫、全文零紅叉、零斜線數字、零商業商標原名', () => {
    const dataFilePath = path.resolve(__dirname, 'g4s2LangSocialFeynman.ts');
    const source = fs.readFileSync(dataFilePath, 'utf-8');

    expect(source, '資料檔不得存取任何瀏覽器語音介面或語音元件').not.toMatch(FORBIDDEN_TTS_API_RE);
    expect(source, '資料檔不得出現紅叉符號').not.toMatch(RED_CROSS_RE);
    expect(source, '資料檔不得出現斜線分數或斜線日期').not.toMatch(ASCII_SLASH_NUM_RE);
    expect(source, '資料檔不得出現商業商標詞').not.toMatch(FORBIDDEN_TRADEMARKS_RE);

    for (const str of collectStrings(G4S2_LANG_SOCIAL_FEYNMAN_LESSONS)) {
      expect(str, `發現紅叉符號：${str}`).not.toMatch(RED_CROSS_RE);
      expect(str, `發現斜線數字：${str}`).not.toMatch(ASCII_SLASH_NUM_RE);
      expect(str, `發現商業商標詞：${str}`).not.toMatch(FORBIDDEN_TRADEMARKS_RE);
    }
  });
});
