import React from 'react';
import {
  buildCenteredVectorTriangle,
  rotateVecPoints,
  type GridTriangle,
  type VecPoint,
} from '../../../utils/triangleGeometry';

function fitPointsToCanvas(
  pts: readonly [VecPoint, VecPoint, VecPoint],
  cx: number,
  cy: number,
  maxRadius: number
): [VecPoint, VecPoint, VecPoint] {
  const maxDist = Math.max(
    0.001,
    ...pts.map((p) => Math.hypot(p.x, p.y))
  );
  const scale = maxRadius / maxDist;
  return [
    { x: cx + pts[0].x * scale, y: cy + pts[0].y * scale },
    { x: cx + pts[1].x * scale, y: cy + pts[1].y * scale },
    { x: cx + pts[2].x * scale, y: cy + pts[2].y * scale },
  ];
}

function centerGridPoints(pts: GridTriangle): [VecPoint, VecPoint, VecPoint] {
  const avgX = (pts[0].x + pts[1].x + pts[2].x) / 3;
  const avgY = (pts[0].y + pts[1].y + pts[2].y) / 3;
  return [
    { x: pts[0].x - avgX, y: pts[0].y - avgY },
    { x: pts[1].x - avgX, y: pts[1].y - avgY },
    { x: pts[2].x - avgX, y: pts[2].y - avgY },
  ];
}

export interface SideMeasureShieldCanvasProps {
  /** 三邊整數公分長：[AB, BC, CA] */
  sides: [number, number, number];
  rotationDeg: number;
  /** 目前已被能量尺量測過的邊索引集合（0=AB, 1=BC, 2=CA），只顯示孩子親手量過的邊！ */
  measuredEdges: Set<number>;
  rulerMode: boolean;
  onMeasureEdge: (edgeIdx: 0 | 1 | 2) => void;
  width?: number;
  height?: number;
}

/**
 * 關卡 1 向量精靈護盾畫布：支援旋轉與能量尺點擊個別邊量測公分數（不預先顯示全部邊長）
 */
