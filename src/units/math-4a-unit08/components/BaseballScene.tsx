import React from 'react';
import { AlertTriangle, Receipt, ShoppingBag, UtensilsCrossed } from 'lucide-react';
import { formatOperator, type TwoStepExpression } from '../../../utils/operationsMath';

/**
 * 關卡 1：球袋管理員視覺情境卡（答錯先算順序時演出球數矛盾動畫）
 */
export const BallBagVisual: React.FC<{
  expr: TwoStepExpression;
  contradictionActive: boolean;
  wrongResult: { wrongIntermediate: number; wrongFinal: number } | null;
}> = ({ expr, contradictionActive, wrongResult }) => {
  return (
    <div
      data-testid="u8-ball-bag-visual"
      className={`rounded-2xl border-2 p-3.5 transition-all ${
        contradictionActive
          ? 'bg-amber-50 border-amber-500 animate-gentle-wiggle'
          : 'bg-emerald-50/70 border-emerald-300'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* SVG 棒球裝備袋 */}
        <svg viewBox="0 0 84 68" fill="none" aria-hidden="true" className="w-20 h-16 shrink-0">
          <rect
            x="10"
            y="18"
            width="64"
            height="42"
            rx="12"
            fill={contradictionActive ? '#F59E0B' : '#15803D'}
            stroke="#0F172A"
            strokeWidth="2.5"
          />
          <path
            d="M28 18V12C28 8.7 30.7 6 34 6H50C53.3 6 56 8.7 56 12V18"
            stroke="#0F172A"
            strokeWidth="3"
          />
          <circle cx="30" cy="39" r="9" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <path d="M26 32C28.5 36 28.5 42 26 46" stroke="#DC2626" strokeWidth="1.6" />
          <circle cx="54" cy="39" r="9" fill="#FFFFFF" stroke="#0F172A" strokeWidth="2" />
          <path d="M50 32C52.5 36 52.5 42 50 46" stroke="#DC2626" strokeWidth="1.6" />
        </svg>

        <div className="min-w-0 space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-900 bg-white/90 px-2.5 py-0.5 rounded-full border border-emerald-200">
            <ShoppingBag className="w-3.5 h-3.5" />
            <span>球袋即時動態</span>
          </div>

          {!contradictionActive ? (
            <p className="text-sm font-bold text-slate-700 leading-snug">
              起點有 <strong>{expr.a}</strong> 顆球，請依照事件發生的順序或括號規則，先點選要最先算的區塊！
            </p>
          ) : (
            <div data-testid="u8-s1-contradiction-alert" className="space-y-1">
              <div className="text-xs font-black text-amber-900 flex items-center gap-1">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>球袋數量矛盾警報！</span>
              </div>
              <p className="text-sm font-bold text-slate-900 leading-snug">
                {expr.parens === 'right' ? (
                  <>
                    看括號！這題有括號 ({expr.b} {formatOperator(expr.op2)} {expr.c})，代表要先算括號裡合起來的數量，不能跳過括號先算左邊喔！
                  </>
                ) : wrongResult ? (
                  <>
                    如果偷先算右邊（{expr.b} {formatOperator(expr.op2)} {expr.c} ＝{' '}
                    {wrongResult.wrongIntermediate}），最後竟然只剩{' '}
                    <strong>{wrongResult.wrongFinal} 顆</strong>，球怎麼越算越不對勁啦！
                  </>
                ) : (
                  <>如果先算右邊，球袋裡的數字會完全對不上實際拿出與補進的順序喔！</>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

/**
 * 關卡 2：球場販賣部收銀機視覺卡（答錯先算加減時印出天價帳單並讓球員舉手抗議）
 */
export const CashierReceiptVisual: React.FC<{
  singleItemLabel: string;
  multiItemLabel: string;
  protestActive: boolean;
  protestQuote: string;
  wrongResult: { wrongIntermediate: number; wrongFinal: number } | null;
}> = ({ singleItemLabel, multiItemLabel, protestActive, protestQuote, wrongResult }) => {
  return (
    <div
      data-testid="u8-cashier-visual"
      className={`rounded-2xl border-2 p-3.5 transition-all ${
        protestActive
          ? 'bg-red-50 border-red-400 animate-gentle-wiggle'
          : 'bg-slate-50 border-slate-300'
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-black px-2.5 py-0.5 rounded-full bg-slate-900 text-amber-300">
            <Receipt className="w-3.5 h-3.5" />
            <span>{protestActive ? '收銀機印出天價異常帳單！' : '球場販賣部點餐明細'}</span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs font-extrabold">
            <div className="bg-white rounded-xl border border-slate-200 px-2.5 py-1.5 text-slate-800">
              {singleItemLabel}
            </div>
            <div className="bg-white rounded-xl border border-slate-200 px-2.5 py-1.5 text-slate-800">
              {multiItemLabel}
            </div>
          </div>

          {protestActive && (
            <div
              data-testid="u8-s2-overpriced-receipt"
              className="bg-white border-2 border-red-300 rounded-xl px-3 py-2 text-xs lg:text-sm font-black text-red-900 space-y-1"
            >
              {wrongResult && (
                <div className="text-red-700">
                  天價帳單金額：<strong>{wrongResult.wrongFinal} 元</strong>（太離譜啦！）
                </div>
              )}
              <p className="text-slate-900 font-bold">球員舉手抗議：「{protestQuote}」</p>
            </div>
          )}
        </div>

        {/* SVG 可愛球員小頭像 */}
        <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className="w-14 h-14 shrink-0">
          <circle cx="32" cy="36" r="18" fill="#FDE68A" stroke="#0F172A" strokeWidth="2.5" />
          <path d="M14 28C16 14 48 14 50 28H14Z" fill="#DC2626" stroke="#0F172A" strokeWidth="2.5" />
          <rect x="38" y="23" width="18" height="5" rx="2.5" fill="#991B1B" />
          <circle cx="26" cy="36" r="2.5" fill="#0F172A" />
          <circle cx="38" cy="36" r="2.5" fill="#0F172A" />
          {protestActive ? (
            <circle cx="32" cy="46" r="4.5" fill="#DC2626" />
          ) : (
            <path d="M26 44C29 48 35 48 38 44" stroke="#0F172A" strokeWidth="2.5" strokeLinecap="round" />
          )}
        </svg>
      </div>
    </div>
  );
};

/**
 * 關卡 3：套餐括號包裝機視覺卡（漏加括號時演出隊員拿到空盤子，多加括號時演出誤綁項目）
 */
export const ComboPackerVisual: React.FC<{
  subType: 'combo_mult' | 'remain_div' | 'no_parens_needed';
  playerCount: number;
  errorMode: 'none' | 'missing_parens' | 'unnecessary_parens';
  errorText: string;
}> = ({ subType, playerCount, errorMode, errorText }) => {
  const trayCount = Math.min(4, Math.max(2, playerCount));

  return (
    <div
      data-testid="u8-combo-packer-visual"
      className={`rounded-2xl border-2 p-3 transition-all ${
        errorMode !== 'none'
          ? 'bg-amber-50 border-amber-500 animate-gentle-wiggle'
          : 'bg-sky-50/70 border-sky-300'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-black text-sky-950 bg-white px-2.5 py-0.5 rounded-full border border-sky-200">
          <UtensilsCrossed className="w-3.5 h-3.5" />
          <span>{errorMode !== 'none' ? '包裝機異常警示' : '套餐括號包裝輸送帶'}</span>
        </span>
        <span className="text-xs font-bold text-slate-600">先點括號開關，再算出總答案</span>
      </div>

      {errorMode === 'missing_parens' && subType === 'combo_mult' ? (
        <div data-testid="u8-s3-empty-plate-alert" className="space-y-2">
          <div className="grid grid-cols-4 gap-1.5">
            {Array.from({ length: trayCount }).map((_, idx) => (
              <div
                key={idx}
                className={`rounded-xl border-2 p-1.5 text-center text-xs font-black ${
                  idx === 0
                    ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                    : 'bg-white border-dashed border-amber-500 text-amber-800'
                }`}
              >
                <div>隊員 {idx + 1}</div>
                <div className="text-[11px] font-bold mt-0.5">
                  {idx === 0 ? '漢堡＋果汁' : '空盤子（沒漢堡！）'}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs lg:text-sm font-bold text-slate-900">{errorText}</p>
        </div>
      ) : errorMode !== 'none' ? (
        <div
          data-testid="u8-s3-empty-plate-alert"
          className="bg-white rounded-xl border border-amber-300 px-3 py-2 text-xs lg:text-sm font-bold text-slate-900"
        >
          {errorText}
        </div>
      ) : (
        <p className="text-xs lg:text-sm font-bold text-slate-700 leading-snug">
          想想看：這題有沒有「一定要先打包在一起算」的部分？如果需要就套上括號，如果原本順序就對了就選「不加括號」！
        </p>
      )}
    </div>
  );
};
