import type { SimModel } from './index.ts';

/**
 * 第四阶段（第 19–24 章）的模拟模型：信用、银行、利率、股票、对冲与保险、泡沫。
 * V1 写明的数字和算法（复利、按利润和回报率估价、保底权利）照着算并由测试锁定；
 * 只描述了方向的结果输出等级或 null，不编精确数字。
 */

export type Level4 = 0 | 1 | 2;

/* ─── 第 19 章 · 信用为什么会出现 ─── */

export type Way19 = 'save' | 'relatives' | 'bank' | 'investor';

export interface Chapter19Input {
  way: Way19 | null;
  /** 贷款年利率从 10% 涨到 40%（V1「如果」） */
  highRate: boolean;
  /** 借来的钱办了一场生日宴（V1「如果」） */
  spentOnParty: boolean;
  /** 开店第三个月港口发了大水（V1「如果」） */
  flood: boolean;
  /** 没有烤炉可以抵押，也没有信用记录（V1「如果」） */
  noCollateral: boolean;
  /** 全岛一百个人同时借钱开面包店（V1「如果」） */
  everyoneBorrows: boolean;
}

export interface Chapter19Result {
  /** 几个月以后开张；开不成时为 null */
  opensInMonths: number | null;
  /** 借到（或拿到投资）多少元 */
  raised: number;
  /** 还差多少元 */
  shortfall: number;
  /** 每个月还银行多少元；V1 只说「大幅增加」时为 null */
  monthlyPayment: number | null;
  /** 开张以后每个月到手多少元；V1 没给数字时为 null */
  monthlyKept: number | null;
  /** 要一直分出去的利润比例 */
  profitShared: number;
  /** 港口的店面还在吗 */
  keepsShop: boolean;
  /** 还不上贷款，烤炉被收走 */
  loseOven: boolean;
  /** 银行也亏了钱（二手烤炉卖不回 80 元） */
  bankLoses: boolean;
  /** 借得到吗：0 借不到，1 只肯高利率借，2 借得到 */
  access: Level4;
  /** 一批人同时还不上：整个社会的事 */
  systemic: boolean;
}

/** V1：大烤炉 60 元、店面押金和装修 25 元、第一批材料 15 元 */
export const SHOP_COSTS = { oven: 60, shop: 25, supplies: 15 };
export const SHOP_TOTAL = SHOP_COSTS.oven + SHOP_COSTS.shop + SHOP_COSTS.supplies;
/** V1：在家烤每月赚 10 元，开店以后每月 25 元 */
export const HOME_PROFIT = 10;
export const SHOP_PROFIT = 25;
/** V1：攒了三年只有 20 元，每月能存 5 元 */
export const SAVED = 20;
export const MONTHLY_SAVING = 5;
/** V1：舅舅借了 30，表姐借了 20 */
export const RELATIVES = { uncle: 30, cousin: 20 };
/** V1：银行贷款 80 元，年利率 10%，两年还清，每个月还 4 元 */
export const LOAN = { amount: 80, rate: 0.1, years: 2, monthly: 4 };
/** V1：投资人出 80 元，换走以后利润的一半 */
export const INVESTOR_SHARE = 0.5;

export function runChapter19(input: Chapter19Input): Chapter19Result {
  const need = SHOP_TOTAL - SAVED;
  const base = {
    shortfall: 0,
    profitShared: 0,
    keepsShop: true,
    loseOven: false,
    bankLoses: false,
    access: 2 as Level4,
    systemic: input.everyoneBorrows,
    monthlyPayment: null,
    monthlyKept: null,
  };
  switch (input.way) {
    case 'save':
      // 16 个月后店面早已租出去了
      return { ...base, opensInMonths: need / MONTHLY_SAVING, raised: 0, keepsShop: false };
    case 'relatives': {
      const raised = RELATIVES.uncle + RELATIVES.cousin;
      return { ...base, opensInMonths: null, raised, shortfall: need - raised };
    }
    case 'bank': {
      // 没有抵押、没有记录：银行不敢借，或者只肯用很高的利率借
      if (input.noCollateral) return { ...base, opensInMonths: null, raised: 0, shortfall: need, access: 0 };
      const payment = input.highRate ? null : LOAN.monthly;
      // 借钱办宴会：钱花掉了，没有带来收入，还款只能从原来的收入里挤
      const kept = input.spentOnParty ? (payment === null ? null : HOME_PROFIT - payment) : payment === null ? null : SHOP_PROFIT - payment;
      if (input.flood) {
        return { ...base, opensInMonths: 1, raised: LOAN.amount, monthlyPayment: payment, monthlyKept: 0, keepsShop: false, loseOven: true, bankLoses: true };
      }
      return { ...base, opensInMonths: input.spentOnParty ? null : 1, raised: LOAN.amount, monthlyPayment: payment, monthlyKept: kept };
    }
    case 'investor':
      return { ...base, opensInMonths: 1, raised: need, profitShared: INVESTOR_SHARE, monthlyKept: SHOP_PROFIT * (1 - INVESTOR_SHARE) };
    case null:
      return { ...base, opensInMonths: null, raised: 0, shortfall: need };
  }
}

