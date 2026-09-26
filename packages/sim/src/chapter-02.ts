import { cast, type CharacterId } from '@world-os/curriculum';
import { createRandom } from './random.ts';
import type { SimModel } from './index.ts';

/**
 * 第 2 章 · 为什么我们不能什么都拥有：5 条鱼，10 个人，七种分法。
 *
 * V1 写明的结果都由测试锁定：平均分每人半条；先到先得是石头和果果拿走全部、阿草一条没有；
 * 谁捕的归谁是阿渔拿全部；抽签是 5 个人各一条；交换是果果和阿织各换到一条；
 * 平均分配时阿渔多捕一条鱼，自己只多得十分之一。
 *
 * V1 没有点名的地方，按「冲突」里各人的说法和各自的本事来定，写在每条规则的注释里。
 */

export type FishRule = 'equal' | 'first' | 'catcher' | 'lottery' | 'trade' | 'auction' | 'need';

export interface Chapter02Input {
  rule: FishRule | null;
  /** 今晚的鱼（V1：5 条） */
  fish: number;
  /** 生病的人：谁生病了一个月不能干活（V1「如果有人生病」） */
  sick: CharacterId | null;
  /** 抽签用的种子 */
  seed: number;
}

export interface Chapter02Result {
  shares: Record<CharacterId, number>;
  /** 吃到鱼的人数 */
  ate: number;
  /** 吃饱（至少一条）的人数 */
  full: number;
  /** 阿渔多捕一条鱼，自己能多得多少条（激励） */
  catcherKeeps: number;
}

const ids = cast.map((c) => c.id);

/** 跑得快的在前：石头、果果（V1），阿草在照顾伤员，排最后 */
const runners: CharacterId[] = ['shitou', 'guoguo', 'ayu', 'ajiang', 'xiaoquan', 'ahe', 'azhi', 'xiaosuan', 'captain', 'acao'];
/** 手里有东西能拿出来换鱼的人：果果（10 个果子）、阿织（一双草鞋），V1 只写了这两笔 */
const traders: CharacterId[] = ['guoguo', 'azhi'];
/** 拍卖时出价高的在前：手里东西多的人。阿渔是卖鱼的人，不参加 */
const bidders: CharacterId[] = ['ajiang', 'azhi', 'guoguo', 'ahe', 'xiaosuan', 'captain', 'shitou', 'xiaoquan', 'acao'];
/**
 * 按需要：V1 没有说谁最需要，这正是它的问题（「谁来判断？」）。
 * 场景按「冲突」里的说法排：石头（最饿）、阿草（替伤员要）、老船长（年纪最大），再往后是没开口的人。
 */
const neediest: CharacterId[] = ['shitou', 'acao', 'captain', 'xiaoquan', 'xiaosuan', 'ahe', 'azhi', 'ajiang', 'guoguo', 'ayu'];

/** 一个人一顿最多吃这么多；鱼多到超过每人两条时，吃不完的会被拿去换或分掉 */
const PLENTY_PER_PERSON = 2;
/** 先到先得时，一个人一次最多抢这么多 */
const GRAB_LIMIT = 3;

const zero = (): Record<CharacterId, number> => Object.fromEntries(ids.map((id) => [id, 0])) as Record<CharacterId, number>;

/** 按顺序每人一条，一轮一轮发，直到发完 */
function roundRobin(order: CharacterId[], fish: number): Record<CharacterId, number> {
  const shares = zero();
  for (let k = 0; k < fish; k++) shares[order[k % order.length]] += 1;
  return shares;
}

function allocate(rule: FishRule, fish: number, seed: number): Record<CharacterId, number> {
  switch (rule) {
    case 'equal':
      return Object.fromEntries(ids.map((id) => [id, fish / ids.length])) as Record<CharacterId, number>;
    case 'first': {
      const shares = zero();
      let left = fish;
      for (const id of runners) {
        const grab = Math.min(GRAB_LIMIT, left);
        shares[id] = grab;
        left -= grab;
      }
      return shares;
    }
    case 'catcher':
      return { ...zero(), ayu: fish };
    case 'lottery': {
      const random = createRandom(seed);
      const order = [...ids];
      for (let i = order.length - 1; i > 0; i--) {
        const j = random.int(0, i);
        [order[i], order[j]] = [order[j], order[i]];
      }
      return roundRobin(order, fish);
    }
    case 'trade': {
      // 拿得出东西的人各换一条，剩下的归捕鱼的阿渔
      const shares = zero();
      const traded = Math.min(traders.length, fish);
      traders.slice(0, traded).forEach((id) => (shares[id] = 1));
      shares.ayu = fish - traded;
      return shares;
    }
    case 'auction':
      return roundRobin(bidders, fish);
    case 'need':
      return roundRobin(neediest, fish);
  }
}

/** 鱼多到吃不完时，超出的部分流向还没吃饱的人（先给分得最少的） */
function spillOver(shares: Record<CharacterId, number>, fish: number): Record<CharacterId, number> {
  if (fish < PLENTY_PER_PERSON * ids.length) return shares;
  const result = { ...shares };
  let surplus = 0;
  for (const id of ids) {
    if (result[id] > PLENTY_PER_PERSON) {
      surplus += result[id] - PLENTY_PER_PERSON;
      result[id] = PLENTY_PER_PERSON;
    }
  }
  while (surplus > 0) {
    const hungriest = [...ids].sort((a, b) => result[a] - result[b])[0];
    if (result[hungriest] >= PLENTY_PER_PERSON) break;
    const give = Math.min(surplus, PLENTY_PER_PERSON - result[hungriest]);
    result[hungriest] += give;
    surplus -= give;
  }
  return result;
}

/** 阿渔多捕一条鱼，按这条规则自己能多得多少 */
function catcherKeeps(rule: FishRule): number {
  switch (rule) {
    case 'equal':
    case 'lottery':
      return 1 / ids.length;
    case 'catcher':
    case 'trade':
    case 'auction':
      // 自己留着，或者换成别的东西、卖出去，好处都归自己
      return 1;
    case 'first':
      // 谁跑得快归谁，阿渔排第三
      return 0;
    case 'need':
      return 0;
  }
}

export function runChapter02({ rule, fish, sick, seed }: Chapter02Input): Chapter02Result {
  const raw = rule ? allocate(rule, fish, seed) : zero();
  const shares = rule ? spillOver(raw, fish) : raw;
  // 生病的人按需要分配时排在最前（V1：「按需要分配」规则下，病人能活下来）
  if (rule === 'need' && sick && shares[sick] === 0) {
    const giver = [...neediest].reverse().find((id) => shares[id] > 0 && id !== sick);
    if (giver) {
      shares[giver] -= 1;
      shares[sick] += 1;
    }
  }
  return {
    shares,
    ate: ids.filter((id) => shares[id] > 0).length,
    full: ids.filter((id) => shares[id] >= 1).length,
    catcherKeeps: rule ? catcherKeeps(rule) : 0,
  };
}

export const chapter02Defaults: Chapter02Input = { rule: null, fish: 5, sick: null, seed: 2 };

export const chapter02: SimModel<Chapter02Input, Chapter02Result> = {
  chapterId: 2,
  defaults: chapter02Defaults,
  run: runChapter02,
};
