# 方案 B 最後一塊實作計畫 ── 跨科共用 `CausalDominoGame` × 自然＆社會第 5 關「動態 5 選 3」輪替池升級

> **計畫狀態**：已完成實作與驗證（Vitest 40/40 檔、231/231 項全過；`tsc -b && vite build` 零錯誤；Playwright `1024×768` & `1440×900` 8/8 全過並完成截圖抽檢）  
> **目標分支**：`feat/science-social-stage5-thinking-upgrade`（自最新 `origin/main` 切出；PR #17 與 PR #18 皆已合併至 `main`）  
> **適用範圍**：跨科共用元件層 `src/components/thinking/`（新增第 3 套元件 `CausalDominoGame.tsx`）＋ 南一四上自然第 3、4 單元（`science-4a-unit03`、`science-4a-unit04`）＋ 康軒四上社會第 3、4 單元（`social-4a-unit03`、`social-4a-unit04`）第 5 關邏輯挑戰室  
> **設計依據**：`design_principles.md`（全中文零 TTS、台灣小四白話繁中、零斜線日期與數字、零紅叉、`1024×768` 與 `1440×900` 單屏零捲動、觸控熱區 `>= 48×48px`、零巢狀 `<button>`、預設不給提示答錯才引導、按驗證前絕不提前顯示對錯、SVG 零 Tooltip）  
> **進度相容性**：100% 保留既有 `localStorage` 學習進度結構（`g4_math_lab_progress_v1`，`schemaVersion: 1`），全站維持 **12 館／60 枚榮譽徽章**，不刪除任何既有題型。至此全站 **數學 5 單元 ＋ 英語 2 單元 ＋ 自然 2 單元 ＋ 社會 2 單元（共 11 單元）** 第 5 關全部完成高階思維輪替池升級！

---

## 1. 全域合規紅線與既有守門對齊

| 守門項目 | 具體實作規範 | 自動化把關方式 |
| --- | --- | --- |
| **嚴格中文零 TTS** | `src/components/thinking/`、`src/units/science-*`、`src/units/social-*` 全面零 TTS，絕不存取 `speechSynthesis`，亦不匯入 `englishSpeech`、`SpeakButton` 或 `EnglishSpeechSpeedToggle`。 | `compliance.test.tsx` 靜態掃描 |
| **零斜線日期與數字** | 社會科所有農曆／國曆日期一律以國字或「X 月 X 日」書寫（如「農曆八月十五」、「國曆九月十五日」），嚴禁 `8/15`、`9/15`；槽位計數統一採 Unicode `∕`（`U+2215`，如 `已排 2 ∕ 4 步`）。 | `compliance.test.tsx` 正則掃描 |
| **零紅叉負面回饋** | 嚴禁 `[❌✖✗]` 字元（含註解）；答錯槽位僅以溫和琥珀色外框（`border-amber-500 ring-2 ring-amber-300`）提示，且一旦孩子調整卡片即立刻恢復中立外觀。 | `compliance.test.tsx`＋元件測試 |
| **送出前零破梗／零偷跑** | 因果骨牌於按下「**推倒骨牌驗證！**」前絕不顯示任何對錯勾勾或位置提示；洗牌後才賦予卡片中性編號 `A–D`（絕不洩漏原序）；矛盾法庭 16 組模板的線索卡說話者與文案一律中性（不出現「錯誤紙條」等破梗詞）。 | `thinkingComponents.test.tsx`＋流程測試 |
| **單屏零捲動與觸控熱區** | `1024×768` 與 `1440×900` 全程單屏零捲動；所有可見 `<button>` 熱區 `>= 48×48px`、嚴格零巢狀 `<button>`、零 SVG Tooltip。 | Playwright `viewportLayout.spec.ts` |
| **向下相容既有 7 單元** | 保留既有 `ThinkingGameKind = 'question_asker' | 'contradiction_court'` 與 `composeStage5DynamicRound` 介面零變動，確保已合併的數學 5 單元與英語 2 單元完全不受影響。 | 既有 214 項單元測試回歸 |

