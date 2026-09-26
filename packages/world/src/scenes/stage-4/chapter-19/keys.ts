import type { SceneKeys } from '../../../catalog.ts';

/** 第 19 章场景引用 V1 的键：麦麦凑钱的四种办法，五个「如果」的关键词 */
export const chapter19Keys = {
  choices: {
    '继续攒钱，16 个月后再开': 'save',
    '向亲戚朋友借 80 元': 'relatives',
    '向小算银行贷款 80 元': 'bank',
    '找人投资，赚了钱分给投资人': 'investor',
  },
  whatIfs: { highRate: '40%', spentOnParty: '生日宴', flood: '大水', noCollateral: '抵押', everyoneBorrows: '一百个人' },
} satisfies SceneKeys;
