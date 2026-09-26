import type { SceneKeys } from '../../../catalog.ts';

/** 第 31 章场景引用 V1 的键：阿织家服装店的四种办法，五个「如果」的关键词 */
export const chapter31Keys = {
  choices: {
    '留在岛市，接受 15% 的佣金': 'stay',
    '离开岛市，全部搬到新平台海集': 'leave',
    自己做一个网店: 'ownShop',
    '联合其他卖家，向议事会投诉': 'complain',
  },
  whatIfs: { portability: '一键', multihoming: '同时', aiShopping: '帮我买', lowFee: '1%', dataCenters: '数据中心' },
} satisfies SceneKeys;
