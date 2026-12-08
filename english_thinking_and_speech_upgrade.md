# 英語 Unit 3 & Unit 4 第 5 關思維升級 × 英文語音穩速優化實作計畫

> **計畫狀態**：已核准並完成實作與全套驗證（Vitest 39 檔共 214 項測試含英語 U3／U4 各 100 輪壓力測試、`tsc -b && vite build`、Playwright `1024×768` 與 `1440×900` 6 項實機版面與零巢狀按鈕檢查全數通過）  
> **目標分支**：`feat/english-thinking-and-speech-upgrade`（自最新 `origin/main` 切出；PR #17 `feat/math-stage5-thinking-upgrade` 已合併至 `main`）  
> **適用範圍**：`src/utils/englishSpeech.ts`、`src/components/SpeakButton.tsx`、英語共用語速切換元件 `src/units/english-shared/EnglishSpeechSpeedToggle.tsx`、`src/components/StageLayout.tsx`（純通用插槽）、`src/components/thinking/`（零 TTS 通用右側操作插槽）、康軒四上英語 Unit 3《Be Honest》（`english-4a-unit03`）與 Unit 4《Earthquake Drill》（`english-4a-unit04`）大廳與全 10 關頂部列及第 5 關邏輯挑戰室  
> **設計依據**：`design_principles.md`（全站中文零 TTS、CJK 拒讀防呆、英語僅手動點擊 `SpeakButton` 發音且零自動播放、台灣小四白話繁中、零斜線分數數字、零紅叉、`1024×768` 與 `1440×900` 單屏零捲動、觸控熱區 `>= 48×48px`、零巢狀按鈕、預設不給提示答錯才引導、絕不代算／不自動幫排除、SVG 零 Tooltip）  
> **進度相容性**：100% 保留既有 `localStorage` 學習進度結構（`g4_math_lab_progress_v1`，`schemaVersion: 1`），全站維持 **12 館／60 枚榮譽徽章**，不刪除任何既有題型。語速偏好採獨立 key `g4_math_lab_english_speech_speed_v1`。

---

## 1. 憲法守門與分科語音隔離策略

依據 `tests/unit/compliance.test.tsx`，全站僅允許以下路徑匯入 `englishSpeech` 或 `SpeakButton`：
- `src/utils/englishSpeech.ts`（唯一可存取 `speechSynthesis` / `SpeechSynthesisUtterance`）
- `src/components/SpeakButton.tsx`
- `src/units/english-*`

為**完全不放寬**既有語音隔離白名單，本計畫採用「通用插槽（Slot）」解耦架構：

| 層級 | 檔案 | 是否接觸 TTS | 解耦作法 |
| --- | --- | --- | --- |
| 語音核心 | `src/utils/englishSpeech.ts` | 是（唯一授權） | 鎖定單一 `en-US` 語音、`cancel()` + 50ms 緩衝、utterance 參考防 GC、雙檔語速與 `localStorage` 持久化、CJK 拒讀 |
| 英語小喇叭 | `src/components/SpeakButton.tsx` | 是（已授權） | 移除靜態 `rate = 0.88` 預設值，未指定 `rate` 時即時讀取目前語速設定（`1.0` / `0.78`）；全站現有 10 關共 20+ 處呼叫皆未覆寫 `rate`，將自動同步生效 |
| 英語語速鍵 | `src/units/english-shared/EnglishSpeechSpeedToggle.tsx` | 是（符合 `units/english-*`） | 專屬於英語科的 `🔊 標準 / 🐢 慢速` 切換元件，嚴禁在 `useEffect` 中呼叫 `speakEnglish`；並於 `compliance.test.tsx` 同步禁止非英語模組匯入 |
| 關卡骨架 | `src/components/StageLayout.tsx` | **否（零 TTS）** | 新增語意中立的可選 prop `headerActions?: React.ReactNode`，僅由英語 Unit 3 & Unit 4 各關卡傳入語速鍵；數／自／社完全不受影響 |
| 單元大廳 | `EnglishUnit03Hub.tsx`、`EnglishUnit04Hub.tsx` | 是（符合 `units/english-*`） | 於英語單元大廳頂部主題橫幅右側直接放入語速切換鍵，不更動 `HomePage.tsx`（確保首頁與數／自／社維持零 TTS 隔離） |
| 思維元件 | `src/components/thinking/QuestionAskerGame.tsx`、`ContradictionCourtGame.tsx` | **否（零 TTS）** | 新增可選非巢狀 render slot（`renderPromptAction`、`renderCandidateAction`、`renderClueAction`、`renderSolvedAction`），以 sibling `<div>` 排版，杜絕 `<button>` 內嵌 `<button>`；新增 `'cyan'` 主題色供 U4 對齊既有青藍配色 |

