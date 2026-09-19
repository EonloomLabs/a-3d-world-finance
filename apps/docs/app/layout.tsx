import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';
import { courseSubtitle, courseTitle } from '@world-os/curriculum';
import { zhCN } from '@/lib/i18n';
import { readerBootScript, readerStyles } from '@/lib/reader-boot';
import './global.css';

export const metadata: Metadata = {
  title: {
    template: '%s · World OS',
    default: `World OS · ${courseTitle}`,
  },
  description: courseSubtitle,
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: readerBootScript }} />
        <style dangerouslySetInnerHTML={{ __html: readerStyles }} />
      </head>
      <body className="flex flex-col min-h-screen">
        <RootProvider i18n={{ locale: 'zh-CN', translations: zhCN }}>{children}</RootProvider>
      </body>
    </html>
  );
}
