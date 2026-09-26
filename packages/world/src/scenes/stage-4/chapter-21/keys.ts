import type { SceneKeys } from '../../../catalog.ts';

/** 第 21 章场景引用 V1 的键：年轻水手的四种回答，四个「如果」的关键词 */
export const chapter21Keys = {
  choices: {
    '选 A：今天拿 100 元': 'takeA',
    '选 B：10 年后拿 200 元': 'takeB',
    '看情况：取决于利率': 'dependsRate',
    '看情况：取决于 10 年后能不能真的拿到': 'dependsTrust',
  },
  whatIfs: { zeroRate: '变成 0', inflation: '物价', rumor: '倒闭', saving: '65 岁' },
} satisfies SceneKeys;
