import type { SimModel } from './index.ts';

/**
 * 第二阶段（第 8–12 章）的模拟模型。V1 这一阶段的数字不多，写明的都用常量标出并由测试锁定；
 * 其余只描述了方向（「偷得更多」「路修了一半」），模型输出等级，不编精确数字。
 */

/* ─── 第 8 章 · 为什么需要规则 ─── */

export type Way08 = 'ignore' | 'revenge' | 'trial' | 'watch' | 'shame';

export interface Chapter08Input {
  way: Way08 | null;
  /** 偷一条鱼就赶出小岛（V1「如果」） */
  harsh: boolean;
  /** 守夜人自己偷鱼（V1「如果」） */
  guardSteals: boolean;
  /** 岛上的人口变成 1 万（V1「如果」） */
  crowded: boolean;
  /** 几十年没人偷东西，晚上不锁门（V1「如果」） */
  highTrust: boolean;
}

export interface Chapter08Result {
  /** 下个月被偷的鱼干（条） */
  stolenNextMonth: number;
  /** 阿渔还敢把鱼干挂在外面吗 */
  hangsFish: boolean;
  /** 每晚守夜的人 */
  guardsPerNight: number;
  /** 偷鱼的人要赔几条（分三个月还清） */
  compensation: number;
  /** 冤枉好人的风险：0 低，1 有，2 高 */
  wrongful: 0 | 1 | 2;
  /** 两家结仇、互相报复 */
  feud: boolean;
}

/** V1：一天早上，架子上少了 10 条鱼干 */
export const FIRST_THEFT = 10;
/** V1：当作没发生，下个月又有 20 条不见了 */
export const THEFT_IF_IGNORED = 20;
/** V1：公开审议后，偷鱼的人赔 20 条鱼，分三个月还清 */
export const COMPENSATION = 20;
/** V1：每晚两个人轮流看守 */
export const GUARDS = 2;

export function runChapter08(input: Chapter08Input): Chapter08Result {
  const none: Chapter08Result = { stolenNextMonth: FIRST_THEFT, hangsFish: false, guardsPerNight: 0, compensation: 0, wrongful: 0, feud: false };
  // 高信任：几乎不用执行，每个人都相信别人会守规矩
  if (input.highTrust) return { ...none, stolenNextMonth: 0, hangsFish: true };
  if (input.harsh) {
    // 太重的惩罚：没人敢偷，但判错就赶走一个无辜的人
    return { ...none, stolenNextMonth: 0, hangsFish: true, wrongful: 2 };
  }
  switch (input.way) {
    case 'ignore':
      return { ...none, stolenNextMonth: THEFT_IF_IGNORED };
    case 'revenge':
      return { ...none, stolenNextMonth: FIRST_THEFT, wrongful: 2, feud: true };
    case 'trial':
      return { ...none, stolenNextMonth: 0, hangsFish: true, compensation: COMPENSATION };
    case 'watch':
      // 谁来看住看守的人？守夜人自己偷，偷鱼又回来了
      return input.guardSteals
        ? { ...none, stolenNextMonth: FIRST_THEFT, guardsPerNight: GUARDS }
        : { ...none, stolenNextMonth: 0, hangsFish: true, guardsPerNight: GUARDS };
    case 'shame':
      // 小岛上丢脸很管用；1 万个互不认识的人里，换个村子就没人认得
      return input.crowded ? { ...none, stolenNextMonth: FIRST_THEFT, wrongful: 1 } : { ...none, stolenNextMonth: 0, hangsFish: true, wrongful: 1 };
    case null:
      return none;
  }
}

export const chapter08Defaults: Chapter08Input = { way: null, harsh: false, guardSteals: false, crowded: false, highTrust: false };

export const chapter08: SimModel<Chapter08Input, Chapter08Result> = { chapterId: 8, defaults: chapter08Defaults, run: runChapter08 };

/* ─── 第 9 章 · 谁来决定规则 ─── */

export type Way09 = 'strongest' | 'eldest' | 'smartest' | 'majority' | 'representatives' | 'unanimous';

export interface Chapter09Input {
  way: Way09 | null;
  /** 岛上只有石头一个人有武器（V1「如果」） */
  onlyWeapon: boolean;
  /** 人口变成 1 万：不可能每件事都开大会（V1「如果」） */
  crowded: boolean;
  /** 多数人投票没收阿渔的船（V1「如果」） */
  confiscate: boolean;
  /** 议事会每 5 年必须重选（V1「如果」） */
  reelection: boolean;
}

