import type { Locale } from '@world-os/curriculum';
import { getGlossaryData } from '@/lib/glossary-data';
import { GlossaryClient } from './glossary-client';

/** 从全站章节与增补册 MDX 自动抽取的概念辞典与真实世界案例索引。 */
export function GlossaryExplorer({ locale = 'zh' }: { locale?: Locale }) {
  const { terms, cases } = getGlossaryData(locale);
  return <GlossaryClient terms={terms} cases={cases} />;
}
