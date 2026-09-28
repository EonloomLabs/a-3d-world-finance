import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

const scenes = join(import.meta.dirname, '..', 'src', 'scenes');
const groups = new Map();

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? files(full) : /\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

for (const file of files(scenes)) {
  const chapter = /chapter-(\d+)/.exec(file)?.[1];
  if (!chapter) continue;
  const group = `chapter-${chapter}`;
  const strings = groups.get(group) ?? new Set();
  groups.set(group, strings);
  const tree = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  function visit(node) {
    if (ts.isTemplateExpression(node)) {
      const source = node.head.text + node.templateSpans.map((span, index) => `{${index}}${span.literal.text}`).join('');
      if (/\p{Script=Han}/u.test(source)) strings.add(source);
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
}

const output = process.argv[2];
if (!output) throw new Error('Usage: node scripts/i18n-extract-templates.mjs OUTPUT.json');
const manifest = Object.fromEntries([...groups].map(([group, strings]) => [group, [...strings]]));
writeFileSync(output, JSON.stringify(manifest, null, 2));
console.log(`${Object.values(manifest).reduce((count, strings) => count + strings.length, 0)} templates`);
