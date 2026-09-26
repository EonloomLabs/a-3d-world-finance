import type { SceneKeys } from '../../../catalog.ts';

/** 第 8 章场景引用 V1 的键：五种处理办法，四个「如果」的关键词 */
export const chapter08Keys = {
  choices: {
    '算了，当作没发生': 'ignore',
    阿渔自己去报复: 'revenge',
    '全岛公开审议，查清楚后让小偷赔偿': 'trial',
    安排守夜人轮流看守: 'watch',
    让小偷在全岛人面前道歉: 'shame',
  },
  whatIfs: { harsh: '非常重', guardSteals: '守夜人自己偷鱼', crowded: '1 万', highTrust: '不锁门' },
} satisfies SceneKeys;
