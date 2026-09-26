import type { SceneKeys } from '../../../catalog.ts';

/** 第 29 章场景引用 V1 的键：赤石岛财政官的四种办法，四个「如果」的关键词 */
export const chapter29Keys = {
  choices: {
    继续用启明贝: 'keepUsing',
    要求所有生意都用赤石币结算: 'ownCurrency',
    改用黄金结算: 'gold',
    '和几座岛一起，创造一种共同的新货币': 'commonCurrency',
  },
  whatIfs: { printing: '大量印钱', freeze: '冻结', instantFx: '免费、瞬间', shrinking: '四分之一' },
} satisfies SceneKeys;