export const chapter19Defaults: Chapter19Input = { way: null, highRate: false, spentOnParty: false, flood: false, noCollateral: false, everyoneBorrows: false };
export const chapter19: SimModel<Chapter19Input, Chapter19Result> = { chapterId: 19, defaults: chapter19Defaults, run: runChapter19 };

/* ─── 第 20 章 · 银行为什么会出现 ─── */

export type Way20 = 'close' | 'fireSale' | 'openBooks' | 'lender';

export interface BalanceSheet {
  cash: number;
  /** 各笔贷款 */
  loans: { name: string; amount: number }[];
  deposits: number;
  equity: number;
}

export interface Chapter20Input {
  way: Way20 | null;
  /** 所有钱都借给了阿渔一个人（V1「如果」） */
  concentrated: boolean;
  /** 小算家自己的钱从 10 元增加到 40 元（V1「如果」） */
  thickCapital: boolean;
  /** 存款保险（V1「如果」） */
  depositInsurance: boolean;
  /** 用短期存款买了 30 年期的债券，然后利率大涨（V1「如果」） */
  longBonds: boolean;
}

export interface Chapter20Result {
  before: BalanceSheet;
  after: BalanceSheet;
  /** 排队的人想取走的存款 */
  wantOut: number;
  /** 金库里的现金 */
  vault: number;
  /** 急卖贷款换来的现金 */
  fireSaleCash: number | null;
  /** 挤兑之后银行自己的钱还剩多少（负数就是资不抵债） */
  equityAfter: number;
  /** 阿渔的贷款损失 30 元以后，自己的钱还剩多少（只在比较安全垫时有值） */
  equityAfterAyuLoss: number | null;
  /** 贷款都在阿渔一个人身上：他的船一沉，银行就完了 */
  concentrated: boolean;
  /** 长期债券跌价：一有人来取钱就只能亏本卖 */
  bondLoss: boolean;
  /** 队伍：0 散了，1 一部分人还在排，2 传到别的银行 */
  queue: Level4;
  /** 有人在关键时刻借出现金（最后贷款人） */
  lenderOfLastResort: boolean;
  /** 银行更敢冒险了（存款保险带来的道德风险） */
  moralHazard: boolean;
}

/** V1：贷款之前的账本 */
export const BANK_BEFORE: BalanceSheet = { cash: 20, loans: [{ name: '借给阿渔的贷款', amount: 80 }], deposits: 90, equity: 10 };
/** V1：给麦麦贷款 80 元以后，资产和负债两边同时多了 80 */
export const MAIMAI_LOAN = 80;
/** V1：富商只肯出六成的价钱 */
export const FIRE_SALE_RATIO = 0.6;
/** V1：阿渔的贷款损失 30 元，自己的钱 10 元时变成负 20，40 元时还剩 10 */
export const AYU_LOSS = 30;
export const THICK_EQUITY = 40;

export function balanceAfterLoan(before: BalanceSheet): BalanceSheet {
  return { ...before, loans: [...before.loans, { name: '借给麦麦的贷款', amount: MAIMAI_LOAN }], deposits: before.deposits + MAIMAI_LOAN };
}

export const totalAssets = (b: BalanceSheet) => b.cash + b.loans.reduce((sum, l) => sum + l.amount, 0);

