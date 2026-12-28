import {
  buildShuffledContradictionQuestion,
  selectSolvableQuestionSet,
  thinkingPickOne,
  thinkingRandInt,
  thinkingShuffle,
  verifyUniqueContradictionWitness,
  type ContradictionCourtQuestion,
  type QuestionAskerCandidate,
  type QuestionAskerPrompt,
  type QuestionAskerQuestion,
  type ThinkingRngFn,
} from '../../../components/thinking';
import { drawFreshItems, generateFreshProcedural } from '../../../utils/antiRepeatDeck';
import { pickNextStorySkin } from '../../../utils/g4s2MathStorySkins';

export type U10StorySkinId =
  | 'baseball_stats'
  | 'rail_ridership'
  | 'dino_dig_log'
  | 'gem_arena_season';

export const U10_STORY_SKIN_IDS: readonly U10StorySkinId[] = [
  'baseball_stats',
  'rail_ridership',
  'dino_dig_log',
  'gem_arena_season',
] as const;

export interface U10TeamEntry {
  readonly name: string;
  readonly colorHex: string;
}

export interface U10StorySkinSpec {
  readonly id: U10StorySkinId;
  readonly worldLabel: string;
  readonly hintLead: string;
  readonly qaThemeBadge: string;
  readonly qaThemeTitle: string;
  readonly qaMetricWord: string;
  readonly qaTeams: readonly [
    U10TeamEntry,
    U10TeamEntry,
    U10TeamEntry,
    U10TeamEntry,
    U10TeamEntry,
    U10TeamEntry,
  ];
  readonly ccCaseBadge: string;
  readonly ccSubjects: readonly [string, string, string, string];
  readonly ccBarUnit: string;
  readonly ccBarMetric: string;
  readonly ccLineUnit: string;
  readonly ccLineMetric: string;
  readonly ccLineSteps: readonly [string, string, string, string];
  readonly categoryGroups: readonly [string, string, string, string][];
  readonly s1MultiTitle: string;
  readonly s1MultiUnit: string;
  readonly s1MultiPrompt: (name: string) => string;
  readonly s1OmitTitle: string;
  readonly s1OmitUnit: string;
  readonly s1OmitPrompt: (name: string) => string;
  readonly s1HorizTitle: string;
  readonly s1HorizUnit: string;
  readonly s1HorizPrompt: (name: string) => string;
  readonly s2WholeTitle: string;
  readonly s2WholeUnit: string;
  readonly s2HalfTitle: string;
  readonly s2HalfUnit: string;
  readonly s3SpeedTitle: string;
  readonly s3SpeedLabels: [string, string, string, string, string];
  readonly s3SpeedMetric: string;
  readonly s3TrendTitle: string;
  readonly s3TrendLabels: [string, string, string, string, string];
  readonly s3TrendMetric: string;
  readonly s4Title: string;
  readonly s4Unit: string;
  readonly s4Games: [string, string, string, string];
  readonly s4Metric: string;
  readonly s5InkTitle: string;
  readonly s5InkUnit: string;
  readonly s5AnnouncerBarTitle: string;
  readonly s5AnnouncerOmitTitle: string;
  readonly s5AnnouncerOmitUnit: string;
  readonly s5AnnouncerOmitMetric: string;
}

