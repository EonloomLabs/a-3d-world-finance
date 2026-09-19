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