export type Decider = 'shitou' | 'captain' | 'xiaosuan' | 'majority' | 'council' | 'everyone' | 'nobody';

export interface Chapter09Result {
  /** 水渠修了没有 */
  canalBuilt: boolean;
  /** 修水渠要的工期（天），没修时为 0 */
  canalDays: number;
  /** 等了多久才定下来：0 当场，1 几天，2 三个月还没定 */
  wait: 0 | 1 | 2;
  /** 谁拍板 */
  decider: Decider;
  votesFor: number;
  votesAgainst: number;
  /** 大家服不服：0 靠害怕，1 看这个人，2 服气 */
  accepted: 0 | 1 | 2;
  /** 少数人（比如阿渔）的东西安不安全 */
  minoritySafe: boolean;
}

/** V1：修水渠需要每个人放下手里的活，干满 10 天 */
export const CANAL_DAYS = 10;
/** V1：6 个人赞成，4 个人反对 */
export const VOTES = { for: 6, against: 4 };

export function runChapter09(input: Chapter09Input): Chapter09Result {
  const vote = { votesFor: VOTES.for, votesAgainst: VOTES.against };
  if (input.onlyWeapon) {
    // 力量高度集中，合法性就变得可有可无
    return { canalBuilt: true, canalDays: CANAL_DAYS, wait: 0, decider: 'shitou', votesFor: 0, votesAgainst: 0, accepted: 0, minoritySafe: false };
  }
  // 1 万人不可能每件事开大会：直接投票和全体同意都只能交给代表
  const way = input.crowded && (input.way === 'majority' || input.way === 'unanimous') ? 'representatives' : input.way;
  const built = (decider: Decider, wait: 0 | 1, accepted: 0 | 1 | 2, minoritySafe: boolean): Chapter09Result => ({
    canalBuilt: true,
    canalDays: CANAL_DAYS,
    wait,
    decider,
    votesFor: 0,
    votesAgainst: 0,
    accepted,
    minoritySafe,
  });
  switch (way) {
    case 'strongest':
      return built('shitou', 0, 0, false);
    case 'eldest':
      return built('captain', 0, 1, true);
    case 'smartest':
      return built('xiaosuan', 0, 1, true);
    case 'majority':
      // 多数人投票没收阿渔的船：程序没问题，少数人的东西却不安全了
      return { ...built('majority', 1, 2, !input.confiscate), ...vote };
    case 'representatives':
      return built('council', 1, input.reelection ? 2 : 1, input.reelection);
    case 'unanimous':
      // 阿渔一个人不同意，就挡住了全岛
      return { canalBuilt: false, canalDays: 0, wait: 2, decider: 'everyone', votesFor: 9, votesAgainst: 1, accepted: 2, minoritySafe: true };
    case null:
      return { canalBuilt: false, canalDays: 0, wait: 1, decider: 'nobody', votesFor: 0, votesAgainst: 0, accepted: 1, minoritySafe: true };
  }
}

export const chapter09Defaults: Chapter09Input = { way: null, onlyWeapon: false, crowded: false, confiscate: false, reelection: false };

export const chapter09: SimModel<Chapter09Input, Chapter09Result> = { chapterId: 9, defaults: chapter09Defaults, run: runChapter09 };

/* ─── 第 10 章 · 为什么人会相信同一个故事 ─── */

export type Way10 = 'expel' | 'divide' | 'invite' | 'newStory';

export interface Chapter10Input {
  way: Way10 | null;
  /** 两群人对上岛历史的讲法完全不同（V1「如果」） */
  rivalNarratives: boolean;
  /** 大家不再相信「启明岛人」这个身份（V1「如果」） */
  disbelief: boolean;
  /** 只有一个人被允许讲岛上的故事（V1「如果」） */
  oneStoryteller: boolean;
  /** 故事变成了「启明岛人比别人高贵」（V1「如果」） */
  superiority: boolean;
}

export interface Chapter10Result {
  /** 一代人以后，自称「启明岛人」的是：0 只有原来的人，1 两群人各说各的，2 所有人 */
  sharedIdentity: 0 | 1 | 2;
  /** 陶罐和果酒：0 没有了，1 隔着界线换，2 大家都有 */
  pottery: 0 | 1 | 2;
  /** 冲突的风险：0 低，1 有，2 高 */
  conflict: 0 | 1 | 2;
  /** 一起修水渠这种大事，能不能合作起来 */
  cooperation: boolean;
  /** 讲故事的人握着定身份、定节日的权力 */
  narrativePower: boolean;
}

