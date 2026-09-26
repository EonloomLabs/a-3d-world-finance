import type { SceneKeys } from '../../../catalog.ts';

/** 第 22 章场景引用 V1 的键：果商家这 10 份股份的四种处理，五个「如果」的关键词 */
export const chapter22Keys = {
  choices: {
    '卖掉，每份赚 10 元': 'sell',
    '不卖，继续拿分红': 'hold',
    '先算一算，它到底值多少': 'value',
    '看大家怎么做，大家买我也买': 'herd',
  },
  whatIfs: { rateUp: '利率从 5%', techShock: '新技术', dockCancelled: '取消', fire: '大火', soldControl: '90 份' },
} satisfies SceneKeys;