export const U10_STORY_SKINS: readonly U10StorySkinSpec[] = [
  {
    id: 'baseball_stats',
    worldLabel: '棒球數據情報室',
    hintLead: '核對棒球統計圖刻度時，',
    qaThemeBadge: '棒球情報卡池',
    qaThemeTitle: '棒球數據情報室：6 隊安打 3 問推理',
    qaMetricWord: '安打',
    qaTeams: [
      { name: '紅鷹隊', colorHex: '#dc2626' },
      { name: '藍鯨隊', colorHex: '#0284c7' },
      { name: '金獅隊', colorHex: '#d97706' },
      { name: '綠象隊', colorHex: '#0d9488' },
      { name: '橘虎隊', colorHex: '#ea580c' },
      { name: '紫豹隊', colorHex: '#7c3aed' },
    ],
    ccCaseBadge: '情報室矛盾法庭',
    ccSubjects: ['阿翔', '小凱', '大志', '子豪'],
    ccBarUnit: '支',
    ccBarMetric: '安打',
    ccLineUnit: '公里',
    ccLineMetric: '球速',
    ccLineSteps: ['第 1 局', '第 2 局', '第 3 局', '第 4 局'],
    categoryGroups: [
      ['阿傑', '小豪', '大宇', '志明'],
      ['小翔', '阿凱', '承恩', '子軒'],
      ['威廷', '柏翰', '冠宇', '宥辰'],
    ],
    s1MultiTitle: '熱身賽球員安打數統計圖',
    s1MultiUnit: '支',
    s1MultiPrompt: (name) => `棒球數據情報室：看縱軸刻度，「${name}」共打出幾支安打？`,
    s1OmitTitle: '球員單月揮棒練習次數統計圖',
    s1OmitUnit: '次',
    s1OmitPrompt: (name) => `棒球數據情報室：對齊省略縱軸，「${name}」單月揮棒幾次？`,
    s1HorizTitle: '球團例行賽接殺次數橫式長條圖',
    s1HorizUnit: '次',
    s1HorizPrompt: (name) => `棒球數據情報室：看橫式長條圖，「${name}」成功接殺幾次？`,
    s2WholeTitle: '棒球季前賽安打長條圖（整格刻度）',
    s2WholeUnit: '支',
    s2HalfTitle: '棒球春訓安打長條圖（含半格數據）',
    s2HalfUnit: '支',
    s3SpeedTitle: '王牌投手五局平均球速折線圖（公里／時）',
    s3SpeedLabels: ['第 1 局', '第 2 局', '第 3 局', '第 4 局', '第 5 局'],
    s3SpeedMetric: '球速',
    s3TrendTitle: '王牌投手五局球速變化折線圖',
    s3TrendLabels: ['第 1 局', '第 2 局', '第 3 局', '第 4 局', '第 5 局'],
    s3TrendMetric: '球速',
    s4Title: '棒球系列賽：紅隊 vs 藍隊得分並列長條圖',
    s4Unit: '分',
    s4Games: ['第 1 場', '第 2 場', '第 3 場', '第 4 場'],
    s4Metric: '得分',
    s5InkTitle: '球團單週打點統計圖（遭墨水汙損）',
    s5InkUnit: '分',
    s5AnnouncerBarTitle: '本月球員安打數統計圖',
    s5AnnouncerOmitTitle: '球員揮棒練習次數統計圖',
    s5AnnouncerOmitUnit: '次',
    s5AnnouncerOmitMetric: '練習次數',
  },
  {
    id: 'rail_ridership',
    worldLabel: '環島鐵道運量中心',
    hintLead: '核對環島鐵道統計圖刻度時，',
    qaThemeBadge: '鐵道運量卡池',
    qaThemeTitle: '環島鐵道運量中心：6 車隊紀錄推理',
    qaMetricWord: '旗號',
    qaTeams: [
      { name: '太魯隊', colorHex: '#dc2626' },
      { name: '普悠隊', colorHex: '#0284c7' },
      { name: '自強隊', colorHex: '#d97706' },
      { name: '莒光隊', colorHex: '#0d9488' },
      { name: '區間隊', colorHex: '#ea580c' },
      { name: '藍皮隊', colorHex: '#7c3aed' },
    ],
    ccCaseBadge: '鐵道中心矛盾法庭',
    ccSubjects: ['台北站', '台中站', '台南站', '高雄站'],
    ccBarUnit: '百人',
    ccBarMetric: '搭乘人次',
    ccLineUnit: '百人',
    ccLineMetric: '運量',
    ccLineSteps: ['週一', '週二', '週三', '週四'],
    categoryGroups: [
      ['台北站', '新竹站', '台中站', '高雄站'],
      ['基隆站', '花蓮站', '台東站', '屏東站'],
      ['板橋站', '桃園站', '嘉義站', '台南站'],
    ],
    s1MultiTitle: '環島鐵道週末搭乘人次長條圖',
    s1MultiUnit: '百人',
    s1MultiPrompt: (name) => `環島鐵道運量中心：看縱軸刻度，「${name}」週末搭幾百人？`,
    s1OmitTitle: '環島鐵道單週進站運量長條圖',
    s1OmitUnit: '百人',
    s1OmitPrompt: (name) => `環島鐵道運量中心：對齊省略縱軸，「${name}」進站幾百人？`,
    s1HorizTitle: '環島鐵道週末發車班次橫式長條圖',
    s1HorizUnit: '班',
    s1HorizPrompt: (name) => `環島鐵道運量中心：看橫式長條圖，「${name}」週末開幾班？`,
    s2WholeTitle: '環島鐵道車站運量長條圖（整格刻度）',
    s2WholeUnit: '百人',
    s2HalfTitle: '環島鐵道週末人次長條圖（含半格數據）',
    s2HalfUnit: '百人',
    s3SpeedTitle: '環島特快五段平均時速折線圖（公里／時）',
    s3SpeedLabels: ['第 1 段', '第 2 段', '第 3 段', '第 4 段', '第 5 段'],
    s3SpeedMetric: '列車時速',
    s3TrendTitle: '環島鐵道一週運量變化折線圖',
    s3TrendLabels: ['週一', '週二', '週三', '週四', '週五'],
    s3TrendMetric: '鐵道運量',
    s4Title: '環島鐵道專列：紅隊 vs 藍隊班次並列圖',
    s4Unit: '班',
    s4Games: ['台北站', '台中站', '台南站', '高雄站'],
    s4Metric: '發車班次',
    s5InkTitle: '環島鐵道單週進站運量圖（墨水汙損）',
    s5InkUnit: '百人',
    s5AnnouncerBarTitle: '環島鐵道各站搭乘人次統計圖',
    s5AnnouncerOmitTitle: '環島鐵道週末旅客運量統計圖',
    s5AnnouncerOmitUnit: '百人',
    s5AnnouncerOmitMetric: '搭乘人次',
  },
  {
    id: 'dino_dig_log',
    worldLabel: '恐龍化石挖掘營',
    hintLead: '核對恐龍挖掘營統計圖時，',
    qaThemeBadge: '挖掘營情報卡池',
    qaThemeTitle: '恐龍化石挖掘營：6 小隊挖掘推理',
    qaMetricWord: '化石骨',
    qaTeams: [
      { name: '暴龍隊', colorHex: '#dc2626' },
      { name: '三角隊', colorHex: '#0284c7' },
      { name: '劍龍隊', colorHex: '#d97706' },
      { name: '翼龍隊', colorHex: '#0d9488' },
      { name: '甲龍隊', colorHex: '#ea580c' },
      { name: '迅猛隊', colorHex: '#7c3aed' },
    ],
    ccCaseBadge: '挖掘營矛盾法庭',
    ccSubjects: ['暴龍區', '三角區', '劍龍區', '翼龍區'],
    ccBarUnit: '件',
    ccBarMetric: '化石出土',
    ccLineUnit: '百人',
    ccLineMetric: '參觀人數',
    ccLineSteps: ['1 月', '2 月', '3 月', '4 月'],
    categoryGroups: [
      ['暴龍區', '三角區', '劍龍區', '翼龍區'],
      ['白堊谷', '侏羅崖', '琥珀林', '火山坑'],
      ['展區甲', '展區乙', '展區丙', '展區丁'],
    ],
    s1MultiTitle: '恐龍展區化石出土件數長條圖',
    s1MultiUnit: '件',
    s1MultiPrompt: (name) => `恐龍化石挖掘營：看縱軸刻度，「${name}」出土幾件化石？`,
    s1OmitTitle: '恐龍展館每月參觀人數長條圖',
    s1OmitUnit: '百人',
    s1OmitPrompt: (name) => `恐龍化石挖掘營：對齊省略縱軸，「${name}」參觀幾百人？`,
    s1HorizTitle: '恐龍展區化石修復件數橫式長條圖',
    s1HorizUnit: '件',
    s1HorizPrompt: (name) => `恐龍化石挖掘營：看橫式長條圖，「${name}」修復幾件？`,
    s2WholeTitle: '恐龍展區化石出土長條圖（整格刻度）',
    s2WholeUnit: '件',
    s2HalfTitle: '恐龍營標本件數長條圖（含半格數據）',
    s2HalfUnit: '件',
    s3SpeedTitle: '挖掘營探勘車五段時速折線圖（公里／時）',
    s3SpeedLabels: ['第 1 段', '第 2 段', '第 3 段', '第 4 段', '第 5 段'],
    s3SpeedMetric: '探勘車速',
    s3TrendTitle: '恐龍化石展館每月參觀人數折線圖',
    s3TrendLabels: ['1 月', '2 月', '3 月', '4 月', '5 月'],
    s3TrendMetric: '參觀人數',
    s4Title: '恐龍化石挖掘營：紅隊 vs 藍隊出土圖',
    s4Unit: '件',
    s4Games: ['暴龍區', '三角區', '劍龍區', '翼龍區'],
    s4Metric: '出土件數',
    s5InkTitle: '恐龍展區單週出土件數圖（墨水汙損）',
    s5InkUnit: '件',
    s5AnnouncerBarTitle: '恐龍展區化石出土件數統計圖',
    s5AnnouncerOmitTitle: '恐龍化石展區單月參觀人數圖',
    s5AnnouncerOmitUnit: '百人',
    s5AnnouncerOmitMetric: '參觀人數',
  },
  {
    id: 'gem_arena_season',
    worldLabel: '星際寶石競技場賽季榜',
    hintLead: '核對星際寶石賽季統計圖時，',
    qaThemeBadge: '星際寶石卡池',
    qaThemeTitle: '星際寶石競技場：6 戰隊紀錄推理',
    qaMetricWord: '能量杖',
    qaTeams: [
      { name: '紅寶隊', colorHex: '#dc2626' },
      { name: '藍晶隊', colorHex: '#0284c7' },
      { name: '金星隊', colorHex: '#d97706' },
      { name: '翡翠隊', colorHex: '#0d9488' },
      { name: '烈焰隊', colorHex: '#ea580c' },
      { name: '星雲隊', colorHex: '#7c3aed' },
    ],
    ccCaseBadge: '競技場矛盾法庭',
    ccSubjects: ['紅寶隊', '藍晶隊', '金星隊', '翡翠隊'],
    ccBarUnit: '顆',
    ccBarMetric: '寶石收集',
    ccLineUnit: '場',
    ccLineMetric: '勝場數',
    ccLineSteps: ['第 1 週', '第 2 週', '第 3 週', '第 4 週'],
    categoryGroups: [
      ['紅寶隊', '藍晶隊', '金星隊', '翡翠隊'],
      ['流星隊', '雷電隊', '極光隊', '烈焰隊'],
      ['盾衛隊', '弓手隊', '機師隊', '探險隊'],
    ],
    s1MultiTitle: '星際寶石小隊收集數量長條圖',
    s1MultiUnit: '顆',
    s1MultiPrompt: (name) => `星際寶石競技場：看縱軸刻度，「${name}」收集幾顆寶石？`,
    s1OmitTitle: '星際寶石賽季累計積分長條圖',
    s1OmitUnit: '分',
    s1OmitPrompt: (name) => `星際寶石競技場：對齊省略縱軸，「${name}」賽季幾分？`,
    s1HorizTitle: '星際競技場每週勝場橫式長條圖',
    s1HorizUnit: '場',
    s1HorizPrompt: (name) => `星際寶石競技場：看橫式長條圖，「${name}」贏得幾場？`,
    s2WholeTitle: '星際寶石收集長條圖（整格刻度）',
    s2WholeUnit: '顆',
    s2HalfTitle: '星際賽季寶石長條圖（含半格數據）',
    s2HalfUnit: '顆',
    s3SpeedTitle: '星際競技快艇五段時速折線圖（公里／時）',
    s3SpeedLabels: ['第 1 段', '第 2 段', '第 3 段', '第 4 段', '第 5 段'],
    s3SpeedMetric: '快艇時速',
    s3TrendTitle: '星際寶石競技場每週勝場趨勢折線圖',
    s3TrendLabels: ['第 1 週', '第 2 週', '第 3 週', '第 4 週', '第 5 週'],
    s3TrendMetric: '每週勝場',
    s4Title: '星際寶石競技場：紅隊 vs 藍隊寶石圖',
    s4Unit: '顆',
    s4Games: ['第 1 週', '第 2 週', '第 3 週', '第 4 週'],
    s4Metric: '收集寶石',
    s5InkTitle: '星際寶石小隊收集統計圖（墨水汙損）',
    s5InkUnit: '顆',
    s5AnnouncerBarTitle: '星際小隊寶石收集數量統計圖',
    s5AnnouncerOmitTitle: '星際競技場賽季寶石積分圖',
    s5AnnouncerOmitUnit: '顆',
    s5AnnouncerOmitMetric: '寶石收集數',
  },
] as const;

