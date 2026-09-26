import type { SceneKeys } from '../../../catalog.ts';

/** 第 24 章场景引用 V1 的键：卡片涨到 50 元时的四种做法，四个「如果」的关键词 */
export const chapter24Keys = {
  choices: {
    买一张: 'buy',
    不买: 'stayOut',
    '把卡片押给银行，借钱买更多': 'leverage',
    '已经有一张，现在卖掉': 'sellNow',
  },
  whatIfs: { noBorrowing: '没有人能借钱', genuine: '绝版', everyoneRead: '读过这一章', bankLends: '抵押' },
} satisfies SceneKeys;
