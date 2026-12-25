import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { locales, defaultLocale } from '../lib/locales.ts';
import { chapterHeadings } from '../lib/chapter-headings.ts';
import { extractChapterScript } from '../lib/remark-chapter-script.ts';

const root = join(import.meta.dirname, '..', 'content', 'docs');
const parser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);
const errors: string[] = [];
const requested = process.argv.slice(2);
const targets = locales.filter((locale) => locale !== defaultLocale && (requested.length === 0 || requested.includes(locale)));

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? files(full) : entry.name.endsWith('.mdx') && !/\.[a-zA-Z-]+\.mdx$/.test(entry.name) ? [full] : [];
  });
}

function body(content: string): string {
  return content.replace(/^---\n[\s\S]*?\n---\n/, '');
}

function tagCounts(content: string): Map<string, number> {
  const counts = new Map<string, number>();
  for (const [, tag] of content.matchAll(/<([A-Z][A-Za-z]+)(?:\s|>|\/)/g)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return counts;
}

for (const original of files(root)) {
  const rel = relative(root, original);
  const source = readFileSync(original, 'utf8');
  const tags = tagCounts(source);
  const chapter = /stage-\d+[\\/]chapter-(\d+)\.mdx$/.exec(original);
  const sourceScript = chapter ? extractChapterScript(parser.parse(body(source)), Number(chapter[1])) : undefined;

  for (const locale of targets) {
    const translated = original.replace(/\.mdx$/, `.${locale}.mdx`);
    if (!existsSync(translated)) {
      errors.push(`${rel}: missing ${locale} translation`);
      continue;
    }
    const content = readFileSync(translated, 'utf8');
    if (locale === 'en' && /[\u4e00-\u9fff]/u.test(content)) errors.push(`${rel}: English page still contains Chinese characters`);
    if (/&#x?[0-9a-fA-F]+;|&(?:quot|apos);/.test(content)) errors.push(`${rel}: ${locale} contains raw HTML entities`);
    if (/\]\(\/(docs|world)(?:\/|\)|#)/.test(content)) errors.push(`${rel}: ${locale} contains a link without locale prefix`);
    const frontmatter = /^---\n([\s\S]*?)\n---/.exec(content)?.[1];
    if (!frontmatter || !/^title:\s*.+$/m.test(frontmatter)) errors.push(`${rel}: ${locale} frontmatter has no title`);
    try {
      const tree = parser.parse(body(content));
      if (sourceScript) {
        const script = extractChapterScript(tree, Number(chapter![1]));
        for (const key of ['choices', 'terms', 'cases', 'whatIfs'] as const) {
          if (script[key].length !== sourceScript[key].length) errors.push(`${rel}: ${locale} ${key} count differs`);
        }
        for (const heading of Object.values(chapterHeadings).slice(0, 7)) {
          if (!content.includes(`## ${heading[locale]}`)) errors.push(`${rel}: ${locale} missing heading ${heading[locale]}`);
        }
      }
    } catch (error) {
      errors.push(`${rel}: ${locale} cannot parse: ${String(error)}`);
    }
    const translatedTags = tagCounts(content);
    for (const [tag, count] of tags) {
      if (translatedTags.get(tag) !== count) errors.push(`${rel}: ${locale} <${tag}> count differs`);
    }
  }
}

for (const dir of [root, ...readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => join(root, entry.name))]) {
  const source = join(dir, 'meta.json');
  if (!existsSync(source)) continue;
  for (const locale of targets) {
    if (!existsSync(join(dir, `meta.${locale}.json`))) errors.push(`${relative(root, dir)}: missing meta.${locale}.json`);
  }
}

const curriculumI18n = join(import.meta.dirname, '..', '..', '..', 'packages', 'curriculum', 'src', 'i18n');
const worldI18n = join(import.meta.dirname, '..', '..', '..', 'packages', 'world', 'src', 'i18n', 'scenes');
const worldTemplates = join(import.meta.dirname, '..', '..', '..', 'packages', 'world', 'src', 'i18n', 'templates');
for (const locale of targets) {
  for (const group of ['common', 'stages', 'chapters', 'reader', 'dynamics', 'names']) {
    if (!existsSync(join(curriculumI18n, `${group}.${locale}.json`))) errors.push(`curriculum: missing ${group}.${locale}.json`);
  }
  for (const group of ['common', ...Array.from({ length: 36 }, (_, index) => `chapter-${String(index + 1).padStart(2, '0')}`)]) {
    if (!existsSync(join(worldI18n, `${group}.${locale}.json`))) errors.push(`world scene: missing ${group}.${locale}.json`);
    if (group !== 'common' && !existsSync(join(worldTemplates, `${group}.${locale}.json`))) errors.push(`world scene template: missing ${group}.${locale}.json`);
  }
  for (const group of ['course', 'interactive']) {
    if (!existsSync(join(root, '..', 'i18n', 'components', `${group}.${locale}.json`))) errors.push(`component: missing ${group}.${locale}.json`);
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`i18n structure valid: ${files(root).length} pages × ${targets.length + 1} languages`);
}
