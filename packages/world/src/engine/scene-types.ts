import type { StageId } from '@world-os/curriculum';
import type { ComponentType } from 'react';
import type { ChapterScript } from '../script.ts';
import type { SceneStepId } from './step-machine.ts';

/** 一个镜头：相机在哪、看着哪。 */
export interface CameraShot {
  position: [number, number, number];
  target: [number, number, number];
}

/** 场景的 3D 部分拿到的信息：现在是哪一站、这一站的第几段、场景自己的状态。 */
export interface SceneWorldProps<S> {
  step: SceneStepId;
  part: number;
  state: S;
  setState: (update: (state: S) => S) => void;
  /** false 时不做任何动画（「减少动态效果」） */
  animate: boolean;
}

/** 叠层里由场景自己提供的面板（「你来决定」「观察结果」「改一个变量」）。 */
export interface ScenePanelProps<S> {
  script: ChapterScript;
  state: S;
  setState: (update: (state: S) => S) => void;
  /** 深入模式：面板可以显示更多参数和细节 */
  deep: boolean;
}

/**
 * 一章的场景模块。只描述三件事：3D 世界怎么摆、每一站的镜头、需要交互的三站面板。
 * 故事字幕、术语卡、档案馆、小活动和结束页由播放器按剧本统一呈现，场景不写正文。
 */
export interface ChapterScene<S> {
  chapterId: number;
  stage: StageId;
  initialState: S;
  World: ComponentType<SceneWorldProps<S>>;
  shot: (step: SceneStepId, part: number, state: S) => CameraShot;
  Decide: ComponentType<ScenePanelProps<S>>;
  Observe: ComponentType<ScenePanelProps<S>>;
  Sandbox: ComponentType<ScenePanelProps<S>>;
  /** 这一站能不能往下走。比如「你来决定」没选之前不能走 */
  canAdvance?: (step: SceneStepId, state: S) => boolean;
  /** 不能往下走时，给读者的提示 */
  blockedHint?: (step: SceneStepId) => string;
}

/**
 * 旁白接口（实现方式未定，见 V2 方案第 11 节）：给一段字幕的编号，返回音频地址；没有音频就只显示字幕。
 * 字幕编号的格式是「站 id:段号」，例如 story:0。
 */
export type NarrationSource = (cue: string) => string | undefined;
