'use client';

import type { ChapterScript } from '@world-os/world/script';
import type { PlayerLinks } from '@world-os/world';
import dynamic from 'next/dynamic';
import { Suspense } from 'react';
import { pathNext } from '@/lib/world';
import { setReadingMode, useLearningPath, useReadingMode } from '@/lib/reader-store';
import { NoWebGL, Status } from './fallbacks';
import { useWebGL2Support } from './webgl';

// 播放器和各章场景只在浏览器里按需加载
const ChapterPlayer = dynamic(() => import('@world-os/world').then((m) => m.ChapterPlayer), {
  ssr: false,
  loading: () => <Status>正在登岛…</Status>,
});

/**
 * 3D 章节页的外壳。阅读模式用文档站的同一个设置：在这里切换，回到文档页也是这个模式，反过来也一样。
 */
export function ChapterWorldEntry({ chapterId, script, links }: { chapterId: number; script: ChapterScript; links: PlayerLinks }) {
  const webgl = useWebGL2Support();
  const mode = useReadingMode();
  // 读者正在走学习路径时，读完这一章去路径上的下一站
  const next = pathNext(useLearningPath(), chapterId) ?? links.next;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-fd-background">
      {webgl === null ? (
        <Status>正在登岛…</Status>
      ) : webgl ? (
        <Suspense fallback={<Status>正在搭场景…</Status>}>
          <ChapterPlayer chapterId={chapterId} script={script} mode={mode} onModeChange={setReadingMode} links={{ ...links, next }} />
        </Suspense>
      ) : (
        <NoWebGL docsHref={links.docs} />
      )}
    </div>
  );
}
