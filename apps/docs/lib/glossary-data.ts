import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  chapterPath,
  chapters,
  dynamicsChapterPath,
  dynamicsChapters,
  type Locale,
  type StageId,
  type WorldLayerId,
} from '@world-os/curriculum';

export interface GlossaryTerm {
  name: string;
  en?: string;
  summary: string;
  chapterLabel: string;
  chapterTitle: string;
  href: string;
  group: StageId | 'dynamics';
  layers: WorldLayerId[];
}

export interface ArchiveCase {
  title: string;
  when?: string;
  where?: string;
  summary: string;
  chapterLabel: string;
  chapterTitle: string;
  href: string;
  group: StageId | 'dynamics';
}

export interface GlossaryDataset {
  terms: GlossaryTerm[];
  cases: ArchiveCase[];
}

const docsRoot = join(process.cwd(), 'content', 'docs');
const cache = new Map<Locale, GlossaryDataset>();

function stripMarkdown(raw: string): string {
  return raw
    .replace(/<[A-Z][A-Za-z0-9]*[^>]*\/>/g, ' ')
    .replace(/<\/?[A-Z][A-Za-z0-9]*[^>]*>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function summarize(raw: string, maxLen = 140): string {
  const clean = stripMarkdown(raw);
  if (clean.length <= maxLen) return clean;
  const cut = clean.slice(0, maxLen);
  const sentenceEnd = Math.max(cut.lastIndexOf('。'), cut.lastIndexOf('. '));
  if (sentenceEnd >= Math.floor(maxLen * 0.55)) return cut.slice(0, sentenceEnd + 1).trim();
  return `${cut.trim()}…`;
}

function attr(attrs: string, name: string): string | undefined {
  const match = new RegExp(`\\b${name}="([^"]*)"`).exec(attrs);
  return match?.[1];
}

function titleFromFrontmatter(source: string, fallback: string): string {
  const block = /^---\n([\s\S]*?)\n---/.exec(source)?.[1];
  const line = block?.split('\n').find((l) => l.startsWith('title:'));
  if (!line) return fallback;
  const raw = line
    .slice('title:'.length)
    .trim()
    .replace(/^(['"])(.*)\1$/, '$2');
  const split = raw.split('·');
  return split.length > 1 ? split.slice(1).join('·').trim() : raw;
}

function filePathFor(baseRel: string, locale: Locale): string {
  const suffix = locale === 'zh' ? '.mdx' : `.${locale}.mdx`;
  const localized = join(docsRoot, `${baseRel}${suffix}`);
  if (existsSync(localized)) return localized;
  return join(docsRoot, `${baseRel}.mdx`);
}

function formatChapterLabel(id: number, locale: Locale): string {
  if (locale === 'en') return `Ch. ${id}`;
  if (locale === 'ja') return `第${id}章`;
  return `第 ${id} 章`;
}

export function getGlossaryData(locale: Locale): GlossaryDataset {
  const hit = cache.get(locale);
  if (hit) return hit;

  const terms: GlossaryTerm[] = [];
  const cases: ArchiveCase[] = [];

  for (const ch of chapters) {
    const file = filePathFor(`stage-${ch.stage}/${ch.slug}`, locale);
    if (!existsSync(file)) continue;
    const source = readFileSync(file, 'utf8');
    const chapterTitle = titleFromFrontmatter(source, ch.title);
    const chapterLabel = formatChapterLabel(ch.id, locale);
    const href = chapterPath(ch.id);

    for (const m of source.matchAll(/<Term\s+([^>]+)>([\s\S]*?)<\/Term>/g)) {
      const name = attr(m[1], 'name');
      if (!name) continue;
      terms.push({
        name,
        en: attr(m[1], 'en'),
        summary: summarize(m[2]),
        chapterLabel,
        chapterTitle,
        href,
        group: ch.stage,
        layers: ch.layers,
      });
    }

    for (const m of source.matchAll(/<Case\s+([^>]+)>([\s\S]*?)<\/Case>/g)) {
      const title = attr(m[1], 'title');
      if (!title) continue;
      cases.push({
        title,
        when: attr(m[1], 'when'),
        where: attr(m[1], 'where'),
        summary: summarize(m[2]),
        chapterLabel,
        chapterTitle,
        href,
        group: ch.stage,
      });
    }
  }

  for (const ch of dynamicsChapters) {
    const file = filePathFor(`dynamics/${ch.slug}`, locale);
    if (!existsSync(file)) continue;
    const source = readFileSync(file, 'utf8');
    const chapterTitle = titleFromFrontmatter(source, ch.title);
    const href = dynamicsChapterPath(ch.id);

    for (const m of source.matchAll(/<Term\s+([^>]+)>([\s\S]*?)<\/Term>/g)) {
      const name = attr(m[1], 'name');
      if (!name) continue;
      terms.push({
        name,
        en: attr(m[1], 'en'),
        summary: summarize(m[2]),
        chapterLabel: ch.id,
        chapterTitle,
        href,
        group: 'dynamics',
        layers: [],
      });
    }

    for (const m of source.matchAll(/<Case\s+([^>]+)>([\s\S]*?)<\/Case>/g)) {
      const title = attr(m[1], 'title');
      if (!title) continue;
      cases.push({
        title,
        when: attr(m[1], 'when'),
        where: attr(m[1], 'where'),
        summary: summarize(m[2]),
        chapterLabel: ch.id,
        chapterTitle,
        href,
        group: 'dynamics',
      });
    }
  }

  const dataset = { terms, cases };
  cache.set(locale, dataset);
  return dataset;
}
