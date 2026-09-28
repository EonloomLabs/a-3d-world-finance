import type { Locale } from './locales';
import headings from '../content/i18n/chapter-headings.json' with { type: 'json' };

export const chapterHeadings: Record<string, Record<Locale, string>> = headings;

export type CanonicalChapterHeading = keyof typeof headings;

export function canonicalChapterHeading(title: string): CanonicalChapterHeading | undefined {
  for (const [canonical, translations] of Object.entries(chapterHeadings)) {
    if (Object.values(translations).includes(title)) return canonical as CanonicalChapterHeading;
  }
  return undefined;
}
