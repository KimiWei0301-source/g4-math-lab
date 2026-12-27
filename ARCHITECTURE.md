# `g4-math-lab` 平台架構與多學期擴充指南（ARCHITECTURE.md）

> 本文件供協作開發者與 Antigravity Remote Agents 快速掌握全站架構、資料隔離規則與「新增四下／高年級新單元」的標準掛載步驟。請與 [`design_principles.md`](./design_principles.md) 一併閱讀。

---

## 1. 平台定位與 6 年雙站分工

* **本站定位（`g4-math-lab`）**：服務 **國小四～六年級（中高年級，無注音版）** 五大核心科目（數學、自然、社會、英語、國語），採純前端 React + Vite + TypeScript + Tailwind CSS，部署於 GitHub Pages（`/g4-math-lab/`），所有進度存於瀏覽器 `localStorage`。
* **雙站分工**：低年級注音版由獨立專案 `g1-learning-lab` 負責；中高年級（四上 ➔ 四下 ➔ 五、六年級）統一在本站透過 **`SemesterPack` 學期切換器**長期演進。
* **四上（`g4s1`）對齊版本**：數學（康軒）、自然（南一）、社會（康軒）、英語（康軒 Wonder World）、國語（翰林，一課一館架構）。

---

## 2. 四大閉環學習引擎與核心目錄

全站以「**主線闖關 ➔ 模擬考測弱點 ➔ 星狐費曼破迷思 ➔ 圖像記憶圖鑑快複習**」構成閉環：

| 系統模組 | 核心純邏輯引擎（零 React / 零語音） | 主要 UI 元件 | 路由 | `g4s1` 現行規模 |
| :--- | :--- | :--- | :--- | :--- |
| **學期核心** | `src/core/semesterPacks.ts` | `src/pages/HomePage.tsx`（頂部 `4上期末｜4下` 切換） | 全站自動對齊（`#/`、`#/subject/<subjectId>`） | `g4s1`（`active`）＋ `g4s2`（`coming_soon`） |
| **主線大館** | `src/units/<unit-id>/*Engine.ts`（國語）、`src/units/<unit-id>/utils/*Generator*.ts`、`src/utils/*Engine.ts`（及 `*Math.ts`、`triangleGeometry.ts`）<br>`src/units/manifests.ts`、`src/units/registry.ts` | `src/components/StageLayout.tsx`、各館 `*Hub.tsx`、`stages/Stage*.tsx` | `#/unit/<unitId>`、`#/unit/<unitId>/stage/<stageId>` | 5 科 18 大館／90 關／90 徽章 |
| **圖像記憶圖鑑** | `src/components/atlas/visualAtlasEngine.ts` | `src/components/atlas/` 下 `VisualAtlasHub.tsx`、`VisualAtlasStage.tsx`、`AtlasMapSvg.tsx`、`illustrations/*Svg.tsx` | `#/atlas`、`#/atlas/<id>` | 5 科 11 張圖譜／63 槽 |
| **星狐費曼特訓室** | `src/components/feynman/feynmanEngine.ts` | `src/components/feynman/` 下 `FeynmanHub.tsx`、`FeynmanStage.tsx`、`StarFoxAvatar.tsx` | `#/feynman`、`#/feynman/<id>` | 5 科 22 題＋30 秒親子口說卡 |
| **期末實戰模擬考** | `src/components/mock-exam/mockExamEngine.ts` | `src/components/mock-exam/` 下 `MockExamHub.tsx`、`MockExamStage.tsx`、`MockExamDiagnosis.tsx` | `#/mock-exam`、`#/mock-exam/<subject>` | 5 科獨立卷（各 8 題，總庫 98 題） |
| **防膩抽題牌庫** | `src/utils/antiRepeatDeck.ts` | 供全站 18 館、圖鑑隨機、費曼推薦與模擬考呼叫 | — | 牌庫耗盡制＋相鄰兩輪零重疊 |
| **跨科思維＆家長** | `src/components/thinking/thinkingGamesEngine.ts`、`src/storage/progressStorage.ts`、`src/units/<unit-id>/data/misconceptions.tsx` | `src/components/thinking/*`（因果骨牌／矛盾法庭／提問王）、`src/components/ParentNotesDrawer.tsx` | — | 五科分學期追蹤＋親子陪聊句 |

---

## 3. `localStorage` 隔離與命名空間鐵律（嚴禁破壞）

