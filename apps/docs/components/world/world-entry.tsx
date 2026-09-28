'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { NoWebGL, Status } from './fallbacks';
import { ChapterDirectory } from './overview';
import { useWebGL2Support } from './webgl';
import { getMessages } from '@/lib/messages';
import { localizePath, type Locale } from '@/lib/locales';
import { LoadingIsland } from '@/components/localized-text';

// 3D 代码只在浏览器里按需加载：服务端不渲染画布，文档页也不会带上 three.js
const IslandPreview = dynamic(() => import('@world-os/world').then((m) => m.IslandPreview), {
  ssr: false,
  loading: () => <Status><LoadingIsland /></Status>,
});

/** /world 的岛屿总览：背景是整座岛，左边是章节目录。先确认浏览器支持 WebGL 2，再加载 3D 场景。 */
export function WorldEntry({ locale }: { locale: Locale }) {
  const webgl = useWebGL2Support();
  const m = getMessages(locale);

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-fd-background">
      {webgl === null ? (
        <Status>{m.common.loadingIsland}</Status>
      ) : webgl ? (
        <div className="absolute inset-0">
          <IslandPreview />
        </div>
      ) : (
        <NoWebGL locale={locale} docsHref={localizePath('/docs', locale)} />
      )}

      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 sm:p-4">
        <div className="pointer-events-auto rounded-full border border-fd-border bg-fd-background/85 px-3.5 py-1.5 text-sm shadow-sm backdrop-blur">
          <span className="font-semibold">World OS</span>
          <span className="text-fd-muted-foreground"> · {m.common.worldName}</span>
        </div>
        <Link
          href={localizePath('/docs', locale)}
          className="pointer-events-auto rounded-full border border-fd-border bg-fd-background/85 px-3.5 py-1.5 text-sm shadow-sm backdrop-blur hover:text-fd-primary"
        >
          {m.common.backToDocs}
        </Link>
      </header>

      <div className="pointer-events-none absolute inset-x-0 top-14 bottom-3 flex px-3 sm:top-16 sm:px-4">
        <ChapterDirectory locale={locale} />
      </div>
    </div>
  );
}
