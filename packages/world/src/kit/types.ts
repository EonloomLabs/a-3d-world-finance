import type { StageId } from '@world-os/curriculum';
import type { ComponentType } from 'react';
import type { SceneKeys } from '../catalog.ts';
import type { CameraShot } from '../engine/scene-types.ts';
import type { SceneStepId } from '../engine/step-machine.ts';

/*
 * 章节场景工具包：大多数章节的「你来决定」是 V1 的几个选项，「改一个变量」是 V1 的几个「如果」。
 * 章节只声明「选项 → 编号」「如果 → 沙盒参数」、模拟模型、要显示的数字和 3D 演出，三个交互面板由工具包生成。
 */

/** 沙盒参数：开关是 boolean，滑块是 number */
export type Params = Record<string, boolean | number>;

export type Control =
  | { kind: 'toggle'; options: [string, string] }
  | { kind: 'slider'; min: number; max: number; step: number; format: (value: number) => string };

export interface ParamSpec<P extends Params> {
  key: keyof P & string;
  /**
   * 对应哪一条「如果」：在 V1 的 change 里找这个关键词，找到的正文在参数打开时显示。
   * 没有对应「如果」的参数（例如第 3 章拖动时间分配）不填，改用 label。
   */
  whatIf?: string;
  label?: string;
  control: Control;
  /** 只在深入模式出现 */
  deepOnly?: boolean;
}

/** 「观察结果」和「改一个变量」里的数字卡片 */
export interface Tile {
  label: string;
  value: string;
  /** 数值和 V1 设定相比变了，卡片高亮 */
  changed?: boolean;
}

export interface KitState<P extends Params> {
  /** 读者选的选项编号，还没选时为 null */
  choice: string | null;
  params: P;
}

export interface KitWorldProps<P extends Params, R> {
  step: SceneStepId;
  part: number;
  choice: string | null;
  /** 当前生效的参数：「改一个变量」时是沙盒里的参数，其余各站是 V1 的设定 */
  params: P;
  /** 用上面这组参数和选择算出的结果 */
  result: R;
  animate: boolean;
  /** 在 3D 里点选某个选项（「你来决定」时可用） */
  pick: (choice: string) => void;
  /** 这一站的镜头。传给 StageIsland，镜头视线上的树会让开 */
  sightline: CameraShot;
}

export interface ExtraProps<P extends Params, R> {
  result: R;
  choice: string | null;
  params: P;
  deep: boolean;
  /** 在「改一个变量」里（true）还是「观察结果」里（false） */
  sandbox: boolean;
}

export interface KitConfig<P extends Params, R> {
  chapterId: number;
  stage: StageId;
  keys: SceneKeys;
  /** V1 的设定。「观察结果」用它，沙盒从它出发 */
  defaults: P;
  params: ParamSpec<P>[];
  /** sandbox 为 true 时是「改一个变量」：有的章节在沙盒里放开读者选择以外的参数（比如自己拖时间分配） */
  simulate: (choice: string | null, params: P, sandbox: boolean) => R;
  tiles: (result: R, choice: string | null, params: P) => Tile[];
  /** 数字卡片下面的补充内容，例如每个人分到多少 */
  Extra?: ComponentType<ExtraProps<P, R>>;
  World: ComponentType<KitWorldProps<P, R>>;
  shot: (step: SceneStepId, part: number, state: KitState<P>) => CameraShot;
  /** 「你来决定」没选之前的提示 */
  blockedHint: string;
}