---

## 2. 任務一：第 3 套共用元件 `CausalDominoGame.tsx` 與引擎擴充

### 2.1 純邏輯引擎擴充（`src/components/thinking/thinkingGamesEngine.ts`）

1. **新增主題色 `'rose'`**：
   - 於 `ThinkingAccentTheme` 新增 `'rose'`（對齊社會 U4 `themeKey: 'calendar'` 之 `rose-800 / rose-950` 配色）；同步補齊 `QuestionAskerGame.tsx` 與 `ContradictionCourtGame.tsx` 樣式表，讓 3 套共用元件色票完整一致。
   - 4 個目標單元配色對應：
     - 自然 U3《光和能源》：`teal`（既有）
     - 自然 U4《電路好好玩》：`sky`（既有）
     - 社會 U3《傳統信仰與老街》：`amber`（既有）
     - 社會 U4《作息、節慶與節日》：`rose`（新增）

2. **因果骨牌型別與純函式**：
   ```ts
   export type CausalThinkingGameKind = 'contradiction_court' | 'causal_domino';
   export type Stage5AnyThinkingKind = ThinkingGameKind | 'causal_domino';

   export interface CausalDominoStep {
     id: string;
     /** 洗牌後才動態指派的中性編號（A / B / C / D），絕不洩漏正確順序 */
     code: ClueLetterCode;
     /** 選填：中性主題小標籤（如「光線」「電路」「建築」，嚴禁出現「起點／結果」破梗字） */
     tag?: string;
     text: string;
     richSegments?: ThinkingTextSegment[];
   }

   export interface CausalDominoQuestion {
     kind: 'causal_domino';
     id: string;
     signature: string;
     templateId: string;
     chainBadge: string;
     chainTitle: string;
     /** 經防原序洗牌後的 4 張步驟卡（保證順序嚴格不等於 correctOrder） */
     shuffledSteps: [CausalDominoStep, CausalDominoStep, CausalDominoStep, CausalDominoStep];
     /** 唯一正確的 4 步因果順序 ID */
     correctOrder: [string, string, string, string];
     /** 對應第 1～4 步（索引 0..3）答錯時的溫和白話引導（答錯才顯示） */
     slotHints: [string, string, string, string];
     /** 全對推倒骨牌後顯示的 1 句白話總結 */
     summaryText: string;
     summarySegments?: ThinkingTextSegment[];
   }
   ```
   - **`shuffleNotMatchingOrder(orderedIds, rng)`**（防原序洗牌）：
     - 優先選出「**最多 1 個固定點（至少 3 張卡片換位）**」且嚴格 `!== correctOrder` 的隨機排列；若 32 次隨機未命中（極端 RNG 情境），採確定性錯排 `[1, 3, 0, 2]`（0 固定點），數學上保證 **100% 絕不等於正確答案**。
   - **`buildShuffledCausalDominoQuestion(params)`**：依正確順序傳入 4 步原料，自動防原序洗牌並於洗牌後依序掛上中性編號 `A、B、C、D`。
   - **`validateCausalDominoQuestion(question)`**：驗證恰 4 張卡、ID 唯一且與 `correctOrder` 集合完全一致、`code` 為 `ABCD`、初始順序嚴格不等於 `correctOrder`、4 句 `slotHints` 與 `summaryText` 皆非空。
   - **`placeCausalDominoStep(slots, stepId)` / `removeCausalDominoSlot(slots, slotIdx)`**：
     - 固定 4 格 `slots: [string | null, string | null, string | null, string | null]`。
     - 點擊待選卡 ➔ 自動放入**最前面第 1 個空槽位**（若已放入或已滿則忽略）。
     - 點擊已放入的槽位 ➔ **退回待選區並保留其他 3 格位置不偏移**，方便孩子只對調兩張骨牌！
   - **`evaluateCausalDominoOrder(question, slots)`**：
     - `incomplete`：尚有空槽位（回傳 `filledCount`、`missingCount`）。
     - `solved`：4 格完全吻合 `correctOrder`。
     - `wrong_order`：找出最早出現因果不符的位置 `firstWrongIndex`（`0..3`）、`wrongIndices`、`correctCount`（`0..2`）與對應溫和提示 `hintText = question.slotHints[firstWrongIndex]`（**絕不直接爆雷正確卡片是哪一張**）。

