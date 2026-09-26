import type { SimModel } from './index.ts';

/**
 * 第五阶段（第 25–30 章）的模拟模型：宏观经济、通胀、央行、政府债务、储备货币、全球化。
 * V1 写明的数字（菜篮子、议事会的账、十座岛的兑换比例）照着算并由测试锁定；
 * 其余只描述方向，输出等级（0 低 … 2 高），不编精确数字。
 */

export type Level5 = 0 | 1 | 2;
const clamp = (n: number) => Math.max(0, Math.min(2, n)) as Level5;

/* ─── 第 25 章 · 为什么会有经济周期 ─── */

export type Way25 = 'wait' | 'publicWorks' | 'cutRates' | 'handouts';

export interface Chapter25Input {
  way: Way25 | null;
  /** 失业保险（V1「如果」） */
  unemploymentInsurance: boolean;
  /** 企业家突然对未来非常乐观（V1「如果」） */
  optimism: boolean;
  /** 外岛的人突然大量购买启明岛的布（V1「如果」） */
  exportBoom: boolean;
  /** 借钱修了一条通往荒山、没人用的路（V1「如果」） */
  uselessRoad: boolean;
}

export interface Chapter25Result {
  /** 三个月后岛上的生意：0 冷清，1 回暖，2 热闹 */
  activity: Level5;
  /** 失业的人 */
  unemployment: Level5;
  /** 多久能恢复：几个月、慢慢、好几年 */
  recovery: 'months' | 'slowly' | 'years';
  /** 议事会要借钱或加税 */
  councilBorrows: boolean;
  /** 一笔钱在岛上转了好几圈 */
  circulates: boolean;
  /** 留下了有用的东西（路、码头），还是只留下一笔债 */
  leavesAsset: boolean;
  /** 经济过热、物价开始涨 */
  overheating: boolean;
}

export function runChapter25(input: Chapter25Input): Chapter25Result {
  const base: Record<Way25, Chapter25Result> = {
    // 长期来看会恢复，可能要好几年
    wait: { activity: 0, unemployment: 2, recovery: 'years', councilBorrows: false, circulates: false, leavesAsset: false, overheating: false },
    // 工资拿去买面包、买衣服，最初那笔钱在岛上转了好几圈
    publicWorks: { activity: 2, unemployment: 0, recovery: 'months', councilBorrows: true, circulates: true, leavesAsset: true, overheating: false },
    // 太悲观时，利率再低也没人借：拉得动，推不动
    cutRates: { activity: 1, unemployment: 1, recovery: 'slowly', councilBorrows: false, circulates: false, leavesAsset: false, overheating: false },
    // 一部分人马上花，一部分人存起来
    handouts: { activity: 1, unemployment: 1, recovery: 'months', councilBorrows: true, circulates: true, leavesAsset: false, overheating: false },
  };
  let r: Chapter25Result = input.way ? { ...base[input.way] } : { ...base.wait };
  // 自动稳定器：向下的循环转得慢一点
  if (input.unemploymentInsurance) r = { ...r, unemployment: clamp(r.unemployment - 1), activity: clamp(r.activity + (r.activity === 0 ? 1 : 0)) };
  // 大家抢着借钱建厂：越来越热，过了头物价就涨
  if (input.optimism) r = { ...r, activity: 2, unemployment: 0, overheating: true };
  // 外国人的支出变成了本岛的收入
  if (input.exportBoom) r = { ...r, activity: clamp(r.activity + 1), unemployment: clamp(r.unemployment - 1), circulates: true };
  // 短期增加了就业，路没人用，只留下一笔债
  if (input.uselessRoad) r = { ...r, activity: clamp(Math.max(r.activity, 1)), councilBorrows: true, leavesAsset: false };
  return r;
}

export const chapter25Defaults: Chapter25Input = { way: null, unemploymentInsurance: false, optimism: false, exportBoom: false, uselessRoad: false };
export const chapter25: SimModel<Chapter25Input, Chapter25Result> = { chapterId: 25, defaults: chapter25Defaults, run: runChapter25 };

/* ─── 第 26 章 · 通胀是什么 ─── */

export type Way26 = 'raiseRates' | 'priceFreeze' | 'subsidies' | 'fixSupply';

/** V1 调查出来的六个原因 */
export type Cause26 = 'money' | 'oil' | 'shipping' | 'wages' | 'demand' | 'expectations';

