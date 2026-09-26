import type { SceneKeys } from '../../../catalog.ts';

/** 第 20 章场景引用 V1 的键：挤兑时小算的四种办法，四个「如果」的关键词 */
export const chapter20Keys = {
  choices: {
    '关上大门，暂停取款': 'close',
    '把贷款急卖给别人，换成现金': 'fireSale',
    '公开账本，告诉大家资产是安全的': 'openBooks',
    向岛上的议事会借一笔现金: 'lender',
  },
  whatIfs: { concentrated: '阿渔一个人', thickCapital: '40 元', depositInsurance: '存款保险', longBonds: '30 年期' },
} satisfies SceneKeys;
