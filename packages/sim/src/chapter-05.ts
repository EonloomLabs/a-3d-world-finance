import type { SimModel } from './index.ts';

/**
 * 第 5 章 · 价格是怎么出现的：台风以后，椰子该怎么换。
 *
 * 价格用最简单的供求关系：1 个椰子换几条鱼 = 想要椰子的人数 ÷ 椰子的数量。
 * 这样能同时对上 V1 的三个情形：平时 1 换 1；台风后 10 个椰子、50 人次想要，涨到 5 条鱼（V1「随大家自由出价」）；
 * 两周后椰子堆成小山，1 条鱼换 3 个椰子。价格高了，果果和阿禾就去种椰子（V1）。
 */

export type Way05 = 'cap' | 'free' | 'ration' | 'queue';

export interface Chapter05Input {
  way: Way05 | null;
  /** 岛上现有的椰子 */
  coconuts: number;
  /** 想要椰子的人（按「人次」算，一人要一个） */
  wanting: number;
  /** 价格上限：永远只能 1 换 1（V1「如果」） */
  capped: boolean;
  /** 大家发现椰子水能治拉肚子，想要的人多了一半（V1「如果」） */
  cure: boolean;
  /** 果果把所有椰子藏起来，只由她一个人卖（V1「如果」） */
  monopoly: boolean;
  /** 对面小岛运来一船椰子（V1「如果」） */
  imported: boolean;
}

export interface Chapter05Result {
  /** 1 个椰子换几条鱼。没收分配时没有价格，为 null */
  price: number | null;
  /** 拿到椰子的人 */
  got: number;
  /** 想要、却换不到的人 */
  shortage: number;
  /** 去种椰子树、去对面找椰子的人 */
  planters: number;
  /** 排队花掉的时间（小时） */
  queueHours: number;
  /** 果果卖椰子一共换到的鱼 */
  sellerIncome: number;
  /** 有人私下高价换 */
  blackMarket: boolean;
}

/** 一船椰子 */
const SHIPLOAD = 60;
/** 垄断时果果定的价：就算椰子林成熟了也不降（V1） */
const MONOPOLY_PRICE = 4;
/** V1：排队「一排就是一上午」 */
const MORNING_HOURS = 4;

export function freePrice(wanting: number, coconuts: number): number {
  return coconuts <= 0 ? Infinity : wanting / coconuts;
}

export function runChapter05(input: Chapter05Input): Chapter05Result {
  const coconuts = input.coconuts + (input.imported ? SHIPLOAD : 0);
  const wanting = Math.round(input.wanting * (input.cure ? 1.5 : 1));
  const way: Way05 | null = input.capped ? 'cap' : input.way;
  const scarce = wanting > coconuts;

  if (way === 'free' || way === null) {
    const price = input.monopoly ? Math.max(MONOPOLY_PRICE, freePrice(wanting, coconuts)) : freePrice(wanting, coconuts);
    // 价格高到 1 个椰子换 2 条鱼以上，果果和阿禾就开始种椰子树（V1）；垄断时别人没法卖，也就没人去种
    const planters = !input.monopoly && price >= 2 ? 2 : 0;
    // 自由出价时，只有最想要的人才换；价格涨上去，不着急的人改喝泉水，不算「换不到」
    const sold = input.monopoly ? Math.min(coconuts, Math.round(wanting / price)) : Math.min(coconuts, wanting);
    return { price, got: sold, shortage: 0, planters, queueHours: 0, sellerIncome: Math.round(sold * price), blackMarket: false };
  }

  if (way === 'cap' || way === 'queue') {
    // 价格被管住：1 换 1。东西不够，就有人换不到，时间或私下的高价替代了价格
    const got = Math.min(coconuts, wanting);
    return {
      price: 1,
      got,
      shortage: Math.max(0, wanting - coconuts),
      planters: 0,
      queueHours: way === 'queue' && scarce ? MORNING_HOURS : 0,
      sellerIncome: got,
      blackMarket: way === 'cap' && scarce,
    };
  }

  // 没收全部椰子，每人分一个：今天人人有份，以后果果会把椰子藏起来
  const got = Math.min(coconuts, 10);
  return { price: null, got, shortage: 0, planters: 0, queueHours: 0, sellerIncome: 0, blackMarket: false };
}

/** V1「一个故事」：台风以后，岛上只剩 10 个椰子，很多人想要 */
export const chapter05Defaults: Chapter05Input = {
  way: null,
  coconuts: 10,
  wanting: 50,
  capped: false,
  cure: false,
  monopoly: false,
  imported: false,
};

export const chapter05: SimModel<Chapter05Input, Chapter05Result> = {
  chapterId: 5,
  defaults: chapter05Defaults,
  run: runChapter05,
};
