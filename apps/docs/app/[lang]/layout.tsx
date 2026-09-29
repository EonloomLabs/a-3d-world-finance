import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';
import { jaJP, zhCN } from '@/lib/i18n';
import { isLocale, locales } from '@/lib/locales';
import { notFound } from 'next/navigation';
import { readerBootScript, readerStyles } from '@/lib/reader-boot';
import { LanguageSwitcher } from '@/components/language-switcher';
import { getMessages } from '@/lib/messages';
import '../global.css';

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const m = getMessages(lang);
  return {
    title: { template: '%s · World OS', default: `World OS · ${m.common.courseTitle}` },
    description: m.common.courseSubtitle,
  };
}

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export default async function Layout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <html lang={lang === 'zh' ? 'zh-CN' : lang} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: readerBootScript }} />
        <style dangerouslySetInnerHTML={{ __html: readerStyles }} />
      </head>
      <body className="flex flex-col min-h-screen">
        <RootProvider i18n={{ locale: lang, translations: lang === 'zh' ? zhCN : lang === 'ja' ? jaJP : {} }}>
          {children}
          <LanguageSwitcher locale={lang} />
        </RootProvider>
      </body>
    </html>
  );
}
