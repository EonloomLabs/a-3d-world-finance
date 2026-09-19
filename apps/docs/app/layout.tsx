import { RootProvider } from 'fumadocs-ui/provider/next';
import type { Metadata } from 'next';
import { courseSubtitle, courseTitle } from '@world-os/curriculum';
import { zhCN } from '@/lib/i18n';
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
      <body className="flex flex-col min-h-screen">
        <RootProvider i18n={{ locale: 'zh-CN', translations: zhCN }}>{children}</RootProvider>
      </body>
    </html>
  );
}
