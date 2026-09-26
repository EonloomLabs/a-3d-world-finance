import type { SceneKeys } from '../../../catalog.ts';

/** 第 27 章场景引用 V1 的键：储备银行行长的四种办法，五个「如果」的关键词 */
export const chapter27Keys = {
  choices: {
    '谁也不救，让出问题的银行倒闭': 'letFail',
    无限量地借钱给所有银行: 'rescueAll',
    '大量借钱给健康的银行，但要好的抵押品、收较高的利息': 'lendAgainstCollateral',
    '直接印钱，发给所有存款人': 'printForDepositors',
  },
  whatIfs: { zeroLowerBound: '降到零', tighterLending: '收紧', printForCouncil: '不停地印钱', alwaysRescue: '每次都出手', rateHike: '大幅提高利率' },
} satisfies SceneKeys;