export interface Chapter26Input {
  way: Way26 | null;
  /** 物价每年稳定上涨 2%（V1「如果」） */
  steady: boolean;
  /** 所有人都相信明年物价会涨 20%（V1「如果」） */
  expectTwenty: boolean;
  /** 物价每年下降 3%（V1「如果」） */
  deflation: boolean;
  /** 工资合同规定物价涨多少工资就涨多少（V1「如果」） */
  indexation: boolean;
}

export interface Chapter26Result {
  /** 标准菜篮子：前年、去年、今年 */
  baskets: [number, number, number];
  /** 今年涨了多少 */
  thisYear: number;
  /** 明年的菜篮子（V1 给了涨幅时才算） */
  nextBasket: number | null;
  /** 明年物价：-1 回落，0 涨得慢了，1 还在涨，2 涨得更快 */
  trend: -1 | 0 | 1 | 2;
  /** 这个办法对付的是哪几个原因 */
  addresses: Cause26[];
  /** 失业增加 */
  unemploymentUp: boolean;
  /** 货架空了 */
  shortages: boolean;
  /** 刹车更难 */
  hardToStop: boolean;
}

/** V1：标准菜篮子前年 100 元，去年 103 元，今年 115 元 */
export const BASKETS: [number, number, number] = [100, 103, 115];
/** V1：远方打仗，灯油价格翻了一倍；航线被风暴封了三个月 */
export const OIL_TIMES = 2;
export const SHIPPING_BLOCKED_MONTHS = 3;
/** V1「如果」的三种涨幅 */
export const STEADY_RATE = 0.02;
export const EXPECTED_RATE = 0.2;
export const DEFLATION_RATE = -0.03;

export function runChapter26(input: Chapter26Input): Chapter26Result {
  const thisYear = BASKETS[2] / BASKETS[1] - 1;
  const common = { baskets: BASKETS, thisYear, unemploymentUp: false, shortages: false, hardToStop: input.indexation };
  let r: Chapter26Result;
  switch (input.way) {
    case 'raiseRates':
      // 需求降温，涨得慢了；可油和航线的问题利率解决不了：物价还在涨，失业又增加了
      r = { ...common, nextBasket: null, trend: 0, addresses: ['money', 'demand', 'expectations'], unemploymentUp: true };
      break;
    case 'priceFreeze':
      // 价格被管住了，稀缺没有消失：货架空了
      r = { ...common, nextBasket: BASKETS[2], trend: 0, addresses: [], shortages: true };
      break;
    case 'subsidies':
      // 手里的钱又多了：火上浇油
      r = { ...common, nextBasket: null, trend: 2, addresses: [] };
      break;
    case 'fixSupply':
      // 治本但要花时间，只解决供应那一部分
      r = { ...common, nextBasket: null, trend: 0, addresses: ['oil', 'shipping'] };
      break;
    case null:
      r = { ...common, nextBasket: null, trend: 1, addresses: [] };
      break;
  }
  // V1「如果」给了明年的涨幅：直接算出明年的菜篮子
  const rate = input.expectTwenty ? EXPECTED_RATE : input.deflation ? DEFLATION_RATE : input.steady ? STEADY_RATE : null;
  if (rate !== null) r = { ...r, nextBasket: BASKETS[2] * (1 + rate), trend: rate > 0.1 ? 2 : rate < 0 ? -1 : 0 };
  if (input.indexation && r.trend >= 0) r = { ...r, trend: Math.min(2, r.trend + 1) as Chapter26Result['trend'] };
  return r;
}

export const chapter26Defaults: Chapter26Input = { way: null, steady: false, expectTwenty: false, deflation: false, indexation: false };
export const chapter26: SimModel<Chapter26Input, Chapter26Result> = { chapterId: 26, defaults: chapter26Defaults, run: runChapter26 };

/* ─── 第 27 章 · 央行在做什么 ─── */

export type Way27 = 'letFail' | 'rescueAll' | 'lendAgainstCollateral' | 'printForDepositors';

export interface Chapter27Input {
  way: Way27 | null;
  /** 利率已经降到零，大家还是不敢借钱（V1「如果」） */
  zeroLowerBound: boolean;
  /** 央行降息，银行同时收紧放贷标准（V1「如果」） */
  tighterLending: boolean;
  /** 议事会命令储备银行不停地印钱给议事会花（V1「如果」） */
  printForCouncil: boolean;
  /** 储备银行每次都出手救所有银行（V1「如果」） */
  alwaysRescue: boolean;
  /** 储备银行大幅提高利率（V1「如果」） */
  rateHike: boolean;
}