---

## 2. 任務一：英文語音穩速修復與「🔊 標準 / 🐢 慢速」切換鍵

### 2.1 忽快忽慢根因分析與底層修復（`src/utils/englishSpeech.ts`）

現行版本在瀏覽器端朗讀長句容易出現忽快忽慢或斷句異常，主因有三：
1. **每次呼叫重新 `getVoices().find(...)` 且無排序／鎖定**：`voiceschanged` 觸發前後語音清單不同，易由系統預設語音切換至遠端語音或 macOS 特殊音效語音（如 `Albert`、`Bad News`、`Eddy`），造成語速曲線與音色跳變。
2. **`cancel()` 後立即同步 `speak()` 且未保留 utterance 參考**：Chrome / Safari / iPadOS WebKit 佇列易發生前句殘留競態、首字吞音、節奏壓縮，或瀏覽器 GC 提早回收 `SpeechSynthesisUtterance` 導致句子截斷與 `onend` 遺失。
3. **舊預設語速 `0.88` 屬非原生倍率**：部分 OS 語音引擎在非 `1.0` 微調倍率下會產生不均勻的時間拉伸。

**具體修改設計**：

1. **雙檔穩定語速與持久化 API**
   ```ts
   export type EnglishSpeechSpeed = 'normal' | 'slow';
   export const ENGLISH_SPEECH_SPEED_STORAGE_KEY = 'g4_math_lab_english_speech_speed_v1';
   export const ENGLISH_SPEECH_RATES: Record<EnglishSpeechSpeed, number> = {
     normal: 1.0, // 預設：引擎原生最流暢不失真
     slow: 0.78,  // 清晰慢速：適合聽辨 Phonics 與長句
   };
   export const DEFAULT_ENGLISH_SPEED: EnglishSpeechSpeed = 'normal';
   export const DEFAULT_ENGLISH_RATE = ENGLISH_SPEECH_RATES.normal; // 1.0
   export const SPEECH_CANCEL_BUFFER_MS = 50;
   ```
   - 匯出 `getEnglishSpeechSpeed()`、`setEnglishSpeechSpeed(speed)`、`toggleEnglishSpeechSpeed()`、`getEnglishSpeechRate(speed?)`、`subscribeEnglishSpeechSpeed(listener)`（支援 `React.useSyncExternalStore`，無痕或禁用 `localStorage` 時靜默降級回記憶體狀態）。
   - 若外部顯式傳入 `opts.rate`，仍保留 `[0.6, 1.2]` 安全夾限；未傳時即時套用 `getEnglishSpeechRate()`。

2. **單一高品質 `en-US` 語音鎖定與 `voiceschanged` 監聽**
   - 匯出純函式 `selectPreferredEnglishVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | null`，將 `lang` 正規化（`_` 轉 `-`、小寫，兼容 Android / iOS `en_US`）：
     1. 優先排除 macOS 戲劇／音效語音（`Albert`, `Bad News`, `Bahh`, `Bells`, `Boing`, `Bubbles`, `Cellos`, `Eddy`, `Flo`, `Fred`, `Good News`, `Grandma`, `Grandpa`, `Jester`, `Junior`, `Kathy`, `Organ`, `Ralph`, `Reed`, `Rocko`, `Sandy`, `Shelley`, `Superstar`, `Trinoids`, `Whisper`, `Wobble`, `Zarvox`）。
     2. 依序評分匹配高品質自然 `en-US` 語音（優先 `localService === true` 本地語音）：
        - `Samantha`（macOS / iPadOS 高自然度）
        - `Ava` / `Allison` / `Zoe` / `Nicky` / `Alex` / `Aaron` / `Susan`
        - `Microsoft Aria` / `Microsoft Jenny` / `Microsoft Guy` / `Microsoft Zira` / `Microsoft David`
        - `Google US English`
     3. 次順位：`localService` 的其他 `en-US` ➔ 遠端 `en-US` ➔ `localService` 的 `en-*` ➔ 遠端 `en-*`。
   - **鎖定機制**：於模組內快取 `lockedVoice` 與 `lockedVoiceScore`，僅在首次需要時註冊單次 `voiceschanged` 監聽器（支援 `addEventListener` 與 `onvoiceschanged` 降級）。清單更新時，**僅在尚未鎖定或出現更高優先級語音時更新**；一旦鎖定最高分語音即全程穩定使用，絕不於句子中途跳換引擎。
   - 提供 `resetEnglishSpeechStateForTests()` 供單元測試重置模組快取與計時器。

