import type { SimModel } from './index.ts';

/**
 * 第 7 章 · 这个苹果到底是谁的：同一棵树，五种规矩，三年后是五个样子。
 *
 * V1 对三年后的描述大多是定性的（「奄奄一息」「多了一片新果园」「吵个不停」），
 * 所以这个模型输出的是等级，不编精确数字。唯一写明的数字是「每人每季最多摘 5 个」。
 */

export type Rule07 = 'firstSight' | 'planter' | 'carer' | 'openAccess' | 'commons';

/** 吵架：几乎没有、有一些、没完没了 */
export type Level = 0 | 1 | 2;

export interface Chapter07Input {
  rule: Rule07 | null;
  /** 苹果树刚好长在两家的地界上（V1「如果」）：边界不清，争吵多一级 */
  onBoundary: boolean;
  /** 阿禾可以把苹果树卖掉（V1「如果」）：树流到最会照顾它的人手里 */
  transferable: boolean;
}

export interface Chapter07Result {
  /** 三年后这棵树：0 奄奄一息 … 4 枝繁叶茂 */
  health: 0 | 1 | 2 | 3 | 4;
  /** 三年里岛上新种的树 */
  newTrees: number;
  /** 插了木棍宣布占有、却没人照顾的树 */
  staked: number;
  disputes: Level;
  /** 要不要花时间开会、互相监督 */
  managed: boolean;
  /** 每人每季最多摘几个（没有限制时为 null） */
  pickLimit: number | null;
  /** 树最后归谁 */
  owner: 'none' | 'tie' | 'ahe' | 'carers' | 'everyone' | 'buyer';
}

/** V1：「每人每季最多摘 5 个」 */
export const PICK_LIMIT = 5;

const outcomes: Record<Rule07, Omit<Chapter07Result, 'owner'> & { owner: Chapter07Result['owner'] }> = {
  // 鼓励抢占，不鼓励照顾：到处插着木棍、没人照顾的树
  firstSight: { health: 2, newTrees: 0, staked: 6, disputes: 2, managed: false, pickLimit: null, owner: 'tie' },
  // 鼓励种树：山坡上多了一片新果园；难题是怎么证明「是我种的」
  planter: { health: 4, newTrees: 8, staked: 0, disputes: 1, managed: false, pickLimit: null, owner: 'ahe' },
  // 鼓励照料：树长得很好，但为谁的功劳更大吵个不停
  carer: { health: 4, newTrees: 0, staked: 0, disputes: 2, managed: false, pickLimit: null, owner: 'carers' },
  // 过度使用：苹果还是青的就被摘光，树枝被拽断，树奄奄一息
  openAccess: { health: 0, newTrees: 0, staked: 0, disputes: 1, managed: false, pickLimit: null, owner: 'everyone' },
  // 定好怎么摘：树年年结果，但要开会、互相监督
  commons: { health: 4, newTrees: 0, staked: 0, disputes: 0, managed: true, pickLimit: PICK_LIMIT, owner: 'everyone' },
};

export function runChapter07(input: Chapter07Input): Chapter07Result {
  if (!input.rule) return { health: 3, newTrees: 0, staked: 0, disputes: 1, managed: false, pickLimit: null, owner: 'none' };
  const base = outcomes[input.rule];
  const disputes = Math.min(2, base.disputes + (input.onBoundary ? 1 : 0)) as Level;
  // 能转让的产权：树卖给最会照顾它的人，长得更好
  const canSell = input.transferable && (input.rule === 'planter' || input.rule === 'carer' || input.rule === 'firstSight');
  const health = (canSell ? Math.min(4, base.health + 1) : base.health) as Chapter07Result['health'];
  return { ...base, disputes, health, owner: canSell ? 'buyer' : base.owner };
}

export const chapter07Defaults: Chapter07Input = { rule: null, onBoundary: false, transferable: false };

export const chapter07: SimModel<Chapter07Input, Chapter07Result> = {
  chapterId: 7,
  defaults: chapter07Defaults,
  run: runChapter07,
};
