import type { SceneKeys } from '../../../catalog.ts';

/** 第 23 章场景引用 V1 的键：禾丰对付麦价的四种办法，四个「如果」的关键词 */
export const chapter23Keys = {
  choices: {
    '什么都不做，到时候按市价卖': 'nothing',
    '和麦麦签一份合同：半年后按 10 元一石成交': 'forward',
    '花 1 元买一个「保底权利」：到时候可以按 9 元卖': 'option',
    '一半收成签合同，一半到时候按市价卖': 'halfHedge',
  },
  whatIfs: { rateUp: '利率', sameValley: '山谷', careless: '不再小心', adverseSelection: '最容易生病' },
} satisfies SceneKeys;
