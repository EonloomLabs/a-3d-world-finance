import { chapters } from './chapters.ts';
import { cast, worldLayers } from './framework.ts';
import { learningPaths, readingModes } from './reader.ts';
import { stages } from './stages.ts';
import type {
  Chapter,
  Character,
  CharacterId,
  LearningPath,
  LearningPathId,
  ReadingMode,
  ReadingModeId,
  Stage,
  StageId,
  WorldLayer,
  WorldLayerId,
} from './types.ts';

export * from './types.ts';
export * from './framework.ts';
export * from './reader.ts';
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

/** 由文档站的 slug（如 ['stage-1', 'chapter-01']）反查章节，不是章节页时返回 undefined。 */
export function findChapterBySlugs(slugs: string[]): Chapter | undefined {
  const [stageSlug, chapterSlug] = slugs;
  if (slugs.length !== 2) return undefined;
  return chapters.find((c) => c.slug === chapterSlug && getStage(c.stage).slug === stageSlug);
}

export function isReadingModeId(value: unknown): value is ReadingModeId {
  return readingModes.some((m) => m.id === value);
}

export function getReadingMode(id: ReadingModeId): ReadingMode {
  const mode = readingModes.find((m) => m.id === id);
  if (!mode) throw new Error(`Unknown reading mode: ${id}`);
  return mode;
}

export function isLearningPathId(value: unknown): value is LearningPathId {
  return learningPaths.some((p) => p.id === value);
}

export function getLearningPath(id: LearningPathId): LearningPath {
  const path = learningPaths.find((p) => p.id === id);
  if (!path) throw new Error(`Unknown learning path: ${id}`);
  return path;
}

/** 学习路径页的路由：/docs/paths/<id> */
export function learningPathPath(id: LearningPathId): string {
  return `/docs/paths/${getLearningPath(id).id}`;
}
