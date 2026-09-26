import type { SceneKeys } from '../../../catalog.ts';

/** 第 9 章场景引用 V1 的键：六种决定办法，四个「如果」的关键词 */
export const chapter09Keys = {
  choices: {
    最强的人决定: 'strongest',
    最年长的人决定: 'eldest',
    最聪明的人决定: 'smartest',
    '所有人投票，多数人说了算': 'majority',
    选三个人代表大家决定: 'representatives',
    必须所有人都同意才行: 'unanimous',
  },
  whatIfs: { onlyWeapon: '武器', crowded: '1 万', confiscate: '没收', reelection: '5 年' },
} satisfies SceneKeys;
