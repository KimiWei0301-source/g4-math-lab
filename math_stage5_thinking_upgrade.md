# 方案 B 第一步實作計畫 ── 跨科共用高階思維元件 × 數學第 6～10 單元第 5 關「動態 5 選 3」輪替池升級

> **計畫狀態**：已核准並完成實作與全套驗證（Vitest 38 檔共 203 項測試含 5×100 輪壓力測試、`tsc -b && vite build`、Playwright `1024×768` 與 `1440×900` 4 項實機版面檢查全數通過）  
> **目標分支**：`feat/math-stage5-thinking-upgrade`  
> **適用範圍**：跨科共用元件層 `src/components/thinking/` ＋ 康軒四上數學第 6、7、8、9、10 單元第 5 關邏輯挑戰室（`math-4a-unit06`～`math-4a-unit10`）  
> **設計依據**：`design_principles.md`（中文零 TTS、台灣小四白話繁中、標準直式分數 `<Fraction />`、零斜線數字、零紅叉、`1024×768` 與 `1440×900` 單屏零捲動、觸控熱區 `>= 48×48px`、預設不給提示答錯才引導、絕不代算／不自動幫排除、SVG 零 Tooltip）  
> **進度相容性**：100% 保留既有 `localStorage` 結構（`g4_math_lab_progress_v1`，`schemaVersion: 1`），全站維持 **12 館／60 枚榮譽徽章**，不刪除任何既有題型。

---

## 1. 全域合規紅線與既有守門對齊

依據 `design_principles.md` 與 `tests/unit/compliance.test.tsx`，本次實作嚴格遵守以下紅線：

| 守門項目 | 具體實作規範 | 自動化把關方式 |
| --- | --- | --- |
| **分科語音隔離** | `src/components/thinking/` 屬跨科共用非英語層，嚴禁存取 `speechSynthesis`／`SpeechSynthesisUtterance`，亦嚴禁匯入 `englishSpeech` 或 `SpeakButton`。 | `compliance.test.tsx` 靜態掃描 |
| **台灣小四白話繁中** | 全文採 `zh-TW` 生活白話，任務卡與題幹控制在 2–3 句短文；桌機正文 `>= 18px`、平板 `>= 20px`、行高 `>= 1.7`。 | 人工審校＋實機截圖 |
| **標準直式分數與零斜線數字** | 所有分數一律使用 `<Fraction />`（透過共用 `ThinkingRichText` 渲染）；原始碼非註解區嚴禁出現 `\d+\s*\/\s*\d+`（計數顯示改用 `剩餘 X 問` 或 Unicode `∕` `U+2215`，如 `已排除 2 ∕ 6`）。 | `compliance.test.tsx` 正則掃描 |
| **零紅叉負面回饋** | 嚴禁使用任何紅叉字元；手動標記排除統一採 `Ban` 圖示＋虛線灰化（`opacity-55 grayscale bg-slate-100 border-dashed`）。 | `compliance.test.tsx`＋元件測試 |
| **絕不代算／不自動排除** | ①「3 問猜真相」電腦僅回答「是／不是」，**絕不自動灰化任何候選卡**、不提示目前有幾張符合；② 第 8 單元算式卡不偷印算值；③ 第 10 單元統計卡不偷印總和。 | `thinkingComponents.test.tsx`＋流程測試 |
| **預設不給提示，答錯才引導** | 初始畫面不推薦該先問哪一題、不高亮哪張卡衝突；唯有孩子送出錯誤答案時，才給出溫和診斷回饋並計入 `ParentNotesDrawer` 試錯次數。 | `thinkingComponents.test.tsx`＋流程測試 |
| **SVG 零 Tooltip** | 所有三角形 SVG 與迷你長條圖 SVG 皆嚴禁 `<title>`、`[title]`、`[data-tooltip]`。 | 單元測試＋Playwright |
| **康軒四上不超綱紅線** | U6 零內角和 180°；U7 純 `centis` 整數零浮點、零小數乘除；U8 兩步驟併式無負數且除法必整除；U9 同分母 `ALLOWED_DENOMINATORS` 不強制約分；U10 自繪零 Tooltip 圖表。 | 100 輪壓力測試 |

---

## 2. 整體模組架構與檔案變更清單

```mermaid
flowchart LR
  subgraph Shared["src/components/thinking/ (跨科共用層)"]
    Engine["thinkingGamesEngine.ts\n純邏輯引擎與決策樹驗證"]
    Rich["ThinkingRichText.tsx\n直式分數與粗體富文本"]
    QA["QuestionAskerGame.tsx\n元件 A：3 問猜真相"]
    CC["ContradictionCourtGame.tsx\n元件 B：矛盾法庭"]
    Engine --> QA
    Engine --> CC
    Rich --> QA
    Rich --> CC
  end

  subgraph MathGen["數學 5 單元專屬出題器"]
    G6["unit06ThinkingGenerators.ts\n三角形 SVG"]
    G7["unit07ThinkingGenerators.ts\n二位小數 centis"]
    G8["unit08ThinkingGenerators.ts\n兩步驟併式"]
    G9["unit09ThinkingGenerators.ts\n同分母直式分數"]
    G10["unit10ThinkingGenerators.ts\n球隊統計特徵卡"]
  end

  subgraph Stage5["數學 5 單元第 5 關 (動態 5 選 3)"]
    S6["Stage5MasterLogicLab.tsx"]
    S7["Stage5DirectorLogicLab.tsx"]
    S8["Stage5CoachLogicLab.tsx"]
    S9["Stage5LogicChallenge.tsx"]
    S10["Stage5GmLogicLab.tsx"]
  end

  Future["後續複用：自然 / 社會 / 英語 / 跨科思考遊樂場"]

  Engine --> MathGen
  Shared --> Stage5
  MathGen --> Stage5
  Shared -.-> Future
```

