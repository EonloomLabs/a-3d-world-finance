/**
 * 包体积校验：在 `next build` 之后运行，检查 V2 的 3D 代码没有拖慢文档站。
 *
 * - 所有预渲染页面（包括 /world 本身）首屏加载的 JS 里都不能有 three.js，3D 代码只能按需加载。
 * - /world 首屏的 JS（页面外壳）不超过预算。
 * - 3D 引擎（含 three.js 的块）不超过预算。
 *
 * 体积按 gzip 计算。预算的来历见 docs/V2-3D-PLAN.md 第 6 节。
 *
 * 用法：pnpm docs:build && pnpm --filter docs bundle:check
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const budgetKB = { worldShell: 250, engine: 350 };

const next = join(import.meta.dirname, '..', '.next');
const appDir = join(next, 'server', 'app');
const chunkDir = join(next, 'static', 'chunks');

if (!existsSync(appDir)) {
  console.error('没有找到构建产物，请先运行 pnpm docs:build。');
  process.exit(1);
}

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return htmlFiles(full);
    return name.endsWith('.html') ? [full] : [];
  });
}

const chunkCache = new Map<string, { gzKB: number; three: boolean }>();
function chunk(file: string) {
  let info = chunkCache.get(file);
  if (!info) {
    const source = readFileSync(join(chunkDir, file));
    info = { gzKB: gzipSync(source).length / 1024, three: source.includes('WebGLRenderer') };
    chunkCache.set(file, info);
  }
  return info;
}

/** 页面 HTML 里引用到的 JS 块，就是它首屏要加载的全部 JS；按需加载的块不会出现在 HTML 里。 */
function initialChunks(html: string): string[] {
  return [...new Set([...html.matchAll(/\/_next\/static\/chunks\/([^"\\]+?\.js)/g)].map((m) => m[1]))];
}

const errors: string[] = [];
const pages = htmlFiles(appDir);
let worldShellKB: number | undefined;

for (const file of pages) {
  const route = `/${relative(appDir, file).replace(/\.html$/, '').replace(/\\/g, '/')}`.replace(/\/index$/, '/');
  const chunks = initialChunks(readFileSync(file, 'utf8'));
  if (chunks.some((c) => chunk(c).three)) errors.push(`${route} 首屏就加载了 three.js，3D 代码应该按需加载`);
  if (route.endsWith('/world')) worldShellKB = chunks.reduce((sum, c) => sum + chunk(c).gzKB, 0);
}

const engineKB = readdirSync(chunkDir)
  .filter((f) => f.endsWith('.js') && chunk(f).three)
  .reduce((sum, f) => sum + chunk(f).gzKB, 0);

if (worldShellKB === undefined) errors.push('没有找到 /world 的预渲染页面');
else if (worldShellKB > budgetKB.worldShell) {
  errors.push(`/world 首屏 JS ${worldShellKB.toFixed(0)} KB，超过预算 ${budgetKB.worldShell} KB`);
}
if (engineKB === 0) errors.push('没有找到 3D 引擎的块（含 three.js）');
else if (engineKB > budgetKB.engine) errors.push(`3D 引擎 ${engineKB.toFixed(0)} KB，超过预算 ${budgetKB.engine} KB`);

if (errors.length > 0) {
  console.error(`包体积校验失败，共 ${errors.length} 处：\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `包体积校验通过（gzip）：${pages.length} 个预渲染页面首屏都没有 three.js；` +
    `/world 首屏 ${worldShellKB?.toFixed(0)} KB（预算 ${budgetKB.worldShell}）；` +
    `3D 引擎 ${engineKB.toFixed(0)} KB（预算 ${budgetKB.engine}）。`,
);
