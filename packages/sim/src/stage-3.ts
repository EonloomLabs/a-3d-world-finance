import type { SimModel } from './index.ts';

/**
 * 第三阶段（第 13–18 章）的模拟模型：农业、城市、帝国、远程贸易、机器、公司。
 * V1 写明的数字用常量标出并由测试锁定；只描述了方向的结果输出等级（0 低 … 2 高），不编精确数字。
 */

/** 0 低（少、没有），1 中，2 高（多） */
export type Level3 = 0 | 1 | 2;

const clamp3 = (n: number) => Math.max(0, Math.min(2, n)) as Level3;

/* ─── 第 13 章 · 从猎人到农民 ─── */

export type Way13 = 'allFarm' | 'forage' | 'mixed' | 'trial';

export interface Chapter13Input {
  way: Way13 | null;
  /** 更好的犁，产量翻倍（V1「如果」） */
  betterPlow: boolean;
  /** 连续三年大旱（V1「如果」） */
  drought: boolean;
  /** 粮食可以储存很多年都不坏（V1「如果」） */
  storage: boolean;
  /** 一座采集岛和一座农业岛相遇（V1「如果」） */
  encounter: boolean;
}

export interface Chapter13Result {
  /** 一代人以后，人口是原来的几倍；V1 只说「越来越多」时为 null */
  populationTimes: number | null;
  /** 地里种着麦子的比例：0 没有，1 一部分，2 全岛 */
  farmland: Level3;
  /** 每天干活的时间 */
  workHours: Level3;
  /** 吃的东西有多丰富 */
  diet: Level3;
  /** 贫富和地位的差别 */
  inequality: Level3;
  /** 大旱之年挨饿的危险 */
  famine: Level3;
  /** 还能回到采集的日子吗 */
  canGoBack: boolean;
  /** 隔壁种地的岛人口是这边的几倍（只在不种地时出现） */
  neighborTimes: number | null;
  /** 每个人分到的粮食，几十年后比现在：-1 少，0 差不多，1 多 */
  foodPerPersonLater: -1 | 0 | 1;
  /** 采集的人失去了土地（采集岛遇上农业岛） */
  losesLand: boolean;
}

/** V1：全岛都种地，一代人以后人口翻了一倍 */
export const FARM_POPULATION_TIMES = 2;
/** V1：继续采集，几十年后隔壁种地的岛人口多了五倍 */
export const NEIGHBOR_TIMES = 5;

export function runChapter13(input: Chapter13Input): Chapter13Result {
  const base: Record<Way13, Chapter13Result> = {
    allFarm: { populationTimes: FARM_POPULATION_TIMES, farmland: 2, workHours: 2, diet: 0, inequality: 2, famine: 1, canGoBack: false, neighborTimes: null, foodPerPersonLater: 0, losesLand: false },
    forage: { populationTimes: 1, farmland: 0, workHours: 0, diet: 2, inequality: 0, famine: 0, canGoBack: true, neighborTimes: NEIGHBOR_TIMES, foodPerPersonLater: 0, losesLand: false },
    // 分散风险：旱年靠鱼，风暴季靠麦；可种地的人越来越多
    mixed: { populationTimes: null, farmland: 1, workHours: 1, diet: 1, inequality: 1, famine: 0, canGoBack: true, neighborTimes: null, foodPerPersonLater: 0, losesLand: false },
    // 越种越多，人口多到不种地就养不活：回不去了
    trial: { populationTimes: null, farmland: 2, workHours: 2, diet: 0, inequality: 1, famine: 1, canGoBack: false, neighborTimes: null, foodPerPersonLater: 0, losesLand: false },
  };
  if (!input.way) return { populationTimes: 1, farmland: 0, workHours: 0, diet: 2, inequality: 0, famine: 0, canGoBack: true, neighborTimes: null, foodPerPersonLater: 0, losesLand: false };
  let r = { ...base[input.way] };
  const farming = r.farmland > 0;
  // 马尔萨斯：产量翻倍，人口几十年后也跟着翻倍，每人分到的又回到原样
  if (input.betterPlow && farming) r = { ...r, populationTimes: r.populationTimes === null ? null : r.populationTimes * 2, foodPerPersonLater: 0 };
  // 被拴在地上：采集的人可以换个地方找吃的，越依赖种地，大旱打击越大
  if (input.drought) r = { ...r, famine: r.farmland };
  // 可以积累的财富，让贫富差距一代代放大
  if (input.storage && farming) r = { ...r, inequality: 2 };
  // 农业的胜利靠的是人多：两种岛相遇，采集的一方失去土地
  if (input.encounter) r = { ...r, losesLand: !farming };
  return r;
}