export const U10_SKIN_MAP: Readonly<Record<U10StorySkinId, U10StorySkinSpec>> = {
  baseball_stats: U10_STORY_SKINS[0],
  rail_ridership: U10_STORY_SKINS[1],
  dino_dig_log: U10_STORY_SKINS[2],
  gem_arena_season: U10_STORY_SKINS[3],
};

export interface U10ThinkingSkinOptions {
  skinId?: U10StorySkinId;
  excludeSkinId?: U10StorySkinId;
}

export interface Unit10TeamStatPayload {
  teamName: string;
  colorHex: string;
  venue: 'home' | 'away';
  /** 3 場互不相同的紀錄數（皆為 5 的倍數，10～45）；UI 絕不代算總和或落差！ */
  games: [number, number, number];
}

export type Unit10QuestionAskerQuestion = QuestionAskerQuestion<Unit10TeamStatPayload> & {
  skinId: U10StorySkinId;
  storyContext: string;
};

export type Unit10ContradictionCourtQuestion = ContradictionCourtQuestion & {
  skinId: U10StorySkinId;
  storyContext: string;
};

const HIT_VALUES = [10, 15, 20, 25, 30, 35, 40, 45] as const;

function sampleTeamGames(rng: ThinkingRngFn, wantTensOnly: boolean, wantIncreasing: boolean): [number, number, number] {
  const pool = wantTensOnly ? [10, 20, 30, 40] : [...HIT_VALUES];
  const three = thinkingShuffle(pool, rng).slice(0, 3);
  if (wantIncreasing) {
    three.sort((a, b) => a - b);
    return [three[0], three[1], three[2]];
  }
  // 確保不是嚴格遞增
  if (three[0] < three[1] && three[1] < three[2]) {
    return [three[1], three[2], three[0]];
  }
  return [three[0], three[1], three[2]];
}

