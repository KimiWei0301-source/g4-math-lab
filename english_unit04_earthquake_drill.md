# 康軒四上英語《Wonder World 3》Unit 4: Earthquake Drill ── 教室尋寶＆防災指揮官

> **單元代碼**：`english-4a-unit04`  
> **所屬科目**：`english`（英語・康軒四上）  
> **主題命名**：教室尋寶＆防災指揮官（`Classroom Treasure & Safety HQ`）  
> **設計依據**：`design_principles.md`（中文嚴格零 TTS、英語科僅透過 `englishSpeech.ts` 與 `SpeakButton` 手動點擊 `en-US` 發音且嚴禁自動播放、`1024×768` 與 `1440×900` 單屏零捲動、觸控熱區 `>= 48×48px`、預設不給提示答錯才引導、絕不提前代檢、SVG 零 Tooltip、受控隨機出題引擎）

---

## 1. 課綱範圍與不超綱紅線

| 面向 | 本單元涵蓋範圍（Wonder World 3 Unit 4） | 明確排除（不超綱） |
| --- | --- | --- |
| **核心單字（6）** | 介系詞：`in`, `on`, `under`<br>教室物品：`box`, `chair`, `desk` | `behind, next to, between, in front of` 等未教介系詞 |
| **複習／情境詞** | 複習 Unit 3 文具：`book, eraser, marker, pen, pencil, ruler`<br>防災圖示詞：`helmet`（安全頭盔）、`flashlight`（手電筒）、`water`（飲用水）── 僅附圖＋中文用於情境，不考盲拼 | 複雜防災專有名詞或盲拼 |
| **核心問答句型** | 單數問句：`Where's the ...?`<br>單數答句：`It's in / on / under the ...` | 複數 `Where are ...?`、`They're ...`、`There is / are` |
| **Phonics 自然發音** | 短母音 `o`：`box, hot, dog, pot, fox, top, hop, mop, not, rod`<br>長母音 `o_e`（靜音 e 魔法）：`home, note, nose, rose, bone, cone, hope, robe, rode, rope`<br>變身配對：`not/note, hop/hope, rod/rode, mop/mope, rob/robe, cod/code` | 其他長母音 `a_e / u_e / oa` 或 KK 音標死背 |
| **地震防災** | `Drop`（趴下）➔ `Cover`（掩護）➔ `Hold on`（穩住）；正確掩蔽 `under the desk`（避開窗戶、高櫃、吊燈與保持走道淨空） | 地震級數或地質公式 |

---

## 2. 6 個自然物理教室格位

為避免出現不符生活直覺的 `in the chair`，教室場景圖與物資部署採用 6 個清晰可辨且互不重疊之互動格位（每顆熱區皆 `>= 48×48px`）：
- `in_box`（`in the box` — 置物箱裡面）
- `on_box`（`on the box` — 置物箱上面）
- `on_chair`（`on the chair` — 椅子上面）
- `under_chair`（`under the chair` — 椅子下面）
- `on_desk`（`on the desk` — 課桌上面）
- `under_desk`（`under the desk` — 課桌下面）

---

## 3. 全 5 關互動設計與徽章對照

| 關卡 | 名稱 | 核心學習目標 | 每輪題數與互動機制 | 專屬 SVG 徽章 |
| --- | --- | --- | --- | --- |
| 1 | 魔法靜音 `o_e` 拼讀工坊 | Phonics 短母音 `o` vs 長母音 `o_e` | 3 題：2 題魔法 `e` 變身實驗（手動 `SpeakButton`＋雙模態詞義圖示，不露拼字）＋ 1 題 4 字雙籃分類 | 魔法 o_e 徽章 |
| 2 | 教室方位與防災裝備箱 | `in/on/under` ＋ `box/chair/desk` | 3 題（涵蓋 3 名詞與 3 介系詞）：選介系詞＋拼讀名詞；答錯時 SVG 發光標示相對接觸面／箱內／底部 | 方位探索章 |
| 3 | `Where's` 尋寶雷達站 | `Where's the ...?` / `It's ... the ...` | 3 題：① 詞塊組問句；② 看教室圖組答句；③ 讀英文句直接點擊教室 SVG 熱區（`>= 48×48px`）找出隱藏寶物 | 尋寶雷達章 |
| 4 | 地震防災演練指揮官 | `Drop, Cover, Hold on` 與掩蔽安全 | 3 題：① 防災三步驟排序；② 教室安全掩蔽熱區圖選 `under the desk`＋英文指令；③ 避難包與走道淨空巡檢 | 防災演練章 |
| 5 | 英語防災總監邏輯挑戰室 | 除錯、排除推理與多條件開放式部署 | 3 題：(a) 菜鳥安全員抓錯法庭；(b) 英文短句無紅叉灰化排除法（保證唯一解）；(c) 防災物資部署總監（開放式多解 `>= 2` 解，按「啟動地震演練驗收」前絕不代檢） | 防災指揮官金盃 |