3. **通用「矛盾法庭 ↔ 因果骨牌」動態 5 選 3 輪替排程**：
   - 新增 `composeCausalStage5DynamicRound`（與 `pickNextCausalPoolKinds`），支援 `lastNewKind?: CausalThinkingGameKind` 相鄰輪次強制切換 `contradiction_court ↔ causal_domino`，並隨機抽取 1 題既有經典邏輯題（`detective` 或 `reverse_or_elim`）＋ 100% 保留壓軸策略總監。
   - 擴充 `readLastCausalThinkingKind(unitId)` / `writeLastCausalThinkingKind(unitId, kind)`，共用既有 `sessionStorage` 鍵 `g4_math_lab_stage5_last_new_v1`（完全不碰 `localStorage` 學習進度檔；傳入自訂 `rng` prop 時維持純粹決定性測試行為）。

### 2.2 共用 UI 元件 `src/components/thinking/CausalDominoGame.tsx`

- **單屏三段緊湊版面（`1024×768` 預估總高 ~`465px` <= `520px` 可用舞台高度，留白充裕零捲動）**：
  1. **頂部因果鏈橫幅**（`~46px`）：`chainBadge`（如 `光影因果鏈`）＋ `chainTitle` ＋ `已排 X ∕ 4 步` 狀態膠囊（選填 `onResetAll` 時亦可顯示獨立 `全部重排` 鈕，預設於各關卡 `bottomControls` 提供，支援獨立複用）。
  2. **中央 4 格骨牌軌道（`1 ➔ 2 ➔ 3 ➔ 4`）**（`min-h-[150px] xl:min-h-[180px]`）：
     - 4 張直立骨牌槽位橫向排列（`grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_1fr_auto_1fr]`），槽位之間以因果箭頭連線（`ArrowRight`）。
     - **未按驗證前純中立外觀**：空槽為虛線底提示「點下方卡片放入」；已放槽位顯示「第 X 步」、卡片內容與「點此退回」小提示（整張槽位為單一 `<button>`，熱區遠大於 `48×48px`，**零巢狀按鈕**）。
     - **答錯後溫和提示**：僅針對 `flaggedSlotIndex`（`firstWrongIndex`）加上琥珀色外框與「再檢查這一步」小徽章（零紅叉）；一旦孩子點退回或改放任意卡片即立刻清除！
     - **全對推倒骨牌慶祝態**：4 張骨牌與 3 段因果箭頭依序以微幅延遲（`0 / 90 / 180 / 270ms`）亮起翠綠色光暈與 `Check` 標記，並在軌道下方／橫幅顯示 **1 句白話總結**（`summaryText`）。
  3. **下方 4 張打亂待選步驟卡（2×2 格線）**（每張 `min-h-[72px] xl:min-h-[86px]`）：
     - 每張卡皆為獨立 `<button>`，左側為洗牌後中性編號徽章 `A / B / C / D`，右側為白話步驟文字。
     - 已放入槽位的卡片原地呈現柔灰停用態並標示「已放入第 X 步」（**不從 DOM 消失，避免畫面高度跳動**）。
- **同步擴充**：
  - `src/components/thinking/thinkingFeedback.tsx`：新增 `buildCausalDominoFeedback(question, ev)`（處理 `incomplete`、`wrong_order` 指出第幾步因果先後不合理並附 `slotHints`、`solved` 顯示白話總結）。
  - `src/components/thinking/useThinkingGameState.ts`：擴充 `dominoSlots`、`dominoFlaggedSlotIndex`、`placeDominoStep`、`removeDominoSlot`、`resetDomino`、`setDominoFlaggedSlotIndex`（調整任何槽位自動清除 `dominoFlaggedSlotIndex`）。
  - `src/components/thinking/index.ts`：完整匯出新元件、型別與回饋函式。