3. **`cancel()` + 50ms 緩衝 + utterance 防 GC 參考 + 競態權杖**
   - 模組內維護：
     - `pendingSpeakTimer: number | null`
     - `pendingToken: number`（每次 `speakEnglish` / `stopEnglishSpeech` 遞增，連續連點時舊計時器與舊回呼自動失效）
     - `activeUtterance: SpeechSynthesisUtterance | null`（直到 `onend` / `onerror` / `stopEnglishSpeech` 才釋放，防止 GC 提早回收）
   - `speakEnglish(text, opts)` 執行流程：
     1. `trim()` 後若為空或 `containsChineseChars(cleaned)` ➔ 立即回傳 `false`（嚴格守門中文零 TTS）。
     2. 若 `!isEnglishSpeechSupported()` ➔ 呼叫 `opts.onEnd?.()` 並回傳 `false`。
     3. 清除前次 `pendingSpeakTimer`、遞增 `pendingToken`、釋放 `activeUtterance`、呼叫 `synth.cancel()`（若 `synth.paused` 為 `true` 則安全呼叫 `synth.resume()`）。
     4. 以 `window.setTimeout(..., SPEECH_CANCEL_BUFFER_MS)`（`50ms`）建立並保留 `utterance`（鎖定 `lang = 'en-US'`、`voice = getLockedEnglishVoice(synth)`、`rate`、`pitch = 1`），檢查 `token === pendingToken` 後執行 `synth.speak(utterance)`。
     5. 立即回傳 `true` 代表已接受播放要求。
   - `SpeakButton.tsx` 保護計時器依目前語速微調（`normal`: `4000ms`、`slow`: `5500ms`），避免慢速唸長句時提早結束發音中視覺狀態；同時完全不設 `title` 屬性。

### 2.2 英語專屬「🔊 標準 / 🐢 慢速」切換元件（`EnglishSpeechSpeedToggle.tsx`）

- 路徑：`src/units/english-shared/EnglishSpeechSpeedToggle.tsx`
- 同步透過 `useSyncExternalStore(subscribeEnglishSpeechSpeed, getEnglishSpeechSpeed)` 響應語速變更，點擊切換時立即寫入 `localStorage`（**不主動發音**，避免突兀出聲；僅於孩子手動點 `SpeakButton` 時套用新語速）。
- 兩種精簡外觀（皆嚴格 `min-w-[48px] min-h-[48px]`、無 `title` Tooltip、`whitespace-nowrap`）：
  1. **`variant="segmented"`（用於 Unit 3 & Unit 4 大廳頂部深色橫幅右側）**：
     - 雙按鈕膠囊 `🔊 標準` | `🐢 慢速`（`role="group"`、`aria-label="英文語音速度切換"`），目前啟用項高亮（`aria-pressed="true"`），橫幅高度維持不變。
  2. **`variant="compact"`（用於 Unit 3 & Unit 4 全 10 關 `StageLayout` 頂部列 `headerActions`）**：
     - 單鍵精簡切換鈕（顯示 `🔊 標準` 或 `🐢 慢速`，寬度約 `104px`、`min-h-[48px]`），在 `1024×768` 解析度下與最長關卡標題（`英語偵探總監邏輯挑戰室` 11 字）、「任務 X ∕ 3」、「重看任務卡」、「家長小筆記」並排仍有約 `90px+` 餘裕，**零標題截斷、零水平溢出**。
