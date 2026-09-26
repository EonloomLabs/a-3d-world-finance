import { getReadingMode, type ReadingModeId } from '@world-os/curriculum';
import type { ChapterScript, StepTitle } from '../script.ts';

/**
 * 3D 场景里的一站。前七个就是七步结构；另外两个只在 3D 版里有：
 * - activity：故事模式的结尾，做一次三种讲法里故事层的小活动；
 * - end：读完了，链接回文档和下一章。
 */
export type SceneStepId = 'story' | 'conflict' | 'decide' | 'observe' | 'terms' | 'real' | 'whatif' | 'activity' | 'end';

export interface SceneStep {
  id: SceneStepId;
  title: string;
  /** 对应 V1 页面上的哪个二级标题 */
  section?: StepTitle;
}

export const sceneSteps: readonly SceneStep[] = [
  { id: 'story', title: '一个故事', section: '一个故事' },
  { id: 'conflict', title: '冲突', section: '冲突' },
  { id: 'decide', title: '你来决定', section: '你来决定' },
  { id: 'observe', title: '观察结果', section: '观察结果' },
  { id: 'terms', title: '它叫什么', section: '它叫什么' },
  { id: 'real', title: '真实世界', section: '真实世界' },
  { id: 'whatif', title: '改一个变量', section: '改一个变量' },
  { id: 'activity', title: '小活动' },
  { id: 'end', title: '读完了' },
];

const order = sceneSteps.map((step) => step.id);

export function getSceneStep(id: SceneStepId): SceneStep {
  return sceneSteps.find((step) => step.id === id) as SceneStep;
}

/**
 * 某个阅读模式要经过的站。规则直接来自 V1 的阅读模式：
 * 该模式收起的小节，3D 版同样跳过；默认打开故事层的模式（故事模式），结尾加一次小活动。
 */
export function stepsForMode(mode: ReadingModeId): SceneStepId[] {
  const { collapsed, layer } = getReadingMode(mode);
  return sceneSteps
    .filter((step) => {
      if (step.section) return !collapsed.includes(step.section);
      if (step.id === 'activity') return layer === 'story';
      return true;
    })
    .map((step) => step.id);
}

export interface StepState {
  mode: ReadingModeId;
  steps: SceneStepId[];
  index: number;
}

export function createStepState(mode: ReadingModeId, at: SceneStepId = 'story'): StepState {
  const steps = stepsForMode(mode);
  return { mode, steps, index: steps.indexOf(landing(at, steps)) };
}

export function currentStep(state: StepState): SceneStepId {
  return state.steps[state.index];
}

export const isFirst = (state: StepState) => state.index === 0;
export const isLast = (state: StepState) => state.index === state.steps.length - 1;

export function nextStep(state: StepState): StepState {
  return isLast(state) ? state : { ...state, index: state.index + 1 };
}

export function previousStep(state: StepState): StepState {
  return isFirst(state) ? state : { ...state, index: state.index - 1 };
}

export function goToStep(state: StepState, id: SceneStepId): StepState {
  const index = state.steps.indexOf(id);
  return index === -1 ? state : { ...state, index };
}

/** 中途换阅读模式：留在同一站；新模式没有这一站，就落到它后面最近的一站。 */
export function changeMode(state: StepState, mode: ReadingModeId): StepState {
  return createStepState(mode, currentStep(state));
}

function landing(at: SceneStepId, steps: SceneStepId[]): SceneStepId {
  if (steps.includes(at)) return at;
  // 小活动在故事模式里接在「你来决定」之后；换到别的模式时，从「观察结果」接着走
  const from = order.indexOf(at === 'activity' ? 'observe' : at);
  return steps.find((id) => order.indexOf(id) >= from) ?? steps[steps.length - 1];
}

/**
 * 一站分几段。故事和冲突按段落逐段显示字幕，术语卡一张一张弹出，
 * 档案馆在标准模式下一件一件看，深入模式下全部展开（一段）。其余各站只有一段。
 */
export function partCount(step: SceneStepId, script: ChapterScript, deep: boolean): number {
  switch (step) {
    case 'story':
      return Math.max(1, script.steps['一个故事'].length);
    case 'conflict':
      return Math.max(1, script.steps['冲突'].length);
    case 'terms':
      return Math.max(1, script.terms.length);
    case 'real':
      return deep ? 1 : Math.max(1, script.cases.length);
    default:
      return 1;
  }
}
