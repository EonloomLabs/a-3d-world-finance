import Link from 'next/link';
import type { ReactNode } from 'react';

/** 画布出来之前的占位文字。 */
export function Status({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-fd-muted-foreground">
      {children}
    </div>
  );
}

/** 浏览器不支持 WebGL 2 时的说明，链接回对应的文档页。 */
export function NoWebGL({ docsHref = '/docs' }: { docsHref?: string }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div className="max-w-sm rounded-xl border border-fd-border bg-fd-card p-5 text-center shadow-sm">
        <p className="font-medium text-fd-card-foreground">这个浏览器打不开 3D 岛屿</p>
        <p className="mt-2 text-sm text-fd-muted-foreground">
          3D 版需要浏览器支持 WebGL 2。可以换一个较新的浏览器，或者先读文档版，内容是同一套。
        </p>
        <Link
          href={docsHref}
          className="mt-4 inline-block rounded-full bg-fd-primary px-4 py-1.5 text-sm font-medium text-fd-primary-foreground"
        >
          去读文档版
        </Link>
      </div>
    </div>
  );
}