- `data-testid`：`english-speech-speed-toggle`（`data-speed="normal" | "slow"`）；segmented 模式內兩鍵為 `english-speech-speed-normal`、`english-speech-speed-slow`。
- 掛載範圍：
  - `EnglishUnit03Hub.tsx`、`EnglishUnit04Hub.tsx`（頂部橫幅右側）
  - Unit 3 Stages 1–5（`Stage1MagicEWorkshop`、`Stage2LostFoundSorter`、`Stage3DistanceRadar`、`Stage4HonestDialogue`、`Stage5DetectiveLogicLab`）
  - Unit 4 Stages 1–5（`Stage1MagicOWorkshop`、`Stage2ClassroomPrepositions`、`Stage3WhereTreasureRadar`、`Stage4EarthquakeCommander`、`Stage5SafetyLogicLab`）

---

## 3. 任務二：共用思維元件擴充（零 TTS、零巢狀按鈕）

微調 `src/components/thinking/` 使其原生支援英語科的 sibling 操作鈕，**既有數學 5 單元不傳新 prop 時 DOM 與視覺 100% 不變**：

1. **`thinkingGamesEngine.ts`**：
   - `ThinkingAccentTheme` 新增 `'cyan'`（供英語 Unit 4 防災青藍主題使用；Unit 3 直接複用既有 `'indigo'`）。
2. **`QuestionAskerGame.tsx`**：
   - 新增可選 prop：
     - `renderPromptAction?: (prompt: QuestionAskerPrompt, idx: number, state: { asked: boolean; answer?: boolean }) => React.ReactNode`
       - 當回傳非空節點時，每列問題卡改為 `<div className="flex items-center gap-1.5"><button className="flex-1 min-w-0 ...">...</button>{action}</div>`，確保 `SpeakButton` 為 `<button>` 的 **sibling**，嚴格零巢狀！
     - `renderCandidateAction?: (candidate: QuestionAskerCandidate<TPayload>, state: CandidateRenderState, idx: number) => React.ReactNode`
       - 當回傳非空節點時，候選卡底部列為 `<div className="flex items-center gap-1.5"><button className="flex-1 min-w-0 ...">選為真相</button>{action}</div>`（`1024px` 下單張卡內寬約 `167px`，`48px` 小喇叭 + `6px` 間距 + `113px` 選為真相鈕，皆 `>= 48×48px`）。
   - 支援 `'cyan'` 配色表。
3. **`ContradictionCourtGame.tsx`**：
   - 新增可選 prop：
     - `renderClueAction?: (clue: ContradictionClue, idx: number) => React.ReactNode`
       - 當某張線索卡回傳非空節點時，該格改為 `<div className="flex items-stretch gap-1.5"><button className="flex-1 min-w-0 ...">...</button><div className="flex items-center shrink-0">{action}</div></div>`，確保 `SpeakButton` 為 sibling 且 `>= 48×48px`。
     - `renderSolvedAction?: () => React.ReactNode`
       - 過關後顯示於第二步標題右側，供英語矛盾法庭在破案後提供「聽正確英文句」小喇叭。
   - 支援 `'cyan'` 配色表。

---

## 4. 任務三：英語 Unit 3 & Unit 4 專屬思維出題器

嚴格鎖定 `englishUnit03Engine.ts` 與 `englishUnit04Engine.ts` 課綱白名單（絕不超綱、絕不考複數 `Where are` / `these / those`）。

### 4.1 Unit 3《Be Honest》── `src/units/english-4a-unit03/utils/englishUnit03ThinkingGenerators.ts`

