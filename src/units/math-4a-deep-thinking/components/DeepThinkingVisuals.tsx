import React from 'react';
import { formatCentis } from '../../../utils/decimalMath';
import type { GridTriangle } from '../../../utils/triangleGeometry';
import type { FinalePlayerTime } from '../utils/deepThinkingGenerator';

// ==================== 1. 關卡 3 WODB：迷你整數格點三角形 SVG（零 Tooltip） ====================

export const MiniGridTriangleSvg: React.FC<{ pts: GridTriangle; highlight?: boolean }> = ({
  pts,
  highlight = false,
}) => {
  const pad = 16;
  const step = 18; // 0..4 => 4 * 18 = 72, total = 104
  const px = (x: number) => pad + x * step;
  const py = (y: number) => pad + y * step;
  const poly = pts.map((p) => `${px(p.x)},${py(p.y)}`).join(' ');

  return (
    <svg
      viewBox="0 0 104 104"
      className="w-[92px] h-[92px] rounded-xl bg-slate-900 border-2 border-slate-700 overflow-hidden shrink-0"
      role="img"
      aria-label="格點三角形圖示"
    >
      <rect x="0" y="0" width="104" height="104" fill="#0F172A" />
      {[0, 1, 2, 3, 4].map((g) => (
        <React.Fragment key={`grid-${g}`}>
          <line x1={px(0)} y1={py(g)} x2={px(4)} y2={py(g)} stroke="#1E293B" strokeWidth="1" />
          <line x1={px(g)} y1={py(0)} x2={px(g)} y2={py(4)} stroke="#1E293B" strokeWidth="1" />
        </React.Fragment>
      ))}
      {[0, 1, 2, 3, 4].map((gx) =>
        [0, 1, 2, 3, 4].map((gy) => (
          <circle key={`${gx}-${gy}`} cx={px(gx)} cy={py(gy)} r="1.5" fill="#64748B" />
        ))
      )}
      <polygon
        points={poly}
        fill={highlight ? '#FDE047' : '#38BDF8'}
        fillOpacity="0.32"
        stroke={highlight ? '#FDE047' : '#7DD3FC'}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {pts.map((p, idx) => (
        <circle key={idx} cx={px(p.x)} cy={py(p.y)} r="3.4" fill="#FEF08A" />
      ))}
    </svg>
  );
};

// ==================== 2. 關卡 5 階段 1：跨界選手進站秒數長條表現圖 SVG（零 Tooltip） ====================

export interface FinaleBarChartSvgProps {
  players: FinalePlayerTime[];
  selectedId: string | null;
  chartTitle?: string;
}

export const FinaleBarChartSvg: React.FC<FinaleBarChartSvgProps> = ({
  players,
  selectedId,
  chartTitle = 'F1 進站換胎表現圖（單位：秒・秒數越小越快！）',
}) => {
  // Y 軸區間 2.00s ~ 3.10s（顯示省略波浪符號符合四上第 10 單元精神）
  const maxC = 310;
  const minC = 190;
  const chartLeft = 58;
  const chartRight = 395;
  const chartTop = 26;
  const chartBottom = 174;
  const spanC = maxC - minC;
  const heightPx = chartBottom - chartTop;

  const yOf = (centis: number) => chartBottom - ((centis - minC) / spanC) * heightPx;
  const ticks = [200, 225, 250, 275, 300];
  const barWidth = 52;
  const slotWidth = (chartRight - chartLeft) / players.length;

  return (
    <svg
      viewBox="0 0 416 212"
      className="w-[416px] max-w-full h-[212px] rounded-2xl bg-white border-2 border-amber-300 overflow-hidden shrink-0"
      role="img"
      aria-label={chartTitle}
    >
      <rect x="0" y="0" width="416" height="212" fill="#FFFBEB" />
      <text x="208" y="18" fill="#78350F" fontSize="12" fontWeight="900" textAnchor="middle">
        {chartTitle}
      </text>

      {/* 橫向輔助格線與刻度 */}
      {ticks.map((t) => {
        const y = yOf(t);
        return (
          <g key={t}>
            <line
              x1={chartLeft}
              y1={y}
              x2={chartRight}
              y2={y}
              stroke="#E2E8F0"
              strokeWidth="1.2"
              strokeDasharray="4 3"
            />
            <text
              x={chartLeft - 8}
              y={y + 4}
              fill="#475569"
              fontSize="10"
              fontWeight="800"
              textAnchor="end"
            >
              {formatCentis(t, { fixedTwo: true })}
            </text>
          </g>
        );
      })}

      {/* 座標軸與底部波浪省略符號 */}
      <line x1={chartLeft} y1={chartTop} x2={chartLeft} y2={chartBottom} stroke="#334155" strokeWidth="2" />
      <path
        d={`M ${chartLeft - 5} ${chartBottom - 4} Q ${chartLeft} ${chartBottom - 10} ${chartLeft + 5} ${chartBottom - 4}`}
        fill="none"
        stroke="#0F172A"
        strokeWidth="2"
      />
      <line x1={chartLeft} y1={chartBottom} x2={chartRight} y2={chartBottom} stroke="#334155" strokeWidth="2" />

      {/* 4 根選手長條（直接標明數值，零 SVG Tooltip） */}
      {players.map((p, idx) => {
        const cx = chartLeft + slotWidth * idx + slotWidth * 0.5;
        const x = cx - barWidth * 0.5;
        const y = yOf(p.timeCentis);
        const barH = Math.max(8, chartBottom - y);
        const isSel = selectedId === p.id;

        return (
          <g key={p.id}>
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={barH}
              rx="6"
              fill={p.teamColor}
              stroke={isSel ? '#0F172A' : '#FFFFFF'}
              strokeWidth={isSel ? '3' : '1.5'}
            />
            <text
              x={cx}
              y={y - 6}
              fill="#0F172A"
              fontSize="11.5"
              fontWeight="900"
              textAnchor="middle"
            >
              {formatCentis(p.timeCentis, { fixedTwo: true })}
            </text>
            <text
              x={cx}
              y={chartBottom + 18}
              fill={isSel ? '#92400E' : '#1E293B'}
              fontSize="11.5"
              fontWeight="900"
              textAnchor="middle"
            >
              {p.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
};
