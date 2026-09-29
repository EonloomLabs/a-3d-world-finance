import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import ts from 'typescript';

const root = join(import.meta.dirname, '..', 'components');
const groups = {};
for (const name of ['course', 'interactive', 'reader', 'world/gallery-entry', 'world/chapter-entry', 'world/world-entry']) {
  const file = join(root, `${name}.tsx`);
  const tree = ts.createSourceFile(file, readFileSync(file, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const strings = new Set();
  function visit(node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isJsxText(node)) {
      const value = node.text.trim();
      if (/\p{Script=Han}/u.test(value) && !value.includes('\n')) strings.add(value);
    }
    ts.forEachChild(node, visit);
  }
  visit(tree);
  groups[name.replace('/', '-')] = [...strings];
}
const output = process.argv[2];
if (!output) throw new Error('Usage: node scripts/i18n-extract-components.mjs OUTPUT.json');
writeFileSync(output, JSON.stringify(groups, null, 2));
console.log(`${Object.values(groups).reduce((n, items) => n + items.length, 0)} component strings`);
