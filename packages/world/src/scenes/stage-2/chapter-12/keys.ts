import type { SceneKeys } from '../../../catalog.ts';

/** 第 12 章场景引用 V1 的键：四种管法，四个「如果」的关键词 */
export const chapter12Keys = {
  choices: {
    各村管各村的事: 'villages',
    '大家自愿捐钱修路、抓海盗': 'voluntary',
    '成立一个全岛的管理机构，按规矩向每家收一点贝壳': 'state',
    让最强大的家族统治全岛: 'dynasty',
  },
  whatIfs: { noTax: '取消所有税', arbitraryTax: '随意', writing: '文字', shrink: '缩回' },
} satisfies SceneKeys;
