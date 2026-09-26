import type { SceneKeys } from '../../../catalog.ts';

/** 第 30 章场景引用 V1 的键：议事会的四种办法，四个「如果」的关键词 */
export const chapter30Keys = {
  choices: {
    '什么都不改，全球分工效率最高': 'keepOpen',
    花大钱在本岛建芯片厂: 'buildFab',
    对南岛的布和岛机征收高关税: 'tariffs',
    '多找几个供应来源，同时帮失业的人转型': 'diversify',
  },
  whatIfs: { shippingTenfold: '十倍', singleFab: '一家工厂', newIndustry: '新的产业', robots: '机器人' },
} satisfies SceneKeys;