export interface Chapter27Result {
  /** 挤兑停了吗 */
  runStops: boolean;
  /** 健康的银行也被挤垮了 */
  healthyBanksFail: boolean;
  /** 资不抵债的银行：被有序关闭，还是靠着救助活下来 */
  badBanks: 'closed' | 'survive' | 'fail';
  /** 下一次更敢冒险（道德风险） */
  moralHazard: boolean;
  /** 物价可能大涨 */
  inflationRisk: Level5;
  /** 麦麦借不借得到钱：0 借不到，1 更难，2 借得到 */
  creditFlows: Level5;
  /** 启明岛的货币升值，出口商日子难过 */
  currencyUp: boolean;
  /** 经济：0 长期萧条，1 慢慢恢复，2 恢复 */
  economy: Level5;
}

export function runChapter27(input: Chapter27Input): Chapter27Result {
  const base: Record<Way27, Chapter27Result> = {
    // 恐慌不分好坏：健康的银行也被挤垮了
    letFail: { runStops: false, healthyBanksFail: true, badBanks: 'fail', moralHazard: false, inflationRisk: 0, creditFlows: 0, currencyUp: false, economy: 0 },
    // 挤兑停了，可资不抵债的也活下来了，闯了祸总有人兜底
    rescueAll: { runStops: true, healthyBanksFail: false, badBanks: 'survive', moralHazard: true, inflationRisk: 1, creditFlows: 2, currencyUp: false, economy: 2 },
    // 恐慌停了，纪律也还在
    lendAgainstCollateral: { runStops: true, healthyBanksFail: false, badBanks: 'closed', moralHazard: false, inflationRisk: 0, creditFlows: 2, currencyUp: false, economy: 2 },
    // 队伍散了，坏账还在，突然多出一大笔钱
    printForDepositors: { runStops: true, healthyBanksFail: false, badBanks: 'survive', moralHazard: true, inflationRisk: 2, creditFlows: 1, currencyUp: false, economy: 1 },
  };
  let r: Chapter27Result = input.way ? { ...base[input.way] } : { ...base.letFail };
  if (input.zeroLowerBound) r = { ...r, creditFlows: 0, economy: clamp(r.economy - 1) };
  if (input.tighterLending) r = { ...r, creditFlows: clamp(r.creditFlows - 1) };
  if (input.printForCouncil) r = { ...r, inflationRisk: 2 };
  if (input.alwaysRescue) r = { ...r, moralHazard: true };
  if (input.rateHike) r = { ...r, currencyUp: true, inflationRisk: clamp(r.inflationRisk - 1), economy: clamp(r.economy - 1) };
  return r;
}

export const chapter27Defaults: Chapter27Input = { way: null, zeroLowerBound: false, tighterLending: false, printForCouncil: false, alwaysRescue: false, rateHike: false };
export const chapter27: SimModel<Chapter27Input, Chapter27Result> = { chapterId: 27, defaults: chapter27Defaults, run: runChapter27 };

/* ─── 第 28 章 · 政府为什么会欠钱 ─── */

export type Way28 = 'port' | 'handout' | 'tax' | 'austerity';

export interface Chapter28Input {
  way: Way28 | null;
  /** 全岛的利率从 2% 涨到 8%（V1「如果」） */
  rateUp: boolean;
  /** 借的是赤石岛的货币（V1「如果」） */
  foreignCurrency: boolean;
  /** 岛上的老人越来越多（V1「如果」） */
  aging: boolean;
  /** 借来的钱有一半被挪用或浪费（V1「如果」） */
  halfWasted: boolean;
}

export interface Chapter28Result {
  /** 议事会欠的钱 */
  debt: number;
  /** 全岛一年的产出；V1 没给数字时为 null */
  output: number | null;
  /** 债务占产出的比例；产出不知道时为 null */
  ratio: number | null;
  /** 每年要付的利息 */
  interest: number;
  /** 利息占税收的比例 */
  interestShare: number;
  /** 各家各户今年的日子紧 */
  householdsSqueezed: boolean;
  /** 违约的危险 */
  defaultRisk: Level5;
  /** 赤字每年自动变大 */
  deficitGrows: boolean;
}

