'use client';

import { createContext, useContext, type ReactNode } from 'react';
import { localizeCurriculum, type Locale } from '@world-os/curriculum';
import zh from '../i18n/ui.zh.json';
import en from '../i18n/ui.en.json';
import ja from '../i18n/ui.ja.json';
import { sceneDictionaries } from '../i18n/scenes/index.ts';
import commonEn from '../i18n/common-manual.en.json';
import commonJa from '../i18n/common-manual.ja.json';

export type WorldUi = typeof zh;

const messages: Record<Locale, WorldUi> = { zh, en, ja };
const commonManual = { en: commonEn, ja: commonJa } as Record<Exclude<Locale, 'zh'>, Record<string, string>>;
const LocaleContext = createContext<{ locale: Locale; chapterId: number }>({ locale: 'zh', chapterId: 0 });

export function WorldLocaleProvider({ locale, chapterId, children }: { locale: Locale; chapterId: number; children: ReactNode }) {
  return <LocaleContext value={{ locale, chapterId }}>{children}</LocaleContext>;
}

export function getWorldUi(locale: Locale): WorldUi {
  return messages[locale];
}

export function useWorldUi(): WorldUi {
  return messages[useContext(LocaleContext).locale];
}

export function useWorldLocale(): Locale {
  return useContext(LocaleContext).locale;
}

export function worldText(locale: Locale, chapterId: number, source: string): string {
  if (locale === 'zh') return source;
  const dictionary = sceneDictionaries[locale];
  const chapter = dictionary[`chapter-${String(chapterId).padStart(2, '0')}`] ?? {};
  const exact = chapter[source] ?? commonManual[locale][source] ?? dictionary.common[source];
  if (exact) return exact;
  for (const [pattern, translated] of Object.entries(chapter)) {
    if (!/\{\d+\}/.test(pattern)) continue;
    const parts = pattern.split(/\{\d+\}/);
    const escaped = parts.map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const match = new RegExp(`^${escaped.join('(.+?)')}$`).exec(source);
    if (!match) continue;
    return translated.replace(/\{(\d+)\}/g, (_, number: string) => worldText(locale, chapterId, match[Number(number) + 1] ?? ''));
  }
  // Scene simulations often place a live number inside otherwise fixed copy.
  const numbers = source.match(/\d+(?:\.\d+)?/g);
  if (!numbers) return localizeCurriculum(locale, source);
  const shape = source.replace(/\d+(?:\.\d+)?/g, '#');
  for (const [key, value] of Object.entries({ ...dictionary.common, ...chapter })) {
    const keyNumbers = key.match(/\d+(?:\.\d+)?/g);
    if (!keyNumbers || keyNumbers.length !== numbers.length || key.replace(/\d+(?:\.\d+)?/g, '#') !== shape) continue;
    if ((value.match(/\d+(?:\.\d+)?/g) ?? []).length !== numbers.length) continue;
    let index = 0;
    return value.replace(/\d+(?:\.\d+)?/g, () => numbers[index++] ?? '');
  }
  return localizeCurriculum(locale, source);
}

export function useWorldText(): (source: string) => string {
  const { locale, chapterId } = useContext(LocaleContext);
  return (source) => worldText(locale, chapterId, source);
}

export function WorldText({ source }: { source: string }) {
  return useWorldText()(source);
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{([^}]+)\}/g, (_, key: string) => String(values[key] ?? ''));
}
