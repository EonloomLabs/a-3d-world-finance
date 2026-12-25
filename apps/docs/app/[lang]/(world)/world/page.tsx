import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import {
  chapterPath,
  chaptersOfStage,
  localizeCurriculum,
  stageLabel,
  stages,
  worldChapterPath,
} from '@world-os/curriculum';
import { hasScene } from '@world-os/world/catalog';
import { WorldEntry } from '@/components/world/world-entry';
import { isLocale, localizePath } from '@/lib/locales';
import { getMessages } from '@/lib/messages';

function fill(template: string, n: number): string {
  return template.replace('{n}', String(n));
}

export async function generateMetadata({ params }: PageProps<'/[lang]/world'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const m = getMessages(lang);
  return {
    title: m.common.worldName,
    description: m.home.versions[1].description,
  };
}

export default async function Page({ params }: PageProps<'/[lang]/world'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const m = getMessages(lang);

  const directoryStages = stages.map((stage) => ({
    id: stage.id,
    heading: `${lang === 'zh' ? stageLabel(stage.id) : `${m.common.stage} ${stage.id}`} · ${localizeCurriculum(lang, stage.title)}`,
    chapters: chaptersOfStage(stage.id).map((c) => {
      const inWorld = hasScene(c.id);
      return {
        id: c.id,
        title: localizeCurriculum(lang, c.title),
        href: localizePath(inWorld ? worldChapterPath(c.id) : chapterPath(c.id), lang),
        inWorld,
      };
    }),
  }));

  const total = directoryStages.reduce((sum, s) => sum + s.chapters.length, 0);
  const ready = directoryStages.reduce((sum, s) => sum + s.chapters.filter((c) => c.inWorld).length, 0);

  return (
    <WorldEntry
      worldName={m.common.worldName}
      backToDocs={m.common.backToDocs}
      docsHref={localizePath('/docs', lang)}
      loadingIsland={m.common.loadingIsland}
      noWebGLTitle={m.world.noWebGLTitle}
      noWebGLDescription={m.world.noWebGLDescription}
      readDocs={m.common.readDocs}
      directory={{
        stages: directoryStages,
        labels: {
          chooseChapter: fill(m.world.chooseChapter, ready),
          closeChapters: m.world.closeChapters,
          directory: m.world.directory,
          enterIsland: m.world.enterIsland,
          availability: fill(ready === total ? m.world.allAvailable : m.world.someAvailable, ready),
          docsBadge: m.world.docsBadge,
        },
      }}
    />
  );
}
