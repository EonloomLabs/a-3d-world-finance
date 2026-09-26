import { chapter01Keys } from './scenes/stage-1/chapter-01/keys.ts';
import { chapter02Keys } from './scenes/stage-1/chapter-02/keys.ts';
import { chapter03Keys } from './scenes/stage-1/chapter-03/keys.ts';
import { chapter04Keys } from './scenes/stage-1/chapter-04/keys.ts';
import { chapter05Keys } from './scenes/stage-1/chapter-05/keys.ts';
import { chapter06Keys } from './scenes/stage-1/chapter-06/keys.ts';
import { chapter07Keys } from './scenes/stage-2/chapter-07/keys.ts';
import { chapter08Keys } from './scenes/stage-2/chapter-08/keys.ts';
import { chapter09Keys } from './scenes/stage-2/chapter-09/keys.ts';
import { chapter10Keys } from './scenes/stage-2/chapter-10/keys.ts';
import { chapter11Keys } from './scenes/stage-2/chapter-11/keys.ts';
import { chapter12Keys } from './scenes/stage-2/chapter-12/keys.ts';
import { chapter13Keys } from './scenes/stage-3/chapter-13/keys.ts';
import { chapter14Keys } from './scenes/stage-3/chapter-14/keys.ts';
import { chapter15Keys } from './scenes/stage-3/chapter-15/keys.ts';
import { chapter16Keys } from './scenes/stage-3/chapter-16/keys.ts';
import { chapter17Keys } from './scenes/stage-3/chapter-17/keys.ts';
import { chapter18Keys } from './scenes/stage-3/chapter-18/keys.ts';
import { chapter19Keys } from './scenes/stage-4/chapter-19/keys.ts';
import { chapter20Keys } from './scenes/stage-4/chapter-20/keys.ts';
import { chapter21Keys } from './scenes/stage-4/chapter-21/keys.ts';
import { chapter22Keys } from './scenes/stage-4/chapter-22/keys.ts';
import { chapter23Keys } from './scenes/stage-4/chapter-23/keys.ts';
import { chapter24Keys } from './scenes/stage-4/chapter-24/keys.ts';
import { chapter25Keys } from './scenes/stage-5/chapter-25/keys.ts';
import { chapter26Keys } from './scenes/stage-5/chapter-26/keys.ts';
import { chapter27Keys } from './scenes/stage-5/chapter-27/keys.ts';
import { chapter28Keys } from './scenes/stage-5/chapter-28/keys.ts';
import { chapter29Keys } from './scenes/stage-5/chapter-29/keys.ts';
import { chapter30Keys } from './scenes/stage-5/chapter-30/keys.ts';
import { chapter31Keys } from './scenes/stage-6/chapter-31/keys.ts';
import { chapter32Keys } from './scenes/stage-6/chapter-32/keys.ts';
import { chapter33Keys } from './scenes/stage-6/chapter-33/keys.ts';
import { chapter34Keys } from './scenes/stage-6/chapter-34/keys.ts';
import { chapter35Keys } from './scenes/stage-6/chapter-35/keys.ts';
import { chapter36Keys } from './scenes/stage-6/chapter-36/keys.ts';

/**
 * 已经做好 3D 场景的章节，以及每个场景引用 V1 剧本的键。
 * 这个文件不含渲染代码：文档站用它决定要不要显示「在 3D 岛上体验这一章」，内容校验用它检查键是否有效。
 */
export interface SceneKeys {
  /** 选项标题 → 场景里的动作 */
  choices: Record<string, string>;
  /** 参数名 → 「如果」的关键词 */
  whatIfs: Record<string, string>;
}

export const sceneCatalog: Record<number, SceneKeys> = {
  1: chapter01Keys,
  2: chapter02Keys,
  3: chapter03Keys,
  4: chapter04Keys,
  5: chapter05Keys,
  6: chapter06Keys,
  7: chapter07Keys,
  8: chapter08Keys,
  9: chapter09Keys,
  10: chapter10Keys,
  11: chapter11Keys,
  12: chapter12Keys,
  13: chapter13Keys,
  14: chapter14Keys,
  15: chapter15Keys,
  16: chapter16Keys,
  17: chapter17Keys,
  18: chapter18Keys,
  19: chapter19Keys,
  20: chapter20Keys,
  21: chapter21Keys,
  22: chapter22Keys,
  23: chapter23Keys,
  24: chapter24Keys,
  25: chapter25Keys,
  26: chapter26Keys,
  27: chapter27Keys,
  28: chapter28Keys,
  29: chapter29Keys,
  30: chapter30Keys,
  31: chapter31Keys,
  32: chapter32Keys,
  33: chapter33Keys,
  34: chapter34Keys,
  35: chapter35Keys,
  36: chapter36Keys,
};

export const chaptersWithScenes: number[] = Object.keys(sceneCatalog).map(Number);

export function hasScene(chapterId: number): boolean {
  return chapterId in sceneCatalog;
}