### 2.1 新增檔案

| 檔案路徑 | 職責 |
| --- | --- |
| `src/components/thinking/thinkingGamesEngine.ts` | 零 React 依賴之純邏輯引擎：型別定義、3 問決策樹唯一性驗證、矛盾法庭雙見證世界唯一性驗證、答題診斷判定、動態「5 選 3」輪替池組題函式 |
| `src/components/thinking/ThinkingRichText.tsx` | 共用輕量富文本渲染器（支援純文字、`strong` 與標準直式 `<Fraction />`），供第 9 單元與未來跨科單位直接複用 |
| `src/components/thinking/QuestionAskerGame.tsx` | 跨科共用元件 A【換你當發問者：3 問猜真相】 |
| `src/components/thinking/ContradictionCourtGame.tsx` | 跨科共用元件 B【誰跟誰打架了？矛盾法庭】 |
| `src/components/thinking/index.ts` | Barrel 匯出 |
| `src/units/math-4a-unit06/utils/unit06ThinkingGenerators.ts` | 第 6 單元《三角形》3 問猜真相＋4 種動態矛盾模板出題器 |
| `src/units/math-4a-unit07/utils/unit07ThinkingGenerators.ts` | 第 7 單元《小數》3 問猜真相＋4 種動態矛盾模板出題器 |
| `src/units/math-4a-unit08/utils/unit08ThinkingGenerators.ts` | 第 8 單元《整數四則計算》3 問猜真相＋4 種動態矛盾模板出題器 |
| `src/units/math-4a-unit09/utils/unit09ThinkingGenerators.ts` | 第 9 單元《分數》3 問猜真相＋4 種動態矛盾模板出題器 |
| `src/units/math-4a-unit10/utils/unit10ThinkingGenerators.ts` | 第 10 單元《統計圖》3 問猜真相＋4 種動態矛盾模板出題器 |
| `tests/unit/thinkingGamesEngine.test.ts` | 純引擎測試＋數學 5 單元各 **100 輪連續壓力測試**＋輪替池相鄰切換測試 |
| `tests/unit/thinkingComponents.test.tsx` | `QuestionAskerGame` 與 `ContradictionCourtGame` 互動／防自動排除／零紅叉／直式分數測試 |
| `math_stage5_thinking_upgrade.md` | 本實作計畫與設計規格書 |

### 2.2 修改檔案（最小必要改動，保留既有匯出）

| 檔案路徑 | 修改內容 |
| --- | --- |
| `src/units/math-4a-unit06/utils/unit06QuestionGenerator.ts` | **原 `generateUnit06Stage5Round` 完整不動**；新增匯出 `Unit06Stage5DynamicQuestion` 與 `generateUnit06Stage5DynamicRound` |
| `src/units/math-4a-unit07/utils/unit07QuestionGenerator.ts` | **原 `generateUnit07Stage5Round` 完整不動**；新增匯出 `Unit07Stage5DynamicQuestion` 與 `generateUnit07Stage5DynamicRound` |
| `src/units/math-4a-unit08/utils/unit08QuestionGenerator.ts` | **原 `generateUnit08Stage5Round` 完整不動**；新增匯出 `Unit08Stage5DynamicQuestion` 與 `generateUnit08Stage5DynamicRound` |
| `src/units/math-4a-unit09/utils/questionGenerator.ts` | **原 `generateStage5Round` 完整不動**；新增匯出 `Unit09Stage5DynamicQuestion` 與 `generateUnit09Stage5DynamicRound` |
| `src/units/math-4a-unit10/utils/unit10QuestionGenerator.ts` | **原 `generateUnit10Stage5Round` 完整不動**；新增匯出 `Unit10Stage5DynamicQuestion` 與 `generateUnit10Stage5DynamicRound` |
| `src/units/math-4a-unit06/stages/Stage5MasterLogicLab.tsx` | 接上動態 5 選 3 輪替池、渲染新 2 題型並完整保留既有 3 題型、動態「下一題」按鈕文案與任務卡 |
| `src/units/math-4a-unit07/stages/Stage5DirectorLogicLab.tsx` | 同上，並補齊 `rng = Math.random` prop 支援 |
| `src/units/math-4a-unit08/stages/Stage5CoachLogicLab.tsx` | 同上 |
| `src/units/math-4a-unit09/stages/Stage5LogicChallenge.tsx` | 同上（注意 `currentTask.kind` 無 `denominator` 時安全處理 `den`） |
| `src/units/math-4a-unit10/stages/Stage5GmLogicLab.tsx` | 同上，並補齊 `rng = Math.random` prop 支援 |
| `src/units/math-4a-unit06/data/misconceptions.tsx` ～ `unit10/data/misconceptions.tsx` | 補充 5 單元第 5 關 `parentPrompt` 與 `parentPromptPlain` 陪聊引導句（保留既有測試斷言關鍵字） |
| `tests/unit/unit06StagesFlow.test.tsx`、`unit07StagesFlow.test.tsx`、`unit08StagesFlow.test.tsx`、`stagesFlow.test.tsx`、`unit10StagesFlow.test.tsx` | 升級第 5 關整合測試，同步覆蓋動態 5 選 3 輪替、既有 3 題型與新 2 題型完整流程 |
| `tests/e2e/viewportLayout.spec.ts` | 擴充數學第 6～10 單元第 5 關新思維題型之 `1024×768` 與 `1440×900` 單屏零捲動、熱區 `>= 48×48px`、零 Tooltip 驗證與實機截圖 |

---

## 3. 純邏輯引擎規格（`src/components/thinking/thinkingGamesEngine.ts`）

