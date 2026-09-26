import type { SceneKeys } from '../../../catalog.ts';

/** 第 2 章场景引用 V1 的键：七种分法的选项标题，四个「如果」的关键词 */
export const chapter02Keys = {
  choices: {
    '平均分配：每人半条': 'equal',
    先到先得: 'first',
    谁捕的鱼归谁: 'catcher',
    抽签: 'lottery',
    '交换：拿东西来换': 'trade',
    '拍卖：谁出得多给谁': 'auction',
    按需要分配: 'need',
  },
  whatIfs: { plenty: '50 条鱼', equalYear: '平均分配', catcherYear: '谁捕的归谁', sick: '生病' },
} satisfies SceneKeys;