function buildTeamPrompts(
  candidates: readonly QuestionAskerCandidate<Unit10TeamStatPayload>[],
  skin: U10StorySkinSpec
): QuestionAskerPrompt[] {
  const sumOf = (g: readonly [number, number, number]) => g[0] + g[1] + g[2];
  const spreadOf = (g: readonly [number, number, number]) => Math.max(...g) - Math.min(...g);
  const metric = skin.qaMetricWord;

  const defs: Array<{ id: string; text: string; test: (p: Unit10TeamStatPayload) => boolean }> = [
    {
      id: 'u10-q-inc',
      text: '第 1 場到第 3 場是一路越來越多嗎？',
      test: (p) => p.games[0] < p.games[1] && p.games[1] < p.games[2],
    },
    {
      id: 'u10-q-max-g3',
      text: `${metric}最多的那一場是第 3 場嗎？`,
      test: (p) => p.games[2] > p.games[0] && p.games[2] > p.games[1],
    },
    {
      id: 'u10-q-half-five',
      text: '有出現尾數 5（半格）的場次嗎？',
      test: (p) => p.games.some((v) => v % 10 === 5),
    },
    {
      id: 'u10-q-spread-gt-15',
      text: '最高和最低那兩場相差大於 15 支嗎？',
      test: (p) => spreadOf(p.games) > 15,
    },
    {
      id: 'u10-q-spread-gt-20',
      text: '最高和最低那兩場相差大於 20 支嗎？',
      test: (p) => spreadOf(p.games) > 20,
    },
    {
      id: 'u10-q-max-ge-40',
      text: '單場最高達到 40 支以上嗎？',
      test: (p) => Math.max(...p.games) >= 40,
    },
    {
      id: 'u10-q-sum-gt-80',
      text: `三場總${metric}超過 80 支嗎？`,
      test: (p) => sumOf(p.games) > 80,
    },
    {
      id: 'u10-q-home',
      text: '這張情報卡是「主場」紀錄嗎？',
      test: (p) => p.venue === 'home',
    },
  ];

  return defs.map((d) => ({
    id: d.id,
    text: d.text,
    truthByCandidateId: Object.fromEntries(candidates.map((c) => [c.id, d.test(c.payload)])),
  }));
}

