import type { SceneKeys } from '../../../catalog.ts';

/** 第 16 章场景引用 V1 的键：果商安排航行的四种办法，四个「如果」的关键词 */
export const chapter16Keys = {
  choices: {
    自己带着全部银子出海: 'carrySilver',
    '把银子存进港口的钱庄，带一张汇票上路': 'bill',
    '找十个人一起出钱，赚了按比例分': 'partners',
    出航前付一笔钱给保险商: 'insurance',
  },
  whatIfs: { noCourt: '法庭', insurerFlees: '跑路', telegraph: '电报', plague: '瘟疫' },
} satisfies SceneKeys;
