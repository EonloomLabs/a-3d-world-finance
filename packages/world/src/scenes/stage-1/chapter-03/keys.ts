import type { SceneKeys } from '../../../catalog.ts';

/** 第 3 章场景引用 V1 的键：三种安排的选项标题，四个「如果」的关键词 */
export const chapter03Keys = {
  choices: {
    '各干各的：两件事各花一半时间': 'split',
    '分工：阿渔专心捕鱼，我主要做工具': 'specialize',
    '分工：我专心捕鱼，阿渔做工具': 'reverse',
  },
  whatIfs: { ayuTrained: '练了三个月', ajiangSick: '生病', crowd: '1000 个', quarrel: '吵了一架' },
} satisfies SceneKeys;
