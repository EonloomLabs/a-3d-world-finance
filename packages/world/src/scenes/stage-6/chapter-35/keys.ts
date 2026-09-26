import type { SceneKeys } from '../../../catalog.ts';

/** 第 35 章场景引用 V1 的键：收入分配的五种办法，五个「如果」的关键词 */
export const chapter35Keys = {
  choices: {
    '不干预，让市场决定': 'market',
    征收机器人税: 'robotTax',
    '全民基本收入：每人每月无条件发一笔钱': 'basicIncome',
    '全民股权：每个岛民都拥有机器人的一部分': 'publicEquity',
    '缩短工时，让大家分享剩下的工作': 'shorterWeek',
  },
  whatIfs: { cheapRobots: '每个家庭', threeOwners: '三家公司', coops: '合作社', noNeedToWork: '不再需要工作', productivityBoost: '2 个百分点' },
} satisfies SceneKeys;