export const chapter13Defaults: Chapter13Input = { way: null, betterPlow: false, drought: false, storage: false, encounter: false };
export const chapter13: SimModel<Chapter13Input, Chapter13Result> = { chapterId: 13, defaults: chapter13Defaults, run: runChapter13 };

/* ─── 第 14 章 · 城市为什么会出现 ─── */

export type Way14 = 'backToFarm' | 'trade' | 'tax' | 'ignore';

export interface Chapter14Input {
  way: Way14 | null;
  /** 一个农民种的粮食能养活几个人（V1：从 1 个到 3 个） */
  feeds: number;
  /** 一场蝗灾，粮食完全没有剩余（V1「如果」） */
  locusts: boolean;
  /** 城和乡之间的路断了（V1「如果」） */
  roadCut: boolean;
  /** 城里越来越挤（V1「如果」） */
  crowded: boolean;
  /** 学者的新历法，播种时间更准（V1「如果」） */
  calendar: boolean;
}

export interface Chapter14Result {
  /** 每 feeds 个人里，最多几个可以不种地 */
  nonFarmersPerFarmer: number;
  /** 城：0 空了，1 在萎缩，2 稳住了，3 越来越大 */
  city: 0 | 1 | 2 | 3;
  /** 第二年的收成：-1 下降，0 差不多，1 提高 */
  harvest: -1 | 0 | 1;
  /** 农民的不满：0 没有，1 有，2 逃跑、藏粮甚至造反 */
  unrest: Level3;
  /** 城里的粮价 */
  foodPrice: Level3;
  /** 乡下的余粮卖不出去，烂在仓里 */
  grainRots: boolean;
  /** 瘟疫的危险 */
  plague: Level3;
}

/** V1：现在一个农民种出来的粮食，能养活三个人 */
export const FEEDS_PER_FARMER = 3;

export function runChapter14(input: Chapter14Input): Chapter14Result {
  const feeds = input.locusts ? 1 : Math.max(1, input.feeds);
  const nonFarmersPerFarmer = feeds - 1;
  // 没有剩余，就养不起不种地的人：城空了，工匠、学者回乡种地
  if (nonFarmersPerFarmer === 0) return { nonFarmersPerFarmer, city: 0, harvest: 0, unrest: 0, foodPrice: 2, grainRots: false, plague: 0 };
  const base: Record<Way14, Omit<Chapter14Result, 'nonFarmersPerFarmer' | 'plague'>> = {
    // 没人打铁犁、记账、看天象：第二年产量反而下降
    backToFarm: { city: 0, harvest: -1, unrest: 0, foodPrice: 1, grainRots: false },
    // 城和乡互相需要，一起变富
    trade: { city: 3, harvest: 1, unrest: 0, foodPrice: 1, grainRots: false },
    // 粮食稳定流进城里；收太多又不给好处，农民就会逃跑、藏粮
    tax: { city: 2, harvest: 0, unrest: 1, foodPrice: 1, grainRots: false },
    // 城里去远处买粮，粮价很高，城慢慢萎缩；乡下的余粮烂在仓里
    ignore: { city: 1, harvest: 0, unrest: 0, foodPrice: 2, grainRots: true },
  };
  let r: Chapter14Result = input.way
    ? { nonFarmersPerFarmer, plague: 0, ...base[input.way] }
    : { nonFarmersPerFarmer, city: 2, harvest: 0, unrest: 1, foodPrice: 1, grainRots: false, plague: 0 };
  // 城和乡谁也离不开谁：路一断，两边都受损
  if (input.roadCut && input.way !== 'backToFarm') r = { ...r, city: Math.min(r.city, 1) as Chapter14Result['city'], harvest: -1, grainRots: true, foodPrice: 2 };
  // 好的想法传得更快，病菌也传得更快
  if (input.crowded && r.city >= 2) r = { ...r, plague: 2 };
  // 知识本身就在生产剩余
  if (input.calendar) r = { ...r, harvest: Math.min(1, r.harvest + 1) as Chapter14Result['harvest'] };
  return r;
}

