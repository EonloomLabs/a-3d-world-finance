export { createRandom } from './random.ts';
export type { Random } from './random.ts';

/**
 * 一章的模拟模型。V1 的交互组件、V2 的 3D 场景、V3 的模拟器调用的都是它。
 *
 * 约定：`run` 是纯函数，不读时间、不读全局状态；需要随机时，种子放在输入里。
 * 同样的输入永远得到同样的结果，算出的数字要和 V1 正文一致，并用测试锁定。
 */
export interface SimModel<Input, Result> {
  /** 对应正课的章节编号 */
  chapterId: number;
  /** 默认输入：V1 正文里「一个故事」的初始设定 */
  defaults: Input;
  run: (input: Input) => Result;
}

export * from './chapter-01.ts';
export * from './chapter-02.ts';
export * from './chapter-03.ts';
export * from './chapter-04.ts';
export * from './chapter-05.ts';
export * from './chapter-06.ts';
export * from './chapter-07.ts';
export * from './stage-2.ts';
export * from './stage-3.ts';
export * from './stage-4.ts';
export * from './stage-5.ts';
export * from './stage-6.ts';
