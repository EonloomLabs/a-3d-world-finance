export type StageId = 1 | 2 | 3 | 4 | 5 | 6;

/** World OS 七层模型，第 36 章收束时完整展开。 */
export type WorldLayerId =
  | 'physical'
  | 'economic'
  | 'financial'
  | 'institutional'
  | 'social'
  | 'cognitive'
  | 'technological';

export type CharacterId =
  | 'ayu'
  | 'guoguo'
  | 'ajiang'
  | 'xiaoquan'
  | 'shitou'
  | 'ahe'
  | 'captain'
  | 'xiaosuan'
  | 'azhi'
  | 'acao';

export interface Character {
  id: CharacterId;
  name: string;
  /** 登岛时最擅长的事 */
  skill: string;
  /** 在后续章节里逐渐承担的社会角色 */
  role: string;
}

export interface Stage {
  id: StageId;
  slug: `stage-${StageId}`;
  title: string;
  goal: string;
  /** PRD 只给第一阶段标了年龄，其他阶段不标 */
  audience?: string;
  /** 阶段结束时学生亲手获得的东西 */
  milestone: string;
  /** 这一阶段"岛"长成了什么样，V2 3D 版按它切换世界形态 */
  setting: string;
}

export interface Chapter {
  id: number;
  slug: string;
  stage: StageId;
  title: string;
  coreQuestion: string;
  /** 一句话带走的结论 */
  keyIdea: string;
  concepts: string[];
  disciplines: string[];
  layers: WorldLayerId[];
  cast: CharacterId[];
  /** V2 3D 版的场景提要：地点、道具、可交互变量 */
  scene: string;
}

export interface WorldLayer {
  id: WorldLayerId;
  order: number;
  name: string;
  items: string[];
}

export interface TeachingLayer {
  id: 'story' | 'model' | 'reality';
  name: string;
  age: string;
  goal: string;
}

export type ReadingModeId = 'story' | 'standard' | 'deep';

export interface ReadingMode {
  id: ReadingModeId;
  name: string;
  /** 切换按钮上的短名 */
  short: string;
  description: string;
  /** 「三种讲法」默认打开哪一层 */
  layer: TeachingLayer['id'];
  /** 这个模式下默认收起的章节小节（二级标题） */
  collapsed: string[];
}

/* ─── 增补册：World Dynamics ─── */

export type FactorId = 'fiscal' | 'monetary' | 'inflation' | 'capital-supply' | 'capital-demand' | 'productivity';

/** 六个世界变量之一，描述世界现在的状态 */
export interface Factor {
  id: FactorId;
  order: number;
  name: string;
  en: string;
  coreQuestion: string;
  /** 观察这个变量时看什么 */
  watch: string[];
  /** 正课里已经讲过它的章节 */
  chapters: number[];
}

export type IntermediatePriceId = 'real-rate' | 'risk-premium' | 'currency';

/** 六个变量先共同决定的三个价格，再由它们影响资产与实体经济 */
export interface IntermediatePrice {
  id: IntermediatePriceId;
  name: string;
  en: string;
  question: string;
  drivenBy: FactorId[];
}

/** 外部冲击：它们不是变量，而是推动变量的力量 */
export interface Shock {
  id: string;
  name: string;
  /** 正课里讲过这类冲击的章节 */
  chapters: number[];
}

export type RegimeId = 'a' | 'b' | 'c' | 'd';

/** 用六个变量的组合描述一个时代 */
export interface Regime {
  id: RegimeId;
  name: string;
  features: string[];
  era: string;
  feel: string;
}

export type DynamicsChapterId = 'D1' | 'D2' | 'D3' | 'D4';

/** 增补册的一章。沿用正课的七步结构，但不占用 1–36 的编号 */
export interface DynamicsChapter {
  id: DynamicsChapterId;
  slug: string;
  title: string;
  coreQuestion: string;
  keyIdea: string;
  concepts: string[];
  /** 本章正式命名的变量 */
  factors: FactorId[];
  cast: CharacterId[];
  /** V2 3D 版的场景提要 */
  scene: string;
}

/** World OS Lab 的一个案例 */
export interface LabCase {
  id: number;
  slug: string;
  title: string;
  question: string;
  factors: FactorId[];
  /** 可以回看的正课章节 */
  chapters: number[];
}

export type LearningPathId = 'family' | 'complete' | 'finance' | 'observe';

export interface LearningPath {
  id: LearningPathId;
  title: string;
  audience: string;
  goal: string;
  pace: string;
  /** 推荐的阅读模式 */
  mode: ReadingModeId;
  /** 按阅读顺序排列的章节编号 */
  chapters: number[];
  /** 正课章节之后要读的增补册章节 */
  dynamics?: DynamicsChapterId[];
  /** 读完这条路径以后去哪里 */
  next: { label: string; href: string };
}
