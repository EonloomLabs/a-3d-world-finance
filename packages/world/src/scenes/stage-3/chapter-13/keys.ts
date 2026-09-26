import type { SceneKeys } from '../../../catalog.ts';

/** 第 13 章场景引用 V1 的键：四种选择，四个「如果」的关键词 */
export const chapter13Keys = {
  choices: {
    全岛都改种地: 'allFarm',
    '继续捕鱼采集，不种地': 'forage',
    '一部分人种地，一部分人捕鱼': 'mixed',
    先试种一小块地: 'trial',
  },
  whatIfs: { betterPlow: '更好的犁', drought: '大旱', storage: '储存', encounter: '相遇' },
} satisfies SceneKeys;
