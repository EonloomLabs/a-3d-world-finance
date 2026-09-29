'use client';

import { useParams } from 'next/navigation';
import { defaultLocale, isLocale, type Locale } from './locales';

export function useLocale(): Locale {
  const params = useParams<{ lang?: string }>();
  return params.lang && isLocale(params.lang) ? params.lang : defaultLocale;
}