export const SideMeasureShieldCanvas: React.FC<SideMeasureShieldCanvasProps> = ({
  sides,
  rotationDeg,
  measuredEdges,
  rulerMode,
  onMeasureEdge,
  width = 340,
  height = 250,
}) => {
  const base = buildCenteredVectorTriangle(sides[0], sides[1], sides[2]);
  const rotated = rotateVecPoints(base, rotationDeg);
  const [pA, pB, pC] = fitPointsToCanvas(rotated, width / 2, height / 2, Math.min(width, height) * 0.37);

  const edgeSegments: { idx: 0 | 1 | 2; p1: VecPoint; p2: VecPoint; label: string; cm: number }[] = [
    { idx: 0, p1: pA, p2: pB, label: 'AB', cm: sides[0] },
    { idx: 1, p1: pB, p2: pC, label: 'BC', cm: sides[1] },
    { idx: 2, p1: pC, p2: pA, label: 'CA', cm: sides[2] },
  ];

  const vertexCoords: { label: string; pt: VecPoint }[] = [
    { label: 'A', pt: pA },
    { label: 'B', pt: pB },
    { label: 'C', pt: pC },
  ];

  const centroid = {
    x: (pA.x + pB.x + pC.x) / 3,
    y: (pA.y + pB.y + pC.y) / 3,
  };

  const outwardOffset = (p: VecPoint, dist: number): VecPoint => {
    const dx = p.x - centroid.x;
    const dy = p.y - centroid.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    return { x: p.x + (dx / len) * dist, y: p.y + (dy / len) * dist };
  };

  return (
    <svg
      data-testid="u6-side-shield-svg"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="rounded-2xl bg-slate-900 border-2 border-indigo-400/70 shadow-inner"
    >
      {/* 護盾發光本體 */}
      <polygon
        points={`${pA.x},${pA.y} ${pB.x},${pB.y} ${pC.x},${pC.y}`}
        fill="#7C3AED"
        fillOpacity="0.34"
        stroke="#A78BFA"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* 三條可點擊能量尺量測邊 */}
      {edgeSegments.map((seg) => {
        const isMeasured = measuredEdges.has(seg.idx);
        const mid = { x: (seg.p1.x + seg.p2.x) / 2, y: (seg.p1.y + seg.p2.y) / 2 };
        const badgePos = outwardOffset(mid, 24);
        return (
          <g
            key={seg.idx}
            className={rulerMode ? 'cursor-pointer' : undefined}
            onClick={() => {
              if (rulerMode) onMeasureEdge(seg.idx);
            }}
          >
            {/* 寬點擊感應線 */}
            <line
              x1={seg.p1.x}
              y1={seg.p1.y}
              x2={seg.p2.x}
              y2={seg.p2.y}
              stroke="transparent"
              strokeWidth="22"
            />
            <line
              x1={seg.p1.x}
              y1={seg.p1.y}
              x2={seg.p2.x}
              y2={seg.p2.y}
              stroke={isMeasured ? '#FDE047' : rulerMode ? '#38BDF8' : '#C4B5FD'}
              strokeWidth={isMeasured ? 5 : 3.5}
              strokeLinecap="round"
            />
            {isMeasured && (
              <g data-testid={`measured-edge-badge-${seg.idx}`}>
                <rect
                  x={badgePos.x - 32}
                  y={badgePos.y - 13}
                  width="64"
                  height="26"
                  rx="8"
                  fill="#FEF08A"
                  stroke="#0F172A"
                  strokeWidth="2"
                />
                <text
                  x={badgePos.x}
                  y={badgePos.y + 5}
                  textAnchor="middle"
                  fill="#0F172A"
                  fontSize="13"
                  fontWeight="900"
                >
                  {seg.cm} 公分
                </text>
              </g>
            )}
          </g>
        );
      })}

      {/* 頂點圓與標籤 A / B / C */}
      {vertexCoords.map((v) => {
        const lbl = outwardOffset(v.pt, 18);
        return (
          <g key={v.label}>
            <circle cx={v.pt.x} cy={v.pt.y} r="5.5" fill="#FFFFFF" stroke="#4C1D95" strokeWidth="2.5" />
            <text
              x={lbl.x}
              y={lbl.y + 5}
              textAnchor="middle"
              fill="#E2E8F0"
              fontSize="14"
              fontWeight="900"
            >
              {v.label}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

export interface AngleRadarShieldCanvasProps {
  basePoints: GridTriangle;
  rotationDeg: number;
  /** 目前 90° 直角能量角尺貼齊的頂點索引（null 代表尚未放置角尺） */
  activeRulerVertex: 0 | 1 | 2 | null;
  /** 答錯時標亮最大角索引（預設 null 絕不預先提示） */
  highlightLargestVertex: 0 | 1 | 2 | null;
  onSelectVertex: (vertexIdx: 0 | 1 | 2) => void;
  width?: number;
  height?: number;
}

/**
 * 關卡 2 角度雷達護盾畫布：
 * - 點擊頂點 A/B/C 即貼齊 90° 直角能量角尺，讓孩子親眼比對另一條邊在角尺內／上／外
 * - 絕不顯示具體度數，答錯時才以醒目亮紅弧線標出最大角點破「有兩銳角就是銳角三角形」迷思
 */
export const AngleRadarShieldCanvas: React.FC<AngleRadarShieldCanvasProps> = ({
  basePoints,
  rotationDeg,
  activeRulerVertex,
  highlightLargestVertex,
  onSelectVertex,
  width = 360,
  height = 260,
}) => {
  const centered = centerGridPoints(basePoints);
  const rotated = rotateVecPoints(centered, rotationDeg);
  const pts = fitPointsToCanvas(rotated, width / 2, height / 2, Math.min(width, height) * 0.36);

  const centroid = {
    x: (pts[0].x + pts[1].x + pts[2].x) / 3,
    y: (pts[0].y + pts[1].y + pts[2].y) / 3,
  };

  const outwardOffset = (p: VecPoint, dist: number): VecPoint => {
    const dx = p.x - centroid.x;
    const dy = p.y - centroid.y;
    const len = Math.max(1, Math.hypot(dx, dy));
    return { x: p.x + (dx / len) * dist, y: p.y + (dy / len) * dist };
  };

  // 計算貼齊某頂點的 90° L 型能量角尺座標（自動朝三角形內部展開！）
  const computeSquareRuler = (vIdx: 0 | 1 | 2) => {
    const V = pts[vIdx];
    const P1 = pts[(vIdx + 1) % 3];
    const P2 = pts[(vIdx + 2) % 3];

    const v1x = P1.x - V.x;
    const v1y = P1.y - V.y;
    const len1 = Math.max(1, Math.hypot(v1x, v1y));
    const u1 = { x: v1x / len1, y: v1y / len1 };

    const v2x = P2.x - V.x;
    const v2y = P2.y - V.y;

    // 垂直於 u1 的兩個單位向量，挑選與 v2 同側（點積 > 0）的那一側
    const perpA = { x: -u1.y, y: u1.x };
    const perpB = { x: u1.y, y: -u1.x };
    const n = perpA.x * v2x + perpA.y * v2y >= 0 ? perpA : perpB;

    const armLen = 78;
    const sqSize = 16;
    const arm1End = { x: V.x + u1.x * armLen, y: V.y + u1.y * armLen };
    const arm2End = { x: V.x + n.x * armLen, y: V.y + n.y * armLen };
    const sqP1 = { x: V.x + u1.x * sqSize, y: V.y + u1.y * sqSize };
    const sqCorner = {
      x: V.x + u1.x * sqSize + n.x * sqSize,
      y: V.y + u1.y * sqSize + n.y * sqSize,
    };
    const sqP2 = { x: V.x + n.x * sqSize, y: V.y + n.y * sqSize };

    return { V, arm1End, arm2End, sqP1, sqCorner, sqP2 };
  };

  // 計算答錯時標亮最大角的扇形弧路徑
  const computeAngleWedge = (vIdx: 0 | 1 | 2) => {
    const V = pts[vIdx];
    const P1 = pts[(vIdx + 1) % 3];
    const P2 = pts[(vIdx + 2) % 3];
    const r = 34;
    const a1 = Math.atan2(P1.y - V.y, P1.x - V.x);
    const a2 = Math.atan2(P2.y - V.y, P2.x - V.x);
    let diff = a2 - a1;
    while (diff > Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    const sweep = diff >= 0 ? 1 : 0;
    const sx = V.x + Math.cos(a1) * r;
    const sy = V.y + Math.sin(a1) * r;
    const ex = V.x + Math.cos(a2) * r;
    const ey = V.y + Math.sin(a2) * r;
    return `M ${V.x} ${V.y} L ${sx} ${sy} A ${r} ${r} 0 0 ${sweep} ${ex} ${ey} Z`;
  };

  const ruler = activeRulerVertex !== null ? computeSquareRuler(activeRulerVertex) : null;
  const labels = ['A', 'B', 'C'] as const;

  return (
    <svg
      data-testid="u6-angle-radar-svg"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="rounded-2xl bg-slate-900 border-2 border-sky-400/70 shadow-inner"
    >
      {/* 三角形護盾本體 */}
      <polygon
        points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
        fill="#0284C7"
        fillOpacity="0.32"
        stroke="#7DD3FC"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />

      {/* 答錯時才顯示之最大角醒目紅橘扇形標記 */}
      {highlightLargestVertex !== null && (
        <path
          data-testid="u6-s2-largest-angle-highlight"
          d={computeAngleWedge(highlightLargestVertex)}
          fill="#EF4444"
          fillOpacity="0.55"
          stroke="#FCA5A5"
          strokeWidth="2.5"
        />
      )}

      {/* 90° 直角能量角尺（點頂點才貼齊展開） */}
      {ruler && (
        <g data-testid="u6-s2-right-angle-ruler">
          <polygon
            points={`${ruler.V.x},${ruler.V.y} ${ruler.arm1End.x},${ruler.arm1End.y} ${ruler.arm2End.x},${ruler.arm2End.y}`}
            fill="#FACC15"
            fillOpacity="0.18"
          />
          <polyline
            points={`${ruler.sqP1.x},${ruler.sqP1.y} ${ruler.sqCorner.x},${ruler.sqCorner.y} ${ruler.sqP2.x},${ruler.sqP2.y}`}
            fill="none"
            stroke="#FDE047"
            strokeWidth="2.5"
          />
          <line
            x1={ruler.V.x}
            y1={ruler.V.y}
            x2={ruler.arm1End.x}
            y2={ruler.arm1End.y}
            stroke="#FDE047"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <line
            x1={ruler.V.x}
            y1={ruler.V.y}
            x2={ruler.arm2End.x}
            y2={ruler.arm2End.y}
            stroke="#FDE047"
            strokeWidth="3.5"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />
          <text
            x={ruler.arm2End.x}
            y={ruler.arm2End.y - 6}
            textAnchor="middle"
            fill="#FDE047"
            fontSize="12"
            fontWeight="900"
          >
            90°
          </text>
        </g>
      )}

      {/* 可直接點擊的頂點 A / B / C */}
      {pts.map((p, idx) => {
        const vIdx = idx as 0 | 1 | 2;
        const isActive = activeRulerVertex === vIdx;
        const lbl = outwardOffset(p, 20);
        return (
          <g
            key={labels[idx]}
            className="cursor-pointer"
            onClick={() => onSelectVertex(vIdx)}
          >
            <circle cx={p.x} cy={p.y} r="18" fill="transparent" />
            <circle
              cx={p.x}
              cy={p.y}
              r={isActive ? 9 : 6.5}
              fill={isActive ? '#FACC15' : '#FFFFFF'}
              stroke="#0F172A"
              strokeWidth="2.5"
            />
            <text
              x={lbl.x}
              y={lbl.y + 5}
              textAnchor="middle"
              fill={isActive ? '#FDE047' : '#E2E8F0'}
              fontSize="15"
              fontWeight="900"
            >
              {labels[idx]}
            </text>
          </g>
        );
      })}
    </svg>
  );
};

/**
 * 迷你護盾圖形預覽（供關卡 5 題型 2 線索推理 4 張護盾卡片使用）
 */
export const MiniShieldPreview: React.FC<{
  sides: [number, number, number];
  rotationDeg: number;
  dimmed?: boolean;
  size?: number;
}> = ({ sides, rotationDeg, dimmed = false, size = 110 }) => {
  const base = buildCenteredVectorTriangle(sides[0], sides[1], sides[2]);
  const rotated = rotateVecPoints(base, rotationDeg);
  const pts = fitPointsToCanvas(rotated, size / 2, size / 2, size * 0.39);

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <polygon
        points={pts.map((p) => `${p.x},${p.y}`).join(' ')}
        fill={dimmed ? '#94A3B8' : '#7C3AED'}
        fillOpacity={dimmed ? 0.25 : 0.38}
        stroke={dimmed ? '#64748B' : '#38BDF8'}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {pts.map((p, i) => (
        <circle
          key={i}
          cx={p.x}
          cy={p.y}
          r="3.5"
          fill={dimmed ? '#94A3B8' : '#FDE047'}
        />
      ))}
    </svg>
  );
};
