import type { Locale } from './locale.ts';
import commonEn from './i18n/common.en.json' with { type: 'json' };
import stagesEn from './i18n/stages.en.json' with { type: 'json' };
import chaptersEn from './i18n/chapters.en.json' with { type: 'json' };
import readerEn from './i18n/reader.en.json' with { type: 'json' };
import dynamicsEn from './i18n/dynamics.en.json' with { type: 'json' };
import namesEn from './i18n/names.en.json' with { type: 'json' };
import commonJa from './i18n/common.ja.json' with { type: 'json' };
import stagesJa from './i18n/stages.ja.json' with { type: 'json' };
import chaptersJa from './i18n/chapters.ja.json' with { type: 'json' };
import readerJa from './i18n/reader.ja.json' with { type: 'json' };
import dynamicsJa from './i18n/dynamics.ja.json' with { type: 'json' };
import namesJa from './i18n/names.ja.json' with { type: 'json' };

// Source Chinese text is the stable lookup key. Content remains grouped by its
// owning domain so adding a language does not require editing course data.
const dictionaries: Record<Exclude<Locale, 'zh'>, Record<string, string>> = {
  en: { ...commonEn, ...stagesEn, ...chaptersEn, ...readerEn, ...dynamicsEn, ...namesEn },
  ja: { ...commonJa, ...stagesJa, ...chaptersJa, ...readerJa, ...dynamicsJa, ...namesJa },
};

export function localizeCurriculum(locale: Locale, source: string): string {
  return locale === 'zh' ? source : dictionaries[locale][source] ?? source;
}
