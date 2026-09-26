import { chapterPath, chapters, findChapterBySlugs, getChapter, worldChapterPath } from '@world-os/curriculum';
import { chaptersWithScenes, hasScene } from '@world-os/world/catalog';
import { isChapterScript } from '@world-os/world/script';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ChapterWorldEntry } from '@/components/world/chapter-entry';
import { source } from '@/lib/source';

export const dynamicParams = false;

export function generateStaticParams() {
  return chaptersWithScenes.map((id) => {
    const [, , stage, chapter] = worldChapterPath(id).split('/');
    return { stage, chapter };
  });
}

export async function generateMetadata({ params }: PageProps<'/world/[stage]/[chapter]'>): Promise<Metadata> {
  const { stage, chapter } = await params;
  const found = findChapterBySlugs([stage, chapter]);
  return {
    title: found ? `第 ${found.id} 章 · ${found.title}（3D）` : '3D 荒岛',
    description: found?.coreQuestion,
    // 样板验收（M1-10）之前不对外，也不让搜索引擎收录
    robots: { index: false, follow: false },
  };
}

/** 3D 章节页：剧本在编译时从 V1 的 MDX 抽取，随页面一起静态生成。 */
export default async function Page({ params }: PageProps<'/world/[stage]/[chapter]'>) {
  const { stage, chapter } = await params;
  const found = findChapterBySlugs([stage, chapter]);
  if (!found || !hasScene(found.id)) notFound();

  const page = source.getPage([stage, chapter]);
  const script = (page?.data._exports as Record<string, unknown> | undefined)?.chapterScript;
  if (!page || !isChapterScript(script)) notFound();

  const docs = chapterPath(found.id);
  const hasLookAhead = page.data.toc.some((item) => item.url === '#往后看');
  const next = chapters.find((c) => c.id === found.id + 1);

  return (
    <ChapterWorldEntry
      chapterId={found.id}
      script={script}
      links={{
        docs,
        lookAhead: hasLookAhead ? `${docs}#往后看` : undefined,
        next: next
          ? {
              href: hasScene(next.id) ? worldChapterPath(next.id) : chapterPath(next.id),
              label: `${hasScene(next.id) ? '' : '读'}第 ${next.id} 章 · ${getChapter(next.id).title}`,
            }
          : undefined,
      }}
    />
  );
}
