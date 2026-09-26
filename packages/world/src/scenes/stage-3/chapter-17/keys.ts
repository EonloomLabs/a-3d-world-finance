import type { SceneKeys } from '../../../catalog.ts';

/** 第 17 章场景引用 V1 的键：作坊主人的四种选择，四个「如果」的关键词 */
export const chapter17Keys = {
  choices: {
    '买下机器，全面改用': 'adopt',
    '不买，保住所有织工的饭碗': 'refuse',
    '慢慢引进机器，让织工去学修机器、开新作坊': 'gradual',
    '你是一名织工：和大家一起砸掉机器': 'smash',
  },
  whatIfs: { monopoly: '只有一家', union: '组织起来', electricity: '电', schooling: '上学' },
} satisfies SceneKeys;
