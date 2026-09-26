import type { SimModel } from './index.ts';

/**
 * 第 3 章 · 为什么人类需要合作：阿匠和阿渔，每人每天 4 小时，捕鱼还是做工具。
 *
 * V1「冲突」的表格：阿匠每小时 3 条鱼或 3 件工具；阿渔每小时 2 条鱼或 0.5 件工具。
 * V1「你来决定」的三种安排和交换（阿渔用 3 条鱼换阿匠 2 件工具），结果都由测试锁定。
 */

export type Plan03 = 'split' | 'specialize' | 'reverse';

export interface Chapter03Input {
  /** 每人每天干活的小时数 */
  hours: number;
  /** 阿匠、阿渔各花几小时做工具（剩下的时间捕鱼） */
  ajiangToolHours: number;
  ayuToolHours: number;
  /** 阿渔练了三个月，每小时能做 2 件工具（V1「如果」） */
  ayuTrained: boolean;
  /** 阿匠生病了，这周不能干活（V1「如果」） */
  ajiangSick: boolean;
  /** 两人愿不愿意交换（V1「如果他们吵了一架」） */
  trade: boolean;
}

export interface Holdings {
  fish: number;
  tools: number;
}

export interface Chapter03Result {
  /** 全岛合计 */
  fish: number;
  tools: number;
  /** 各自生产的 */
  made: { ajiang: Holdings; ayu: Holdings };
  /** 交换以后各自手里有的 */
  after: { ajiang: Holdings; ayu: Holdings };
  /** 做 1 件工具要少捕几条鱼（机会成本） */
  toolCost: { ajiang: number; ayu: number };
  traded: boolean;
}

export const rates = {
  ajiang: { fish: 3, tools: 3 },
  ayu: { fish: 2, tools: 0.5 },
} as const;

/** V1 的三种安排：各花几小时做工具 */
export const plans: Record<Plan03, { ajiangToolHours: number; ayuToolHours: number }> = {
  split: { ajiangToolHours: 2, ayuToolHours: 2 },
  specialize: { ajiangToolHours: 3, ayuToolHours: 0 },
  reverse: { ajiangToolHours: 0, ayuToolHours: 4 },
};

/** V1 里的那笔交换：阿渔用 3 条鱼换阿匠 2 件工具 */
const DEAL = { fish: 3, tools: 2 };

export function runChapter03(input: Chapter03Input): Chapter03Result {
  const ayuRate = { fish: rates.ayu.fish, tools: input.ayuTrained ? 2 : rates.ayu.tools };
  const ajiangHours = input.ajiangSick ? 0 : input.hours;
  const ajiangTools = Math.min(input.ajiangToolHours, ajiangHours);
  const ayuTools = Math.min(input.ayuToolHours, input.hours);

  const made = {
    ajiang: { fish: (ajiangHours - ajiangTools) * rates.ajiang.fish, tools: ajiangTools * rates.ajiang.tools },
    ayu: { fish: (input.hours - ayuTools) * ayuRate.fish, tools: ayuTools * ayuRate.tools },
  };

  // 分工以后才有交换的必要：阿渔手里鱼多、阿匠手里工具多，而且两人愿意换
  const canTrade = input.trade && made.ayu.fish >= DEAL.fish && made.ajiang.tools >= DEAL.tools && made.ayu.tools < made.ajiang.tools;
  const after = canTrade
    ? {
        ajiang: { fish: made.ajiang.fish + DEAL.fish, tools: made.ajiang.tools - DEAL.tools },
        ayu: { fish: made.ayu.fish - DEAL.fish, tools: made.ayu.tools + DEAL.tools },
      }
    : made;

  return {
    fish: made.ajiang.fish + made.ayu.fish,
    tools: made.ajiang.tools + made.ayu.tools,
    made,
    after,
    toolCost: { ajiang: rates.ajiang.fish / rates.ajiang.tools, ayu: ayuRate.fish / ayuRate.tools },
    traded: canTrade,
  };
}

export const chapter03Defaults: Chapter03Input = {
  hours: 4,
  ...plans.specialize,
  ayuTrained: false,
  ajiangSick: false,
  trade: true,
};

export const chapter03: SimModel<Chapter03Input, Chapter03Result> = {
  chapterId: 3,
  defaults: chapter03Defaults,
  run: runChapter03,
};
