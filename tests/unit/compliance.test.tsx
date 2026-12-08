import fs from 'node:fs';
import path from 'node:path';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Fraction } from '../../src/components/Fraction';

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(fullPath));
    } else if (/\.(ts|tsx|js|jsx|html)$/.test(entry.name)) {
      files.push(fullPath);
    }
  }
  return files;
}

/** 擷取原始碼中所有 useEffect(...) 呼叫區塊內容，供靜態防自動播放檢查 */
function extractUseEffectBlocks(source: string): string[] {
  const blocks: string[] = [];
  const regex = /\buseEffect\s*\(/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(source)) !== null) {
    let i = match.index + match[0].length;
    let depth = 1;
    const start = i;
    while (i < source.length && depth > 0) {
      const ch = source[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth--;
      i++;
    }
    blocks.push(source.slice(start, i));
  }
  return blocks;
}

describe('DESIGN_PRINCIPLES 憲法守門測試（直式分數、分科語音隔離、零自動播放、零斜線分數、零紅叉）', () => {
  it('Fraction 元件正確渲染分子、分數橫線、分母與帶分數整數部，且不含斜線', () => {
    const { container } = render(<Fraction whole={2} numerator={3} denominator={8} size="lg" />);
    const mathEl = screen.getByTestId('vertical-fraction');
    expect(mathEl).toHaveAttribute('aria-label', '2 又 8 分之 3');
    expect(container.querySelector('[data-part="whole"]')).toHaveTextContent('2');
    expect(container.querySelector('[data-part="numerator"]')).toHaveTextContent('3');
    expect(container.querySelector('[data-part="fraction-bar"]')).toBeInTheDocument();
    expect(container.querySelector('[data-part="denominator"]')).toHaveTextContent('8');
    expect(mathEl.textContent).not.toContain('/');
  });

  it('分科語音政策守門：數／自／社嚴格零 TTS；僅 englishSpeech.ts 可呼叫 en-US 發音且嚴禁 useEffect 自動播放', () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const files = collectSourceFiles(srcDir);
    expect(files.length).toBeGreaterThan(10);

    const allowedSpeechCore = 'utils/englishSpeech.ts';
    const isEnglishAuthorizedCaller = (rel: string) =>
      rel === allowedSpeechCore ||
      rel === 'components/SpeakButton.tsx' ||
      rel.startsWith('units/english-');

    let sawCore = false;

    for (const file of files) {
      const rel = path.relative(srcDir, file).replace(/\\/g, '/');
      const content = fs.readFileSync(file, 'utf-8');

      if (rel === allowedSpeechCore) {
        sawCore = true;
        // 強制鎖定 en-US 與 CJK 中文字元拒讀防呆
        expect(content, 'englishSpeech.ts 必須鎖定 en-US').toContain("'en-US'");
        expect(content, 'englishSpeech.ts 必須內建中文字元拒讀防呆').toContain('\\u4e00-\\u9fff');
        continue;
      }

      // 除唯一隔離模組 englishSpeech.ts 外，全站一律禁止直接存取瀏覽器 TTS API
      expect(content, `${rel} 不得直接存取 speechSynthesis`).not.toMatch(/speechSynthesis/i);
      expect(content, `${rel} 不得直接存取 SpeechSynthesisUtterance`).not.toMatch(
        /SpeechSynthesisUtterance/i
      );

      // 數學／自然／社會與首頁等非英語模組一律禁止匯入 englishSpeech、SpeakButton 或 EnglishSpeechSpeedToggle
      if (!isEnglishAuthorizedCaller(rel)) {
        expect(content, `${rel}（非英語模組）不得匯入 englishSpeech`).not.toMatch(
          /\benglishSpeech\b/
        );
        expect(content, `${rel}（非英語模組）不得匯入 SpeakButton`).not.toMatch(
          /\bSpeakButton\b/
        );
        expect(content, `${rel}（非英語模組）不得匯入 EnglishSpeechSpeedToggle`).not.toMatch(
          /\bEnglishSpeechSpeedToggle\b/
        );
      } else {
        // 英語科與 SpeakButton 嚴禁於 useEffect 內呼叫 speakEnglish（杜絕任何自動播放）
        const effects = extractUseEffectBlocks(content);
        for (const block of effects) {
          expect(block, `${rel} 嚴禁在 useEffect 內自動呼叫 speakEnglish`).not.toMatch(
            /\bspeakEnglish\s*\(/
          );
        }
      }
    }

    expect(sawCore, '必須存在唯一授權語音模組 src/utils/englishSpeech.ts').toBe(true);
  });

  it('全站原始碼文案不出現負面大紅叉符號（❌ / ✖）或斜線分數寫法（如 3/4、1/4）', () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const files = collectSourceFiles(srcDir);

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content, `${file} 不得出現紅叉符號`).not.toMatch(/[❌✖✗]/);
      // 檢查中文情境文字中沒有夾雜 "1/4"、"3/5" 等斜線分數（排除 Tailwind class 如 w-1/2、top-1/2 與註解）
      const nonCommentLines = content
        .split('\n')
        .map((line) => line.replace(/\/\/.*$/, ''))
        .filter((line) => !line.trim().startsWith('*') && line.trim().length > 0);
      for (const line of nonCommentLines) {
        const strippedClasses = line
          .replace(/className="[^"]*"/g, '')
          .replace(/className=\{`[^`]*`\}/g, '')
          .replace(/Math\.round\(\([^)]*\)/g, '');
        expect(strippedClasses, `${path.basename(file)} 行內發現疑似斜線分數: ${line}`).not.toMatch(
          /(?<![a-zA-Z0-9_-])\d+\s*\/\s*\d+(?![a-zA-Z0-9_-])/
        );
      }
    }
  });
});
