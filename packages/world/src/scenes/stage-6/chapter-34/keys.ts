import type { SceneKeys } from '../../../catalog.ts';

/** 第 34 章场景引用 V1 的键：匠造老板的四种办法，四个「如果」的关键词 */
export const chapter34Keys = {
  choices: {
    '全面交给 Agent，裁掉采购部和市场部': 'automate',
    'Agent 做事，人来审批': 'approve',
    '不用 Agent，保持原来的样子': 'noAgent',
    '把公司拆小：只留核心，其他交给外面的 Agent 服务': 'shrink',
  },
  whatIfs: { agentsSign: '签合同', machineSpeed: '机器速度', oneModel: '同一家', augmented: '配上了' },
} satisfies SceneKeys;