export function runChapter20(input: Chapter20Input): Chapter20Result {
  const equity = input.thickCapital ? THICK_EQUITY : BANK_BEFORE.equity;
  // 自己多出的钱放在金库里，账本两边照样平
  const before: BalanceSheet = { ...BANK_BEFORE, equity, cash: BANK_BEFORE.cash + (equity - BANK_BEFORE.equity) };
  const after = balanceAfterLoan(before);
  const loans = after.loans.reduce((sum, l) => sum + l.amount, 0);
  const common = {
    before,
    after,
    wantOut: after.deposits,
    vault: after.cash,
    fireSaleCash: null,
    equityAfter: equity,
    equityAfterAyuLoss: input.thickCapital ? equity - AYU_LOSS : null,
    concentrated: input.concentrated,
    bondLoss: input.longBonds,
    lenderOfLastResort: false,
    moralHazard: input.depositInsurance,
  };
  // 存款保险：挤兑基本消失
  if (input.depositInsurance) return { ...common, queue: 0 };
  switch (input.way) {
    case 'close':
      // 恐慌会传染：一家关门，别的银行门口也排起了长队
      return { ...common, queue: 2 };
    case 'fireSale': {
      // 贱卖资产：缺现金的银行变成了资不抵债的银行
      const cash = loans * FIRE_SALE_RATIO;
      return { ...common, fireSaleCash: cash, equityAfter: equity - (loans - cash), queue: 1 };
    }
    case 'openBooks':
      // 道理未必跑得过谣言
      return { ...common, queue: 1 };
    case 'lender':
      return { ...common, queue: 0, lenderOfLastResort: true };
    case null:
      return { ...common, queue: 2 };
  }
}

export const chapter20Defaults: Chapter20Input = { way: null, concentrated: false, thickCapital: false, depositInsurance: false, longBonds: false };
export const chapter20: SimModel<Chapter20Input, Chapter20Result> = { chapterId: 20, defaults: chapter20Defaults, run: runChapter20 };

/* ─── 第 21 章 · 利率是什么 ─── */

export type Way21 = 'takeA' | 'takeB' | 'dependsRate' | 'dependsTrust';

export interface Chapter21Input {
  way: Way21 | null;
  /** 银行的年利率（V1 用了 5% 和 8%） */
  rate: number;
  /** 物价每年上涨 5%（V1「如果」） */
  inflation: boolean;
  /** 小算银行被传出可能倒闭（V1「如果」） */
  rumor: boolean;
  /** 每年存 10 元，从 18 岁存到 65 岁（V1「如果」） */
  saving: boolean;
}

export interface Chapter21Result {
  /** 今天的 100 元存 10 年，变成多少 */
  aIn10Years: number;
  /** B：10 年后拿到的钱 */
  b: number;
  /** B 相当于每年多少利率 */
  impliedRate: number;
  /** 哪个更划算 */
  better: 'A' | 'B' | 'same';
  /** 扣掉物价上涨以后的实际利率 */
  realRate: number;
  /** 存款人要求更高的利率 */
  demandsMore: boolean;
  /** 每年存 10 元，47 年后账户里有多少（只在存钱时有值） */
  savingsAt65: number | null;
  /** 47 年一共存进去多少 */
  deposited: number | null;
}

/** V1：A 今天拿 100 元，B 10 年后拿 200 元 */
export const OPTION_A = 100;
export const OPTION_B = 200;
export const YEARS = 10;
/** V1：物价每年上涨 5% */
export const INFLATION = 0.05;
/** V1：每年存 10 元，从 18 岁存到 65 岁 */
export const YEARLY_SAVING = 10;
export const SAVING_YEARS = 65 - 18;

/** 复利：本金每年按 rate 长大，利息留在账户里继续生利息 */
export const grow = (principal: number, rate: number, years: number) => principal * (1 + rate) ** years;

/** 每年年末存 payment 元，存 years 年，最后账户里有多少 */
export const saveEveryYear = (payment: number, rate: number, years: number) =>
  rate === 0 ? payment * years : (payment * ((1 + rate) ** years - 1)) / rate;

