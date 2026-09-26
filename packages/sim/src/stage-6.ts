import type { SimModel } from './index.ts';

/**
 * 第六阶段（第 31–36 章）的模拟模型：平台、数据、区块链、AI Agent、机器人、World OS。
 * V1 写明的数字照着用并由测试锁定；其余只描述方向，输出等级（0 低 … 2 高），不编精确数字。
 */

export type Level6 = 0 | 1 | 2;
const clamp = (n: number) => Math.max(0, Math.min(2, n)) as Level6;

/* ─── 第 31 章 · 平台为什么会变得这么强 ─── */

export type Way31 = 'stay' | 'leave' | 'ownShop' | 'complain';

export interface Chapter31Input {
  way: Way31 | null;
  /** 卖家可以一键把商品、评价和顾客带到任何平台（V1「如果」） */
  portability: boolean;
  /** 卖家可以同时在岛市和海集上卖（V1「如果」） */
  multihoming: boolean;
  /** 大家直接和 AI 说「帮我买」（V1「如果」） */
  aiShopping: boolean;
  /** 岛市把佣金降到 1%（V1「如果」） */
  lowFee: boolean;
  /** 每年拿出几千亿去建数据中心（V1「如果」） */
  dataCenters: boolean;
}

export interface Chapter31Result {
  /** 阿织家要交的佣金（比例） */
  commission: number;
  /** 销量是原来的几分之几；V1 没给数字时为 null */
  sales: number | null;
  /** 利润：0 被吃掉，1 薄了，2 还行 */
  profit: Level6;
  /** 离不开这个平台的程度 */
  lockIn: Level6;
  /** 要花大量的钱做广告 */
  adSpend: boolean;
  /** 议事会调查要花几年；没有投诉时为 null */
  ruleYears: number | null;
  /** 平台之间比的还有算力、电力和土地 */
  heavy: boolean;
}

/** V1：佣金从 5% 提高到 15%；海集的佣金只有 3%；1% 是「如果」 */
export const OLD_FEE = 0.05;
export const NEW_FEE = 0.15;
export const RIVAL_FEE = 0.03;
export const LOW_FEE = 0.01;
/** V1：搬到海集，一个月下来销量只剩原来的十分之一 */
export const RIVAL_SALES = 0.1;
/** V1：两年以后，全岛八成的网上生意都在岛市上 */
export const MARKET_SHARE = 0.8;
/** V1：调查花了两年 */
export const RULE_YEARS = 2;

export function runChapter31(input: Chapter31Input): Chapter31Result {
  const fee = input.lowFee ? LOW_FEE : NEW_FEE;
  const base: Record<Way31, Chapter31Result> = {
    stay: { commission: fee, sales: 1, profit: 1, lockIn: 2, adSpend: false, ruleYears: null, heavy: false },
    // 不是海集不好，而是买家不在那里
    leave: { commission: RIVAL_FEE, sales: RIVAL_SALES, profit: 0, lockIn: 2, adSpend: false, ruleYears: null, heavy: false },
    ownShop: { commission: 0, sales: null, profit: 0, lockIn: 2, adSpend: true, ruleYears: null, heavy: false },
    // 规则可以约束权力，但往往来得很慢
    complain: { commission: fee, sales: 1, profit: 1, lockIn: 1, adSpend: false, ruleYears: RULE_YEARS, heavy: false },
  };
  let r: Chapter31Result = input.way ? { ...base[input.way] } : { commission: fee, sales: 1, profit: 0, lockIn: 2, adSpend: false, ruleYears: null, heavy: false };
  if (input.lowFee && r.commission === LOW_FEE) r = { ...r, profit: 2 };
  // 离开的代价变小，锁定变弱
  if (input.portability) r = { ...r, lockIn: 0, sales: r.sales === RIVAL_SALES ? null : r.sales };
  if (input.multihoming) r = { ...r, lockIn: clamp(r.lockIn - 1) };
  // 网络效应守得住一个时代，不一定守得住下一个
  if (input.aiShopping) r = { ...r, lockIn: clamp(r.lockIn - 1) };
  if (input.dataCenters) r = { ...r, heavy: true };
  return r;
}

export const chapter31Defaults: Chapter31Input = { way: null, portability: false, multihoming: false, aiShopping: false, lowFee: false, dataCenters: false };
export const chapter31: SimModel<Chapter31Input, Chapter31Result> = { chapterId: 31, defaults: chapter31Defaults, run: runChapter31 };

/* ─── 第 32 章 · 数据和算法 ─── */

export type Way32 = 'companies' | 'personal' | 'explain' | 'limits';

