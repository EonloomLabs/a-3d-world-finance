import type { SceneKeys } from '../../../catalog.ts';

/** 第 32 章场景引用 V1 的键：全岛数据规则的四种写法，四个「如果」的关键词 */
export const chapter32Keys = {
  choices: {
    '数据归收集它的公司，政府不管': 'companies',
    '数据归个人：使用前必须同意，随时可以删除': 'personal',
    重大决定的算法必须能解释: 'explain',
    '限制某些做法：比如对未成年人限时、禁止「看人定价」': 'limits',
  },
  whatIfs: { satisfaction: '更满意', sellData: '卖', oneAlgorithm: '只有一个', transparency: '全部理由' },
} satisfies SceneKeys;