export function runChapter21(input: Chapter21Input): Chapter21Result {
  const aIn10Years = grow(OPTION_A, input.rate, YEARS);
  const impliedRate = (OPTION_B / OPTION_A) ** (1 / YEARS) - 1;
  const diff = aIn10Years - OPTION_B;
  const better = Math.abs(diff) < 0.5 ? 'same' : diff > 0 ? 'A' : 'B';
  return {
    aIn10Years,
    b: OPTION_B,
    impliedRate,
    better,
    realRate: input.rate - (input.inflation ? INFLATION : 0),
    demandsMore: input.rumor,
    savingsAt65: input.saving ? saveEveryYear(YEARLY_SAVING, input.rate, SAVING_YEARS) : null,
    deposited: input.saving ? YEARLY_SAVING * SAVING_YEARS : null,
  };
}

export const chapter21Defaults: Chapter21Input = { way: null, rate: 0.05, inflation: false, rumor: false, saving: false };
export const chapter21: SimModel<Chapter21Input, Chapter21Result> = { chapterId: 21, defaults: chapter21Defaults, run: runChapter21 };

/* ─── 第 22 章 · 股票是什么 ─── */

export type Way22 = 'sell' | 'hold' | 'value' | 'herd';

export interface Chapter22Input {
  way: Way22 | null;
  /** 岛上的利率从 5% 涨到 10%（V1「如果」） */
  rateUp: boolean;
  /** 新技术同时提高了利润和利率（V1「如果」） */
  techShock: boolean;
  /** 新码头的计划被取消（V1「如果」） */
  dockCancelled: boolean;
  /** 一场大火，欠了一大笔债后倒闭（V1「如果」） */
  fire: boolean;
  /** 麦麦卖掉了 90 份，自己只剩 10 份（V1「如果」） */
  soldControl: boolean;
}

export interface Chapter22Result {
  /** 每份每年的分红（元） */
  dividend: number;
  /** 按岛上一般的回报率算，每份值多少；V1 只说方向时为 null */
  value: number | null;
  /** 股价往哪走：-1 跌，0 说不准，1 涨 */
  direction: -1 | 0 | 1;
  /** 果商家这 10 份：卖掉赚多少 */
  gainIfSold: number | null;
  /** 果商家这 10 份：每年能分到多少 */
  yearlyDividend: number;
  /** 麦麦还说了算吗 */
  founderControls: boolean;
  /** 股份变得一文不值 */
  worthless: boolean;
}

/** V1：开 5 家分店要 1000 元；分成 100 份，麦麦留 50 份，另外 50 份每份 20 元 */
export const BRANCH_COST = 1000;
export const BAKERY_SHARES = 100;
export const FOUNDER_KEEPS = 50;
export const ISSUE_PRICE = 20;
/** V1：果商家 10 份，阿渔家 5 份，学堂的老师 1 份 */
export const HOLDERS = { guoshang: 10, ayu: 5, teacher: 1 };
/** V1：修新码头的消息出来有人出 30 元，麦麦生病的消息传出跌到 15 元 */
export const DOCK_BID = 30;
export const SICK_PRICE = 15;
/** V1：每份每年平均分红 2 元，新码头可能让它涨到 3 元；岛上别的投资一般每年赚 10% */
export const DIVIDEND = 2;
export const DIVIDEND_WITH_DOCK = 3;
export const OTHER_RETURN = 0.1;
/** V1：大家都买，价格一路涨到 50 元 */
export const HERD_PRICE = 50;

/** 每年分 dividend 元，要赚 rate 的回报，大约值多少 */
export const worth = (dividend: number, rate: number) => dividend / rate;

export function runChapter22(input: Chapter22Input): Chapter22Result {
  const held = HOLDERS.guoshang;
  if (input.fire) return { dividend: 0, value: 0, direction: -1, gainIfSold: null, yearlyDividend: 0, founderControls: !input.soldControl, worthless: true };
  const dividend = input.dockCancelled ? DIVIDEND : DIVIDEND_WITH_DOCK;
  let value: number | null = worth(dividend, OTHER_RETURN);
  let direction: -1 | 0 | 1 = 0;
  // 利润没变，折回今天值得少了
  if (input.rateUp) {
    value = null;
    direction = -1;
  }
  // 分子和分母一起变大：涨跌看谁跑得快
  if (input.techShock) {
    value = null;
    direction = 0;
  }
  if (input.dockCancelled) direction = -1;
  const common = { dividend, value, direction, yearlyDividend: DIVIDEND * held, founderControls: !input.soldControl, worthless: false };
  switch (input.way) {
    case 'sell':
      return { ...common, gainIfSold: (DOCK_BID - ISSUE_PRICE) * held, yearlyDividend: 0 };
    case 'herd':
      // 又在 50 元买了 10 份：利润没变，价格一路往上
      return { ...common, gainIfSold: null, yearlyDividend: DIVIDEND * held * 2, direction: 1 };
    default:
      return { ...common, gainIfSold: null };
  }
}

