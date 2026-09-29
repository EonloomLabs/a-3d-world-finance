import { getLLMText, source } from '@/lib/source';
import { isLocale, locales } from '@/lib/locales';

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function GET(_request: Request, { params }: RouteContext<'/[lang]/llms-full.txt'>) {
  const { lang } = await params;
  if (!isLocale(lang)) return new Response('Not found', { status: 404 });
  const pages = await Promise.all(source.getPages(lang).map(getLLMText));
  return new Response(pages.join('\n\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
