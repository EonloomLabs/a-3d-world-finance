import Link from 'next/link';
import type { ReactNode } from 'react';
import { getMessages } from '@/lib/messages';
import type { Locale } from '@/lib/locales';

/** 画布出来之前的占位文字。 */
export function Status({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-fd-muted-foreground">
      {children}
    </div>
  );
}

/** 浏览器不支持 WebGL 2 时的说明，链接回对应的文档页。 */
export function NoWebGL({ docsHref = '/docs', locale = 'zh' }: { docsHref?: string; locale?: Locale }) {
  const m = getMessages(locale);
  return (
    <div className="absolute inset-0 flex items-center justify-center p-6">
      <div className="max-w-sm rounded-xl border border-fd-border bg-fd-card p-5 text-center shadow-sm">
        <p className="font-medium text-fd-card-foreground">{m.world.noWebGLTitle}</p>
        <p className="mt-2 text-sm text-fd-muted-foreground">
          {m.world.noWebGLDescription}
        </p>
        <Link
          href={docsHref}
          className="mt-4 inline-block rounded-full bg-fd-primary px-4 py-1.5 text-sm font-medium text-fd-primary-foreground"
        >
          {m.common.readDocs}
        </Link>
      </div>
    </div>
  );
}
