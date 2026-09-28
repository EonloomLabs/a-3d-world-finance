import type { Metadata } from 'next';
import { WorldEntry } from '@/components/world/world-entry';
import { isLocale } from '@/lib/locales';
import { notFound } from 'next/navigation';
import { getMessages } from '@/lib/messages';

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
  return <WorldEntry locale={lang} />;
}
