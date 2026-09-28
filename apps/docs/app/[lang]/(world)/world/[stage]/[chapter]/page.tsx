import { chapterPath, chapters, findChapterBySlugs, getChapter, localizeCurriculum, worldChapterPath } from '@world-os/curriculum';
import { chaptersWithScenes, hasScene } from '@world-os/world/catalog';
import { isChapterScript } from '@world-os/world/script';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ChapterWorldEntry } from '@/components/world/chapter-entry';
import { source } from '@/lib/source';
import { chapterHeadings } from '@/lib/chapter-headings';
import { isLocale, localizePath } from '@/lib/locales';

export const dynamicParams = false;

export function generateStaticParams() {
  return chaptersWithScenes.map((id) => {
    const [, , stage, chapter] = worldChapterPath(id).split('/');
    return { stage, chapter };
  });
}

export async function generateMetadata({ params }: PageProps<'/[lang]/world/[stage]/[chapter]'>): Promise<Metadata> {
  const { lang, stage, chapter } = await params;
  if (!isLocale(lang)) notFound();
  const found = findChapterBySlugs([stage, chapter]);
  const page = source.getPage([stage, chapter], lang);
  return {
    title: page ? `${page.data.title} · 3D` : '3D Island',
    description: page?.data.description ?? found?.coreQuestion,
  };
}

/** 3D 章节页：剧本在编译时从 V1 的 MDX 抽取，随页面一起静态生成。 */
export default async function Page({ params }: PageProps<'/[lang]/world/[stage]/[chapter]'>) {
  const { lang, stage, chapter } = await params;
  if (!isLocale(lang)) notFound();
  const found = findChapterBySlugs([stage, chapter]);
  if (!found || !hasScene(found.id)) notFound();

  const page = source.getPage([stage, chapter], lang);
  const script = (page?.data._exports as Record<string, unknown> | undefined)?.chapterScript;
  if (!page || !isChapterScript(script)) notFound();
  const sourcePage = source.getPage([stage, chapter], 'zh');
  const sourceScript = (sourcePage?.data._exports as Record<string, unknown> | undefined)?.chapterScript;
  if (!isChapterScript(sourceScript)) notFound();
  const localizedScript = {
    ...script,
    choices: script.choices.map((choice, index) => ({ ...choice, key: sourceScript.choices[index]?.title })),
    whatIfs: script.whatIfs.map((whatIf, index) => ({ ...whatIf, key: sourceScript.whatIfs[index]?.change })),
  };

  const docs = localizePath(chapterPath(found.id), lang);
  const lookAhead = page.data.toc.find((item) => item.title === chapterHeadings['往后看'][lang])?.url;
  const next = chapters.find((c) => c.id === found.id + 1);

  return (
    <ChapterWorldEntry
      chapterId={found.id}
      locale={lang}
      script={localizedScript}
      links={{
        docs,
        lookAhead: lookAhead ? `${docs}${lookAhead}` : undefined,
        next: next
          ? {
              href: localizePath(hasScene(next.id) ? worldChapterPath(next.id) : chapterPath(next.id), lang),
              label: `${next.id} · ${localizeCurriculum(lang, getChapter(next.id).title)}`,
            }
          : undefined,
      }}
    />
  );
}
