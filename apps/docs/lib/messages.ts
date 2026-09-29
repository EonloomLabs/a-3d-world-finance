import zh from '../content/i18n/ui/zh.json';
import en from '../content/i18n/ui/en.json';
import ja from '../content/i18n/ui/ja.json';
import type { Locale } from './locales';

export type UiMessages = typeof zh;

const messages: Record<Locale, UiMessages> = { zh, en, ja };

export function getMessages(locale: Locale): UiMessages {
  return messages[locale];
}

export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{([^}]+)\}/g, (_, key: string) => String(values[key] ?? ''));
}