---

## 3. 任務二：自然 2 單元 & 社會 2 單元專屬題庫（共 12 條因果鏈 ＋ 16 組矛盾法庭）

每單元皆嚴格符合課綱、**全中文零 TTS**、**零斜線日期數字**、**線索卡中性無破梗**：

### 3.1 自然 U3《光和能源》（南一四上）── `src/units/science-4a-unit03/utils/scienceUnit03ThinkingGenerators.ts`
- **3 組 4 步因果骨牌鏈**（各附動態隨機情境主角／物體名稱）：
  1. `sci3_cd_shadow`（**影子直線遮擋鏈**）：打開手電筒發出光線 ➔ 光沿著直線向前傳播 ➔ 光被不透明物體（隨機：木偶／積木／馬克杯）擋住無法穿過 ➔ 在物體背對光源的另一側形成暗暗的影子。
  2. `sci3_cd_mirror`（**平面鏡反射鏈**）：光源射出一道直線光束 ➔ 光束照到光滑的平面鏡表面 ➔ 鏡面把光束改變方向反射出去 ➔ 反射光順利照亮轉角後的目標點（或進入眼睛）。
  3. `sci3_cd_solar`（**太陽能減碳鏈**）：白天陽光照射到太陽能板 ➔ 太陽能板將光能轉換成電能 ➔ 社區白天減少使用燃煤火力發電 ➔ 空氣中的二氧化碳排放量跟著降低。
- **4 組雙見證唯一衝突矛盾法庭模板**（`verifyUniqueContradictionWitness`）：
  1. `sci3_cc_shadow_same_side`：不透明物體擋光（影子應在背光側） vs 紀錄寫「影子出現在和光源同一側」。
  2. `sci3_cc_darkroom_see`：完全密閉零微光的全黑暗房 vs 紀錄寫「瞪大眼睛適應後就能看清彩色圖案」。
  3. `sci3_cc_noon_long_shadow`：中午太陽幾乎在正頭頂高掛 vs 紀錄寫「旗桿影子拉得比操場還長（超長影子）」。
  4. `sci3_cc_fossil_renewable`：煤與石油屬地底形成的非再生能源 vs 紀錄寫「挖完後隔幾天就會很快自動再生」。

### 3.2 自然 U4《電路好好玩》（南一四上）── `src/units/science-4a-unit04/utils/scienceUnit04ThinkingGenerators.ts`
- **3 組 4 步因果骨牌鏈**：
  1. `sci4_cd_closed_circuit`（**通路點亮鏈**）：準備有電的乾電池、電線與正常小燈泡 ➔ 電線分別接妥電池正負極與燈泡兩個金屬接點 ➔ 形成沒有缺口的完整封閉迴路（通路） ➔ 電流穩定流過燈絲，小燈泡成功發亮。
  2. `sci4_cd_series_break`（**燈泡串聯斷路鏈**）：把兩顆小燈泡接在同一條單一迴路上（串聯） ➔ 拔掉其中 1 號小燈泡 ➔ 唯一的電流路徑出現缺口變成斷路 ➔ 電流無法通過，2 號小燈泡也跟著熄滅。
  3. `sci4_cd_led_polarity`（**LED 極性點亮鏈**）：先辨認發光二極體（LED）較長腳為正極、較短腳為負極 ➔ 將 LED 長腳連接電池正極、短腳連接電池負極 ➔ 接通封閉迴路讓電流依正確方向流過 ➔ LED 燈順利亮起發光。