/** 生成第 10 單元《統計圖》【3 問猜真相】題目（4 主題統計特徵卡＋零 Tooltip 迷你長條圖） */
export function generateUnit10QuestionAsker(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  skinOptions?: U10ThinkingSkinOptions
): Unit10QuestionAskerQuestion {
  const skin = skinOptions?.skinId
    ? U10_SKIN_MAP[skinOptions.skinId]
    : pickNextStorySkin(U10_STORY_SKINS, skinOptions?.excludeSkinId, rng);

  const [question] = generateFreshProcedural<Unit10QuestionAskerQuestion>({
    deckKey: 'math-4a-unit10:stage5:qa',
    count: 1,
    rng,
    prevSignatures,
    maxAttemptsPerItem: 28,
    getSignature: (q) => q.signature,
    generator: (r) => {
      for (let attempt = 0; attempt < 120; attempt++) {
        const shuffledTeams = thinkingShuffle(skin.qaTeams, r);
        const venues = thinkingShuffle<'home' | 'away'>(
          ['home', 'home', 'home', 'away', 'away', 'away'],
          r
        );
        const patterns = thinkingShuffle(
          [
            { tensOnly: true, inc: true },
            { tensOnly: true, inc: false },
            { tensOnly: false, inc: true },
            { tensOnly: false, inc: true },
            { tensOnly: false, inc: false },
            { tensOnly: false, inc: false },
          ],
          r
        );

        const seenGames = new Set<string>();
        const payloads: Unit10TeamStatPayload[] = [];
        for (let i = 0; i < 6; i++) {
          let games = sampleTeamGames(r, patterns[i].tensOnly, patterns[i].inc);
          for (let retry = 0; retry < 10 && seenGames.has(games.join(',')); retry++) {
            games = sampleTeamGames(r, patterns[i].tensOnly, patterns[i].inc);
          }
          seenGames.add(games.join(','));
          payloads.push({
            teamName: shuffledTeams[i].name,
            colorHex: shuffledTeams[i].colorHex,
            venue: venues[i],
            games,
          });
        }

        const candidates: QuestionAskerCandidate<Unit10TeamStatPayload>[] = payloads.map(
          (payload, idx) => ({
            id: `u10-qa-c-${idx}`,
            code: payload.teamName,
            label: `${payload.venue === 'home' ? '主場' : '客場'} ${payload.games.join('・')}`,
            payload,
          })
        );
        const candIds = candidates.map((c) => c.id);
        const target = thinkingPickOne(candidates, r);
        const selected = selectSolvableQuestionSet(
          candIds,
          buildTeamPrompts(candidates, skin),
          target.id,
          r,
          5
        );
        if (!selected) continue;

        const sig = `u10-qa-${payloads.map((p) => `${p.venue[0]}${p.games.join('_')}`).sort().join('|')}-t-${target.payload.teamName}`;
        return {
          kind: 'question_asker' as const,
          id: sig,
          signature: sig,
          skinId: skin.id,
          storyContext: `${skin.worldLabel}：3 問鎖定秘密統計情報卡！`,
          themeBadge: skin.qaThemeBadge,
          themeTitle: skin.qaThemeTitle,
          maxQuestions: 3,
          candidates,
          questions: selected.questions,
          targetId: target.id,
          witnessQuestionIds: selected.witnessQuestionIds,
          revealSummary: `秘密隊伍是「${target.payload.teamName}」（${target.payload.venue === 'home' ? '主場' : '客場'}：${target.payload.games.join('・')} 支）！`,
        };
      }

      const fbPayloads: Unit10TeamStatPayload[] = thinkingShuffle(
        [
          { teamName: skin.qaTeams[0].name, colorHex: skin.qaTeams[0].colorHex, venue: 'home', games: [10, 20, 40] },
          { teamName: skin.qaTeams[1].name, colorHex: skin.qaTeams[1].colorHex, venue: 'away', games: [30, 40, 20] },
          { teamName: skin.qaTeams[2].name, colorHex: skin.qaTeams[2].colorHex, venue: 'home', games: [15, 25, 35] },
          { teamName: skin.qaTeams[3].name, colorHex: skin.qaTeams[3].colorHex, venue: 'away', games: [20, 35, 45] },
          { teamName: skin.qaTeams[4].name, colorHex: skin.qaTeams[4].colorHex, venue: 'home', games: [35, 20, 15] },
          { teamName: skin.qaTeams[5].name, colorHex: skin.qaTeams[5].colorHex, venue: 'away', games: [25, 15, 30] },
        ],
        r
      );
      const candidates = fbPayloads.map((payload, idx) => ({
        id: `u10-qa-c-${idx}`,
        code: payload.teamName,
        label: `${payload.venue === 'home' ? '主場' : '客場'} ${payload.games.join('・')}`,
        payload,
      }));
      const target = candidates[0];
      const selected = selectSolvableQuestionSet(
        candidates.map((c) => c.id),
        buildTeamPrompts(candidates, skin),
        target.id,
        r,
        5
      )!;
      const sig = `u10-qa-fb-${target.payload.teamName}`;
      return {
        kind: 'question_asker' as const,
        id: sig,
        signature: sig,
        skinId: skin.id,
        storyContext: `${skin.worldLabel}：3 問鎖定秘密統計情報卡！`,
        themeBadge: skin.qaThemeBadge,
        themeTitle: skin.qaThemeTitle,
        maxQuestions: 3,
        candidates,
        questions: selected.questions,
        targetId: target.id,
        witnessQuestionIds: selected.witnessQuestionIds,
        revealSummary: `秘密隊伍是「${target.payload.teamName}」（${target.payload.venue === 'home' ? '主場' : '客場'}：${target.payload.games.join('・')} 支）！`,
      };
    },
  });
  return question;
}

