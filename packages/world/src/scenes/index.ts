import type { ChapterScene } from '../engine/scene-types.ts';

/** 类型擦掉场景自己的状态：播放器不关心具体是什么，只负责传来传去 */
export type AnyScene = ChapterScene<unknown>;

/**
 * 各章场景按需加载，每章一个独立的包。新增一章：在这里加一行，并在 catalog.ts 登记它的键。
 */
export const sceneLoaders: Record<number, () => Promise<AnyScene>> = {
  1: () => import('./stage-1/chapter-01/index.tsx').then((m) => m.default as unknown as AnyScene),
  2: () => import('./stage-1/chapter-02/index.tsx').then((m) => m.default as unknown as AnyScene),
  3: () => import('./stage-1/chapter-03/index.tsx').then((m) => m.default as unknown as AnyScene),
  4: () => import('./stage-1/chapter-04/index.tsx').then((m) => m.default as unknown as AnyScene),
  5: () => import('./stage-1/chapter-05/index.tsx').then((m) => m.default as unknown as AnyScene),
  6: () => import('./stage-1/chapter-06/index.tsx').then((m) => m.default as unknown as AnyScene),
  7: () => import('./stage-2/chapter-07/index.tsx').then((m) => m.default as unknown as AnyScene),
  8: () => import('./stage-2/chapter-08/index.tsx').then((m) => m.default as unknown as AnyScene),
  9: () => import('./stage-2/chapter-09/index.tsx').then((m) => m.default as unknown as AnyScene),
  10: () => import('./stage-2/chapter-10/index.tsx').then((m) => m.default as unknown as AnyScene),
  11: () => import('./stage-2/chapter-11/index.tsx').then((m) => m.default as unknown as AnyScene),
  12: () => import('./stage-2/chapter-12/index.tsx').then((m) => m.default as unknown as AnyScene),
  13: () => import('./stage-3/chapter-13/index.tsx').then((m) => m.default as unknown as AnyScene),
  14: () => import('./stage-3/chapter-14/index.tsx').then((m) => m.default as unknown as AnyScene),
  15: () => import('./stage-3/chapter-15/index.tsx').then((m) => m.default as unknown as AnyScene),
  16: () => import('./stage-3/chapter-16/index.tsx').then((m) => m.default as unknown as AnyScene),
  17: () => import('./stage-3/chapter-17/index.tsx').then((m) => m.default as unknown as AnyScene),
  18: () => import('./stage-3/chapter-18/index.tsx').then((m) => m.default as unknown as AnyScene),
  19: () => import('./stage-4/chapter-19/index.tsx').then((m) => m.default as unknown as AnyScene),
  20: () => import('./stage-4/chapter-20/index.tsx').then((m) => m.default as unknown as AnyScene),
  21: () => import('./stage-4/chapter-21/index.tsx').then((m) => m.default as unknown as AnyScene),
  22: () => import('./stage-4/chapter-22/index.tsx').then((m) => m.default as unknown as AnyScene),
  23: () => import('./stage-4/chapter-23/index.tsx').then((m) => m.default as unknown as AnyScene),
  24: () => import('./stage-4/chapter-24/index.tsx').then((m) => m.default as unknown as AnyScene),
  25: () => import('./stage-5/chapter-25/index.tsx').then((m) => m.default as unknown as AnyScene),
  26: () => import('./stage-5/chapter-26/index.tsx').then((m) => m.default as unknown as AnyScene),
  27: () => import('./stage-5/chapter-27/index.tsx').then((m) => m.default as unknown as AnyScene),
  28: () => import('./stage-5/chapter-28/index.tsx').then((m) => m.default as unknown as AnyScene),
  29: () => import('./stage-5/chapter-29/index.tsx').then((m) => m.default as unknown as AnyScene),
  30: () => import('./stage-5/chapter-30/index.tsx').then((m) => m.default as unknown as AnyScene),
  31: () => import('./stage-6/chapter-31/index.tsx').then((m) => m.default as unknown as AnyScene),
  32: () => import('./stage-6/chapter-32/index.tsx').then((m) => m.default as unknown as AnyScene),
  33: () => import('./stage-6/chapter-33/index.tsx').then((m) => m.default as unknown as AnyScene),
  34: () => import('./stage-6/chapter-34/index.tsx').then((m) => m.default as unknown as AnyScene),
  35: () => import('./stage-6/chapter-35/index.tsx').then((m) => m.default as unknown as AnyScene),
  36: () => import('./stage-6/chapter-36/index.tsx').then((m) => m.default as unknown as AnyScene),
};
