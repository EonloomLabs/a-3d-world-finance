import { chapters } from './chapters.ts';
import { cast, worldLayers } from './framework.ts';
import { stages } from './stages.ts';
import type { Chapter, Character, CharacterId, Stage, StageId, WorldLayer, WorldLayerId } from './types.ts';

export * from './types.ts';
export * from './framework.ts';
export { chapters } from './chapters.ts';
export { stages } from './stages.ts';

export function getChapter(id: number): Chapter {
  const chapter = chapters.find((c) => c.id === id);
  if (!chapter) throw new Error(`Unknown chapter: ${id}`);
  return chapter;
}

export function getStage(id: StageId): Stage {
  const stage = stages.find((s) => s.id === id);
  if (!stage) throw new Error(`Unknown stage: ${id}`);
  return stage;
}

export function chaptersOfStage(id: StageId): Chapter[] {
  return chapters.filter((c) => c.stage === id);
}

export function getCharacter(id: CharacterId): Character {
  const character = cast.find((c) => c.id === id);
  if (!character) throw new Error(`Unknown character: ${id}`);
  return character;
}

export function getWorldLayer(id: WorldLayerId): WorldLayer {
  const layer = worldLayers.find((l) => l.id === id);
  if (!layer) throw new Error(`Unknown world layer: ${id}`);
  return layer;
}

/** 「第一阶段」这类展示名，和导航里 meta.json 的写法保持一致。 */
export function stageLabel(id: StageId): string {
  return `第${'一二三四五六'[id - 1]}阶段`;
}

/** 文档站路由约定：/docs/stage-N/chapter-NN。3D 版用同一组 slug 做场景 id。 */
export function stagePath(id: StageId): string {
  return `/docs/${getStage(id).slug}`;
}

export function chapterPath(id: number): string {
  const chapter = getChapter(id);
  return `${stagePath(chapter.stage)}/${chapter.slug}`;
}
