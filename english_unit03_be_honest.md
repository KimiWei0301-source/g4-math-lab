# 康軒四上英語《Wonder World 3》Unit 3: Be Honest ── 失物招領英語偵探社

> **單元代碼**：`english-4a-unit03`  
> **所屬科目**：`english`（英語・康軒四上）  
> **主題命名**：失物招領英語偵探社（`Lost & Found Detective Club`）  
> **設計依據**：`design_principles.md`（中文嚴格零 TTS、英語科手動小喇叭 `en-US` 且嚴禁自動播放、`1024×768` 與 `1440×900` 單屏零捲動、觸控熱區 `>= 48×48px`、預設不給提示答錯才引導、SVG 零 Tooltip、受控隨機出題引擎）

---

## 1. 課綱範圍與不超綱紅線

| 面向 | 本單元涵蓋範圍（Wonder World 3 Unit 3） | 明確排除（不超綱） |
| --- | --- | --- |
| **核心文具單字** | `book`, `eraser`, `marker`, `pen`, `pencil`, `ruler`（6 字） | 額外高年級文具、複數名詞拼字變化 |
| **不定冠詞** | `an eraser` vs `a book / a marker / a pen / a pencil / a ruler` | 定冠詞 `the` 複雜用法 |
| **核心問答句型** | 單數近指：`Is this your ...?`<br>單數遠指：`Is that your ...?`<br>肯定簡答：`Yes, it is.`（**嚴禁縮寫 `Yes, it's.`**）<br>否定簡答：`No, it's not.` | 複數 `Are these / those ...?`、`They're ...`、所有格代名詞 `mine / yours` |
| **Phonics 自然發音** | 短母音 `i`：`pig, six, pin, kit, fin, bit, big, sit, dig, lip`<br>長母音 `i_e`（靜音 e 魔法）：`kite, bike, five, line, nine, pine, fine, bite, hide, ride`<br>變身配對：`pin/pine, kit/kite, fin/fine, bit/bite, hid/hide, dim/dime` | 其他長母音 `a_e / o_e / u_e`、KK 音標死背 |
| **先備輔助顏色詞** | `red, blue, green, yellow`（僅供失物線索與視覺辨識使用） | 複雜形容詞子句 |

---

## 2. 語音政策實作規範

- 全站中文題幹、任務卡、診斷回饋：**嚴格零中文 TTS、零自動朗讀**。
- 英語科英文發音：唯一授權隔離模組為 `src/utils/englishSpeech.ts`，強制鎖定 `lang = 'en-US'`、`rate = 0.88`，拒絕含中文字元（CJK）之字串，且不支援語音引擎時優雅降級不報錯。
- 元件 `<SpeakButton />`（`src/components/SpeakButton.tsx`）：觸控區 `>= 48×48px`、零 Tooltip、**僅於手動點擊 `onClick` 時發音**，嚴禁於 `useEffect` 自動播放。
- 關卡 1 魔法 `e` 變身實驗同步提供**迷你圖示／簡短中文詞義（不露出英文拼字）**，讓靜音模式或無語音引擎裝置也能 100% 獨立作答。

---

## 3. 全 5 關互動設計與徽章對照

| 關卡 | 名稱 | 核心學習目標 | 每輪題數與互動機制 | 專屬 SVG 徽章 |
| --- | --- | --- | --- | --- |
| 1 | 魔法靜音 e 拼讀工坊 | Phonics 短母音 `i` vs 長母音 `i_e` | 3 題：2 題魔法 `e` 變身積木實驗（點手動小喇叭＋看詞義圖示決定是否加上 ✨ `e`）＋ 1 題 4 字雙籃分類 | 魔法 e 徽章 |
| 2 | 失物招領分類台 | 6 個文具單字拼讀 ＋ `a / an eraser` | 3 題（強制含 `eraser`）：自繪文具 SVG＋小喇叭，點選 `a / an` 並點擊字母／音節塊填入缺漏處 | 招領分類章 |
| 3 | 近 `this` 遠 `that` 距離雷達 | `Is this / that your ...?` 單數問句 | 3 題（必含近、遠各至少 1 題）：自繪教室距離圖（手上拿著 vs 手指遠方，圖上零 `this/that` 洩題）＋點擊英文詞塊組句 | 距離雷達章 |
| 4 | 誠實偵探對話台 | `Yes, it is.` / `No, it's not.` 誠實回應 | 3 題：依失物顏色／種類線索誠實作答，刻意混入 `Yes, it's.` 不可縮寫陷阱破除迷思 | 誠實對話章 |
| 5 | 英語偵探總監邏輯挑戰室 | 跨概念除錯、排除推理與多條件歸還 | 3 題：(a) 菜鳥偵探抓錯法庭；(b) 英文短句無紅叉灰化排除法（保證唯一解）；(c) 誠實歸還任務總監（推失主＋組問句，送出前絕不代檢） | 英語偵探金盃 |

---

## 4. 純邏輯驗證與 100 輪壓力測試不變量

- `src/utils/englishUnit03Engine.ts`：零 UI 相依驗證 `a / an`、Phonics 分類、Magic `e` 變身、問句詞塊診斷、排除法唯一解（`verifyUniqueElimination`）與歸還總監檢核。
- `tests/unit/englishUnit03Generator.test.ts`：連續 100 輪壓力測試確認 Phonics 標籤正確、每輪必涵蓋 `an eraser`、近遠 `this/that` 映射一致、關卡 4 必含 `Yes, it's.` 陷阱、關卡 5 抓錯唯一錯誤、排除法唯一解、歸還總監失主唯一且距離自洽。