1. **元件 A【3 問猜真相】**（支援兩種隨機子主題，皆經 `selectSolvableQuestionSet` 強制 `requireMinimax: true`、`maxQuestions: 3` 選出 5 張問題卡，保證任意目標皆可於 3 問內唯一鎖定）：
   - **子主題 1：失物招領偵探池（預設約 70% 機率）**
     - 6 張相異失物候選卡：`文具 (book/eraser/marker/pen/pencil/ruler)` × `顏色 (red/blue/green/yellow)` × `近遠距離 (near: this / far: that)`。
     - 卡面視覺：複用零 Tooltip `StationerySvg`＋近遠距離小標籤（`近・this`／`遠・that`）＋英文短語（如 `a red pen`、`an eraser`）；底部 sibling `SpeakButton` 可朗讀純英文詞組（如 `a red pen`、`a blue eraser`）。
     - 英文問句題庫（每張卡含 `text` 與純英文 `speakTextEn` 供 sibling `SpeakButton` 朗讀，**嚴禁把中文括號送入 `SpeakButton`**）：
       - `Is it red?` / `Is it blue?` / `Is it green?` / `Is it yellow?`
       - `Is it red or yellow?` / `Is it blue or green?`
       - `Is it near you (this)?`（朗讀 `Is it near you?`）
       - `Is it far away (that)?`（朗讀 `Is it far away?`）
       - `Does it use "an"?`（朗讀 `Does it use an?`）
       - `Is it for writing?`（`marker / pen / pencil`）
       - `Is it a long tool?`（`marker / pen / pencil / ruler`）
       - `Is it a book or an eraser?`
   - **子主題 2：Phonics `i / i_e` 魔法字卡池（約 30% 機率）**
     - 6 張相異白名單字卡（3 個 `SHORT_I_WORDS` ＋ 3 個 `LONG_IE_WORDS`），卡面顯示大字體單字與中文小字提示，底部 sibling `SpeakButton` 可手動聽短母音 `i` 與長母音 `i_e` 發音。
     - 英文問句題庫（純英文 `speakTextEn`）：
       - `Does it have a magic e?`（`i_e` 長母音）
       - `Does it have a short i sound?`（短母音 `i`）
       - `Does it have 4 letters?`
       - 字母特徵二分問句（如 `Does it have the letter "t"?`、`Does it have the letter "n"?`、`Does it start with "p" or "b"?`、`Does it end with "t" or "n"?`、`Is it a number word?` 等），確保 5 題組合必通過 minimax `<= 3` 問驗證。

2. **元件 B【矛盾法庭】**（4 種動態隨機模板，皆通過 `verifyUniqueContradictionWitness` 雙見證世界唯一衝突證明，4 張線索卡與 3 句白話理由皆隨機洗牌）：

| 模板 ID | 動態隨機變數 | 互相打架的 2 張線索卡 | 中立線索卡（2 張） | `SpeakButton` 朗讀策略 |
| --- | --- | --- | --- | --- |
| `eng3_cc_far_this` | `item`（5 種）、`colorId`、`studentName` | 現場站在門口手指「遠方講桌」 vs 問句 `"Is this your {item}?"` | 顏色＋單數確認；`{article} {item}` 招領登記 | 問句與 `{article} {item}` 可點播；過關後可聽正解 `"Is that your {item}?"` |
| `eng3_cc_yes_its` | `item`、`colorId`、`distance`、`ownerName` | 確認東西是失主的（肯定簡答，句尾 `it is` 不可縮寫） vs 紙條寫 `"Yes, it's."` | 偵探問句 `"Is this/that your {item}?"`；否定簡答示範 `"No, it's not."` | 問句與 `"No, it's not."` 可點播；**錯句 `"Yes, it's."` 破案前不點播**，破案後提供 `"Yes, it is."` 小喇叭 |
| `eng3_cc_a_eraser` | `colorId`、`otherItem` | 失物是 `eraser`（母音開頭須配 `an`） vs 黑板寫 `"It's a eraser."` | 隔壁格 `a {otherItem}`；單數 1 個確認 | `eraser` 與 `a {otherItem}` 可點播；**錯句 `"It's a eraser."` 破案前不點播**，破案後提供 `"It's an eraser."` 小喇叭 |
| `eng3_cc_phonics_ie` | `longWord`（`kite/bike/pine/five/line/nine`）、`shortWord`（`pig/six/pin/kit/big`） | 單字 `"{longWord}"` 字尾有魔法 `e`（長母音 `i_e`） vs 被歸類進「短母音 `i`」籃子 | 短母音示範卡 `"{shortWord}"`；靜音 `e` 備忘錄 | `"{longWord}"` 與 `"{shortWord}"` 皆可直接點小喇叭聽辨長短音 |

