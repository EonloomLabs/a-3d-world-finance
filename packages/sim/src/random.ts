/**
 * 带种子的随机数。同一个种子永远得到同一串数字，
 * 所以模拟结果可以被测试锁定，也可以被复现。
 */
export interface Random {
  /** [0, 1) 之间的小数 */
  next: () => number;
  /** [min, max] 之间的整数，两端都包含 */
  int: (min: number, max: number) => number;
  /** 从列表里随机取一项 */
  pick: <T>(items: readonly T[]) => T;
}

/** mulberry32：足够均匀、足够快，状态只有 32 位，适合教学模拟。 */
export function createRandom(seed: number): Random {
  let state = seed >>> 0;

  const next = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const int = (min: number, max: number) => {
    if (!Number.isInteger(min) || !Number.isInteger(max) || max < min) {
      throw new RangeError(`int(${min}, ${max})：需要两个整数，且 min 不大于 max`);
    }
    return min + Math.floor(next() * (max - min + 1));
  };

  const pick = <T>(items: readonly T[]): T => {
    if (items.length === 0) throw new RangeError('pick：列表是空的');
    return items[int(0, items.length - 1)];
  };

  return { next, int, pick };
}
