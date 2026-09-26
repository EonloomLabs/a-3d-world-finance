import type { SceneKeys } from '../../../catalog.ts';

/** 第 36 章场景引用 V1 的键：2008 年金融危机的五种解释，四个「如果」的关键词 */
export const chapter36Keys = {
  choices: {
    '银行太贪婪，借了太多的钱': 'greed',
    所有人都相信房价不会下降: 'belief',
    '监管失败，激励设计出了问题': 'rules',
    全球大量的钱涌入了美国: 'globalMoney',
    '以上全部，而且它们互相放大': 'all',
  },
  whatIfs: { aiOffice: '办公室', seaRise: '海平面', aging: '老人', globalCoin: '数字货币' },
} satisfies SceneKeys;