### 4.2 Unit 4《Earthquake Drill》── `src/units/english-4a-unit04/utils/englishUnit04ThinkingGenerators.ts`

1. **元件 A【3 問猜真相】：教室藏寶偵探池**
   - 6 張候選卡：使用全部 6 個符合物理直覺的教室格位（`in_box`, `on_box`, `on_chair`, `under_chair`, `on_desk`, `under_desk`）隨機洗牌，分別搭配隨機抽樣之文具（`book/eraser/marker/pen/pencil/ruler`）與顏色（`red/blue/green/yellow`）。
   - 卡面視覺：複用零 Tooltip `SpatialCloseupSvg`（精簡尺寸 `w-[104px] h-[60px] xl:w-[120px] xl:h-[70px]`）＋英文文具名與方位短語（如 `book`、`in the box`）；底部 sibling `SpeakButton` 朗讀純英文短語（如 `The book is in the box.`）。
   - 英文問句題庫（經 `selectSolvableQuestionSet` 強制 `requireMinimax: true`、`maxQuestions: 3` 選出 5 題，每題附純英文 `speakTextEn`）：
     - `Is it under something?`（`under`）
     - `Is it on something?`（`on`）
     - `Is it in the box?`（`in_box`）
     - `Is it on the desk or chair?`（`on_desk | on_chair`）
     - `Is it under the desk or chair?`（`under_desk | under_chair`）
     - `Is it in or on the box?`（`box`）
     - `Is it on or under the desk?`（`desk`）
     - `Is it on or under the chair?`（`chair`）
     - `Is it a writing tool?`（`marker / pen / pencil`）
     - `Is it red or yellow?` / `Is it blue or green?`

2. **元件 B【矛盾法庭】**（4 種動態隨機模板，皆通過 `verifyUniqueContradictionWitness` 雙見證唯一衝突證明）：

| 模板 ID | 動態隨機變數 | 互相打架的 2 張線索卡 | 中立線索卡（2 張） | `SpeakButton` 朗讀策略 |
| --- | --- | --- | --- | --- |
| `eng4_cc_under_desk` | `item`、`colorId`、`otherItem` | 巡檢畫面：`{colorZh}{itemZh}` 在「課桌底下（`under`）」 vs 隊員回報 `"It's on the desk."` | 隊長問句 `"Where's the {item}?"`；另一樣物品 `"It's on the chair."` | 3 句有效英文皆可點播；過關後可聽正解 `"It's under the desk."` |
| `eng4_cc_in_box` | `item`、`colorId` | 清點畫面：`{colorZh}{itemZh}` 裝在「置物箱裡面（`in`）」 vs 隊員回報 `"It's under the box."` | 尋寶問句 `"Where's the {item}?"`；置物箱平穩放地面備註 | 2 句有效英文皆可點播；過關後可聽正解 `"It's in the box."` |
| `eng4_cc_phonics_oe` | `longWord`（`note/hope/home/nose/rose/bone`）、`shortWord`（`box/hot/dog/not/hop`） | 單字 `"{longWord}"` 字尾有魔法 `e`（長母音 `o_e`） vs 被歸類進「短母音 `o`」籃子 | 短母音示範卡 `"{shortWord}"`；靜音 `e` 備忘錄 | `"{longWord}"` 與 `"{shortWord}"` 皆可點小喇叭聽辨長短音 |
| `eng4_cc_window` | `reporterName`、`supplyItem` | 防災守則：警報響時應躲在堅固課桌下（`under the desk`）、遠離玻璃窗 vs 錯誤指令「站到玻璃窗邊看外面」 | 保命口訣 `"Drop! Cover! Hold on!"`；走道暢通備註 | `"under the desk"` 與 `"Drop! Cover! Hold on!"` 皆可點播 |

> 註：每份新題型物件皆附帶 `speakMap`（以 `promptId` / `clueId` 對應純英文朗讀字串）與 `solvedSpeakTextEn`（過關後正確示範句），不污染跨科共用 `QuestionAskerQuestion` / `ContradictionCourtQuestion` 核心型別。

---

## 5. 任務四：英語 Unit 3 & Unit 4 第 5 關「動態 5 選 3」輪替池與家長陪聊句

