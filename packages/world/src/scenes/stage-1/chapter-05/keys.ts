import type { SceneKeys } from '../../../catalog.ts';

/** 第 5 章场景引用 V1 的键：台风后四种换法，四个「如果」的关键词 */
export const chapter05Keys = {
  choices: {
    '定规矩：椰子永远只能 1 换 1': 'cap',
    随大家自由出价: 'free',
    '没收全部椰子，每人分 1 个': 'ration',
    '排队，排到谁就给谁': 'queue',
  },
  whatIfs: { capped: '价格上限', cure: '拉肚子', monopoly: '藏起来', imported: '运来了一船' },
} satisfies SceneKeys;
