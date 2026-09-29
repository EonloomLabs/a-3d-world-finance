'use client';

import dynamic from 'next/dynamic';
import { LocalizedText } from '@/components/localized-text';

const AssetGallery = dynamic(() => import('@world-os/world/dev').then((m) => m.AssetGallery), {
  ssr: false,
  loading: () => <p className="p-6 text-sm text-fd-muted-foreground"><LocalizedText source="正在摆放模型…" /></p>,
});

/** 开发用的陈列页外壳。 */
export function GalleryEntry() {
  return (
    <div className="relative h-dvh w-full overflow-hidden">
      <AssetGallery />
      <div className="pointer-events-none absolute top-3 left-3 rounded-full border border-fd-border bg-fd-background/85 px-3.5 py-1.5 text-sm shadow-sm backdrop-blur">
        <span className="font-semibold">World OS</span>
        <span className="text-fd-muted-foreground"> <LocalizedText source="· 陈列页（仅开发环境）" /></span>
      </div>
    </div>
  );
}
