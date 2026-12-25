import { getPageMarkdownUrl, source } from '@/lib/source';
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  MarkdownCopyButton,
  ViewOptionsPopover,
} from 'fumadocs-ui/layouts/docs/page';
import { notFound } from 'next/navigation';
import { getMDXComponents } from '@/components/mdx';
import type { Metadata } from 'next';
import { createRelativeLink } from 'fumadocs-ui/mdx';
import { findChapterBySlugs, isDynamicsChapterId } from '@world-os/curriculum';
import { PathBadge, PathNav, ReadingModeSwitch } from '@/components/reader';
import { gitConfig } from '@/lib/shared';
import { worldHrefFor } from '@/lib/world';
import Link from 'next/link';
import { isLocale, localizePath } from '@/lib/locales';
import { getMessages } from '@/lib/messages';

export default async function Page(props: PageProps<'/[lang]/docs/[[...slug]]'>) {
  const params = await props.params;
  if (!isLocale(params.lang)) notFound();
  const page = source.getPage(params.slug, params.lang);
  if (!page) notFound();

  const MDX = page.data.body;
  const markdownUrl = getPageMarkdownUrl(page, params.lang).url;
  const chapter = findChapterBySlugs(page.slugs);
  // 增补册的页面地址是 /docs/dynamics/d1，对应的编号是 D1
  const dynamicsId = page.slugs[0] === 'dynamics' ? page.slugs[1]?.toUpperCase() : undefined;
  // 学习路径上的一站：正课章节或增补册章节
  const stopId = chapter?.id ?? (isDynamicsChapterId(dynamicsId) ? dynamicsId : undefined);
  // 正课章节、增补册和学习路径页都显示阅读模式开关
  const showReader = stopId !== undefined || page.slugs[0] === 'paths';
  const showStoryHint = (chapter !== undefined && chapter.id >= 13) || isDynamicsChapterId(dynamicsId);
  const worldHref = worldHrefFor(chapter?.id);
  const m = getMessages(params.lang);

  return (
    <DocsPage toc={page.data.toc} full={page.data.full}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <div className="flex flex-row flex-wrap gap-2 items-center border-b pb-6">
        <MarkdownCopyButton markdownUrl={markdownUrl} />
        <ViewOptionsPopover
          markdownUrl={markdownUrl}
          githubUrl={`https://github.com/${gitConfig.user}/${gitConfig.repo}/blob/${gitConfig.branch}/apps/docs/content/docs/${page.path}`}
        />
        {showReader ? (
          <div className="flex flex-wrap items-center gap-2 sm:ms-auto">
            {worldHref ? (
              <Link
                href={localizePath(worldHref, params.lang)}
                className="rounded-full border border-fd-primary/40 bg-fd-primary/[0.06] px-3 py-1 text-xs font-medium text-fd-primary hover:bg-fd-primary/10"
              >
                {m.world.readChapter3d}
              </Link>
            ) : null}
            {stopId !== undefined ? <PathBadge chapterId={stopId} /> : null}
            <ReadingModeSwitch />
          </div>
        ) : null}
      </div>
      <DocsBody>
        {showStoryHint ? (
          <aside className="story-advanced-hint not-prose mb-6 rounded-xl border border-fd-primary/30 bg-fd-primary/[0.05] px-4 py-3 text-sm leading-relaxed text-fd-foreground">
            {m.reader.storyAdvancedHint}
          </aside>
        ) : null}
        <MDX
          components={getMDXComponents({
            a: createRelativeLink(source, page),
          })}
        />
        {stopId !== undefined ? <PathNav chapterId={stopId} /> : null}
      </DocsBody>
    </DocsPage>
  );
}

export async function generateStaticParams() {
  return source.generateParams();
}

export async function generateMetadata(props: PageProps<'/[lang]/docs/[[...slug]]'>): Promise<Metadata> {
  const params = await props.params;
  const page = source.getPage(params.slug, params.lang);
  if (!page) notFound();

  return {
    title: page.data.title,
    description: page.data.description,
  };
}