export const chapter22Defaults: Chapter22Input = { way: null, rateUp: false, techShock: false, dockCancelled: false, fire: false, soldControl: false };
export const chapter22: SimModel<Chapter22Input, Chapter22Result> = { chapterId: 22, defaults: chapter22Defaults, run: runChapter22 };

/* ─── 第 23 章 · 债券、保险和衍生品 ─── */

export type Way23 = 'nothing' | 'forward' | 'option' | 'halfHedge';

export interface Chapter23Input {
  way: Way23 | null;
  /** 半年后的麦价（元一石）：V1 说可能是 6、10 或 14 */
  harvestPrice: number;
  /** 利率从 5% 涨到 10%（V1「如果」） */
  rateUp: boolean;
  /** 全岛的房子都建在同一条山谷里（V1「如果」） */
  sameValley: boolean;
  /** 买了火灾保险以后做饭不再小心（V1「如果」） */
  careless: boolean;
  /** 只有最容易生病的人才去买健康保险（V1「如果」） */
  adverseSelection: boolean;
}

export interface Chapter23Result {
  /** 禾丰每石麦子最后到手多少元 */
  perUnit: number;
  /** 和今天的 10 元比，差了几成（负数是少了） */
  vsToday: number;
  /** 麦麦每石要付多少（签了合同时是 10 元） */
  maimaiPays: number;
  /** 议事会的债券：每 100 元每年付多少利息 */
  coupon: number;
  /** 旧债券的价格往哪走 */
  oldBond: -1 | 0;
  /** 保险公司还撑得住吗 */
  insurerSurvives: boolean;
  /** 保费越涨越高，健康的人不买了 */
  premiumSpiral: boolean;
  /** 买了保险反而不小心 */
  moralHazard: boolean;
}

/** V1：现在每石 10 元，半年后可能 6 元也可能 14 元 */
export const WHEAT_NOW = 10;
export const WHEAT_LOW = 6;
export const WHEAT_HIGH = 14;
/** V1：花 1 元买一个到时候可以按 9 元卖的权利 */
export const PUT_COST = 1;
export const PUT_STRIKE = 9;
/** V1：新码头要 5000 元；每借 100 元每年付 5 元利息，10 年后还 100 元 */
export const DOCK_COST = 5000;
export const BOND_COUPON = 5;
export const BOND_YEARS = 10;

export function runChapter23(input: Chapter23Input): Chapter23Result {
  const p = input.harvestPrice;
  const perUnitBy: Record<Way23, number> = {
    nothing: p,
    forward: WHEAT_NOW,
    option: Math.max(p, PUT_STRIKE) - PUT_COST,
    halfHedge: (WHEAT_NOW + p) / 2,
  };
  const perUnit = input.way ? perUnitBy[input.way] : p;
  return {
    perUnit,
    vsToday: (perUnit - WHEAT_NOW) / WHEAT_NOW,
    maimaiPays: input.way === 'forward' ? WHEAT_NOW : input.way === 'halfHedge' ? (WHEAT_NOW + p) / 2 : p,
    coupon: BOND_COUPON,
    oldBond: input.rateUp ? -1 : 0,
    insurerSurvives: !input.sameValley,
    premiumSpiral: input.adverseSelection,
    moralHazard: input.careless,
  };
}

export const chapter23Defaults: Chapter23Input = { way: null, harvestPrice: WHEAT_LOW, rateUp: false, sameValley: false, careless: false, adverseSelection: false };
export const chapter23: SimModel<Chapter23Input, Chapter23Result> = { chapterId: 23, defaults: chapter23Defaults, run: runChapter23 };

