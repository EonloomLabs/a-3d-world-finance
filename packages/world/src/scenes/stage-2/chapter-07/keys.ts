import type { SceneKeys } from '../../../catalog.ts';

/** 第 7 章场景引用 V1 的键：五种规矩，四个「如果」的关键词 */
export const chapter07Keys = {
  choices: {
    谁先看到归谁: 'firstSight',
    谁种的归谁: 'planter',
    谁照顾归谁: 'carer',
    '大家共有，谁都能摘': 'openAccess',
    '大家共有，但定好怎么摘': 'commons',
  },
  whatIfs: { onBoundary: '地界', transferable: '卖掉', song: '一首歌', data: '数据' },
} satisfies SceneKeys;