export const chapter14Defaults: Chapter14Input = { way: null, feeds: FEEDS_PER_FARMER, locusts: false, roadCut: false, crowded: false, calendar: false };
export const chapter14: SimModel<Chapter14Input, Chapter14Result> = { chapterId: 14, defaults: chapter14Defaults, run: runChapter14 };

/* ─── 第 15 章 · 帝国为什么会出现 ─── */

export type Way15 = 'armsRace' | 'strikeFirst' | 'tradeDeal' | 'alliance';

export interface Chapter15Input {
  way: Way15 | null;
  /** 两座岛之间隔着一片宽阔的大海（V1「如果」） */
  wideSea: boolean;
  /** 防守比进攻容易得多的新城墙（V1「如果」） */
  strongWalls: boolean;
  /** 两岛之间的贸易占了各自一半的收入（V1「如果」） */
  tradeHalf: boolean;
  /** 赤石岛连续三年大旱（V1「如果」） */
  longDrought: boolean;
}

export interface Chapter15Result {
  /** 启明岛卫队的人数；V1 只说「需要更多的兵」时为 null */
  guards: number | null;
  /** 打起来的危险 */
  warRisk: Level3;
  /** 老百姓的日子（花在武器上的越多越穷） */
  prosperity: Level3;
  /** 得到了赤石岛的铁矿 */
  ownsMine: boolean;
  /** 为了守住新土地还要继续扩张 */
  mustExpand: boolean;
  /** 盟约会把启明岛卷进别人的战争 */
  entangled: boolean;
  /** 打仗会失去的收入比例（0–1），只在 V1 给出时有值 */
  tradeAtStake: number;
}

/** V1：启明岛的卫队从两百人扩到五百人，继续扩军扩到一千人 */
export const GUARDS_AT_FIRST = 200;
export const GUARDS_THEN = 500;
export const GUARDS_ARMS_RACE = 1000;
/** V1：两岛之间的贸易占了各自一半的收入 */
export const TRADE_HALF = 0.5;

export function runChapter15(input: Chapter15Input): Chapter15Result {
  const tradeAtStake = input.tradeHalf ? TRADE_HALF : 0;
  const base: Record<Way15, Omit<Chapter15Result, 'tradeAtStake'>> = {
    armsRace: { guards: GUARDS_ARMS_RACE, warRisk: 2, prosperity: 0, ownsMine: false, mustExpand: false, entangled: false },
    strikeFirst: { guards: null, warRisk: 2, prosperity: 1, ownsMine: true, mustExpand: true, entangled: false },
    tradeDeal: { guards: GUARDS_THEN, warRisk: 0, prosperity: 2, ownsMine: false, mustExpand: false, entangled: false },
    alliance: { guards: GUARDS_THEN, warRisk: 1, prosperity: 1, ownsMine: false, mustExpand: false, entangled: true },
  };
  let r: Chapter15Result = input.way
    ? { ...base[input.way], tradeAtStake }
    : { guards: GUARDS_THEN, warRisk: 1, prosperity: 1, ownsMine: false, mustExpand: false, entangled: false, tradeAtStake };
  // 安全困境变弱：隔着大海、防守占优、贸易让打仗的代价变高
  if (input.wideSea) r = { ...r, warRisk: clamp3(r.warRisk - 1) };
  if (input.strongWalls) r = { ...r, warRisk: clamp3(r.warRisk - 1) };
  if (input.tradeHalf) r = { ...r, warRisk: clamp3(r.warRisk - 1) };
  // 危机是战争的温床，也是建立信任的机会：伸出援手时风险不升反降
  if (input.longDrought) r = { ...r, warRisk: input.way === 'tradeDeal' ? r.warRisk : clamp3(r.warRisk + 1) };
  return r;
}

