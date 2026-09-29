import { NextRequest, NextResponse } from 'next/server';
import { isMarkdownPreferred, rewritePath } from 'fumadocs-core/negotiation';
import { docsContentRoute, docsRoute } from '@/lib/shared';
import { defaultLocale, isLocale, type Locale } from '@/lib/locales';

const { rewrite: rewriteDocs } = rewritePath(
  `${docsRoute}{/*path}`,
  `${docsContentRoute}{/*path}/content.md`,
);
const { rewrite: rewriteSuffix } = rewritePath(
  `${docsRoute}{/*path}.md`,
  `${docsContentRoute}{/*path}/content.md`,
);

export default function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const segments = pathname.split('/');
  const locale = segments[1];
  if (!isLocale(locale)) {
    if (pathname === '/' || /^\/(docs|world)(?:\/|$)/.test(pathname)) {
      const saved = request.cookies.get('world-os-locale')?.value;
      const target: Locale = saved && isLocale(saved) ? saved : defaultLocale;
      const url = request.nextUrl.clone();
      url.pathname = `/${target}${pathname === '/' ? '' : pathname}`;
      return NextResponse.redirect(url);
    }
    return NextResponse.next();
  }

  const unprefixed = `/${segments.slice(2).join('/')}`;
  const withLocaleCookie = (response: NextResponse) => {
    response.cookies.set('world-os-locale', locale, { path: '/', sameSite: 'lax', maxAge: 60 * 60 * 24 * 365 });
    return response;
  };
  const result = rewriteSuffix(unprefixed);
  if (result) {
    return withLocaleCookie(NextResponse.rewrite(new URL(`/${locale}${result}`, request.nextUrl)));
  }

  if (isMarkdownPreferred(request)) {
    const result = rewriteDocs(unprefixed);
    if (result) {
      return withLocaleCookie(NextResponse.rewrite(new URL(`/${locale}${result}`, request.nextUrl)));
    }
  }

  return withLocaleCookie(NextResponse.next());
}

export const config = {
  matcher: ['/((?!api|_next|llms|favicon.ico).*)'],
};