1. **既有出題函式 100% 不更動**：
   - `generateEng3Stage5Round`（`englishUnit03Generator.ts`）與 `generateEng4Stage5Round`（`englishUnit04Generator.ts`）保持原樣，確保既有 100 輪經典測試零破壞。
   - 新增 `generateEng3Stage5DynamicRound(rng, options?: Stage5PoolOptions)` 與 `generateEng4Stage5DynamicRound(rng, options?: Stage5PoolOptions)`，直接複用 `composeStage5DynamicRound`：
     - **第 1 題（`phaseIdx = 0`）**：新思維題（`question_asker` ↔ `contradiction_court`，相鄰輪次優先切換）
     - **第 2 題（`phaseIdx = 1`）**：既有經典邏輯題（`myth` 抓錯法庭 或 `elimination` 線索排除 隨機抽 1 題）
     - **第 3 題（`phaseIdx = 2` 壓軸）**：100% 保留既有開放式任務總監（U3 `return_mission` 誠實歸還組問句；U4 `deployment` 多條件多解防災物資部署）
2. **相鄰輪次輪換記憶**：
   - 元件內以 `useRef` 記憶「再挑戰一輪新題目」的上一輪 `newKind`，並在未傳入外部 `rng` prop 時讀寫既有 `sessionStorage` 鍵 `g4_math_lab_stage5_last_new_v1`（`readLastNewThinkingKind` / `writeLastNewThinkingKind`），**完全不觸碰 `localStorage` 進度檔**，亦確保傳入 seeded `rng` 的單元測試完全決定性。
3. **單屏高度保護（特別針對 Unit 4 `Stage5SafetyLogicLab.tsx`）**：
   - 現行 `Stage5SafetyLogicLab.tsx` 在 `<main>` 頂部多佔了一列 3 階段小膠囊（約 `34px`）；升級後將動態 3 階段膠囊移至 `bottomControls`（與 U3 `Stage5DetectiveLogicLab.tsx` 統一），釋放垂直空間確保 `QuestionAskerGame`（含 `SpatialCloseupSvg`）與 `ContradictionCourtGame` 在 `1024×768` 與 `1440×900` 皆充裕零捲動。
   - 複用 `useThinkingGameState`、`buildQuestionAskerFeedback`、`buildContradictionCourtFeedback`，切題與重玩時皆呼叫 `stopEnglishSpeech()`。
   - 任務卡（`MissionCard`）、底部按鈕文字與 `stages.ts` 關卡 5 副標同步反映本輪動態抽出的 3 項任務。
4. **`ParentNotesDrawer` 陪聊句更新**：
   - `src/units/english-4a-unit03/data/misconceptions.tsx`（`stage-5`）：補充鼓勵孩子用英文大範圍問題「**二分排除**」（例如先問顏色或近遠 `this / that`），以及在矛盾法庭「**交叉比對**」距離、冠詞 `a / an`、肯定簡答不可縮寫與 `i / i_e` 規則（保留既有 `not` 與誠實歸還引導）。
   - `src/units/english-4a-unit04/data/misconceptions.tsx`（`stage-5`）：補充鼓勵孩子用 `in / on / under` 或家具大範圍英文問句「**二分排除**」，以及在矛盾法庭「**交叉比對**」方位圖、`o / o_e` 規則與地震遠離窗邊原則（保留既有 `Don't` 部署提醒）。

---

## 6. 驗收與測試計畫