export interface Chapter32Input {
  way: Way32 | null;
  /** 算法的目标从「停留更久」改成「看完后更满意」（V1「如果」） */
  satisfaction: boolean;
  /** 每个人都能把自己的数据卖给平台（V1「如果」） */
  sellData: boolean;
  /** 全岛只有一个推荐算法（V1「如果」） */
  oneAlgorithm: boolean;
  /** 能看到算法打分的全部理由（V1「如果」） */
  transparency: boolean;
}

export interface Chapter32Result {
  /** 织星每天刷多少小时；有限时时为 null（到时间就提醒并限制） */
  screenHours: number | null;
  /** 同一张船票，果商家的女儿比朋友贵多少 */
  priceGap: number;
  /** 石头家的后代知道被拒的原因吗 */
  knowsWhy: boolean;
  /** 发现并更正了一条错误的数据 */
  errorFixed: boolean;
  /** 数据和算法集中在少数几家公司 */
  concentration: Level6;
  /** 一打开就弹同意书，大家看都不看 */
  consentFatigue: boolean;
  /** 有人造假数据去「刷分」 */
  gaming: boolean;
  /** 某些声音可能悄悄消失（控制叙事的权力） */
  narrativePower: boolean;
  /** 规则追在技术后面 */
  rulesLag: boolean;
}

/** V1：织星每天刷 5 个小时；票价贵了两成 */
export const SCREEN_HOURS = 5;
export const PRICE_GAP = 0.2;

export function runChapter32(input: Chapter32Input): Chapter32Result {
  const base: Record<Way32, Chapter32Result> = {
    companies: { screenHours: SCREEN_HOURS, priceGap: PRICE_GAP, knowsWhy: false, errorFixed: false, concentration: 2, consentFatigue: false, gaming: false, narrativePower: false, rulesLag: false },
    personal: { screenHours: SCREEN_HOURS, priceGap: PRICE_GAP, knowsWhy: false, errorFixed: false, concentration: 2, consentFatigue: true, gaming: false, narrativePower: false, rulesLag: false },
    explain: { screenHours: SCREEN_HOURS, priceGap: PRICE_GAP, knowsWhy: true, errorFixed: true, concentration: 1, consentFatigue: false, gaming: false, narrativePower: false, rulesLag: false },
    // 对未成年人限时、不许看人定价
    limits: { screenHours: null, priceGap: 0, knowsWhy: false, errorFixed: false, concentration: 1, consentFatigue: false, gaming: false, narrativePower: false, rulesLag: true },
  };
  let r: Chapter32Result = input.way ? { ...base[input.way] } : { ...base.companies };
  // 算法优化什么，就会得到什么：满意很难测量（V1 没说刷几小时）
  if (input.satisfaction) r = { ...r, screenHours: null };
  if (input.oneAlgorithm) r = { ...r, narrativePower: true, concentration: 2 };
  // 透明能纠正错误，也会引来钻空子的人
  if (input.transparency) r = { ...r, knowsWhy: true, errorFixed: true, gaming: true };
  return r;
}

export const chapter32Defaults: Chapter32Input = { way: null, satisfaction: false, sellData: false, oneAlgorithm: false, transparency: false };
export const chapter32: SimModel<Chapter32Input, Chapter32Result> = { chapterId: 32, defaults: chapter32Defaults, run: runChapter32 };

/* ─── 第 33 章 · 区块链和稳定币 ─── */

export type Way33 = 'banks' | 'reserveCoin' | 'publicLedger' | 'stablecoin';

export interface Chapter33Input {
  way: Way33 | null;
  /** 私钥弄丢了（V1「如果」） */
  lostKey: boolean;
  /** 稳定币发行机构储备不足（V1「如果」） */
  shortReserves: boolean;
  /** 一个国家的居民大量换成美元稳定币（V1「如果」） */
  dollarization: boolean;
  /** 房子、股票、债券都变成了链上的代币（V1「如果」） */
  tokenized: boolean;
  /** AI Agent 需要自己付钱（V1「如果」） */
  agentPays: boolean;
}

export interface Chapter33Result {
  /** 跨岛汇款要多久 */
  transferTime: 'days' | 'minutes' | 'instant';
  /** 账户可能被冻结 */
  freezable: boolean;
  /** 谁能看到每一笔钱 */
  whoSees: 'banks' | 'reserveBank' | 'everyone';
  /** 转错了、丢了钥匙，能追回吗 */
  recoverable: boolean;
  /** 价格剧烈波动，吸引投机者和骗子 */
  volatile: boolean;
  /** 账本上能写程序（货到自动付款） */
  programmable: boolean;
  /** 你信任的是谁 */
  trusts: 'banks' | 'reserveBank' | 'rules' | 'issuer';
  /** 数字时代的挤兑 */
  run: boolean;
  /** 本币需求在流失 */
  currencyOutflow: boolean;
  /** 链上的代币要链下的制度承认 */
  needsLaw: boolean;
  /** 一段程序也能自己付钱（AI Agent 付成百上千笔小额款项） */
  agentsCanPay: boolean;
}

