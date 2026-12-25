'use client';

import dynamic from 'next/dynamic';
import Link from 'next/link';
import { ChapterDirectory, type DirectoryProps } from './overview';
import { useWebGL2Support } from './webgl';

// 3D 代码只在浏览器里按需加载：服务端不渲染画布，文档页也不会带上 three.js
const IslandPreview = dynamic(() => import('@world-os/world').then((m) => m.IslandPreview), {
  ssr: false,
});

export interface WorldEntryProps {
  worldName: string;
  backToDocs: string;
  docsHref: string;
  loadingIsland: string;
  noWebGLTitle: string;
  noWebGLDescription: string;
  readDocs: string;
  directory: DirectoryProps;
}

/** /world 的岛屿总览：背景是整座岛，左边是章节目录。先确认浏览器支持 WebGL 2，再加载 3D 场景。 */
export function WorldEntry({
  worldName,
  backToDocs,
  docsHref,
  loadingIsland,
  noWebGLTitle,
  noWebGLDescription,
  readDocs,
  directory,
}: WorldEntryProps) {
  const webgl = useWebGL2Support();

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-fd-background">
      {webgl === null ? (
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-fd-muted-foreground">
          {loadingIsland}
        </div>
      ) : webgl ? (
        <div className="absolute inset-0">
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-fd-muted-foreground">
            {loadingIsland}
          </div>
          <IslandPreview />
        </div>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center p-6">
          <div className="max-w-sm rounded-xl border border-fd-border bg-fd-card p-5 text-center shadow-sm">
            <p className="font-medium text-fd-card-foreground">{noWebGLTitle}</p>
            <p className="mt-2 text-sm text-fd-muted-foreground">{noWebGLDescription}</p>
            <Link
              href={docsHref}
              className="mt-4 inline-block rounded-full bg-fd-primary px-4 py-1.5 text-sm font-medium text-fd-primary-foreground"
            >
              {readDocs}
            </Link>
          </div>
        </div>
      )}

      <header className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-3 p-3 sm:p-4">
        <div className="pointer-events-auto rounded-full border border-fd-border bg-fd-background/85 px-3.5 py-1.5 text-sm shadow-sm backdrop-blur">
          <span className="font-semibold">World OS</span>
          <span className="text-fd-muted-foreground"> · {worldName}</span>
        </div>
        <Link
          href={docsHref}
          className="pointer-events-auto rounded-full border border-fd-border bg-fd-background/85 px-3.5 py-1.5 text-sm shadow-sm backdrop-blur hover:text-fd-primary"
        >
          {backToDocs}
        </Link>
      </header>

      <div className="pointer-events-none absolute inset-x-0 top-14 bottom-3 flex px-3 sm:top-16 sm:px-4">
        <ChapterDirectory {...directory} />
      </div>
    </div>
  );
}
