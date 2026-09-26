import type { SceneKeys } from '../../../catalog.ts';

/** 第 11 章场景引用 V1 的键：果果的四种办法，四个「如果」的关键词 */
export const chapter11Keys = {
  choices: {
    '咬咬牙，买一双': 'buy',
    '不买，告诉她旧鞋也很好': 'refuse',
    自己仿做一双: 'imitate',
    '和其他家长约定：大家都不买': 'pact',
  },
  whatIfs: { limited: '3 双', charity: '捐的鱼', apart: '互相看不到', backlash: '炫耀' },
} satisfies SceneKeys;
