import type { SimModel } from './index.ts';

/**
 * 第 6 章 · 钱为什么会出现：石头卖房子，收不收 30 个贝壳。
 *
 * V1 写明的数字由测试锁定：房子值 30 个贝壳或 60 条鱼；收鱼的话三天后一大半臭了；
 * 阿渔一夜捡到一万个贝壳，一双鞋从 3 个贝壳涨到 30 个左右。
 * 物价按「钱的总量 ÷ 东西的总量」变：东西没变多、贝壳多了十倍，价格就涨十倍左右。
 */

export type Way06 = 'shells' | 'fish' | 'half' | 'ledger';

export interface Chapter06Input {
  way: Way06 | null;
  /** 阿渔发现了铺满紫贝壳的海滩，一夜捡了一万个（V1「如果」） */
  shellBeach: boolean;
  /** 大家突然不再相信紫贝壳（V1「如果」） */
  distrust: boolean;
  /** 小算的账本被大火烧掉了（V1「如果」） */
  ledgerBurned: boolean;
  /** 专人发行贝壳：每年新发多少（相对现有贝壳的比例，V1「如果」） */
  issueRate: number;
}

export interface Chapter06Result {
  /** 石头收下的东西，三天后还值多少个贝壳 */
  worthAfter3Days: number;
  /** 一双鞋要几个贝壳 */
  sandalPrice: number;
  /** 石头收下的东西能不能随时拿去换别的 */
  spendable: boolean;
  /** 三天后还剩几条鱼（收鱼时） */
  fishLeft: number;
}

/** 石头的房子：30 个贝壳，或者 60 条鱼（V1） */
export const HOUSE_SHELLS = 30;
export const HOUSE_FISH = 60;
/** 平时一双鞋 3 个贝壳（V1） */
export const SANDAL_SHELLS = 3;
/** 岛上原来的贝壳总数：多出一万个时，物价涨到约十倍 */
export const SHELLS_ON_ISLAND = 1100;
/** 阿渔一夜捡到的贝壳（V1） */
export const BEACH_FIND = 10000;
/** 放三天，鱼只剩四成还能吃（V1：「一大半鱼臭了」） */
const FISH_LEFT_AFTER_3_DAYS = 0.4;

const fishToShells = HOUSE_SHELLS / HOUSE_FISH;

export function runChapter06(input: Chapter06Input): Chapter06Result {
  const money = SHELLS_ON_ISLAND + (input.shellBeach ? BEACH_FIND : 0);
  const priceLevel = (money / SHELLS_ON_ISLAND) * (1 + input.issueRate);
  const sandalPrice = Math.round(SANDAL_SHELLS * priceLevel);

  // 贝壳的价值：按一双鞋能换几次来算，钱贬值了，同样 30 个贝壳能换的东西就少了
  const shellValue = input.distrust ? 0 : 1 / priceLevel;
  const fishLeft = Math.round(HOUSE_FISH * FISH_LEFT_AFTER_3_DAYS);

  switch (input.way) {
    case 'shells':
      return { worthAfter3Days: round1(HOUSE_SHELLS * shellValue), sandalPrice, spendable: !input.distrust, fishLeft: 0 };
    case 'fish':
      return { worthAfter3Days: round1(fishLeft * fishToShells), sandalPrice, spendable: false, fishLeft };
    case 'half': {
      const halfFishLeft = Math.round((HOUSE_FISH / 2) * FISH_LEFT_AFTER_3_DAYS);
      return {
        worthAfter3Days: round1((HOUSE_SHELLS / 2) * shellValue + halfFishLeft * fishToShells),
        sandalPrice,
        spendable: !input.distrust,
        fishLeft: halfFishLeft,
      };
    }
    case 'ledger':
      // 账本钱：前提是大家都信小算的账本，账本烧了，谁欠谁什么就说不清了（V1）
      return { worthAfter3Days: input.ledgerBurned ? 0 : HOUSE_SHELLS, sandalPrice, spendable: !input.ledgerBurned, fishLeft: 0 };
    case null:
      return { worthAfter3Days: 0, sandalPrice, spendable: false, fishLeft: 0 };
  }
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export const chapter06Defaults: Chapter06Input = { way: null, shellBeach: false, distrust: false, ledgerBurned: false, issueRate: 0 };

export const chapter06: SimModel<Chapter06Input, Chapter06Result> = {
  chapterId: 6,
  defaults: chapter06Defaults,
  run: runChapter06,
};