/** V1：另一艘遇难的船上下来 20 个人 */
export const NEWCOMERS = 20;

export function runChapter10(input: Chapter10Input): Chapter10Result {
  const base: Record<Way10, Chapter10Result> = {
    // 失去了陶罐和果酒，还多了一群随时可能报复的邻居
    expel: { sharedIdentity: 0, pottery: 0, conflict: 2, cooperation: false, narrativePower: false },
    // 彼此提防，交换要全副武装站在界线两侧；几十年后觉得对方是「另一种人」
    divide: { sharedIdentity: 1, pottery: 1, conflict: 1, cooperation: false, narrativePower: false },
    // 一代人以后，两边的孩子都说「我是启明岛人」
    invite: { sharedIdentity: 2, pottery: 2, conflict: 0, cooperation: true, narrativePower: false },
    // 花了好几年才被接受，一旦接受，新身份属于每一个人
    newStory: { sharedIdentity: 2, pottery: 2, conflict: 0, cooperation: true, narrativePower: false },
  };
  let r: Chapter10Result = input.way ? { ...base[input.way] } : { sharedIdentity: 0, pottery: 0, conflict: 1, cooperation: true, narrativePower: false };
  const up = (n: number) => Math.min(2, n + 1) as 0 | 1 | 2;
  // 争夺叙事就是在争夺身份和权力
  if (input.rivalNarratives) r = { ...r, sharedIdentity: Math.min(r.sharedIdentity, 1) as 0 | 1 | 2, conflict: up(r.conflict) };
  // 故事松了，社会就容易散：合作变得非常困难
  if (input.disbelief) r = { ...r, sharedIdentity: 0, cooperation: false };
  // 共同身份变成排斥和歧视
  if (input.superiority) r = { ...r, conflict: up(r.conflict) };
  // 控制叙事，就是一种权力
  if (input.oneStoryteller) r = { ...r, narrativePower: true };
  return r;
}

export const chapter10Defaults: Chapter10Input = { way: null, rivalNarratives: false, disbelief: false, oneStoryteller: false, superiority: false };

export const chapter10: SimModel<Chapter10Input, Chapter10Result> = { chapterId: 10, defaults: chapter10Defaults, run: runChapter10 };

/* ─── 第 11 章 · 为什么我们那么在乎别人怎么看 ─── */

export type Way11 = 'buy' | 'refuse' | 'imitate' | 'pact';

export interface Chapter11Input {
  way: Way11 | null;
  /** 贝壳鞋一共只有 3 双（V1「如果」） */
  limited: boolean;
  /** 岛上开始比谁给水渠捐的鱼最多（V1「如果」） */
  charity: boolean;
  /** 孩子们不在同一个学堂，互相看不到（V1「如果」） */
  apart: boolean;
  /** 穿贝壳鞋的人都被认为「只会炫耀」（V1「如果」） */
  backlash: boolean;
}

export interface Chapter11Result {
  /** 第 1、2、3 周穿上贝壳鞋的孩子 */
  weeks: [number, number, number];
  /** 一双贝壳鞋几个贝壳 */
  price: number;
  /** 果果为这双鞋花掉的贝壳 */
  spent: number;
  /** 比赛还在继续吗：买了会迎来新款，只有家长们约定不买，比赛才停下来 */
  raceGoesOn: boolean;
  /** 仿做的鞋被孩子们一眼看出是假的 */
  fakeSpotted: boolean;
  /** 地位竞争带来的好处：比捐鱼时水渠修得更快 */
  publicGood: boolean;
}

/** V1：一双要 10 个贝壳，是普通草鞋的五倍 */
export const SHELL_SHOE_PRICE = 10;
export const PLAIN_SANDAL_PRICE = 2;
/** V1：一个月后，缝两圈贝壳的新款要 20 个 */
export const NEXT_MODEL_PRICE = 20;
/** V1：只有 3 双时，价格从 10 涨到 50 */
export const LIMITED_PRICE = 50;
/** 学堂里的孩子（V1：第三周除了小果和另外两个孩子，所有人都穿上了） */
export const PUPILS = 12;