/** V1：一年收税约 1000 元，花出去约 1100 元，一共欠了 3000 元，全岛一年产出约 5000 元 */
export const TAXES = 1000;
export const SPENDING = 1100;
export const DEBT = 3000;
export const OUTPUT = 5000;
/** V1：借 1000 元修深水港，产出从 5000 涨到 6500 */
export const PORT_COST = 1000;
export const OUTPUT_WITH_PORT = 6500;
/** V1：削减开支，结果欠 2900 元，产出降到 4500 元 */
export const AUSTERITY_DEBT = 2900;
export const AUSTERITY_OUTPUT = 4500;
/** V1：利率从 2% 涨到 8% */
export const LOW_RATE = 0.02;
export const HIGH_RATE = 0.08;

export function runChapter28(input: Chapter28Input): Chapter28Result {
  const rate = input.rateUp ? HIGH_RATE : LOW_RATE;
  const withRatio = (debt: number, output: number | null) => ({ debt, output, ratio: output === null ? null : debt / output });
  let books: { debt: number; output: number | null; ratio: number | null };
  let householdsSqueezed = false;
  switch (input.way) {
    case 'port':
      // 一半被挪用：同样的债，只有一半变成了港口，未来的收入撑不住这笔债
      books = withRatio(DEBT + PORT_COST, input.halfWasted ? null : OUTPUT_WITH_PORT);
      break;
    case 'handout':
      // 过完节，没有留下能带来未来收入的东西；V1 没说产出变成多少
      books = withRatio(DEBT + PORT_COST, null);
      break;
    case 'tax':
      books = withRatio(DEBT, null);
      householdsSqueezed = true;
      break;
    case 'austerity':
      books = withRatio(AUSTERITY_DEBT, AUSTERITY_OUTPUT);
      break;
    case null:
      books = withRatio(DEBT, OUTPUT);
      break;
  }
  const interest = DEBT * rate;
  return {
    ...books,
    interest,
    interestShare: interest / TAXES,
    householdsSqueezed,
    defaultRisk: input.foreignCurrency ? 2 : input.rateUp || input.halfWasted ? 1 : 0,
    deficitGrows: input.aging,
  };
}

export const chapter28Defaults: Chapter28Input = { way: null, rateUp: false, foreignCurrency: false, aging: false, halfWasted: false };
export const chapter28: SimModel<Chapter28Input, Chapter28Result> = { chapterId: 28, defaults: chapter28Defaults, run: runChapter28 };

/* ─── 第 29 章 · 为什么全世界都用美元 ─── */

export type Way29 = 'keepUsing' | 'ownCurrency' | 'gold' | 'commonCurrency';

export interface Chapter29Input {
  way: Way29 | null;
  /** 启明岛的储备银行开始大量印钱（V1「如果」） */
  printing: boolean;
  /** 启明岛冻结了赤石岛存在那里的全部启明贝（V1「如果」） */
  freeze: boolean;
  /** 任何两种货币之间都能几乎免费、瞬间兑换（V1「如果」） */
  instantFx: boolean;
  /** 启明岛在群岛经济中的比重从一半降到四分之一（V1「如果」） */
  shrinking: boolean;
}

export interface Chapter29Result {
  /** 十座岛两两之间要算的兑换比例 */
  pairs: number;
  /** 都用启明贝结算时，只要算的比例 */
  pairsWithHub: number;
  /** 赤石岛的生意：0 做不成，1 变贵、变麻烦，2 方便 */
  tradeEase: Level5;
  /** 命运握在别人手里（启明岛的利率、政策、关系） */
  dependsOnQiming: boolean;
  /** 能跟着贸易变多吗（黄金不会跟着变多） */
  scalable: boolean;
  /** 要放弃自己的货币政策 */
  givesUpPolicy: boolean;
  /** 启明贝的地位：0 被替代，1 慢慢松动，2 稳固 */
  hubStrength: Level5;
}

/** V1：一共十座岛，两两之间就有 45 种兑换比例 */
export const ISLANDS = 10;
export const pairsAmong = (n: number) => (n * (n - 1)) / 2;