### 3.1 核心泛型型別（完全 JSON 可序列化、零函式參考耦合）

```ts
export type ThinkingRngFn = () => number;
export type ThinkingGameKind = 'question_asker' | 'contradiction_court';
export type ClassicLogicSlot = 'detective' | 'reverse_or_elim';
export type ThinkingAccentTheme =
  | 'violet'   // U6 三角形鍛造所
  | 'sky'      // U7 小數計時塔
  | 'emerald'  // U8 四則棒球（或紅綠搭配）
  | 'crimson'  // U9 分數 F1 維修站
  | 'orange'   // U10 統計圖情報室
  | 'teal'     // 預留：自然
  | 'amber'    // 預留：社會 / 深度思考
  | 'indigo';  // 預留：英語

export type ThinkingTextSegment =
  | { kind: 'text'; text: string }
  | { kind: 'strong'; text: string }
  | { kind: 'fraction'; value: FractionValue };

export interface QuestionAskerCandidate<TPayload = unknown> {
  id: string;
  code: string; // 例如 'A'～'F' 或 '甲'～'己'
  label: string;
  payload: TPayload;
}

export interface QuestionAskerPrompt {
  id: string;
  text: string;
  richSegments?: ThinkingTextSegment[];
  /** 每個候選物件 ID 對此問題的真實「是／不是」答案表 */
  truthByCandidateId: Record<string, boolean>;
}

export interface QuestionAskerQuestion<TPayload = unknown> {
  kind: 'question_asker';
  id: string;
  signature: string;
  themeBadge: string;
  themeTitle: string;
  maxQuestions: number; // 固定 3
  candidates: QuestionAskerCandidate<TPayload>[]; // 嚴格 6 張
  questions: QuestionAskerPrompt[]; // 嚴格 4–5 張
  targetId: string;
  /** 引擎驗證過之 <= 3 問唯一鎖定 targetId 的證人問題 ID 組合 */
  witnessQuestionIds: string[];
  /** 破關後顯示的一句話真相確認（答對前絕不露出） */
  revealSummary: string;
  revealSegments?: ThinkingTextSegment[];
}

export interface ContradictionClue {
  id: string;
  code: 'A' | 'B' | 'C' | 'D';
  speaker?: string;
  text: string;
  richSegments?: ThinkingTextSegment[];
  badgeText?: string;
}

export interface ContradictionReason {
  id: string;
  text: string;
  richSegments?: ThinkingTextSegment[];
  isCorrect: boolean;
}

export interface ContradictionCourtQuestion {
  kind: 'contradiction_court';
  id: string;
  signature: string;
  templateId: string;
  caseBadge: string;
  caseTitle: string;
  clues: [ContradictionClue, ContradictionClue, ContradictionClue, ContradictionClue];
  /** 唯一互相矛盾的兩張線索卡 ID（順序無關） */
  conflictPair: [string, string];
  reasons: [ContradictionReason, ContradictionReason, ContradictionReason];
  resolutionSummary: string;
  resolutionSegments?: ThinkingTextSegment[];
  /** 供壓力測試驗證唯一衝突對的見證摘要 */
  witnessVerified: boolean;
}
```

### 3.2 「3 問猜真相」數學唯一性驗證演算法

因 $2^3 = 8 \ge 6$，只要問題卡具備良好二分結構，就能保證 3 問內必可鎖定真相。引擎內建三層驗證：

1. **全域動態決策樹可解性 `canSolveAllInKQuestions(candidates, questions, 3)`**：
   - 遞迴檢查對剩餘候選集合 $R$ 與剩餘額度 $k$：
     - $|R| \le 1 \Rightarrow \text{true}$；$k = 0 \Rightarrow \text{false}$。
     - 存在 $q \in Q$ 將 $R$ 切分為兩個非空子集 $R_{\text{yes}}, R_{\text{no}}$，且兩支皆可在 $k - 1$ 問內以 $Q \setminus \{q\}$ 唯一區分。
   - **意義**：不只秘密目標可被 3 問猜出，而是**無論 6 張中秘密目標是哪 1 張**，孩子只要善用二分提問就**100% 存在 3 問必勝策略**！計算量至多 $5 \times 4 \times 3 = 60$ 節點（$< 0.01\text{ ms}$）。
2. **目標證人組合 `findTargetQuestionWitness(candidates, questions, targetId, 3)`**：
   - 搜尋最小子集 $S \subseteq Q$（$|S| \le 3$）使 $\{c \in C : \forall q \in S,\ q(c) = q(\text{target})\} = \{\text{target}\}$。
3. **防 1 問破梗與均衡切分守衛**：
   - 6 張候選卡在問題向量上兩兩不同（0 重複特徵向量）。
   - 每張問題卡皆有效分割（`1 <= yesCount <= 5`），且**至少 2 張**為大範圍切半題（`2 <= yesCount <= 4`）。
   - `getMinQuestionsForTarget(candidates, questions, targetId) >= 2`（秘密目標不會被單一問題直接一刀秒殺，強迫練習多問交叉二分）。

### 3.3 「矛盾法庭」唯一衝突對數學驗證（雙見證世界法）

為避免只靠人工寫死索引而潛藏「其實另一對也互相矛盾」的語意 Bug，提供 `verifyUniqueContradictionWitness<TWorld>(...)`：

- 設 4 張線索為 $\{c_A, c_B, n_1, n_2\}$，其中 $\{c_A, c_B\}$ 為設計的衝突對，$n_1, n_2$ 為中性線索：
  1. **`worldWithFirst`**：一個合法的四上數學物件，同時滿足 $c_A \land n_1 \land n_2$ 且違反 $c_B$。
  2. **`worldWithSecond`**：一個合法的四上數學物件，同時滿足 $c_B \land n_1 \land n_2$ 且違反 $c_A$。
  3. **互斥檢查**：在該模板定義域內（或窮舉樣本世界集合），**不存在任何合法物件**同時滿足 $c_A \land c_B$。
