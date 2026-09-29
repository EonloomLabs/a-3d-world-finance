import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale } from '@/lib/locales';

export async function generateMetadata({ params }: PageProps<'/[lang]/world/gallery'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return {
    title: lang === 'en' ? 'Asset gallery' : lang === 'ja' ? 'モデルギャラリー' : '陈列页',
    robots: { index: false, follow: false },
  };
}

/**
 * 开发时检查美术风格用。生产环境返回 404。
 * 陈列页只在开发分支里按需引入：生产构建时这段代码被整个剔除，不会多打一份 three.js。
 */
export default async function Page() {
  if (process.env.NODE_ENV !== 'production') {
    const { GalleryEntry } = await import('@/components/world/gallery-entry');
    return <GalleryEntry />;
  }
  notFound();
}
