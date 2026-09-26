import type { SceneKeys } from '../../../catalog.ts';

/** 第 18 章场景引用 V1 的键：筹钱的四种办法，五个「如果」的关键词 */
export const chapter18Keys = {
  choices: {
    说服最富的家族全部出钱: 'richFamilies',
    '向小算的银行借 10 万个贝壳': 'bankLoan',
    '把铁路分成 1000 份，每份 100 个贝壳卖给大家；但亏了要赔到底': 'unlimited',
    '分成 1000 份卖给大家；亏了最多只损失买份额的钱': 'limited',
  },
  whatIfs: { noLimited: '取消有限责任', noTransfer: '不能卖给别人', shortTermBonus: '奖金', aiCoordination: 'AI', rivals: '五个人' },
} satisfies SceneKeys;