- **4 組雙見證唯一衝突矛盾法庭模板**：
  1. `sci4_cc_series_still_lit`：兩顆燈泡採單一迴路串聯且拔掉 1 號燈泡 vs 紀錄寫「2 號燈泡依然明亮發光」。
  2. `sci4_cc_eraser_conductor`：電路缺口夾入不導電的橡皮擦（絕緣體） vs 紀錄寫「燈泡瞬間大亮」。
  3. `sci4_cc_led_reverse`：LED 較長腳（正極）反接到電池負極 vs 紀錄寫「LED 正常發光」。
  4. `sci4_cc_battery_parallel_double`：兩顆電池採並聯接法（亮度約同單顆、電力更持久） vs 紀錄寫「燈泡亮度立刻變成兩倍」。

### 3.3 社會 U3《家鄉的傳統信仰與老街》（康軒四上）── `src/units/social-4a-unit03/utils/socialUnit03ThinkingGenerators.ts`
- **3 組 4 步因果骨牌鏈**：
  1. `soc3_cd_street_rise`（**老街興起建築鏈**）：先民在交通便利的河港渡口或廟口聚集定居 ➔ 商船與信徒帶來熱絡的買賣人潮 ➔ 店家沿街蓋起「前店後住」與遮風避雨的騎樓街屋 ➔ 逐漸發展成家鄉最繁榮的老街商圈。
  2. `soc3_cd_decline_revive`（**老街沒落與活化鏈**）：河港淤積加上新公路、鐵路改道到別處 ➔ 往來人潮減少、年輕人外移使老街逐漸沒落 ➔ 在地居民合作修繕古蹟老屋並融入文創與故事導覽 ➔ 吸引遊客重返認識歷史，老街成功活化再生。
  3. `soc3_cd_eco_faith`（**現代環保信仰轉變鏈**）：傳統祭拜時大量焚燒線香與紙錢 ➔ 產生濃煙影響廟宇周邊空氣品質與居民健康 ➔ 廟方與信眾共同推動減香、金紙集中燒與以米代金 ➔ 既保有誠心敬意與文化傳承，也讓社區空氣更清新。
- **4 組雙見證唯一衝突矛盾法庭模板**：
  1. `soc3_cc_arcade_rain`：老街沿線興建相連的有頂騎樓（亭仔腳） vs 紀錄寫「下雨天走在騎樓下完全無法擋雨」。
  2. `soc3_cc_demolish_preserve`：方案決定把百年歷史街屋全部拆除改建大型停車場 vs 紀錄寫「此方案成功完整保留歷史建築」。
  3. `soc3_cc_eco_ban_pray`：廟宇推動減香與「以米代金」友善環境作法 vs 紀錄寫「廟方禁止民眾誠心雙手合十祈福」。
  4. `soc3_cc_fisherman_exam`：漁民出海捕魚擔心風浪平安（應祈求媽祖等海神護佑平安） vs 紀錄寫「出海前特別祈求科舉考試金榜題名」。

### 3.4 社會 U4《家鄉的作息、節慶與節日》（康軒四上）── `src/units/social-4a-unit04/utils/socialUnit04ThinkingGenerators.ts`
- **3 組 4 步因果骨牌鏈**：
  1. `soc4_cd_daily_shift`（**古今作息轉變鏈**）：早期農業社會缺乏電燈且耕作依賴陽光 ➔ 先民養成「日出而作、日入而息」的生活節奏 ➔ 現代電力照明普及且出現工商業與輪班服務業 ➔ 晚上也能有醫院急診、超商與多元夜間活動。
  2. `soc4_cd_flying_fish`（**達悟族飛魚季生態鏈**）：每年春夏黑潮帶著大量飛魚洄游到蘭嶼周邊海域 ➔ 達悟族舉行招魚祭並只使用規定方式捕撈飛魚 ➔ 依傳統分工將飛魚曝曬保存作為重要食物來源 ➔ 季節結束後停止捕撈，讓海洋魚群休養生息永續循環。
  3. `soc4_cd_festival_respect`（**參觀祭典尊重鏈**）：出發參觀原住民族歲時祭典前先查詢禮儀與禁忌 ➔ 抵達現場時遵守主辦單位與部落長輩的指引 ➔ 拍照前先徵求同意、不任意走進祭場或觸碰祭品 ➔ 用尊重態度交流學習，讓珍貴傳統文化得以延續。
