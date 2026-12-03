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

describe('DESIGN_PRINCIPLES 憲法守門測試（直式分數、零 TTS、零斜線分數、零紅叉）', () => {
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

  it('全站原始碼嚴禁出現任何 TTS 自動語音朗讀 API', () => {
    const srcDir = path.resolve(process.cwd(), 'src');
    const files = collectSourceFiles(srcDir);
    expect(files.length).toBeGreaterThan(10);

    for (const file of files) {
      const content = fs.readFileSync(file, 'utf-8');
      expect(content, `${file} 不得包含 speechSynthesis`).not.toMatch(/speechSynthesis/i);
      expect(content, `${file} 不得包含 SpeechSynthesisUtterance`).not.toMatch(
        /SpeechSynthesisUtterance/i
      );
    }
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
