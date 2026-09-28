import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import ts from 'typescript';

const root = join(import.meta.dirname, '..', 'src');
const groups = new Map();

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? files(full) : /\.tsx?$/.test(entry.name) ? [full] : [];
  });
}

for (const file of files(root)) {
  const path = relative(root, file);
  if (!/^(scenes|kit|engine|cast|island)\//.test(path)) continue;
  const chapter = /scenes[\\/]stage-\d+[\\/]chapter-(\d+)/.exec(path)?.[1];
  const group = chapter ? `chapter-${chapter}` : 'common';
  const strings = groups.get(group) ?? new Set();
  groups.set(group, strings);
  const source = readFileSync(file, 'utf8');
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  function visit(node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isJsxText(node)) {
      const value = node.text.trim();
      if (/\p{Script=Han}/u.test(value)) strings.add(value);
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
}

const manifest = Object.fromEntries([...groups].map(([group, strings]) => [group, [...strings]]));
const output = process.argv[2];
if (!output) throw new Error('Usage: node scripts/i18n-extract.mjs OUTPUT.json');
writeFileSync(output, JSON.stringify(manifest, null, 2));
console.log(`${Object.keys(manifest).length} groups, ${Object.values(manifest).reduce((n, values) => n + values.length, 0)} strings`);
