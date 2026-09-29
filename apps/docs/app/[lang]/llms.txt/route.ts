import { source } from '@/lib/source';
import { isLocale, locales } from '@/lib/locales';

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function GET(_request: Request, { params }: RouteContext<'/[lang]/llms.txt'>) {
  const { lang } = await params;
  if (!isLocale(lang)) return new Response('Not found', { status: 404 });
  const pages = source.getPages(lang);
  const lines = [`# World OS (${lang})`, '', ...pages.map((page) => `- [${page.data.title}](${page.url})`)];
  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
