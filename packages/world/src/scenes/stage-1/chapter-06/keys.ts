import type { SceneKeys } from '../../../catalog.ts';

/** 第 6 章场景引用 V1 的键：石头的四种收法，四个「如果」的关键词 */
export const chapter06Keys = {
  choices: {
    收下贝壳: 'shells',
    '不收，只要鱼': 'fish',
    '一半收贝壳，一半收鱼': 'half',
    '都不要，让小算在账本上记一笔': 'ledger',
  },
  whatIfs: { shellBeach: '秘密海滩', distrust: '不再相信', ledgerBurned: '账本被一场大火', issueRate: '专门负责发行' },
} satisfies SceneKeys;