export const chapter15Defaults: Chapter15Input = { way: null, wideSea: false, strongWalls: false, tradeHalf: false, longDrought: false };
export const chapter15: SimModel<Chapter15Input, Chapter15Result> = { chapterId: 15, defaults: chapter15Defaults, run: runChapter15 };

/* ─── 第 16 章 · 商人为什么会出现 ─── */

export type Way16 = 'carrySilver' | 'bill' | 'partners' | 'insurance';

export interface Chapter16Input {
  way: Way16 | null;
  /** 路上出事：遇上海盗或者船沉了 */
  mishap: boolean;
  /** 没有任何法庭处理跨国的商业纠纷（V1「如果」） */
  noCourt: boolean;
  /** 保险商收了保费，船沉时却跑路了（V1「如果」） */
  insurerFlees: boolean;
  /** 电报：消息几分钟就传到香料岛（V1「如果」） */
  telegraph: boolean;
  /** 一场瘟疫沿着商路传播（V1「如果」） */
  plague: boolean;
}

export interface Chapter16Result {
  /** 出事时果商损失的家当比例（0–1） */
  loss: number;
  /** 这个办法靠谁的信用撑着 */
  reliesOn: 'none' | 'banks' | 'partners' | 'insurer';
  /** 一起出钱的人（包括果商） */
  investors: number;
  /** 付给保险商的保费占货物价值的比例 */
  premium: number;
  /** 生意能做多远：0 只和熟人，1 几座岛，2 远洋 */
  reach: Level3;
  /** 两地价差：2 几十倍，1 缩小，0 很快趋于一致 */
  priceGap: Level3;
  /** 病菌沿着商路传播 */
  diseaseSpreads: boolean;
}

/** V1：找十个人一起出钱，每人只出十分之一 */
export const PARTNERS = 10;
/** V1：保费是货物价值的二十分之一 */
export const PREMIUM = 1 / 20;
/** V1：保险商同时给一百条船保险 */
export const INSURED_SHIPS = 100;

export function runChapter16(input: Chapter16Input): Chapter16Result {
  const reach: Level3 = input.noCourt ? 0 : 2;
  const common = { reach, priceGap: (input.telegraph ? 0 : 2) as Level3, diseaseSpreads: input.plague };
  const hit = input.mishap;
  switch (input.way) {
    case 'carrySilver':
      // 一次意外，就是全部的损失
      return { ...common, loss: hit ? 1 : 0, reliesOn: 'none', investors: 1, premium: 0 };
    case 'bill':
      // 海盗抢走写着她名字的汇票也没用；靠的是两边彼此信任的钱庄
      return { ...common, loss: 0, reliesOn: 'banks', investors: 1, premium: 0 };
    case 'partners':
      return { ...common, loss: hit ? 1 / PARTNERS : 0, reliesOn: 'partners', investors: PARTNERS, premium: 0 };
    case 'insurance':
      // 保险商跑路：保费白付，货也没了
      return { ...common, loss: hit ? (input.insurerFlees ? 1 : PREMIUM) : PREMIUM, reliesOn: 'insurer', investors: 1, premium: PREMIUM };
    case null:
      return { ...common, loss: hit ? 1 : 0, reliesOn: 'none', investors: 1, premium: 0 };
  }
}

export const chapter16Defaults: Chapter16Input = { way: null, mishap: true, noCourt: false, insurerFlees: false, telegraph: false, plague: false };
export const chapter16: SimModel<Chapter16Input, Chapter16Result> = { chapterId: 16, defaults: chapter16Defaults, run: runChapter16 };

/* ─── 第 17 章 · 机器为什么改变世界 ─── */