- **4 組雙見證唯一衝突矛盾法庭模板**（**全中文日期，絕無斜線**）：
  1. `soc4_cc_midautumn_date`：中秋節是依照農曆八月十五計算（每年對應的國曆日期會前後移動） vs 紀錄寫「每年國曆都固定在九月十五日」。
  2. `soc4_cc_flying_fish_mountain`：飛魚季屬於蘭嶼達悟族的海洋捕魚祭典 vs 紀錄寫「飛魚季是在高山森林舉辦的打獵射耳活動」。
  3. `soc4_cc_modern_24h_stop`：現代台灣有二十四小時運作的醫院急診與便利商店 vs 紀錄寫「全台所有工作一到天黑就全部停工休息」。
  4. `soc4_cc_respect_intrude`：參觀手冊強調尊重原住民族文化與祭典神聖規範 vs 紀錄寫「為了搶拍照片可以隨意闖進祭場中間」。

---

## 4. 任務三：4 單元第 5 關「動態 5 選 3」輪替池與家長陪聊句

- **100% 保留既有 4 個經典出題函式（原封不動）**：
  - `generateScienceStage5Round`（`scienceUnit03Generator.ts`） ➔ 新增 `generateScienceUnit03Stage5DynamicRound`
  - `generateScienceUnit04Stage5Round`（`scienceUnit04Generator.ts`） ➔ 新增 `generateScienceUnit04Stage5DynamicRound`
  - `generateSocialStage5Round`（`socialUnit03Generator.ts`） ➔ 新增 `generateSocialUnit03Stage5DynamicRound`
  - `generateSocialU4Stage5Round`（`socialUnit04Generator.ts`） ➔ 新增 `generateSocialUnit04Stage5DynamicRound`
- **4 個第 5 關元件升級**：
  - `Stage5ScientistLogicLab.tsx`（自然 U3，`teal`）
  - `Stage5ElectricalLogicLab.tsx`（自然 U4，`sky`）
  - `Stage5CultureDirectorLab.tsx`（社會 U3，`amber`）
  - `Stage5CuratorLogicLab.tsx`（社會 U4，`rose`）
  - 單輪動態 3 題順序：`[0: 新思維題（矛盾法庭 ↔ 因果骨牌相鄰輪換）, 1: 既有經典邏輯題（抓錯偵探 或 逆推／排除隨機抽）, 2: 既有壓軸策略總監（100% 保留）]`。
  - 頂部 `MissionCard`、底部按鈕文字（因果骨牌為「**全部重排**」＋「**推倒骨牌驗證！**」；矛盾法庭為「**重設本題**」＋「**送出矛盾判決**」）、3 階段動態膠囊與各單元 `data/stages.ts` 關卡 5 副標同步更新。
  - 相鄰輪次記憶：`useRef`（重玩按鈕必切換）＋ 未傳自訂 `rng` 時讀寫 `sessionStorage`（`readLastCausalThinkingKind` / `writeLastCausalThinkingKind`）。
- **同步更新 `ParentNotesDrawer` 陪聊句（4 單元 `data/misconceptions.tsx` `stage-5`）**：
  - 完整保留既有陪聊核心語句，補充引導孩子在「因果骨牌」說出「**因為……所以……**」的**因果排序**推理，以及在「矛盾法庭」**交叉比對**找出互相打架的兩張線索！

---

## 5. 驗收與測試計畫