/** V1：跨岛汇款要经过好几家银行，三天才到；支付公司被攻破，花了一个月才理清 */
export const BANK_TRANSFER_DAYS = 3;
/** V1：每发行 1 个稳定币，就在银行里存 1 启明贝作为储备 */
export const RESERVE_PER_COIN = 1;

export function runChapter33(input: Chapter33Input): Chapter33Result {
  const common = { run: false, currencyOutflow: input.dollarization, needsLaw: input.tokenized, agentsCanPay: false };
  const base: Record<Way33, Omit<Chapter33Result, 'run' | 'currencyOutflow' | 'needsLaw' | 'agentsCanPay'>> = {
    banks: { transferTime: 'days', freezable: true, whoSees: 'banks', recoverable: true, volatile: false, programmable: false, trusts: 'banks' },
    reserveCoin: { transferTime: 'instant', freezable: true, whoSees: 'reserveBank', recoverable: true, volatile: false, programmable: false, trusts: 'reserveBank' },
    publicLedger: { transferTime: 'minutes', freezable: false, whoSees: 'everyone', recoverable: false, volatile: true, programmable: true, trusts: 'rules' },
    stablecoin: { transferTime: 'minutes', freezable: false, whoSees: 'everyone', recoverable: false, volatile: false, programmable: true, trusts: 'issuer' },
  };
  let r: Chapter33Result = { ...common, ...(input.way ? base[input.way] : base.banks) };
  // 不需要信任任何人，一切都要自己负责
  if (input.lostKey && (r.trusts === 'rules' || r.trusts === 'issuer')) r = { ...r, recoverable: false };
  // 技术换了，挤兑的规律没有换
  if (input.shortReserves && input.way === 'stablecoin') r = { ...r, run: true };
  // 可编程的钱，可能首先是给程序用的钱：银行很难为一段程序开户
  if (input.agentPays) r = { ...r, agentsCanPay: r.programmable };
  return r;
}

export const chapter33Defaults: Chapter33Input = { way: null, lostKey: false, shortReserves: false, dollarization: false, tokenized: false, agentPays: false };
export const chapter33: SimModel<Chapter33Input, Chapter33Result> = { chapterId: 33, defaults: chapter33Defaults, run: runChapter33 };

/* ─── 第 34 章 · AI Agent 和公司的边界 ─── */

export type Way34 = 'automate' | 'approve' | 'noAgent' | 'shrink';

export interface Chapter34Input {
  way: Way34 | null;
  /** Agent 可以自己开账户、签合同（V1「如果」） */
  agentsSign: boolean;
  /** 采购都在 Agent 和 Agent 之间以机器速度完成（V1「如果」） */
  machineSpeed: boolean;
  /** 所有公司都用同一家的 AI 模型（V1「如果」） */
  oneModel: boolean;
  /** 那 30 个人每人都配上了几个 Agent（V1「如果」） */
  augmented: boolean;
}

export interface Chapter34Result {
  /** 办公楼里还剩几个人；V1 只说「几个人」时为 null */
  staff: number | null;
  /** 出了一次大错：下单 10000 个而不是 1000 个 */
  bigMistake: boolean;
  /** 出了错，谁来负责说不清 */
  whoIsLiable: boolean;
  /** 审批的人大多只是点「同意」 */
  rubberStamp: boolean;
  /** 对手的价格比你低多少 */
  rivalCheaper: number;
  /** 对手交货比你快几倍 */
  rivalFaster: number;
  /** 离不开少数几家 Agent 服务商 */
  dependsOnVendors: boolean;
  /** 几分钟里把价格推高十倍的风险 */
  flashRisk: boolean;
  /** 一个模型的错误在所有公司同时出现 */
  sharedFailure: boolean;
}