export function runChapter29(input: Chapter29Input): Chapter29Result {
  const common = { pairs: pairsAmong(ISLANDS), pairsWithHub: ISLANDS - 1 };
  const base: Record<Way29, Omit<Chapter29Result, 'pairs' | 'pairsWithHub'>> = {
    keepUsing: { tradeEase: 2, dependsOnQiming: true, scalable: true, givesUpPolicy: false, hubStrength: 2 },
    ownCurrency: { tradeEase: 0, dependsOnQiming: false, scalable: true, givesUpPolicy: false, hubStrength: 2 },
    gold: { tradeEase: 1, dependsOnQiming: false, scalable: false, givesUpPolicy: false, hubStrength: 2 },
    commonCurrency: { tradeEase: 2, dependsOnQiming: false, scalable: true, givesUpPolicy: true, hubStrength: 1 },
  };
  let r: Chapter29Result = { ...common, ...(input.way ? base[input.way] : base.keepUsing) };
  // 储备货币的地位建立在「它会保持稳定」的信任上
  if (input.printing) r = { ...r, hubStrength: clamp(r.hubStrength - 1) };
  // 把货币当武器：短期有力量，长期削弱网络效应
  if (input.freeze) r = { ...r, hubStrength: clamp(r.hubStrength - 1) };
  // 兑换几乎免费：大家都用同一种货币的好处变小了
  if (input.instantFx) r = { ...r, hubStrength: clamp(r.hubStrength - 1), tradeEase: 2 };
  // 惯性会让它继续用上很多年
  if (input.shrinking) r = { ...r, hubStrength: clamp(Math.max(1, r.hubStrength - 1)) };
  return r;
}

export const chapter29Defaults: Chapter29Input = { way: null, printing: false, freeze: false, instantFx: false, shrinking: false };
export const chapter29: SimModel<Chapter29Input, Chapter29Result> = { chapterId: 29, defaults: chapter29Defaults, run: runChapter29 };

/* ─── 第 30 章 · 全球化是什么 ─── */

export type Way30 = 'keepOpen' | 'buildFab' | 'tariffs' | 'diversify';

export interface Chapter30Input {
  way: Way30 | null;
  /** 海运费用涨了十倍（V1「如果」） */
  shippingTenfold: boolean;
  /** 全群岛的芯片只由一家工厂生产（V1「如果」） */
  singleFab: boolean;
  /** 纺织小镇吸引来了新的产业（V1「如果」） */
  newIndustry: boolean;
  /** 机器人让本岛和南岛生产一样便宜（V1「如果」） */
  robots: boolean;
}

export interface Chapter30Result {
  /** 岛机的价格，全在启明岛造时是 1 */
  phonePrice: number | null;
  /** 航线一断就全面停产 */
  stopsWhenBlocked: boolean;
  /** 纺织小镇：0 关门，1 一部分重新开工，2 热闹起来 */
  textileTown: Level5;
  /** 别的岛报复，造船厂失去了订单 */
  retaliation: boolean;
  /** 选举里的反弹 */
  backlash: boolean;
  /** 工厂搬回本岛 */
  reshoring: boolean;
  /** 搬回来的工厂里人很少 */
  fewJobs: boolean;
}

/** V1：全球分工让一台岛机只要全在启明岛造的三分之一 */
export const GLOBAL_PRICE = 1 / 3;
/** V1：海峡冲突，航线被封锁了半年 */
export const BLOCKADE_MONTHS = 6;

export function runChapter30(input: Chapter30Input): Chapter30Result {
  const base: Record<Way30, Chapter30Result> = {
    keepOpen: { phonePrice: GLOBAL_PRICE, stopsWhenBlocked: true, textileTown: 0, retaliation: false, backlash: true, reshoring: false, fewJobs: false },
    // 安全了很多，可岛机也变贵了（V1 没说贵多少）
    buildFab: { phonePrice: null, stopsWhenBlocked: false, textileTown: 0, retaliation: false, backlash: false, reshoring: true, fewJobs: false },
    tariffs: { phonePrice: null, stopsWhenBlocked: true, textileTown: 1, retaliation: true, backlash: false, reshoring: false, fewJobs: false },
    diversify: { phonePrice: null, stopsWhenBlocked: false, textileTown: 1, retaliation: false, backlash: false, reshoring: false, fewJobs: false },
  };
  let r: Chapter30Result = input.way ? { ...base[input.way] } : { ...base.keepOpen, backlash: false };
  // 运输太贵，一些分工就不划算了：工厂搬得离市场更近
  if (input.shippingTenfold) r = { ...r, phonePrice: null, reshoring: true };
  // 一家工厂出事，全群岛停摆
  if (input.singleFab) r = { ...r, stopsWhenBlocked: true };
  if (input.newIndustry) r = { ...r, textileTown: 2, backlash: false };
  // 工厂可能搬回来，可里面主要是机器人
  if (input.robots) r = { ...r, reshoring: true, fewJobs: true };
  return r;
}

export const chapter30Defaults: Chapter30Input = { way: null, shippingTenfold: false, singleFab: false, newIndustry: false, robots: false };
export const chapter30: SimModel<Chapter30Input, Chapter30Result> = { chapterId: 30, defaults: chapter30Defaults, run: runChapter30 };
