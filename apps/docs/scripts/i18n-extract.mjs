import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkMdx from 'remark-mdx';
import remarkGfm from 'remark-gfm';

const root = join(import.meta.dirname, '..', 'content', 'docs');
const parser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);
const han = /\p{Script=Han}/u;

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? files(full) : entry.name.endsWith('.mdx') && !/\.[a-zA-Z-]+\.mdx$/.test(entry.name) ? [full] : [];
  });
}

function extract(file) {
  const source = readFileSync(file, 'utf8');
  const frontmatter = /^---\n[\s\S]*?\n---\n/.exec(source)?.[0] ?? '';
  const body = source.slice(frontmatter.length);
  const replacements = [];

  for (const match of frontmatter.matchAll(/^(title|description):\s*(.*)$/gm)) {
    const value = match[2];
    if (han.test(value)) {
      const start = match.index + match[0].lastIndexOf(value);
      replacements.push({ start, end: start + value.length, text: value, kind: 'frontmatter' });
    }
  }

  const tree = parser.parse(body);
  function walk(node) {
    if (['paragraph', 'heading', 'tableCell'].includes(node.type)) {
      let start = frontmatter.length + node.position.start.offset;
      let end = frontmatter.length + node.position.end.offset;
      let raw = source.slice(start, end);
      if (node.type === 'tableCell') {
        const leading = /^\|?\s*/.exec(raw)?.[0].length ?? 0;
        const trailing = /\s*\|?$/.exec(raw)?.[0].length ?? 0;
        start += leading;
        end -= trailing;
        raw = source.slice(start, end);
      }
      if (han.test(raw)) replacements.push({ start, end, text: raw, kind: node.type });
      return;
    }
    for (const attr of node.attributes ?? []) {
      if (typeof attr.value !== 'string' || !han.test(attr.value)) continue;
      const start = frontmatter.length + attr.position.start.offset;
      const end = frontmatter.length + attr.position.end.offset;
      const raw = source.slice(start, end);
      const quote = raw.indexOf('"');
      if (quote < 0 || !raw.endsWith('"')) continue;
      replacements.push({ start: start + quote + 1, end: end - 1, text: attr.value, kind: 'attribute' });
    }
    for (const child of node.children ?? []) walk(child);
  }
  walk(tree);
  return { file: relative(root, file), replacements };
}

const manifest = files(root).map(extract);
const output = process.argv[2];
if (!output) throw new Error('Usage: node scripts/i18n-extract.mjs OUTPUT.json');
writeFileSync(output, JSON.stringify(manifest));
console.log(`${manifest.length} MDX files, ${manifest.reduce((n, item) => n + item.replacements.length, 0)} translatable segments`);