| 測試檔案 | 驗證重點 |
| --- | --- |
| `tests/unit/englishSpeech.test.tsx`（擴充） | ① `selectPreferredEnglishVoice` 優先本地自然 `en-US` 並排除 macOS 音效語音；② `voiceschanged` 鎖定單一語音不中途跳換；③ `cancel()` + `50ms` 緩衝（fake timers）與連點競態取消、`stopEnglishSpeech()` 清除待播計時器；④ `normal (1.0)` / `slow (0.78)` 雙檔切換與 `localStorage`（`g4_math_lab_english_speech_speed_v1`）持久化；⑤ `EnglishSpeechSpeedToggle` 互動與零自動播放；⑥ CJK 拒讀與無引擎優雅降級 |
| `tests/unit/englishThinkingGenerators.test.ts`（新增） | **Unit 3 & Unit 4 各 100 輪連續壓力測試**：`validateQuestionAskerQuestion`（minimax `<= 3` 問必可唯一鎖定目標、6 張相異、4–5 張問題卡）、`validateContradictionCourtQuestion`（雙見證世界唯一衝突對、4 模板均能涵蓋）、所有 `speakTextEn` **嚴格不含任何 CJK 字元**、動態 5 選 3 相鄰輪次輪換與經典題保留 |
| `tests/unit/thinkingComponents.test.tsx`（擴充） | 驗證 `renderPromptAction`、`renderCandidateAction`、`renderClueAction`、`renderSolvedAction` 渲染結果**零巢狀按鈕**（`button button` 為 0）且不干擾既有排除／發問／選卡行為 |
| `tests/unit/compliance.test.tsx`（擴充） | 新增守門：非英語模組亦嚴禁匯入 `EnglishSpeechSpeedToggle`；維持全站零斜線數字、零紅叉、零中文 TTS、零 `useEffect` 自動播放 |
| `tests/unit/englishUnit03StagesFlow.test.tsx` & `englishUnit04StagesFlow.test.tsx`（更新） | 更新關卡 5 整合流程以驗證動態 5 選 3（含 `playNewThinkingStep`）、手動點擊 `SpeakButton` 才觸發發音（未點則嚴格 0 次）、零巢狀按鈕、重玩相鄰輪次切換不同新題型與徽章解鎖 |
| `tests/unit/progressAndParentNotes.test.tsx`（擴充） | 驗證英語 Unit 3 & Unit 4 `stage-5` 家長小筆記皆包含「二分排除」與「交叉比對」關鍵引導 |
| `tests/e2e/viewportLayout.spec.ts`（更新＋擴充） | ① 更新既有關卡 5 回歸流程適配動態 5 選 3；② 新增英語專項測試於 `1024×768` 與 `1440×900` 驗證：U3／U4 大廳與關卡頂部列語速鍵（`>= 48×48px`、零溢出、切換並重整後 `localStorage` 持久化、數／自／社頁面不存在）、U3／U4 第 5 關連續進入兩次自動切換 `question_asker ↔ contradiction_court`、發問後零自動排除、**零巢狀按鈕**（`button button` === 0）、單屏零捲動、熱區 `>= 48×48px`、零 SVG Tooltip，並產出截圖供人工視覺複檢 |

最後執行 `npm test && npm run build && npm run test:layout`，人工檢視截圖微調後提交並建立 Pull Request。

---

## 7. 預設設計決策（審核確認點）

以下 3 項已採最符合 `design_principles.md` 與既有慣例的預設值，若無異議核准後即依此執行：

1. **矛盾法庭「故意錯誤文法句」之發音策略（建議）**：`Yes, it's.` 與 `It's a eraser.` 在破案前**不掛載** `SpeakButton`（避免唸出錯誤文法誤導孩子語感，與現行 Unit 3 關卡 5 抓錯法庭一致），破案後立即提供**正確句**（`Yes, it is.` / `It's an eraser.`）的小喇叭；其餘所有文法正確的英文句（含 `Is this your pen?`、`It's on the desk.` 與 Phonics 單字 `kite` / `note` 等）皆於題面上提供 sibling `SpeakButton`。
2. **語速鍵外觀配置（建議）**：Unit 3 & Unit 4 大廳頂部橫幅採雙按鈕膠囊（`🔊 標準` | `🐢 慢速`）；10 個英語關卡頂部列（`StageLayout`）採單鍵精簡切換（`🔊 標準` ↔ `🐢 慢速`），確保 `1024×768` 橫向平板上 11 字關卡標題完整顯示不截斷、零水平溢出。
3. **第 5 關單輪題序與輪換（建議）**：沿用數學第 5 關已驗證之 `[1. 新思維題（3 問猜真相 ↔ 矛盾法庭相鄰輪換）, 2. 既有邏輯題（抓錯／排除隨機抽）, 3. 既有任務總監壓軸]`；相鄰輪次以 `useRef` ＋ `sessionStorage`（`g4_math_lab_stage5_last_new_v1`）記憶。
