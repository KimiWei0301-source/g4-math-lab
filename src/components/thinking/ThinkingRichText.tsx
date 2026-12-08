import React from 'react';
import { Fraction, type FractionProps } from '../Fraction';
import type { ThinkingTextSegment } from './thinkingGamesEngine';

export interface ThinkingRichTextProps {
  text: string;
  segments?: readonly ThinkingTextSegment[];
  fractionSize?: FractionProps['size'];
  fractionTone?: FractionProps['tone'];
  className?: string;
}

/**
 * 跨科共用輕量富文本元件：
 * - 若提供 segments，內嵌標準直式 <Fraction />（絕不使用斜線分數）與粗體重點
 * - 若未提供 segments，直接渲染純文字
 */
export const ThinkingRichText: React.FC<ThinkingRichTextProps> = ({
  text,
  segments,
  fractionSize = 'sm',
  fractionTone = 'default',
  className = '',
}) => {
  if (!segments || segments.length === 0) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`inline leading-snug ${className}`}>
      {segments.map((seg, idx) => {
        if (seg.kind === 'text') {
          return <React.Fragment key={idx}>{seg.text}</React.Fragment>;
        }
        if (seg.kind === 'strong') {
          return (
            <strong key={idx} className="font-black">
              {seg.text}
            </strong>
          );
        }
        return (
          <span key={idx} className="inline-flex items-center align-middle mx-0.5">
            <Fraction
              whole={seg.value.whole}
              numerator={seg.value.numerator}
              denominator={seg.value.denominator}
              size={fractionSize}
              tone={fractionTone}
            />
          </span>
        );
      })}
    </span>
  );
};
