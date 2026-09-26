import type { SceneKeys } from '../../../catalog.ts';

/** 第 33 章场景引用 V1 的键：四种账本，五个「如果」的关键词 */
export const chapter33Keys = {
  choices: {
    继续由银行记账: 'banks',
    由储备银行统一发行数字货币: 'reserveCoin',
    全岛共同维护一本公开账本: 'publicLedger',
    '公开账本 + 有储备支持的「稳定币」': 'stablecoin',
  },
  whatIfs: { lostKey: '私钥', shortReserves: '储备不足', dollarization: '本币', tokenized: '链上的代币', agentPays: '自己付钱' },
} satisfies SceneKeys;