export type Way17 = 'adopt' | 'refuse' | 'gradual' | 'smash';

export interface Chapter17Input {
  way: Way17 | null;
  /** 机器只有一家作坊拥有（V1「如果」） */
  monopoly: boolean;
  /** 织工们组织起来和作坊主谈判（V1「如果」） */
  union: boolean;
  /** 能源从煤换成电（V1「如果」） */
  electricity: boolean;
  /** 所有孩子都要上学到 12 岁（V1「如果」） */
  schooling: boolean;
}

export interface Chapter17Result {
  /** 作坊里还在干活的人 */
  workers: number;
  /** 一周织出的布（匹） */
  boltsPerWeek: number;
  /** 布价是原来的几分之几；只有一家有机器时 V1 只说「不会降太多」，为 null */
  clothPrice: number | null;
  /** 这家作坊的织工里失业的人 */
  jobless: number;
  /** 岛上多出来的新工作 */
  newJobs: Level3;
  /** 作坊还开着吗 */
  open: boolean;
  /** 工时和工资：0 很苦，1 一般，2 工时短、工资高 */
  conditions: Level3;
  /** 生产率要过多少年才大幅上升（换成电时） */
  payoffYears: number | null;
  /** 孩子们在学堂还是在工厂 */
  kidsInSchool: boolean;
}

/** V1：100 个织工一周织 100 匹布 */
export const WEAVERS = 100;
export const HAND_BOLTS = 100;
/** V1：10 个工人照看机器，一周 1000 匹 */
export const MACHINE_WORKERS = 10;
export const MACHINE_BOLTS = 1000;
/** V1：电动机发明以后，过了二三十年生产率才大幅上升 */
export const ELECTRIC_PAYOFF_YEARS = 20;

export function runChapter17(input: Chapter17Input): Chapter17Result {
  const common = {
    payoffYears: input.electricity ? ELECTRIC_PAYOFF_YEARS : null,
    kidsInSchool: input.schooling,
    conditions: (input.union ? 2 : 1) as Level3,
  };
  // 机器的成本是手工的十分之一；只有一家有机器时，没有竞争，布价降不了多少
  const machinePrice = input.monopoly ? null : HAND_BOLTS / MACHINE_BOLTS;
  const machine = { workers: MACHINE_WORKERS, boltsPerWeek: MACHINE_BOLTS, clothPrice: machinePrice };
  switch (input.way) {
    case 'adopt':
      return { ...common, ...machine, jobless: WEAVERS - MACHINE_WORKERS, newJobs: 2, open: true };
    case 'refuse':
      // 一年后隔壁用上了机器，布卖得便宜十倍：作坊关门，100 个织工全部失业
      return { ...common, workers: 0, boltsPerWeek: 0, clothPrice: machinePrice, jobless: WEAVERS, newJobs: 1, open: false };
    case 'gradual':
      // 转型好几年，大部分织工找到了新工作
      return { ...common, ...machine, jobless: 0, newJobs: 2, open: true };
    case 'smash':
      // 机器被砸，几年后还是装满了全岛的作坊
      return { ...common, ...machine, jobless: WEAVERS - MACHINE_WORKERS, newJobs: 2, open: true, conditions: 0 };
    case null:
      return { ...common, workers: WEAVERS, boltsPerWeek: HAND_BOLTS, clothPrice: 1, jobless: 0, newJobs: 0, open: true };
  }
}

export const chapter17Defaults: Chapter17Input = { way: null, monopoly: false, union: false, electricity: false, schooling: false };
export const chapter17: SimModel<Chapter17Input, Chapter17Result> = { chapterId: 17, defaults: chapter17Defaults, run: runChapter17 };

/* ─── 第 18 章 · 公司为什么会出现 ─── */

export type Way18 = 'richFamilies' | 'bankLoan' | 'unlimited' | 'limited';