- 由 (1)(2) 可立即嚴格推出其餘 5 對 $\{c_A, n_1\}, \{c_A, n_2\}, \{c_B, n_1\}, \{c_B, n_2\}, \{n_1, n_2\}$ **全部可同時成立**；由 (3) 推出 $\{c_A, c_B\}$ **絕不可能同時成立**，故 6 對中**恰好唯一 1 對矛盾**！
- 生成後將 4 張線索卡隨機洗牌指派 `A / B / C / D` 編號，並將 3 句理由隨機洗牌（確保恰 1 句 `isCorrect: true`）。

### 3.4 動態「5 選 3」輪替池規則（`pickNextPoolKinds` / `composeStage5DynamicRound`）

每次進入第 5 關或點擊「再挑戰一輪新題目」時，組成固定 3 題：

| 題序 | 題型來源 | 抽取與輪替規則 |
| --- | --- | --- |
| **第 1 題** | 新思維機制（2 選 1） | `question_asker`（3 問猜真相）與 `contradiction_court`（矛盾法庭）隨機輪替；**若提供 `lastNewKind`，優先切換為另一款（相鄰輪次 0 連續重複）** |
| **第 2 題** | 既有邏輯題（2 選 1） | 該單元既有的「抓錯偵探」與「逆向倒推／線索排除」隨機抽 1 題（相鄰輪次亦記錄 `lastClassicKind`，可選擇自然隨機或優先交替，見第 8 節待確認） |
| **第 3 題（壓軸）** | 既有開放式策略總監 | **100% 保留壓軸**（U6 釘板多條件鍛造、U7 空力零件配重、U8 球隊預算採買、U9 進站策略總監、U10 訓練目標長條圖規劃） |

- **跨輪記憶設計**：
  - 純函式 `composeStage5DynamicRound` **不讀取任何全域狀態**，透過選配參數 `options?: Stage5PoolOptions`（`prevSignatures`、`lastNewKind`、`lastClassicKind`、`forceNewKind`、`forceClassicKind`）保持 100% 決定性，方便單元測試與壓力測試。
  - `Stage5*.tsx` 在重玩鈕用 `useRef` 傳入 `lastNewKind`，並同步以輕量 `sessionStorage` key（`g4_math_lab_stage5_last_new_v1`，`try/catch` 包裝，**絕不改動 `g4_math_lab_progress_v1`**）記住各單元上一輪新題型，讓孩子「返回大廳再進第 5 關」也能優先玩到不同款新思維遊戲！

---

## 4. 共用互動元件設計與單屏零捲動高度預算

在 `StageLayout` 下，`1024×768` 可用主舞台高度為：  
`768 - 68 (header) - 96 (footer) - 20 (main py-2.5) - 8 (gap-2) - 64 (feedback bar) = 512px`（`1440×900` 為 `644px`）。

### 4.1 元件 A：`QuestionAskerGame.tsx`【換你當發問者：3 問猜真相】

- **雙欄並排骨架**（`grid-cols-1 lg:grid-cols-12 gap-3 w-full`）：
  - **左欄（`lg:col-span-7`）── 6 張候選物件卡（`3×2` 格線）**：
    - 頂部精簡狀態列（約 `34px`）：標題「點卡片自己標記排除（電腦不會幫你刪）」＋ `已排除 X ∕ 6`（僅統計孩子**手動**灰化數，絕不暗示正確與否）。
    - 每張候選卡採**非巢狀雙 `<button>` 結構**（無巢狀 button 違規，且兩區熱區皆遠大於 `48×48px`）：
      1. **上方卡面按鈕**（約 `175×128px`）：點擊直接切換「標記排除／還原」，排除時顯示 `Ban` 圖示＋柔和 `已排除` 膠囊與灰化虛線樣式（**零紅叉**）。
      2. **下方鎖定按鈕**（`w-full min-h-[48px]`）：點擊設為目前猜測目標（`選為真相` ↔ `已鎖定`）；若該卡原本被排除，鎖定時自動幫它取消排除。
    - 透過 `renderCandidate(candidate, state)` 插槽讓各科／各單元自由呈現專屬視覺（三角形 SVG、小數晶片、兩步驟併式、直式分數、球隊迷你長條圖等）。
  - **右欄（`lg:col-span-5`）── 發問控制台＋4–5 張行內問答卡**：
    - 頂部額度列（約 `42px`）：3 顆發問燈號（亮琥珀／已用灰）＋ `剩餘 X 問`（最多 3 問）。
    - **4–5 張行內問題卡**（每張 `touch-target min-h-[52px]`）：
      - 未發問前可點擊（`askedLog.length < 3 && !solved`）。
      - 發問後**原地翻成已回答樣式**並停用，右側直接呈現高對比膠囊：`電腦回答：是`（翡翠綠）或 `電腦回答：不是`（深靛灰，零紅叉）。
      - 行內顯示免去額外捲動紀錄區，讓 5 張題卡在 `1024×768` 依然輕鬆零捲動！
    - 底部中性狀態條（約 `36px`）：`可隨時點下方「鎖定真相」提交猜測`（3 問用完顯示 `3 問已用完，請從卡片選出真相！`）。
  - **底部控制列（嵌入 `StageLayout.bottomControls`）**：
    - 左鈕：`清除排除標記`（僅清除手動灰化標記與鎖定選取，**保留已問紀錄與額度**，防洗題作弊）。
    - 右鈕：`鎖定真相`（0～3 問**隨時可提交**）；過關後轉為動態 `下一題：…`。