/** 6 種第 10 單元動態隨機矛盾模板（雙見證世界驗證，4 主題情境皮膚輪替） */
export function generateUnit10ContradictionCourt(
  rng: ThinkingRngFn = Math.random,
  prevSignatures?: ReadonlySet<string>,
  skinOptions?: U10ThinkingSkinOptions
): Unit10ContradictionCourtQuestion {
  const skin = skinOptions?.skinId
    ? U10_SKIN_MAP[skinOptions.skinId]
    : pickNextStorySkin(U10_STORY_SKINS, skinOptions?.excludeSkinId, rng);
  const barUnit = skin.ccBarUnit;
  const barMetric = skin.ccBarMetric;
  const lineUnit = skin.ccLineUnit;
  const lineMetric = skin.ccLineMetric;
  const [st1, st2, st3, st4] = skin.ccLineSteps;

  const builders: Array<() => Unit10ContradictionCourtQuestion> = [
    // 模板 1：長條圖 1 格代表 step 單位 vs 把格數當 1 來數
    () => {
      const step = thinkingPickOne([2, 5, 10], rng);
      const bars = thinkingRandInt(3, 6, rng);
      const realHits = step * bars;
      const subject = thinkingPickOne(skin.ccSubjects, rng);

      interface World {
        step: number;
        bars: number;
        hits: number;
        isVertical: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.step === step && w.hits === w.bars * step },
          { id: 'c2', satisfies: (w) => w.bars === bars && w.hits === bars },
          { id: 'n1', satisfies: (w) => w.isVertical },
          { id: 'n2', satisfies: (w) => w.hits > 0 },
        ],
        ['c1', 'c2'],
        { step, bars, hits: realHits, isVertical: true },
        { step: 1, bars, hits: bars, isVertical: true },
        [{ step, bars, hits: bars, isVertical: true }]
      );
      const sig = `u10-cc-step-${step}-${bars}`;
      const caseTitle = `${skin.worldLabel}：${subject}的長條圖讀數打架了！`;
      return {
        ...buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u10_grid_unit_as_one',
          caseBadge: skin.ccCaseBadge,
          caseTitle,
          rawClues: [
            {
              id: 'c1',
              speaker: '縱軸刻度表',
              text: `這張長條圖從 0 開始，縱軸 1 格代表 ${step} ${barUnit}${barMetric}。`,
            },
            {
              id: 'c2',
              speaker: '菜鳥播報員',
              text: `${subject}的柱子剛好高 ${bars} 格，所以我記成 ${bars} ${barUnit}！`,
            },
            { id: 'n1', speaker: '製圖說明', text: '這是一張不含省略符號的直式長條圖。' },
            { id: 'n2', speaker: '數據核對', text: `${subject}的${barMetric}確定大於 0。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `1 格代表 ${step} ${barUnit}，高 ${bars} 格應算 ${bars} × ${step} ＝ ${realHits} ${barUnit}，不能把格數當成 1 來數！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '只要長條圖沒有省略符號，1 格就永遠只能代表 1。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `高 ${bars} 格應該用 ${bars} ＋ ${step} ＝ ${bars + step} ${barUnit}來算。`,
            },
          ],
          resolutionSummary: `1 格代表 ${step} ${barUnit}時，${bars} 格其實是 ${realHits} ${barUnit}${barMetric}！`,
          witnessVerified: witness.valid,
          rng,
        }),
        skinId: skin.id,
        storyContext: caseTitle,
      };
    },

    // 模板 2：省略符號柱高 2 倍誤認數值 2 倍
    () => {
      const omit = thinkingPickOne([50, 60, 80, 100], rng);
      const step = thinkingPickOne([5, 10], rng);
      const v2 = omit + step;
      const v1 = omit + step * 2;
      const [subA, subB] = skin.ccSubjects;

      interface World {
        hasOmission: boolean;
        valA: number;
        valB: number;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.hasOmission && w.valA === v1 && w.valB === v2 },
          { id: 'c2', satisfies: (w) => w.valA === w.valB * 2 },
          { id: 'n1', satisfies: (w) => w.valA > w.valB },
          { id: 'n2', satisfies: (w) => w.valB > 0 },
        ],
        ['c1', 'c2'],
        { hasOmission: true, valA: v1, valB: v2 },
        { hasOmission: false, valA: 20, valB: 10 },
        [{ hasOmission: true, valA: v1, valB: v2 }]
      );
      const sig = `u10-cc-omit-${omit}-${step}`;
      const caseTitle = `${skin.worldLabel}：雙倍柱高報導打架了！`;
      return {
        ...buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u10_omission_double_height',
          caseBadge: skin.ccCaseBadge,
          caseTitle,
          rawClues: [
            {
              id: 'c1',
              speaker: '縱軸刻度員',
              text: `縱軸有波浪省略符號直接跳到 ${omit}（1 格＝${step}），${subA}是 ${v1}、${subB}是 ${v2} ${barUnit}。`,
            },
            {
              id: 'c2',
              speaker: '誇張主播',
              text: `${subA}柱看起來是${subB}的 2 倍高，所以實際數值一定是 2 倍！`,
            },
            { id: 'n1', speaker: '正式統計表', text: `${subA}的實際數據確實比${subB}高。` },
            { id: 'n2', speaker: '圖表確認', text: `${subA}與${subB}畫在同一張長條圖上。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `省略符號截掉了 0～${omit}，${v1} 和 ${v2} 只差 ${step} ${barUnit}，並不是 2 倍（${v2 * 2}）！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '不管有沒有省略符號，柱子高 2 倍就一定是數值 2 倍。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `${subA}的實際數值其實比${subB}低，只是圖畫反了。`,
            },
          ],
          resolutionSummary: `省略符號會放大高度差，${v1} 與 ${v2} 只差 ${step} ${barUnit}，並不是 2 倍！`,
          witnessVerified: witness.valid,
          rng,
        }),
        skinId: skin.id,
        storyContext: caseTitle,
      };
    },

    // 模板 3：尾數 5 半格數值畫到整格刻度線
    () => {
      const baseTen = thinkingPickOne([10, 20, 30, 40], rng);
      const actual = baseTen + 5;
      const snapped = baseTen + 10;
      const subject = thinkingPickOne(skin.ccSubjects, rng);

      interface World {
        score: number;
        drawnVal: number;
        noOmission: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.score === actual && w.drawnVal === actual },
          { id: 'c2', satisfies: (w) => w.drawnVal === snapped },
          { id: 'n1', satisfies: (w) => w.score >= baseTen && w.score <= snapped },
          { id: 'n2', satisfies: (w) => w.noOmission },
        ],
        ['c1', 'c2'],
        { score: actual, drawnVal: actual, noOmission: true },
        { score: snapped, drawnVal: snapped, noOmission: true },
        [{ score: actual, drawnVal: snapped, noOmission: true }]
      );
      const sig = `u10-cc-half-${actual}`;
      const caseTitle = `${skin.worldLabel}：半格長條圖畫法打架了！`;
      return {
        ...buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u10_half_grid_snapped',
          caseBadge: skin.ccCaseBadge,
          caseTitle,
          rawClues: [
            {
              id: 'c1',
              speaker: '正式統計表',
              text: `縱軸 1 格代表 10 ${barUnit}，${subject}實際紀錄是 ${actual} ${barUnit}。`,
            },
            {
              id: 'c2',
              speaker: '繪圖助手',
              text: `我把${subject}的柱子頂端剛好對齊 ${snapped} 的整格刻度線，這樣才完全正確！`,
            },
            {
              id: 'n1',
              speaker: '區間確認',
              text: `這筆數據落在 ${baseTen} 到 ${snapped} ${barUnit}的範圍內。`,
            },
            { id: 'n2', speaker: '座標軸', text: '縱軸從 0 開始（0、10、20、30…），沒有省略符號。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `1 格代表 10 時，半格是 5！${actual} 應停在 ${baseTen} 和 ${snapped} 正中間，不能畫成 ${snapped}！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '長條圖規定一定要畫到整格線，遇到尾數 5 都要直接多畫 5。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `${actual} 比 ${baseTen} 小，應該畫在 ${baseTen} 下面。`,
            },
          ],
          resolutionSummary: `1 格＝10 時，${actual} 要畫在 ${baseTen} 與 ${snapped} 正中間的半格位置！`,
          witnessVerified: witness.valid,
          rng,
        }),
        skinId: skin.id,
        storyContext: caseTitle,
      };
    },

    // 模板 4：折線圖最高點 vs 變化最大段
    () => {
      const s1 = thinkingPickOne([96, 100, 104], rng);
      const jump = thinkingPickOne([16, 18, 20], rng);
      const tiny = thinkingPickOne([2, 3], rng);
      const s2 = s1 + jump;
      const s3 = s2 + tiny; // 第 3 點最高，但 2->3 只升 tiny！
      const s4 = s3 - thinkingPickOne([6, 8], rng);

      interface World {
        speeds: [number, number, number, number];
        steepestIs2to3: boolean;
        isLineChart: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          {
            id: 'c1',
            satisfies: (w) =>
              w.speeds[0] === s1 && w.speeds[1] === s2 && w.speeds[2] === s3 && w.speeds[3] === s4 && !w.steepestIs2to3,
          },
          { id: 'c2', satisfies: (w) => w.steepestIs2to3 },
          { id: 'n1', satisfies: (w) => w.isLineChart },
          { id: 'n2', satisfies: (w) => w.speeds.length === 4 },
        ],
        ['c1', 'c2'],
        { speeds: [s1, s2, s3, s4], steepestIs2to3: false, isLineChart: true },
        { speeds: [100, 102, 124, 118], steepestIs2to3: true, isLineChart: true },
        [{ speeds: [s1, s2, s3, s4], steepestIs2to3: true, isLineChart: true }]
      );
      const sig = `u10-cc-line-${s1}-${jump}-${tiny}`;
      const caseTitle = `${skin.worldLabel}：折線變化分析打架了！`;
      return {
        ...buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u10_line_highest_vs_steepest',
          caseBadge: skin.ccCaseBadge,
          caseTitle,
          rawClues: [
            {
              id: 'c1',
              speaker: '監測數據表',
              text: `${st1}到${st4}的${lineMetric}依序是 ${s1}、${s2}、${s3}、${s4} ${lineUnit}。`,
            },
            {
              id: 'c2',
              speaker: '菜鳥評論員',
              text: `因為${st3}數值最高，所以「${st2}到${st3}」的變化一定是全場最大！`,
            },
            { id: 'n1', speaker: '圖表類型', text: `這份資料畫成一張${lineMetric}趨勢折線圖。` },
            { id: 'n2', speaker: '完整度', text: `前 4 個時段都有留下完整${lineMetric}紀錄。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `變化最大看相鄰差！${st1}➔${st2}差了 ${jump} ${lineUnit}，${st2}➔${st3}只差 ${tiny} ${lineUnit}！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '在折線圖裡，最高點那一段的變化永遠是最大的。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: '折線圖不能用來比較相鄰兩個時段的差距。',
            },
          ],
          resolutionSummary: `${st1}➔${st2}暴增 ${jump} ${lineUnit}，比${st2}➔${st3}的 ${tiny} ${lineUnit}變化大得多！`,
          witnessVerified: witness.valid,
          rng,
        }),
        skinId: skin.id,
        storyContext: caseTitle,
      };
    },

    // 模板 5：並列長條圖把紅藍圖例看反
    () => {
      const step = thinkingPickOne([2, 5], rng);
      const redScore = 2 * step;
      const blueScore = 5 * step;

      interface World {
        redVal: number;
        blueVal: number;
        redWon: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.redVal === redScore && w.blueVal === blueScore && !w.redWon },
          { id: 'c2', satisfies: (w) => w.redWon },
          { id: 'n1', satisfies: (w) => w.redVal !== w.blueVal },
          { id: 'n2', satisfies: (w) => w.redVal > 0 && w.blueVal > 0 },
        ],
        ['c1', 'c2'],
        { redVal: redScore, blueVal: blueScore, redWon: false },
        { redVal: blueScore, blueVal: redScore, redWon: true },
        [{ redVal: redScore, blueVal: blueScore, redWon: true }]
      );
      const sig = `u10-cc-legend-${step}`;
      const caseTitle = `${skin.worldLabel}：並列圖例勝負打架了！`;
      return {
        ...buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u10_grouped_legend_swap',
          caseBadge: skin.ccCaseBadge,
          caseTitle,
          rawClues: [
            {
              id: 'c1',
              speaker: '圖例紀錄表',
              text: `並列長條圖中，紅色代表紅隊（${redScore} ${skin.s4Unit}）、藍色代表藍隊（${blueScore} ${skin.s4Unit}）。`,
            },
            {
              id: 'c2',
              speaker: '現場記者',
              text: `最高那支 ${blueScore} ${skin.s4Unit}的長條一定是紅隊，所以由紅隊領先！`,
            },
            { id: 'n1', speaker: '戰績看板', text: '兩隊這次的統計數據並不相同，沒有平手。' },
            { id: 'n2', speaker: '數據核對', text: '紅隊和藍隊這次都有成功留下紀錄。' },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `看並列長條圖要先核對圖例！最高 ${blueScore} ${skin.s4Unit}是藍色「藍隊」，紅隊只有 ${redScore} ${skin.s4Unit}！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '只要長條圖裡有一支特別高，就一律代表紅隊。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: '並列長條圖無法同時顯示紅隊與藍隊的數據。',
            },
          ],
          resolutionSummary: `對照圖例可知藍隊 ${blueScore} ${skin.s4Unit}大於紅隊 ${redScore} ${skin.s4Unit}，最高柱屬於藍隊！`,
          witnessVerified: witness.valid,
          rng,
        }),
        skinId: skin.id,
        storyContext: caseTitle,
      };
    },

    // 模板 6：水平折線（持平）卻宣稱上升
    () => {
      const flatSpeed = thinkingPickOne([125, 130, 135], rng);
      const prevSpeed = flatSpeed - 5;
      const nextSpeed = flatSpeed + 5;

      interface World {
        inning2: number;
        inning3: number;
        increased2to3: boolean;
      }
      const witness = verifyUniqueContradictionWitness<World>(
        [
          { id: 'c1', satisfies: (w) => w.inning2 === flatSpeed && w.inning3 === flatSpeed && !w.increased2to3 },
          { id: 'c2', satisfies: (w) => w.increased2to3 },
          { id: 'n1', satisfies: (w) => w.inning2 >= prevSpeed },
          { id: 'n2', satisfies: (w) => w.inning3 <= nextSpeed },
        ],
        ['c1', 'c2'],
        { inning2: flatSpeed, inning3: flatSpeed, increased2to3: false },
        { inning2: prevSpeed, inning3: flatSpeed, increased2to3: true },
        [{ inning2: flatSpeed, inning3: flatSpeed, increased2to3: true }]
      );
      const sig = `u10-cc-flat-${flatSpeed}`;
      const caseTitle = `${skin.worldLabel}：水平折線判讀打架了！`;
      return {
        ...buildShuffledContradictionQuestion({
          id: sig,
          signature: sig,
          templateId: 'u10_flat_line_increase',
          caseBadge: skin.ccCaseBadge,
          caseTitle,
          rawClues: [
            {
              id: 'c1',
              speaker: '折線圖刻度',
              text: `${st2}與${st3}的${lineMetric}都是 ${flatSpeed} ${lineUnit}，兩點連成一條完全水平的線。`,
            },
            {
              id: 'c2',
              speaker: '實習觀察員',
              text: `折線從${st2}往右延伸到${st3}，代表${lineMetric}明顯持續上升！`,
            },
            { id: 'n1', speaker: '前段紀錄', text: `${st1}是 ${prevSpeed} ${lineUnit}，${st2}來到 ${flatSpeed} ${lineUnit}。` },
            { id: 'n2', speaker: '後段紀錄', text: `${st4}最高來到 ${nextSpeed} ${lineUnit}。` },
          ],
          conflictPair: ['c1', 'c2'],
          rawReasons: [
            {
              id: 'r-ok',
              isCorrect: true,
              text: `往右只是時間前進！${st2}與${st3}高度都在 ${flatSpeed} ${lineUnit}形成水平線，代表「持平沒變」！`,
            },
            {
              id: 'r-d1',
              isCorrect: false,
              text: '只要折線往右畫，就一定代表數值越來越高。',
            },
            {
              id: 'r-d2',
              isCorrect: false,
              text: `水平線代表${st3}沒有任何數據紀錄。`,
            },
          ],
          resolutionSummary: `水平線代表相鄰數值相同（都是 ${flatSpeed} ${lineUnit}），${lineMetric}完全持平沒有上升！`,
          witnessVerified: witness.valid,
          rng,
        }),
        skinId: skin.id,
        storyContext: caseTitle,
      };
    },
  ];

  const templateIndices = builders.map((_, idx) => idx);
  const [picked] = generateFreshProcedural<Unit10ContradictionCourtQuestion>({
    deckKey: 'math-u10:thinking:contradiction-court',
    count: 1,
    rng,
    prevSignatures,
    maxHistorySize: 10,
    generator: () => {
      const [pickedIdx] = drawFreshItems({
        deckKey: 'math-u10:thinking:cc-template',
        pool: templateIndices,
        count: 1,
        getId: (i) => `tpl-${i}`,
        rng,
      });
      return builders[pickedIdx]();
    },
    getSignature: (q) => q.signature,
  });
  return picked;
}
