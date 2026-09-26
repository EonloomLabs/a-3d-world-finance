import type { CharacterId } from '@world-os/curriculum';
import type { SimModel } from './index.ts';

/**
 * 第 4 章 · 交换为什么出现：我想要你的鞋，你却不想要我的鱼。
 *
 * 集市上每个人手里有一样东西，想要一样东西（V1「一个故事」：阿渔有鱼想要鞋，阿织有鞋想要剪刀，
 * 阿匠有剪刀和工具、想要鱼）。交换要成功，双方必须刚好都想要对方的东西；对不上，就得绕圈。
 * 用广度优先找出阿渔换到鞋最少要几笔交换。
 */

export type Good = 'fish' | 'sandal' | 'scissors' | 'coconut' | 'rope';
export type Way04 = 'barefoot' | 'detour' | 'credit' | 'steal';

export interface Trader {
  has: Good;
  wants: Good;
}

/** 集市上的五个人。前三个是 V1 写明的，果果和阿禾让「问遍整座岛」有得可问 */
export const market: Partial<Record<CharacterId, Trader>> = {
  ayu: { has: 'fish', wants: 'sandal' },
  azhi: { has: 'sandal', wants: 'scissors' },
  ajiang: { has: 'scissors', wants: 'fish' },
  guoguo: { has: 'coconut', wants: 'rope' },
  ahe: { has: 'rope', wants: 'coconut' },
};

export interface Chapter04Input {
  way: Way04 | null;
  /** 岛上所有人都想要鱼（V1「如果」）：鱼开始像钱 */
  everyoneWantsFish: boolean;
  /** 阿织住在山的另一边，来回要一整天（V1「如果」） */
  farAway: boolean;
  /** 阿织不相信阿渔会还人情（V1「如果」） */
  noTrust: boolean;
}

export interface Chapter04Result {
  /** 阿渔最后穿上鞋了吗 */
  gotSandal: boolean;
  /** 为了这双鞋做了几笔交换 */
  trades: number;
  /** 花掉的时间（小时） */
  hours: number;
  /** 阿渔的交换路线：先找谁、再找谁 */
  route: CharacterId[];
  /** 以后还愿意和阿渔交换的人数（集市上除了他自己） */
  willingPartners: number;
  /** 阿渔欠下的人情 */
  owes: number;
  /** 双方正好都想要对方东西的配对数（双重需求巧合） */
  directMatches: number;
}

/** 走过去、谈好、换完，一笔交换大约两小时；V1：绕一圈「花了一整个下午」 */
const HOURS_PER_TRADE = 2;
/** 到山那边走一趟 */
const HOURS_OVER_THE_MOUNTAIN = 12;

function tradersWith(everyoneWantsFish: boolean): Partial<Record<CharacterId, Trader>> {
  if (!everyoneWantsFish) return market;
  return Object.fromEntries(
    Object.entries(market).map(([id, t]) => [id, id === 'ayu' ? t : { ...t, wants: 'fish' as Good }]),
  ) as Partial<Record<CharacterId, Trader>>;
}

/** 从阿渔手里的鱼出发，最少经过几个人能换到鞋。每一步：手里的东西正好是对方想要的 */
export function findRoute(traders: Partial<Record<CharacterId, Trader>>, from: CharacterId, target: Good): CharacterId[] | null {
  const start = traders[from]!.has;
  const queue: { holding: Good; route: CharacterId[] }[] = [{ holding: start, route: [] }];
  const seen = new Set<Good>([start]);
  while (queue.length > 0) {
    const { holding, route } = queue.shift()!;
    for (const [id, t] of Object.entries(traders) as [CharacterId, Trader][]) {
      if (id === from || t.wants !== holding || seen.has(t.has)) continue;
      const next = [...route, id];
      if (t.has === target) return next;
      seen.add(t.has);
      queue.push({ holding: t.has, route: next });
    }
  }
  return null;
}

export function runChapter04(input: Chapter04Input): Chapter04Result {
  const traders = tradersWith(input.everyoneWantsFish);
  const ids = Object.keys(traders) as CharacterId[];
  const directMatches = ids.reduce(
    (n, a, i) => n + ids.slice(i + 1).filter((b) => traders[a]!.wants === traders[b]!.has && traders[b]!.wants === traders[a]!.has).length,
    0,
  );
  const everyone = ids.length - 1;
  const legHours = (id: CharacterId) => HOURS_PER_TRADE + (input.farAway && id === 'azhi' ? HOURS_OVER_THE_MOUNTAIN : 0);
  const base = { directMatches, willingPartners: everyone, owes: 0 };

  switch (input.way) {
    case 'detour': {
      const route = findRoute(traders, 'ayu', 'sandal') ?? [];
      return { ...base, gotSandal: route.length > 0, trades: route.length, hours: route.reduce((h, id) => h + legHours(id), 0), route };
    }
    case 'credit':
      // 先拿鞋、以后还人情：一笔就成，前提是阿织信得过阿渔
      return input.noTrust
        ? { ...base, gotSandal: false, trades: 0, hours: legHours('azhi'), route: [] }
        : { ...base, gotSandal: true, trades: 1, hours: legHours('azhi'), route: ['azhi'], owes: 1 };
    case 'steal':
      // 抢来的东西会毁掉以后所有的交换：全岛都防着他
      return { ...base, gotSandal: true, trades: 0, hours: 0, route: [], willingPartners: 0 };
    case 'barefoot':
    case null:
      return { ...base, gotSandal: false, trades: 0, hours: 0, route: [] };
  }
}

export const chapter04Defaults: Chapter04Input = { way: null, everyoneWantsFish: false, farAway: false, noTrust: false };

export const chapter04: SimModel<Chapter04Input, Chapter04Result> = {
  chapterId: 4,
  defaults: chapter04Defaults,
  run: runChapter04,
};
