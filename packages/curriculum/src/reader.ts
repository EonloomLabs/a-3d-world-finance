import { sevenSteps } from './framework.ts';
import type { LearningPath, ReadingMode, ReadingModeId } from './types.ts';

/**
 * 章节页的全部二级标题，按出现顺序。阅读模式按这些标题收起内容。
 *
 * 「往后看」是增补册升级时引入的可选小节：只有需要把本章接到六个世界变量上的章节才有，
 * 写给成年读者，所以在故事模式下默认收起。
 */
export const chapterSections: string[] = [
  ...sevenSteps.map((s) => s.title),
  '往后看',
  '三种讲法',
  '带走的问题',
  '本章自测',
];

/** 三种阅读模式，和三层教学一一对应。同一份正文，只改变默认显示什么。 */
export const readingModes: ReadingMode[] = [
  {
    id: 'story',
    name: '故事模式',
    short: '故事',
    description: '只看故事、冲突和你来决定，三种讲法默认打开故事层；术语、案例和练习先收起来。适合给 6 岁以上的孩子讲。',
    layer: 'story',
    collapsed: ['观察结果', '它叫什么', '真实世界', '改一个变量', '往后看', '带走的问题', '本章自测'],
  },
  {
    id: 'standard',
    name: '标准模式',
    short: '标准',
    description: '显示全部内容，三种讲法默认打开模型层。正文本来就是按这个深度写的。',
    layer: 'model',
    collapsed: [],
  },
  {
    id: 'deep',
    name: '深入模式',
    short: '深入',
    description: '显示全部内容，三种讲法默认打开现实层，重点看真实案例和讨论题。',
    layer: 'reality',
    collapsed: [],
  },
];

export const defaultReadingMode: ReadingModeId = 'standard';

/** 四条学习路径。它们是同一套课程的不同读法，不是不同的内容。 */
export const learningPaths: LearningPath[] = [
  {
    id: 'family',
    title: '亲子路径',
    audience: '6–10 岁的孩子和家长',
    goal: '通过荒岛上的故事，让孩子理解稀缺、选择、交换、钱和规则。',
    pace: '每周一章，每次 15–20 分钟，大约三个月读完。',
    mode: 'story',
    chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    next: { label: '孩子长大一些，从第三阶段接着读', href: '/docs/stage-3' },
  },
  {
    id: 'complete',
    title: '完整路径',
    audience: '中学生，以及想系统学习的人',
    goal: '按顺序读完 36 章，建立完整的 World OS 模型，最后完成毕业项目。',
    pace: '每周 1–2 章，大约半年；课堂上可以一章一节课。',
    mode: 'standard',
    chapters: Array.from({ length: 36 }, (_, i) => i + 1),
    next: { label: '做毕业项目：重新创造一个文明', href: '/docs/capstone' },
  },
  {
    id: 'finance',
    title: '金融速通路径',
    audience: '想快速补上金融知识的成人',
    goal: '从机会成本、价格和钱打底，读完信用、银行、利率、股票、风险、泡沫、央行、美元和 Blockchain。',
    pace: '每周 3–4 章，大约一个月。',
    mode: 'deep',
    chapters: [1, 5, 6, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 33],
    next: { label: '用十二问分析一次房价上涨', href: '/docs/toolkit' },
  },
  {
    id: 'observe',
    title: '观察世界路径',
    audience: '已经有一些基础，想看懂当下的人',
    goal: '学会读世界现在的六个读数、追踪一件事的传导路径，并判断我们处在什么格局。',
    pace: '每周 2–3 站，大约一个月。之后是每天十分钟的长期练习。',
    mode: 'deep',
    chapters: [21, 22, 26, 27, 28],
    dynamics: ['D1', 'D2', 'D3', 'D4'],
    next: { label: '去 World OS Lab 练十五个案例', href: '/docs/lab' },
  },
];
