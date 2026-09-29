import { chapters } from './chapters.ts';
import { dynamicsChapters, factors, labCases } from './dynamics.ts';
import { cast, worldLayers } from './framework.ts';
import { learningPaths, readingModes } from './reader.ts';
import { stages } from './stages.ts';
import type {
  Chapter,
  Character,
  CharacterId,
  DynamicsChapter,
  DynamicsChapterId,
  Factor,
  FactorId,
  LabCase,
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
export * from './locale.ts';
export * from './localize.ts';
export * from './dynamics.ts';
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

/** V2 3D 版的章节路由：和文档站同一套路径规则，只是前缀换成 /world。 */
export function worldChapterPath(id: number): string {
  return chapterPath(id).replace(/^\/docs\//, '/world/');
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

/* ─── 增补册 ─── */

export function getFactor(id: FactorId): Factor {
  const factor = factors.find((f) => f.id === id);
  if (!factor) throw new Error(`Unknown factor: ${id}`);
  return factor;
}

export function isDynamicsChapterId(value: unknown): value is DynamicsChapterId {
  return dynamicsChapters.some((c) => c.id === value);
}

export function getDynamicsChapter(id: DynamicsChapterId): DynamicsChapter {
  const chapter = dynamicsChapters.find((c) => c.id === id);
  if (!chapter) throw new Error(`Unknown dynamics chapter: ${id}`);
  return chapter;
}

/** 增补册的路由约定：/docs/dynamics/d1 */
export function dynamicsChapterPath(id: DynamicsChapterId): string {
  return `/docs/dynamics/${getDynamicsChapter(id).slug}`;
}

export function getLabCase(id: number): LabCase {
  const labCase = labCases.find((c) => c.id === id);
  if (!labCase) throw new Error(`Unknown lab case: ${id}`);
  return labCase;
}

/** Lab 案例的路由约定：/docs/lab/case-01 */
export function labCasePath(id: number): string {
  return `/docs/lab/${getLabCase(id).slug}`;
}

/** 学习路径上的一站：可能是正课的一章，也可能是增补册的一章 */
export interface PathStop {
  kind: 'chapter' | 'dynamics';
  id: number | DynamicsChapterId;
  label: string;
  title: string;
  question: string;
  href: string;
}

/** 把一条学习路径展开成按顺序排列的站点，正课在前，增补册在后 */
export function pathStops(id: LearningPathId): PathStop[] {
  const path = getLearningPath(id);
  const chapterStops: PathStop[] = path.chapters.map((chapterId) => {
    const chapter = getChapter(chapterId);
    return {
      kind: 'chapter',
      id: chapterId,
      label: `第 ${chapterId} 章`,
      title: chapter.title,
      question: chapter.coreQuestion,
      href: chapterPath(chapterId),
    };
  });
  const dynamicsStops: PathStop[] = (path.dynamics ?? []).map((dynamicsId) => {
    const chapter = getDynamicsChapter(dynamicsId);
    return {
      kind: 'dynamics',
      id: dynamicsId,
      label: dynamicsId,
      title: chapter.title,
      question: chapter.coreQuestion,
      href: dynamicsChapterPath(dynamicsId),
    };
  });
  return [...chapterStops, ...dynamicsStops];
}