- **4 種答錯溫和診斷回饋（答對前絕不洩密、絕不自動排除）**：
  1. 未鎖定任何卡片 ➔ 提醒先點任一張卡的「選為真相」。
  2. 所選卡片**違反已問紀錄** ➔ 溫和指出它與「第 X 問（電腦回答：是／不是）」不符，請孩子自己再檢查並手動排除。
  3. 所選卡片符合已問紀錄，但**還有剩餘發問額度** ➔ 告知「它符合目前答案，但還不是秘密目標喔！你還有 X 問，再挑一個大範圍問題把剩下的分成兩邊吧！」
  4. **3 問已用完**且所選卡片仍符合 3 問紀錄（代表選題未完全二分，剩 2+ 張歧義）➔ 告知「這張卡不是秘密目標，先自己把它標記排除，再從其他同樣符合 3 條紀錄的卡片中挑挑看！」（**保證永不卡關／軟鎖**）。

### 4.2 元件 B：`ContradictionCourtGame.tsx`【誰跟誰打架了？矛盾法庭】

- **上下兩段固定結構**（`flex flex-col gap-2.5 w-full`，理由區全程可見避免點擊時畫面跳動）：
  - **頂部案件橫幅**（約 `46px`）：`caseBadge`（如 `矛盾法庭案件`）＋ `caseTitle` ＋ 選配 `renderCaseVisual`。
  - **第一步｜4 張情境線索卡 A、B、C、D**（`grid-cols-2 gap-2.5`，每張 `touch-target min-h-[78px]`）：
    - 點選勾出「互相打架」的 2 張卡（高亮邊框＋`嫌疑卡` 膠囊，零紅叉）。
    - 若已選 2 張再點第 3 張，採 **FIFO 滑動替換**（保留最近點選的 2 張），再點已選卡可取消，平板觸控順手不卡關。
  - **第二步｜3 句白話理由（三選一）**（`flex flex-col gap-1.5`，每張 `touch-target min-h-[52px]`）：
    - 以 `1 / 2 / 3` 編號避免與線索卡 `A / B / C / D` 混淆。
    - 內容透過 `ThinkingRichText` 支援標準直式 `<Fraction size="sm" />`。
  - **底部控制列**：左鈕 `重選線索與理由`；右鈕 `宣判矛盾真相`。
- **5 種答錯溫和診斷回饋（零紅叉、不洩漏正解）**：
  1. 選不足 2 張線索 ➔ 提醒選出互相打架的「2 張」線索卡。
  2. 未選理由 ➔ 提醒在下方 3 句中選出「為什麼不能同時成立」。
  3. 2 張線索**0 張命中** ➔ 「這兩張線索可以同時成立、沒有打架喔！試著兩兩交叉比對看看！」
  4. 2 張線索**剛好命中 1 張** ➔ 「你已經抓到其中 1 張有問題的線索囉！另一張其實能和平共處，再檢查誰跟它真正打架！」（不爆雷哪一張是對的）。
  5. **2 張全中但理由選錯** ➔ 「好眼力！就是這兩張在打架！不過下面的理由再細讀一次，哪一句才真正說出它們不能同時存在的原因？」

### 4.3 `1024×768` 像素高度預算表（可用高 `512px`）

| 元件 | 區塊明細 | 預估高度（`1024×768`） | 餘裕 |
| --- | --- | --- | --- |
| `QuestionAskerGame`（左欄） | 標題列 `34px` ＋ 2 排候選卡 `2 × 198px` ＋ 間距 `10px` ＋ 內距 `16px` | **約 `456px`** | `+56px` |
| `QuestionAskerGame`（右欄） | 額度燈號 `42px` ＋ 5 張題卡 `5 × 60px` ＋ 間距 `32px` ＋ 狀態條 `36px` ＋ 內距 `20px` | **約 `430–465px`** | `+47px` |
| `ContradictionCourtGame` | 案件橫幅 `46px` ＋ 步驟 1 標籤 `22px` ＋ `2×2` 線索卡 `176px` ＋ 步驟 2 標籤 `22px` ＋ 3 句理由 `174px` ＋ 間距 `36px` | **約 `476px`** | `+36px` |

---

## 5. 數學第 6～10 單元專屬出題器設計（每單元 3 問池＋4 種動態矛盾模板）

### 5.1 第 6 單元《三角形》（`unit06ThinkingGenerators.ts` ── 零 180° 內角和）

- **3 問猜真相（6 面三角形護盾 SVG）**：
  - 複用 `MiniShieldPreview`（`size={68}`，隨機 `rotationDeg`，零 Tooltip），搭配原始邊長與與 `90°` 關係（絕不印出分類名稱如「等腰鈍角」）。
  - 邊長來源皆符合三角不等式，並以整數化屬性做零誤差判定（如等腰直角沿用既有 `[7, 7, 9.9]` 顯示 `約 9.9` 與 `含 90° 直角`，其餘皆為純整數三邊動態縮放組合如 `5・5・5`、`8・8・8`、`6・6・4`、`9・9・6`、`5・5・8`、`6・6・10`、`3・4・5`、`6・8・10`、`5・6・7`、`7・8・9`、`4・6・8`、`5・7・10`）。
  - 問題卡池（動態挑選 5 張）：「至少有兩條邊一樣長嗎？」「三條邊長全部一樣嗎？」「三條邊長通通不一樣嗎？」「裡面有一個剛好 90° 的直角嗎？」「最大的角大於 90°（鈍角）嗎？」「三個角全部都小於 90° 嗎？」「最長邊大於或等於 `{K}` 公分嗎？」「最短邊小於或等於 `{M}` 公分嗎？」。