/* ─── 第 24 章 · 泡沫为什么会出现 ─── */

export type Way24 = 'buy' | 'stayOut' | 'leverage' | 'sellNow';

export interface Chapter24Input {
  way: Way24 | null;
  /** 时间走到哪一步（PRICE_PATH 的下标） */
  moment: number;
  /** 没有人能借钱买卡片（V1「如果」） */
  noBorrowing: boolean;
  /** 这张卡真的绝版了，很多人真心喜欢收藏（V1「如果」） */
  genuine: boolean;
  /** 岛上每个人都读过这一章（V1「如果」） */
  everyoneRead: boolean;
  /** 小算银行接受卡片作为抵押，发放了大量贷款（V1「如果」） */
  bankLends: boolean;
}

export interface Chapter24Result {
  /** 这一刻一张卡的价格 */
  price: number;
  /** 这一刻手里的钱加卡片，一共值多少（从 50 元本钱出发） */
  wealth: number;
  /** 被银行逼着卖了 */
  marginCalled: boolean;
  /** 泡沫有多大：0 没有，1 小一些，2 很大 */
  bubble: Level4;
  /** 存款人也开始担心（泡沫进了银行） */
  bankCrisis: boolean;
}

/**
 * V1 的价格：一开始 10 元，传说要绝版 20，一周后 30，涨到 50（「你来决定」时），
 * 再涨到 100，然后 90、80……三个月后 5 元。借钱买的人在 60 元时被银行逼着卖。
 */
export const PRICE_PATH = [10, 20, 30, 50, 100, 90, 80, 60, 5];
export const NOW = PRICE_PATH.indexOf(50);
export const PEAK = PRICE_PATH.indexOf(100);
export const MARGIN_CALL_PRICE = 60;
/** V1：一张卡的成本不到 1 元 */
export const CARD_COST = 1;
/** V1：自己的 50 元买 1 张，押给银行借 50 元再买 1 张 */
export const OWN_CASH = 50;
export const BORROWED = 50;
/** 「已经有一张」：当初 10 元买的 */
export const BOUGHT_AT = 10;

export function runChapter24(input: Chapter24Input): Chapter24Result {
  const moment = Math.max(0, Math.min(PRICE_PATH.length - 1, Math.round(input.moment)));
  // 真的稀缺：价格上涨有真实的理由，不会跌回 5 元
  const path = input.genuine ? PRICE_PATH.map((p, i) => (i > PEAK ? PRICE_PATH[PEAK] : p)) : PRICE_PATH;
  const price = path[moment];
  const bubble: Level4 = input.genuine ? 0 : input.noBorrowing ? 1 : 2;
  const common = { price, marginCalled: false, bubble, bankCrisis: input.bankLends && !input.genuine && moment === path.length - 1 };
  const afterNow = moment >= NOW;
  switch (input.way) {
    case 'buy':
      // 50 元买了一张，之后跟着价格走
      return { ...common, wealth: afterNow ? price : OWN_CASH };
    case 'stayOut':
      return { ...common, wealth: OWN_CASH };
    case 'leverage': {
      if (input.noBorrowing) return { ...common, wealth: afterNow ? price : OWN_CASH };
      if (!afterNow) return { ...common, wealth: OWN_CASH };
      // 两张卡减去欠银行的 50 元；跌到 60 元时银行要求马上还钱，只好卖掉
      const callAt = path.findIndex((p, i) => i > PEAK && p <= MARGIN_CALL_PRICE);
      if (callAt >= 0 && moment >= callAt) return { ...common, wealth: 2 * path[callAt] - BORROWED, marginCalled: true };
      return { ...common, wealth: 2 * price - BORROWED };
    }
    case 'sellNow':
      // 在 50 元卖掉 10 元买的那张：赚 40 元，以后就和价格无关了
      return { ...common, wealth: afterNow ? PRICE_PATH[NOW] : price };
    case null:
      return { ...common, wealth: OWN_CASH };
  }
}

export const chapter24Defaults: Chapter24Input = { way: null, moment: NOW, noBorrowing: false, genuine: false, everyoneRead: false, bankLends: false };
export const chapter24: SimModel<Chapter24Input, Chapter24Result> = { chapterId: 24, defaults: chapter24Defaults, run: runChapter24 };