export function runChapter11(input: Chapter11Input): Chapter11Result {
  // V1：第一周一个，第二周三个，第三周除了三个孩子都穿上了
  let weeks: [number, number, number] = [1, 3, PUPILS - 3];
  if (input.apart) weeks = [1, 1, 1];
  if (input.limited) weeks = [1, 2, 3];
  if (input.backlash) weeks = [1, 1, 0];
  const price = input.limited ? LIMITED_PRICE : SHELL_SHOE_PRICE;
  const spent = input.way === 'buy' ? price : 0;
  return {
    weeks,
    price,
    spent,
    raceGoesOn: input.way !== 'pact',
    fakeSpotted: input.way === 'imitate',
    publicGood: input.charity,
  };
}

export const chapter11Defaults: Chapter11Input = { way: null, limited: false, charity: false, apart: false, backlash: false };

export const chapter11: SimModel<Chapter11Input, Chapter11Result> = { chapterId: 11, defaults: chapter11Defaults, run: runChapter11 };

/* ─── 第 12 章 · 村庄为什么最后变成国家 ─── */

export type Way12 = 'villages' | 'voluntary' | 'state' | 'dynasty';

export interface Chapter12Input {
  way: Way12 | null;
  /** 人口：10、100、1 万、100 万（V1「观察结果」的四档） */
  population: number;
  /** 取消所有税，只靠自愿捐款（V1「如果」） */
  noTax: boolean;
  /** 官员可以随意决定收多少税（V1「如果」） */
  arbitraryTax: boolean;
  /** 岛上发明了文字和账本（V1「如果」） */
  writing: boolean;
  /** 人口从 100 万缩回 1000（V1「如果」） */
  shrink: boolean;
}

export interface Chapter12Result {
  /** 东村到西村的路修通了几成（0–1） */
  road: number;
  /** 海盗：0 少了，1 还有，2 很多 */
  pirates: 0 | 1 | 2;
  /** 秤统一了吗 */
  standardScales: boolean;
  /** 交上去的贝壳里，用在大家身上的比例（0–1） */
  publicShare: number;
  /** 这么多人靠什么维持秩序（V1 的四档） */
  order: 'faceToFace' | 'elders' | 'notEnough' | 'formal';
  /** 国家机器对这么多人来说太重了 */
  overbuilt: boolean;
  /** 法律写下来传到每个村，账本记清每户交了多少（V1：没有记账技术，就没有大国家） */
  written: boolean;
}

/** V1「观察结果」的四档人口 */
export const POPULATION_STEPS = [10, 100, 10_000, 1_000_000];

export function orderFor(population: number): Chapter12Result['order'] {
  if (population <= 10) return 'faceToFace';
  if (population <= 100) return 'elders';
  if (population < 1_000_000) return 'notEnough';
  return 'formal';
}

export function runChapter12(input: Chapter12Input): Chapter12Result {
  const population = input.shrink ? 1000 : input.population;
  const order = orderFor(population);
  const overbuilt = input.shrink && input.way === 'state';
  const way = input.noTax && (input.way === 'state' || input.way === 'dynasty') ? 'voluntary' : input.way;
  const written = input.writing;
  switch (way) {
    case 'villages':
      // 每村只修自己那一段，修出一条断断续续的路；海盗来了各自为战
      return { road: 1 / 3, pirates: 2, standardScales: false, publicShare: 1, order, overbuilt, written };
    case 'voluntary':
      // 人人都想享受，谁都不想掏钱：路修了一半就停了
      return { road: 0.5, pirates: 1, standardScales: false, publicShare: 1, order, overbuilt, written };
    case 'state':
      // 路修通了，海盗少了，秤也统一了；但要防着管钱的人乱花（官员随意定税时钱流进自己口袋）
      return {
        road: 1,
        pirates: 0,
        standardScales: true,
        publicShare: input.arbitraryTax ? 0.4 : 0.9,
        order,
        overbuilt,
        written,
      };
    case 'dynasty':
      // 效率很高，可收的越来越多，花在自己身上的也越来越多
      return { road: 1, pirates: 0, standardScales: true, publicShare: 0.4, order, overbuilt, written };
    case null:
      return { road: 0, pirates: 2, standardScales: false, publicShare: 1, order, overbuilt, written };
  }
}

export const chapter12Defaults: Chapter12Input = {
  way: null,
  population: 10_000,
  noTax: false,
  arbitraryTax: false,
  writing: false,
  shrink: false,
};

export const chapter12: SimModel<Chapter12Input, Chapter12Result> = { chapterId: 12, defaults: chapter12Defaults, run: runChapter12 };