- **矛盾法庭（4 種動態模板）**：
  1. `u6_obtuse_vs_all_acute`：鈍角三角形 vs 三個角全部小於 `90°`（動態等腰邊長與旋轉角度中性線索）。
  2. `u6_equilateral_vs_unequal`：正三角形（三邊皆 `{k}` 公分）vs 最長邊比最短邊多 `{d}` 公分（或含 `90°` 直角）。
  3. `u6_triangle_inequality`：三根能量棒成功圍成閉合三角形 vs 長度為 `{a}、{b}、{c}` 公分（動態滿足 `a + b <= c`）。
  4. `u6_congruent_diff_edge`：甲乙護盾全等可完全疊合 vs 甲最長邊 `{L1}` 公分、乙最長邊 `{L2}` 公分（`L1 !== L2`）。

### 5.2 第 7 單元《小數》（`unit07ThinkingGenerators.ts` ── 純 `centis` 整數零浮點）

- **3 問猜真相（6 張 F1 二位小數計時晶片卡）**：
  - 隨機產生 6 個不重複二位小數（`centis` 範圍 `30～399`，刻意混搭十分位為 0 如 `1.08`、百分位為 0 如 `2.40` 與一般二位小數），以 `formatCentis(..., { fixedTwo: true })` 顯示。
  - 問題卡池（動態挑選 5 張）：「比 `{T}` 秒快（秒數更少）嗎？」「個位數字大於或等於 `2` 嗎？」「十分位數字是 `0` 嗎？」「十分位數字大於或等於 `5` 嗎？」「百分位數字是 `0`（末尾為 `0`）嗎？」「百分位數字大於或等於 `5` 嗎？」「百分位數字比十分位數字大嗎？」「百分位數字是雙數（0、2、4、6、8）嗎？」。
- **矛盾法庭（4 種動態模板）**：
  1. `u7_faster_but_larger_sec`：比基準 `{base}` 秒還要快 vs 實際跑出 `{slower}` 秒（`slower > base`，如比 `1.2` 秒快 vs 跑 `1.25` 秒）。
  2. `u7_meter_cm_missing_zero`：尾翼長 `{m}` 公尺 `{cm}` 公分（`1 <= cm <= 9`）vs 紀錄單寫成 `{m}.{cm}` 公尺（漏掉十分位佔位 `0`）。
  3. `u7_more_digits_bigger_myth`：零件 A 重 `{w}.{t}` 公斤、比零件 B 輕 vs 零件 B 重 `{w}.{t-1}{h}` 公斤（`h >= 5`，如 `1.2` vs `1.18`）。
  4. `u7_trailing_zero_value`：甲晶片讀數 `{w}.{t}`、乙晶片 `{w}.{t}0` vs 乙晶片數值比甲晶片大。

### 5.3 第 8 單元《整數四則計算》（`unit08ThinkingGenerators.ts` ── 兩步驟無負數、除法必整除）

- **3 問猜真相（6 張棒球戰術兩步驟併式卡）**：
  - 全數複用 `evaluateTwoStep()`（`src/utils/operationsMath.ts`）驗證無負數與整除；符號採標準 `＋ － × ÷`（零 `*` `/`）；**卡片只顯示併式本體，絕不偷印結果！**
  - 問題卡池（動態挑選 5 張）：「算式裡面有括號 `( )` 嗎？」「第一步要先算『右邊』嗎？」「第一步要先算乘法或除法嗎？」「算式裡面有減法 `－` 嗎？」「算式裡面有乘法 `×` 或除法 `÷` 嗎？」「算式有括號，而且拿掉後答案會改變嗎？」「最後算出的答案大於 `{M}` 嗎？」「最後算出的答案是雙數（偶數）嗎？」。
- **矛盾法庭（4 種動態模板）**：
  1. `u8_sub_mul_order`：算式 `{A} － {B} × {C}`（無括號）vs 第一步先算 `{A} － {B}` 再乘 `{C}`（確保 `A > B × C` 且兩算法結果不同）。
  2. `u8_same_level_right_first`：算式 `{A} － {B} ＋ {C}`（無括號）vs 先算 `{B} ＋ {C}` 再用 `{A}` 去減（確保結果不同且無負數）。
  3. `u8_combo_missing_parens`：買 `{k}` 組套餐（每組 `{p1}` 元飯糰＋`{p2}` 元飲料）列式 `({p1} ＋ {p2}) × {k}` vs 店員宣稱改算 `{p1} ＋ {p2} × {k}` 總價一樣。
  4. `u8_add_div_wrong_total`：算式 `{A} ＋ {B} ÷ {C}`（無括號，且 `B` 與 `A+B` 皆被 `C` 整除）vs 宣稱答案等於誤先加再除的 `{wrongVal}`。

### 5.4 第 9 單元《分數》（`unit09ThinkingGenerators.ts` ── 同分母直式分數、不強制約分）

- **3 問猜真相（6 張同分母 F1 油箱分數卡）**：
  - 每輪統一選定 1 個分母 `d ∈ {3, 4, 5, 6, 8}`，嚴守同分母不約分；混合真分數、等於 1 假分數、大於 1 假分數、帶分數、整數桶，**全部以 `<Fraction size="md" />` 標準直式渲染**（附極簡無字小油格條或純編號徽章，不代算總格數）。
  - 問題卡池（動態挑選 5 張，內嵌直式 `<Fraction size="sm" />`）：「油量不到 1 整桶（真分數）嗎？」「油量比 1 整桶多嗎？」「油量至少有 2 整桶嗎？」「油量剛好是整數桶（沒有多出散格）嗎？」「現在是用『假分數』記法寫出來的嗎？」「現在是用『帶分數』記法寫出來的嗎？」「油量比 `{動態同分母直式分數門檻}` 桶多嗎？」。