| 測試檔案 | 驗證重點 |
| --- | --- |
| `tests/unit/causalDominoAndSciSocThinking.test.ts`（新增） | ① 引擎單元測試：`shuffleNotMatchingOrder`（100% 防原序）、`placeCausalDominoStep` / `removeCausalDominoSlot`（固定槽位不偏移）、`evaluateCausalDominoOrder`（未排滿／錯誤步驟診斷／全對）、`composeCausalStage5DynamicRound` 相鄰輪換；② **4 單元 × 100 輪連續壓力測試**：因果骨牌 100% 打亂且 3 鏈全覆蓋、矛盾法庭 100% 通過雙見證唯一衝突證明且 4 模板全覆蓋、零斜線數字日期、零紅叉、40 輪相鄰輪換與壓軸策略總監保留 |
| `tests/unit/thinkingComponents.test.tsx`（擴充） | 驗證 `CausalDominoGame` 點擊放入／退回重排／全部重排、按驗證前**零對錯標記**、答錯僅溫和高亮 `firstWrongIndex` 且調整後自動清除、全對亮起因果連線並顯示白話總結、零巢狀按鈕、`'rose'` 色票 |
| `tests/unit/thinkingTestHelper.ts`（擴充） | 擴充 `playNewThinkingStep` 原生支援 `causal_domino`（`data-testid="cd-board"`），供 4 單元整合流程測試複用 |
| `tests/unit/scienceUnit03StagesFlow.test.tsx`、`scienceUnit04StagesFlow.test.tsx`、`socialUnit03StagesFlow.test.tsx`、`socialUnit04StagesFlow.test.tsx`（更新） | 更新第 5 關測試適配動態 5 選 3（Phase 0 新題型 ＋ Phase 1 動態經典邏輯題 ＋ Phase 2 壓軸策略總監），驗證零巢狀按鈕、零 SVG Tooltip、徽章解鎖與重玩相鄰輪次切換 `contradiction_court ↔ causal_domino` |
| `tests/unit/progressAndParentNotes.test.tsx`（擴充） | 驗證自然 U3／U4 與社會 U3／U4 `stage-5` 家長小筆記皆含「因果排序」與「交叉比對」引導 |
| `tests/e2e/viewportLayout.spec.ts`（更新＋擴充） | ① 更新既有社會 U4 第 5 關回歸流程（L709）適配動態 5 選 3；② 新增「自然＆社會 4 單元第 5 關」專項 E2E 測試於 `1024×768` 與 `1440×900` 連續進入各單元兩次，驗證 `contradiction_court ↔ causal_domino` 自動輪換、因果骨牌驗證前無對錯提示、點擊排滿與推倒驗證態、單屏零捲動、熱區 `>= 48×48px`、零巢狀按鈕、零 SVG Tooltip，並產出截圖供人工複檢 |

最後執行 `npm test && npm run build && npm run test:layout`，人工抽查雙解析度截圖確認無誤後提交並建立 Pull Request。

---

## 6. 預設設計決策（審核確認點）

以下 3 項已採最貼近小四直覺與專案慣例的預設值，若無異議回覆「核准」即可依此執行：

1. **骨牌槽位退回方式（建議）**：點擊已放入的槽位（例如第 2 格）退回待選區時，**保留其他槽位原位不左移**，再點待選卡時自動填入最前面的空槽位，方便孩子只對調兩張卡而不必整排重放；同時保留「**全部重排**」一鍵清空按鈕。
2. **第 5 關單輪題序與相鄰輪換（建議）**：與數學 5 單元、英語 2 單元完全一致，採 `[1. 新思維題（矛盾法庭 ↔ 因果骨牌相鄰輪換）, 2. 既有經典邏輯題（抓錯／逆推排除隨機抽）, 3. 既有壓軸策略總監]`；以 `useRef` ＋ 既有 `sessionStorage` 鍵 `g4_math_lab_stage5_last_new_v1` 記憶，不更動 `localStorage` 進度檔。
3. **防原序洗牌強度（建議）**：`shuffleNotMatchingOrder` 優先保證 **至少 3 張卡片換位（最多 1 個固定點）** 且確定性保底為 0 固定點錯排 `[1, 3, 0, 2]`，讓 4 步骨牌每次開局都有充足思考挑戰。
