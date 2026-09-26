import { getLearningPath, pathStops, worldChapterPath, type LearningPathId } from '@world-os/curriculum';
import { hasScene } from '@world-os/world/catalog';

/**
 * 文档章节页上的「在 3D 岛上体验这一章」入口。
 * 样板验收（V2 方案 M1-10）之前，只在开发环境显示；生产环境设置 WORLD_ENTRY=1 才打开。
 */
export const worldEntryEnabled = process.env.NODE_ENV !== 'production' || process.env.WORLD_ENTRY === '1';

/** 这一章有 3D 场景、且入口已打开时，返回 3D 版的地址 */
export function worldHrefFor(chapterId: number | undefined): string | undefined {
  if (!worldEntryEnabled || chapterId === undefined || !hasScene(chapterId)) return undefined;
  return worldChapterPath(chapterId);
}

/** 一站的地址：正课章节有 3D 场景就去 3D 版，否则去文档页 */
export function stopHref(stop: { kind: 'chapter' | 'dynamics'; id: number | string; href: string }): string {
  return stop.kind === 'chapter' && hasScene(stop.id as number) ? worldChapterPath(stop.id as number) : stop.href;
}

/**
 * 沿着读者正在走的学习路径，这一章之后的下一站。
 * 这一章不在路径上时返回 undefined（按章节顺序走）；已经是最后一站时，指向路径读完以后的去处。
 */
export function pathNext(pathId: LearningPathId | null, chapterId: number): { href: string; label: string } | undefined {
  if (!pathId) return undefined;
  const stops = pathStops(pathId);
  const index = stops.findIndex((s) => s.kind === 'chapter' && s.id === chapterId);
  if (index === -1) return undefined;
  const path = getLearningPath(pathId);
  const next = stops[index + 1];
  if (!next) return { href: path.next.href, label: `${path.title}读完了：${path.next.label}` };
  return { href: stopHref(next), label: `${path.title}下一站：${next.label} · ${next.title}` };
}