* **既有 `g4s1` 6 個 Legacy 鍵（原封不動保留，絕不可改名或清檔）**：
  1. `g4_math_lab_progress_v1`（主線大館進度與徽章）
  2. `g4_math_lab_visual_atlas_v1`（圖像記憶圖鑑紀錄）
  3. `g4_math_lab_feynman_v1`（星狐費曼教懂與親子口說蓋章）
  4. `g4_math_lab_english_speech_speed_v1`（英語手動發音語速，**跨學期全域共用**）
  5. `g4_math_lab_recent_decks_v1`（防膩不重複抽題牌庫）
  6. `g4_math_lab_mock_exam_v1`（期末模擬考成績與單元弱點）
* **學期切換偏好鍵**：`g4_math_lab_active_semester_v1`（損毀或無效 ID 一律安全回退 `'g4s1'`）。
* **新學期自動隔離**：呼叫 `getSemesterStorageKey(semesterId, legacyKey)`——`g4s1` 與跨學期全域共用鍵（`g4_math_lab_english_speech_speed_v1`）回傳原鍵名；`g4s2` 及未來學期其餘儲存鍵自動加上 `${semesterId}_` 前綴（例如 `g4s2_g4_math_lab_progress_v1`）。

---

## 4. 不可妥協的合規守門（`tests/unit/compliance.test.tsx` 一行不改）

1. **語音隔離**：國語、數學、自然、社會**嚴格零中文 TTS、零自動播放**；僅英語科透過白名單路徑（唯一 TTS 核心 `src/utils/englishSpeech.ts`，以及授權呼叫端 `src/components/SpeakButton.tsx` 與 `src/units/english-*/`，含 `src/units/english-shared/English*Audio.tsx`）提供手動點擊 `en-US` 發音。
2. **視覺與無障礙**：
   * 數學分數全程直式 `<Fraction />`（`src/components/Fraction.tsx`，**零斜線分數**）。
   * 零紅叉懲罰（答錯採溫和琥珀提示；首錯絕不洩答、保留選取、按鈕必有反應）。
   * 零 SVG `<title>` hover tooltip、零巢狀 `<button>`、所有 SVG `<defs>` 須以 React `useId()` 隔離。
   * 繪本插畫一律為 `1280×720` 無字 JPG，扁平置於 `public/<subject>/` 或 `public/atlas/`（零子目錄與 `__MACOSX/`），一律透過 `${import.meta.env.BASE_URL}...` 載入並復用 `BaseStorybookFrame`（`src/components/StorybookFrame.tsx`）。
3. **雙解析度單屏零捲動**：所有頁面於 `1024×768`（iPad 橫向）與 `1440×900`（桌機）皆須**單屏零垂直／零水平捲動**、觸控目標 `>= 48×48px`、零重疊零裁切。

---

## 5. 掛載新學期（例如 `g4s2` 四下）標準 5 步清單

未來開工「四下（`g4s2`）」任何新單元時，請依下列順序掛載，即可零重構沿用全站基建：

1. **啟用學期包**：在 `src/core/semesterPacks.ts` 將 `g4s2` 的 `status` 由 `'coming_soon'` 改為 `'active'`（首批單元完成時切換）。
2. **建立單元與純邏輯引擎**：於 `src/units/<subject>-4b-<unit>/` 建立零 React 引擎並接入 `src/utils/antiRepeatDeck.ts`（靜態題庫接 `drawFreshItems` 且題庫量 `>= 2×` 單輪題數；數學程式化題目接 `generateFreshProcedural`）；第 5 關優先復用 `CausalDominoGame` 與 `ContradictionCourtGame`（標籤保持中性防破梗）。
3. **註冊清單與家長陪聊**：在 `src/units/manifests.ts`、`src/units/registry.ts`（必要時補 `src/types/unit.ts`、`src/components/StageLayout.tsx`）註冊新單元並明確標記 `semesterId: 'g4s2'`，同步於 `src/units/<subject>-4b-<unit>/data/misconceptions.tsx` 補齊 5 關親子陪聊句。
4. **串聯跨科引擎（選配／隨單元補齊）**：若該單元新增圖鑑、星狐費曼迷思或期末模擬考題，於對應引擎加上 `semesterId: 'g4s2'` 即可自動透過學期過濾生效。
5. **三道驗收門禁**：
   * `npm test`（既有 62 檔／379 項＋新增測試全綠，`tests/unit/compliance.test.tsx` 零修改）
   * `npm run build`（`tsc -b && vite build` 零錯誤）
   * `npm run test:layout`（Playwright `1024×768` 與 `1440×900` 雙解析度單屏零捲動＋截圖目視檢查）
