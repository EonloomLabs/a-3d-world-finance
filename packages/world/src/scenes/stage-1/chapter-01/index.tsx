import type { ChapterScene } from '../../../engine/scene-types.ts';
import { initialState, shot, type Chapter01State } from './layout.ts';
import { Decide, Observe, Sandbox } from './panels.tsx';
import { Chapter01World } from './World.tsx';

/** 第 1 章 · 荒岛上的 10 个人 */
const scene: ChapterScene<Chapter01State> = {
  chapterId: 1,
  stage: 1,
  initialState,
  World: Chapter01World,
  shot,
  Decide,
  Observe,
  Sandbox,
  canAdvance: (step, state) => step !== 'decide' || state.choice !== null,
  blockedHint: () => '先替阿渔选一件事',
};

export default scene;
