import { isLocale, type Locale } from '@world-os/curriculum';

export { defaultLocale, isLocale, localeNames, locales, type Locale } from '@world-os/curriculum';

export function localizePath(path: string, locale: Locale): string {
  const pathname = path.startsWith('/') ? path : `/${path}`;
  const segments = pathname.split('/');
  const suffix = isLocale(segments[1]) ? `/${segments.slice(2).join('/')}` : pathname;
  return `/${locale}${suffix === '/' ? '' : suffix}`;
}
