import { localizeCurriculum, type Locale } from '@world-os/curriculum';
import courseEn from '@/content/i18n/components/course.en.json';
import interactiveEn from '@/content/i18n/components/interactive.en.json';
import galleryEn from '@/content/i18n/components/world-gallery-entry.en.json';
import courseJa from '@/content/i18n/components/course.ja.json';
import interactiveJa from '@/content/i18n/components/interactive.ja.json';
import galleryJa from '@/content/i18n/components/world-gallery-entry.ja.json';

const dictionaries: Record<Exclude<Locale, 'zh'>, Record<string, string>> = {
  en: { ...courseEn, ...interactiveEn, ...galleryEn },
  ja: { ...courseJa, ...interactiveJa, ...galleryJa },
};

export function localizeComponentText(locale: Locale, source: string): string {
  if (locale === 'zh') return source;
  return dictionaries[locale][source] ?? localizeCurriculum(locale, source);
}