/** V1：采购部 10 人、市场部 10 人、分析部 5 人、仓库 5 人 */
export const DEPARTMENTS = { purchasing: 10, marketing: 10, analysis: 5, warehouse: 5 };
export const STAFF = DEPARTMENTS.purchasing + DEPARTMENTS.marketing + DEPARTMENTS.analysis + DEPARTMENTS.warehouse;
/** V1：Agent 的目标：成本控制在 5000 元以内；37 种零件、64 家供应商、问了 12 家、选了 5 家；40 分钟 */
export const AGENT_BUDGET = 5000;
export const AGENT_RUN = { parts: 37, suppliers: 64, asked: 12, chosen: 5, minutes: 40 };
/** V1：理解错了，下单了 10000 个零件而不是 1000 个 */
export const WRONG_ORDER = 10_000;
export const RIGHT_ORDER = 1000;
/** V1：超过 500 元的订单要人看一眼 */
export const APPROVAL_LIMIT = 500;
/** V1：用了 Agent 的对手价格低了两成，交货快了一倍 */
export const RIVAL_DISCOUNT = 0.2;
export const RIVAL_SPEED = 2;

export function runChapter34(input: Chapter34Input): Chapter34Result {
  const none = { bigMistake: false, whoIsLiable: false, rubberStamp: false, rivalCheaper: 0, rivalFaster: 1, dependsOnVendors: false, flashRisk: input.machineSpeed, sharedFailure: input.oneModel };
  let r: Chapter34Result;
  switch (input.way) {
    case 'automate':
      // 裁掉采购部和市场部
      r = { ...none, staff: STAFF - DEPARTMENTS.purchasing - DEPARTMENTS.marketing, bigMistake: true, whoIsLiable: true };
      break;
    case 'approve':
      r = { ...none, staff: STAFF, rubberStamp: true };
      break;
    case 'noAgent':
      // 蒸汽机的故事又一次上演
      r = { ...none, staff: STAFF, rivalCheaper: RIVAL_DISCOUNT, rivalFaster: RIVAL_SPEED };
      break;
    case 'shrink':
      r = { ...none, staff: null, dependsOnVendors: true };
      break;
    case null:
      r = { ...none, staff: STAFF };
      break;
  }
  // 像公司一样被法律创造出来的「人」：违约了谁负责
  if (input.agentsSign) r = { ...r, whoIsLiable: true };
  // AI 替代的往往是任务，不一定是整个职业
  if (input.augmented) r = { ...r, staff: STAFF };
  return r;
}

export const chapter34Defaults: Chapter34Input = { way: null, agentsSign: false, machineSpeed: false, oneModel: false, augmented: false };
export const chapter34: SimModel<Chapter34Input, Chapter34Result> = { chapterId: 34, defaults: chapter34Defaults, run: runChapter34 };

/* ─── 第 35 章 · 机器人和收入分配 ─── */

export type Way35 = 'market' | 'robotTax' | 'basicIncome' | 'publicEquity' | 'shorterWeek';

export interface Chapter35Input {
  way: Way35 | null;
  /** 机器人便宜到每个家庭都能买一台（V1「如果」） */
  cheapRobots: boolean;
  /** 全岛的机器人只归三家公司（V1「如果」） */
  threeOwners: boolean;
  /** 机器人由工人合作社共同拥有（V1「如果」） */
  coops: boolean;
  /** 不再需要工作就能过上体面的生活（V1「如果」） */
  noNeedToWork: boolean;
  /** 生产率每年多涨 2 个百分点（V1「如果」） */
  productivityBoost: boolean;
}

export interface Chapter35Result {
  /** 机器生产的商品比例 */
  machineShare: number;
  /** 贫富差距：0 缩小，1 差不多，2 急剧扩大 */
  inequality: Level6;
  /** 技术进步的速度：0 变慢，1 照常，2 最快 */
  techPace: Level6;
  /** 机器人的收入主要流向谁 */
  incomeTo: 'owners' | 'everyone' | 'workers' | 'mixed';
  /** 每周工作多少小时；没有改变时为 null */
  weeklyHours: number | null;
  /** 这个办法最难回答的问题（场景里写成文字） */
  hardQuestion: 'whoBuys' | 'whatIsRobot' | 'whereMoney' | 'whoManages' | 'wageEnough' | 'howToShare';
  /** 经济每年多长几个百分点 */
  extraGrowth: number;
  /** 权力随生产集中 */
  powerConcentrated: boolean;
  /** 人从哪里获得意义、身份和尊重 */
  meaningQuestion: boolean;
}

/** V1：全岛 80% 的商品由机器生产；每人每周只工作 20 小时；生产率每年多涨 2 个百分点 */
export const MACHINE_SHARE = 0.8;
export const SHORT_WEEK = 20;
export const EXTRA_GROWTH = 0.02;