- **矛盾法庭（4 種動態模板，線索與理由全採 `ThinkingRichText` 嵌入直式分數）**：
  1. `u9_proper_vs_mixed_over_one`：油箱油量是真分數（不到 1 整桶）vs 油箱裝了 $1\frac{r}{d}$ 桶（滿 1 桶又多 `r` 格）。
  2. `u9_improper_mixed_swap`：共有 $\frac{d+r}{d}$ 桶（`r >= 2`）vs 封箱打包後變成 $r\frac{1}{d}$ 桶（商與餘數顛倒）。
  3. `u9_borrow_as_ten`：1 整桶平分成 `{d}` 格（`d ∈ {4, 5, 6, 8}`）vs 打開 1 整桶借位後，散格區突然多出 `10` 格。
  4. `u9_multiply_denominator`：每圈耗油 $\frac{n}{d}$ 桶且油桶規格（分母 `{d}`）不變 vs 跑 `{k}` 圈（`k ∈ {2, 3}`）共耗油 $\frac{n \cdot k}{d \cdot k}$ 桶。

### 5.5 第 10 單元《統計圖》（`unit10ThinkingGenerators.ts` ── 零 Tooltip 迷你長條圖）

- **3 問猜真相（6 張球隊統計特徵卡）**：
  - 每張卡顯示球隊名（如紅鷹、藍鯨、金獅、綠象、橘虎、紫豹）、`主場／客場` 標記、自繪迷你 3 柱比例長條 SVG（嚴格零 `<title>`、零 Tooltip），與 3 場安打數 `[g1, g2, g3]`（5 的倍數，範圍 `10～45`，**絕不代算三場總和或差距**）。
  - 問題卡池（動態挑選 5 張）：「第 1 場到第 3 場是一路越來越多嗎？」「安打最多的那一場是第 3 場嗎？」「最高和最低那兩場相差大於 `{D}` 支嗎？」「有出現『半格』尾數 5（不是 10 的倍數）的場次嗎？」「單場最高達到 `{H}` 支以上嗎？」「三場總安打超過 `{S}` 支嗎？」「這張情報卡是『主場』紀錄嗎？」。
- **矛盾法庭（4 種動態模板）**：
  1. `u10_grid_unit_as_one`：縱軸 1 格代表 `{step}` 支安打（`step ∈ {2, 5, 10}`，從 0 開始）vs 柱高剛好 `{bars}` 格卻說只打了 `{bars}` 支。
  2. `u10_omission_double_height`：縱軸底部含波浪省略符號直接跳到 `{omit}` 開始 vs 甲柱看起來是乙柱 2 倍高，便宣稱甲 `{v1}` 是乙 `{v2}` 的 2 倍（構造 `v1 !== 2 × v2`）。
  3. `u10_half_grid_snapped`：縱軸 1 格代表 `10` 分，球員實得 `{v}` 分（尾數 `5`）vs 柱子頂端剛好對齊 `{v + 5}` 的整格刻度線。
  4. `u10_line_highest_vs_steepest`：四局球速依序 `[s1, s2, s3, s4]` vs 因為第 `{maxIdx}` 局最高，就宣稱前 1 局到第 `{maxIdx}` 局的變化一定最大（構造較早局段有更大落差）。

---

## 6. 數學 5 單元第 5 關整合與 `ParentNotesDrawer` 陪聊句更新

### 6.1 `Stage5*.tsx` 升級重點

- **完整保留既有 3 題型**：既有 `myth_detective` / `clue_elimination` / `pegboard_director`（U6）、`rookie_detective` / `reverse_timing` / `ballast_director`（U7）、`debug_detective` / `reverse_blank` / `budget_strategy`（U8）、`debug_detective` / `reverse_deduction` / `pit_strategy`（U9）、`announcer_detective` / `ink_blot_reverse` / `training_planner`（U10）之互動、診斷提示與 `data-testid` 100% 保留。
- **補齊 `rng` 注入**：`Stage5DirectorLogicLab.tsx`（U7）與 `Stage5GmLogicLab.tsx`（U10）補齊 `rng = Math.random`，與 U6／U8／U9 保持一致。
- **任務卡與「下一題」按鈕動態化**：
  - U6、U8、U9 維持「逐題短任務卡」，新增 `question_asker` 與 `contradiction_court` 的 2 句白話任務卡。
  - U7、U10 維持「開關總覽任務卡」，動態列出本輪抽出的 3 道任務名稱。
  - 所有「下一題」按鈕文案依 `tasks[stepIdx + 1].kind` 動態顯示，不再寫死舊順序。
- **穩定測試屬性**：每題主容器均標記 `data-question-signature` 與 `data-stage5-kind`；新元件標記清楚 `data-testid`（`qa-board`、`qa-cand-elim-{idx}`、`qa-cand-pick-{idx}`、`qa-prompt-{idx}`、`qa-remaining`、`cc-board`、`cc-clue-{code}`、`cc-reason-{idx}` 等），但**不向使用者視覺洩題**。
- **`data/stages.ts` 副標**：維持精簡（或微調避免折行），確保 5 大單元大廳在 `1024×768` 與 `1440×900` 均維持單屏零捲動。

### 6.2 `ParentNotesDrawer` 陪聊句更新（各單元 `data/misconceptions.tsx` 第 5 關）

`ParentNotesDrawer.tsx` 直接讀取 `activeUnit.misconceptions`，因此同步更新 U6～U10 第 5 關之 `parentPrompt` 與 `parentPromptPlain`（**保留既有測試斷言關鍵字**，如 U9 的 `逆向倒推`）：