export interface Chapter18Input {
  way: Way18 | null;
  /** 取消有限责任，股东要赔到底（V1「如果」） */
  noLimited: boolean;
  /** 股份不能卖给别人（V1「如果」） */
  noTransfer: boolean;
  /** 经理人的奖金只看今年的利润（V1「如果」） */
  shortTermBonus: boolean;
  /** 公司可以由软件和 AI 来协调大部分工作（V1「如果」） */
  aiCoordination: boolean;
  /** 同一年，岛上还有五个人也想造铁路（V1「如果」） */
  rivals: boolean;
}

export interface Chapter18Result {
  /** 筹到的贝壳；V1 只说「一小部分」时为 null */
  raised: number | null;
  /** 铁路修到哪儿：0 没动工，1 只修了一小段，2 修了三分之一，3 修通 */
  railBuilt: 0 | 1 | 2 | 3;
  /** 卖出去的股份；V1 没说具体几份时为 null */
  sharesSold: number | null;
  /** 愿意出钱的人：0 几乎没有，1 少数胆大的富人，2 成百上千的普通人 */
  investors: Level3;
  /** 通车前就要开始付的利息 */
  interestBurden: boolean;
  /** 1000 个股东，谁来管 */
  whoManages: boolean;
  /** 几年后铁路问题百出（经理人只顾今年） */
  neglected: boolean;
  /** 借钱或卖股份要付出的代价：0 平常，1 更高（利息更高、要让出更多份额） */
  capitalCost: 0 | 1;
  /** 公司的边界会不会变（AI 协调时提出的问题） */
  boundaryQuestion: boolean;
}

/** V1：修环岛铁路一共需要 10 万个贝壳 */
export const RAILWAY_COST = 100_000;
/** V1：岛上最富有的家族，全部家当 5000 个贝壳 */
export const RICHEST_FAMILY = 5000;
/** V1：说服最富的家族全部出钱，凑到 3 万个 */
export const RICH_FAMILIES_RAISE = 30_000;
/** V1：分成 1000 份，每份 100 个贝壳 */
export const SHARES = 1000;
export const SHARE_PRICE = 100;
/** V1：阿渔买了 2 份，果果买了 5 份，学堂的老师买了 1 份 */
export const BUYERS = { ayu: 2, guoguo: 5, teacher: 1 };

export function runChapter18(input: Chapter18Input): Chapter18Result {
  const way = input.noLimited && input.way === 'limited' ? 'unlimited' : input.way;
  const common = {
    neglected: input.shortTermBonus,
    capitalCost: (input.rivals ? 1 : 0) as 0 | 1,
    boundaryQuestion: input.aiCoordination,
    interestBurden: false,
    whoManages: false,
  };
  switch (way) {
    case 'richFamilies':
      // 富豪们的钱再多，也有限：铁路修了三分之一，钱就用完了
      return { ...common, raised: RICH_FAMILIES_RAISE, railBuilt: 2, sharesSold: null, investors: 1 };
    case 'bankLoan':
      // 银行不敢借：从来没有过的项目，十几年才回本；借到了，通车前就要付利息
      return { ...common, raised: 0, railBuilt: 0, sharesSold: null, investors: 0, interestBurden: true };
    case 'unlimited':
      // 风险没有上限，只有少数胆大的富人买
      return { ...common, raised: null, railBuilt: 1, sharesSold: null, investors: 1 };
    case 'limited':
      // 股份不能转让、钱被锁几十年，愿意买的人就少得多
      return input.noTransfer
        ? { ...common, raised: null, railBuilt: 1, sharesSold: null, investors: 1 }
        : { ...common, raised: SHARES * SHARE_PRICE, railBuilt: 3, sharesSold: SHARES, investors: 2, whoManages: true };
    case null:
      return { ...common, raised: 0, railBuilt: 0, sharesSold: null, investors: 0 };
  }
}

export const chapter18Defaults: Chapter18Input = { way: null, noLimited: false, noTransfer: false, shortTermBonus: false, aiCoordination: false, rivals: false };
export const chapter18: SimModel<Chapter18Input, Chapter18Result> = { chapterId: 18, defaults: chapter18Defaults, run: runChapter18 };