export function runChapter35(input: Chapter35Input): Chapter35Result {
  const common = { machineShare: MACHINE_SHARE, weeklyHours: null, extraGrowth: input.productivityBoost ? EXTRA_GROWTH : 0, powerConcentrated: input.threeOwners, meaningQuestion: input.noNeedToWork };
  const base: Record<Way35, Omit<Chapter35Result, keyof typeof common>> = {
    market: { inequality: 2, techPace: 2, incomeTo: 'owners', hardQuestion: 'whoBuys' },
    robotTax: { inequality: 1, techPace: 0, incomeTo: 'mixed', hardQuestion: 'whatIsRobot' },
    basicIncome: { inequality: 0, techPace: 2, incomeTo: 'everyone', hardQuestion: 'whereMoney' },
    publicEquity: { inequality: 0, techPace: 2, incomeTo: 'everyone', hardQuestion: 'whoManages' },
    shorterWeek: { inequality: 1, techPace: 1, incomeTo: 'workers', hardQuestion: 'wageEnough' },
  };
  let r: Chapter35Result = { ...common, ...(input.way ? base[input.way] : { inequality: 2 as Level6, techPace: 2 as Level6, incomeTo: 'owners' as const, hardQuestion: 'howToShare' as const }) };
  if (input.way === 'shorterWeek') r = { ...r, weeklyHours: SHORT_WEEK };
  // 资本分散了，分配的问题就轻很多
  if (input.cheapRobots) r = { ...r, inequality: clamp(r.inequality - 1) };
  // 同样的技术，放在不同的所有权结构下，结果可能完全相反
  if (input.coops) r = { ...r, inequality: 0, incomeTo: 'workers' };
  if (input.threeOwners) r = { ...r, inequality: 2, incomeTo: 'owners' };
  return r;
}

export const chapter35Defaults: Chapter35Input = { way: null, cheapRobots: false, threeOwners: false, coops: false, noNeedToWork: false, productivityBoost: false };
export const chapter35: SimModel<Chapter35Input, Chapter35Result> = { chapterId: 35, defaults: chapter35Defaults, run: runChapter35 };

/* ─── 第 36 章 · World OS ─── */

export type Way36 = 'greed' | 'belief' | 'rules' | 'globalMoney' | 'all';

/** 七层模型（和课程数据里的层一一对应） */
export type Layer = 'physical' | 'economic' | 'financial' | 'institutional' | 'social' | 'cognitive' | 'technological';

export interface Chapter36Input {
  way: Way36 | null;
  /** AI 让一半的办公室工作不再需要人（V1「如果」） */
  aiOffice: boolean;
  /** 海平面上升，失去三分之一的土地（V1「如果」） */
  seaRise: boolean;
  /** 老人越来越多，年轻人越来越少（V1「如果」） */
  aging: boolean;
  /** 一种全世界都能直接使用的数字货币（V1「如果」） */
  globalCoin: boolean;
}

export interface Chapter36Result {
  /** 这个解释落在哪几层 */
  layers: Layer[];
  /** 这个解释还缺什么（V1 每个选项后面的追问） */
  followUp: 'why-dared' | 'why-regulators' | 'where-money' | 'why-global' | null;
  /** 「如果」从哪一层开始传 */
  shockStartsAt: Layer | null;
}

/** V1：上岛第一天 10 个人；今天 80 亿人 */
export const FIRST_DAY_PEOPLE = 10;
export const PEOPLE_TODAY = 8_000_000_000;

export function runChapter36(input: Chapter36Input): Chapter36Result {
  const byWay: Record<Way36, Omit<Chapter36Result, 'shockStartsAt'>> = {
    greed: { layers: ['financial'], followUp: 'why-dared' },
    belief: { layers: ['cognitive'], followUp: 'why-regulators' },
    rules: { layers: ['institutional'], followUp: 'where-money' },
    // 全球层：各国的储蓄和外汇储备涌进来，压低了利率
    globalMoney: { layers: ['economic', 'financial'], followUp: 'why-global' },
    all: { layers: ['financial', 'cognitive', 'institutional', 'economic'], followUp: null },
  };
  const r = input.way ? byWay[input.way] : { layers: [] as Layer[], followUp: null };
  const shockStartsAt: Layer | null = input.aiOffice ? 'technological' : input.seaRise ? 'physical' : input.aging ? 'social' : input.globalCoin ? 'financial' : null;
  return { ...r, shockStartsAt };
}

export const chapter36Defaults: Chapter36Input = { way: null, aiOffice: false, seaRise: false, aging: false, globalCoin: false };
export const chapter36: SimModel<Chapter36Input, Chapter36Result> = { chapterId: 36, defaults: chapter36Defaults, run: runChapter36 };
