import type { SceneKeys } from '../../../catalog.ts';

/** 第 25 章场景引用 V1 的键：议事会的四种办法，四个「如果」的关键词 */
export const chapter25Keys = {
  choices: {
    '什么都不做，让经济自己恢复': 'wait',
    '议事会出钱，雇人修路修码头': 'publicWorks',
    让央行降低利率: 'cutRates',
    直接给每家发一笔钱: 'handouts',
  },
  whatIfs: { unemploymentInsurance: '失业保险', optimism: '乐观', exportBoom: '外岛', uselessRoad: '荒山' },
} satisfies SceneKeys;
