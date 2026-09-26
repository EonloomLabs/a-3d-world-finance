import type { SceneKeys } from '../../../catalog.ts';

/** 第 26 章场景引用 V1 的键：对付物价上涨的四种办法，四个「如果」的关键词 */
export const chapter26Keys = {
  choices: {
    '少发钱，让央行提高利率': 'raiseRates',
    '直接规定：所有东西不许涨价': 'priceFreeze',
    '给每家发补贴，帮大家渡过难关': 'subsidies',
    '想办法打通航线、多找几个灯油来源': 'fixSupply',
  },
  whatIfs: { steady: '2%', expectTwenty: '20%', deflation: '下降 3%', indexation: '工资合同' },
} satisfies SceneKeys;
