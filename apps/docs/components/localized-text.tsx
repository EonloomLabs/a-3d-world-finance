'use client';

import { localizeComponentText } from '@/lib/component-text';
import { useLocale } from '@/lib/use-locale';
import { stageLabel, type StageId } from '@world-os/curriculum';
import { getMessages } from '@/lib/messages';
import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { localizePath } from '@/lib/locales';

export function LocalizedText({ source }: { source: string }) {
  return localizeComponentText(useLocale(), source);
}

export function LocalizedStageLabel({ id }: { id: StageId }) {
  const locale = useLocale();
  return locale === 'zh' ? stageLabel(id) : locale === 'ja' ? `第${id}段階` : `${getMessages(locale).common.stage} ${id}`;
}

export function LocalizedChapterLabel({ id }: { id: number }) {
  const locale = useLocale();
  return locale === 'zh' ? `第 ${id} 章` : locale === 'ja' ? `第${id}章` : `Chapter ${id}`;
}

export function LocalizedLink({ href, ...props }: ComponentProps<typeof NextLink>) {
  const locale = useLocale();
  return <NextLink href={typeof href === 'string' && href.startsWith('/') ? localizePath(href, locale) : href} {...props} />;
}

export function LocalizedCastDescription({ skill, role }: { skill: string; role: string }) {
  const locale = useLocale();
  const localSkill = localizeComponentText(locale, skill);
  const localRole = localizeComponentText(locale, role);
  if (locale === 'en') return `Skilled at ${localSkill}. ${localRole}.`;
  if (locale === 'ja') return `${localSkill}が得意。${localRole}。`;
  return `擅长${skill}。${role}。`;
}

export function LoadingIsland() {
  return getMessages(useLocale()).common.loadingIsland;
}

export function LocalizedChapterCount({ count }: { count: number }) {
  const locale = useLocale();
  return locale === 'en' ? `${count} ${count === 1 ? 'chapter' : 'chapters'}` : locale === 'ja' ? `${count}章` : `${count} 章`;
}
