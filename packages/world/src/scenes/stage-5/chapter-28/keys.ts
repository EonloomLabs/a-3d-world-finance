import type { SceneKeys } from '../../../catalog.ts';

/** 第 28 章场景引用 V1 的键：议事会的四种办法，四个「如果」的关键词 */
export const chapter28Keys = {
  choices: {
    '借 1000 元修深水港': 'port',
    '借 1000 元，给每家发一笔节日补贴': 'handout',
    '不借钱，加税来修港口': 'tax',
    '不修港口，还要削减开支，先把旧债还掉': 'austerity',
  },
  whatIfs: { rateUp: '8%', foreignCurrency: '赤石岛的货币', aging: '老人', halfWasted: '挪用' },
} satisfies SceneKeys;