- **第 6 單元**：保留披薩切片舉反例，補充：「玩『3 問猜真相』時，鼓勵孩子先問能把 6 面護盾切半的大範圍問題（如直角或等腰）來二分排除；玩『矛盾法庭』時，請他兩兩比對線索，說出哪兩句幾何條件不能同時成立。」
- **第 7 單元**：保留跑步秒數少比較快陪聊句，補充：「遇見『3 問猜真相』時，引導孩子用像『比 1.5 秒快嗎？』這種大範圍二分問題一次淘汰一半晶片；在『矛盾法庭』裡，陪他交叉比對快慢敘述與位值，揪出互相打架的兩條線索。」
- **第 8 單元**：保留倒推還原算式陪聊句，補充：「在『3 問猜真相』中，問問孩子先問『有括號嗎？』還是猜單一算式能排除更多張卡；在『矛盾法庭』裡，鼓勵他把算式與運算步驟兩兩交叉比對，說出為什麼不能同時成立。」
- **第 9 單元**：保留抓錯與衝刺耗油陪聊句（`misconception` 保留 `逆向倒推`），補充：「遇到『3 問猜真相』時，鼓勵孩子先問『比 1 整桶多嗎？』這類大範圍二分問題縮小範圍；在『矛盾法庭』裡，陪他交叉比對油箱線索，說出哪兩張卡互相矛盾。」
- **第 10 單元**：保留截斷縱軸陪聊句，補充：「玩『3 問猜真相』時，可以問孩子哪一個統計問題一次能刪掉最多支球隊（二分排除）；在『矛盾法庭』裡，陪他把刻度與柱高線索兩兩交叉比對，抓出互相打架的說法。」

---

## 7. 驗證、壓力測試與 Pull Request 計畫

1. **環境準備**：因目前 VM 尚未安裝 `node_modules`，核准後先執行 `npm ci` 並確認 Playwright Chromium 可用。
2. **新增 `tests/unit/thinkingGamesEngine.test.ts`（100 輪連續壓力測試）**：
   - 核心引擎函式單元測試（`canSolveAllInKQuestions`、`findTargetQuestionWitness`、`evaluateQuestionAskerGuess`、`evaluateContradictionCourt`、`verifyUniqueContradictionWitness`、`composeStage5DynamicRound`）。
   - **數學第 6、7、8、9、10 單元各連續 100 輪壓力測試**：
     - 3 問猜真相：6 張不重複候選、4–5 張問題卡、`canSolveAllInKQuestions === true`、存在 `<= 3` 問證人、`getMinQuestionsForTarget >= 2`、至少 2 題均衡二分（`2 <= yesCount <= 4`）、零浮點誤差／無負數／除法整除／同分母不約分／零斜線分數。
     - 矛盾法庭：4 張洗牌線索卡、**雙見證世界確認恰好唯一 1 對衝突**、3 句理由恰 1 正解、100 輪覆蓋全部 4 種動態模板、數字具多樣性、零斜線分數。
     - 動態 5 選 3 輪替池：100 輪相鄰輪次 `newKind` 嚴格切換（0 次連續同款）、5 種題型全數出現、第 3 題永遠為開放式策略總監壓軸。
3. **新增 `tests/unit/thinkingComponents.test.tsx`**：
   - `QuestionAskerGame`：發問後**零自動排除**、3 問用完停用未問卡、手動灰化無紅叉、0/1/2/3 問皆可鎖定真相、4 種答錯溫和診斷回饋、清除排除不重設額度、Unit 09 直式 `<Fraction />` 渲染。
   - `ContradictionCourtGame`：點選 2 張卡（第 3 張 FIFO 替換）、3 選 1 理由、5 種答錯回饋、零紅叉符號。
4. **全站單元測試與守門測試**：
   - 更新 5 份 `StagesFlow.test.tsx` 第 5 關測試（保留既有 3 題型完整驗證，並補齊新 2 題型與重玩輪替驗證）。
   - 確認 `npm test` 全數通過（既有 192 項基準＋新增測試全綠），包含 `compliance.test.tsx` 語音隔離／零自動播放／零斜線／零紅叉守門。
   - 確認 `npm run build`（`tsc -b && vite build`）零錯誤。
5. **Playwright 實機版面驗證與截圖目視檢查（`1024×768` & `1440×900`）**：
   - 擴充 `tests/e2e/viewportLayout.spec.ts`，涵蓋數學第 6～10 單元第 5 關之「3 問猜真相」與「矛盾法庭」實機操作（含三角形 SVG、二位小數、兩步驟併式、直式分數、球隊統計特徵卡＋迷你 SVG 長條圖），強制斷言單屏零垂直捲動、零水平溢出、所有可見按鈕 `>= 48×48px`、SVG 零 `<title>`／Tooltip，以及全站徽章總數維持 `0 ∕ 60`。
   - 逐張檢查截圖確認視覺對比、留白與字級美觀。
6. **建立 Pull Request**：
   - 建立分支 `feat/math-stage5-thinking-upgrade`，整理乾淨 commit，推送至遠端並以 `gh pr create` 建立 PR。

---

## 8. 審核確認點（若無異議將依預設值執行）

1. **前兩題順序**：預設採 **`[第 1 題：新思維機制（3 問／矛盾輪替）➔ 第 2 題：既有邏輯題（抓錯／逆向排除隨機）➔ 第 3 題：既有開放策略總監壓軸]`**，讓孩子進入第 5 關就能立刻體驗新玩法；或您偏好前兩題順序也隨機互換？
2. **離關重進輪替記憶**：預設同時用 `useRef`（重玩鈕）＋ 輕量 `sessionStorage`（不碰 `localStorage` 進度檔）記住上一輪新題型，讓「回大廳再進第 5 關」也優先切換不同款。
3. **矛盾法庭點選第 3 張線索卡手感**：預設採 **FIFO 滑動替換**（自動放掉最早選的那張，保留最新 2 張），讓 iPad 觸控不必先手動取消才能換卡。
