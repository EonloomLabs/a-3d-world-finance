/**
 * 内容契约校验：课程数据包（@world-os/curriculum）与 MDX 正文必须一致。
 * V2 3D 版按课程数据里的 slug 定位章节，所以这里一旦不一致就直接失败。
 *
 * 用法：node scripts/check-content.mts
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { chapters, chaptersOfStage, learningPaths, sevenSteps, stageLabel, stages } from '@world-os/curriculum';

const root = join(import.meta.dirname, '..', 'content', 'docs');
const errors: string[] = [];

function frontmatter(source: string, key: string): string | undefined {
  const block = /^---\n([\s\S]*?)\n---/.exec(source)?.[1];
  const line = block?.split('\n').find((l) => l.startsWith(`${key}:`));
  return line
    ?.slice(key.length + 1)
    .trim()
    .replace(/^(['"])(.*)\1$/, '$2');
}

function readMeta(dir: string): { title?: string; pages: string[] } {
  const file = join(dir, 'meta.json');
  if (!existsSync(file)) {
    errors.push(`缺少 ${file}`);
    return { pages: [] };
  }
  const meta = JSON.parse(readFileSync(file, 'utf8')) as { title?: string; pages?: string[] };
  return { title: meta.title, pages: meta.pages ?? [] };
}

const rootPages = readMeta(root).pages;
for (const stage of stages) {
  if (!rootPages.includes(stage.slug)) errors.push(`content/docs/meta.json 没有列出 ${stage.slug}`);
}

// 学习路径：每条路径一页，页面主体由 <PathOverview id="…" /> 从课程数据生成
if (!rootPages.includes('...paths')) errors.push('content/docs/meta.json 没有列出 ...paths');
const pathIds = learningPaths.map((p) => p.id);
const pathPages = readMeta(join(root, 'paths')).pages;
if (JSON.stringify(pathPages) !== JSON.stringify(pathIds)) {
  errors.push(`paths/meta.json 顺序应为 ${pathIds.join(', ')}，实际为 ${pathPages.join(', ')}`);
}
for (const path of learningPaths) {
  const rel = `paths/${path.id}.mdx`;
  const file = join(root, rel);
  if (!existsSync(file)) {
    errors.push(`缺少学习路径页：${rel}`);
    continue;
  }
  const source = readFileSync(file, 'utf8');
  if (frontmatter(source, 'title') !== path.title) errors.push(`${rel} 的标题应为「${path.title}」`);
  if (!source.includes(`<PathOverview id="${path.id}" />`)) errors.push(`${rel} 缺少 <PathOverview id="${path.id}" />`);
}

for (const stage of stages) {
  const dir = join(root, stage.slug);
  const expected = ['index', ...chaptersOfStage(stage.id).map((c) => c.slug)];
  const { title, pages } = readMeta(dir);
  if (JSON.stringify(pages) !== JSON.stringify(expected)) {
    errors.push(`${stage.slug}/meta.json 顺序应为 ${expected.join(', ')}，实际为 ${pages.join(', ')}`);
  }
  const expectedTitle = `${stageLabel(stage.id)} · ${stage.title}`;
  if (title !== expectedTitle) errors.push(`${stage.slug}/meta.json 标题应为「${expectedTitle}」，实际为「${title}」`);
  if (!existsSync(join(dir, 'index.mdx'))) errors.push(`缺少 ${stage.slug}/index.mdx`);

  const known = new Set(expected.map((p) => `${p}.mdx`));
  if (existsSync(dir)) {
    for (const file of readdirSync(dir)) {
      if (file.endsWith('.mdx') && !known.has(file)) errors.push(`${stage.slug}/${file} 不在课程数据里`);
    }
  }
}

for (const chapter of chapters) {
  const rel = `stage-${chapter.stage}/${chapter.slug}.mdx`;
  const file = join(root, rel);
  if (!existsSync(file)) {
    errors.push(`缺少第 ${chapter.id} 章：${rel}`);
    continue;
  }
  const source = readFileSync(file, 'utf8');
  const where = `第 ${chapter.id} 章（${rel}）`;

  const title = frontmatter(source, 'title');
  const expectedTitle = `第 ${chapter.id} 章 · ${chapter.title}`;
  if (title !== expectedTitle) errors.push(`${where} 标题应为「${expectedTitle}」，实际为「${title}」`);

  const description = frontmatter(source, 'description');
  if (description !== chapter.coreQuestion) {
    errors.push(`${where} description 应为核心问题「${chapter.coreQuestion}」，实际为「${description}」`);
  }

  if (!source.includes(`<ChapterHeader id={${chapter.id}} />`)) errors.push(`${where} 缺少 <ChapterHeader id={${chapter.id}} />`);
  if (!source.includes(`<KeyIdea id={${chapter.id}} />`)) errors.push(`${where} 缺少 <KeyIdea id={${chapter.id}} />`);

  // 七步结构：七个固定二级标题，按顺序出现
  const headings = [...source.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
  let cursor = -1;
  for (const step of sevenSteps) {
    const at = headings.indexOf(step.title);
    if (at === -1) errors.push(`${where} 缺少七步结构标题「## ${step.title}」`);
    else if (at < cursor) errors.push(`${where} 标题「## ${step.title}」顺序不对`);
    else cursor = at;
  }

  // 三层讲法：一个 AgeLayers，里面恰好三个 Tab
  const layers = /<AgeLayers>([\s\S]*?)<\/AgeLayers>/.exec(source);
  if (!layers) errors.push(`${where} 缺少 <AgeLayers> 三层讲法`);
  else if ((layers[1].match(/<Tab>/g) ?? []).length !== 3) errors.push(`${where} 的 <AgeLayers> 里应恰好有 3 个 <Tab>`);
}

if (errors.length > 0) {
  console.error(`内容校验失败，共 ${errors.length} 处：\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `内容校验通过：${stages.length} 个阶段，${chapters.length} 章，全部符合七步结构与三层讲法；${learningPaths.length} 条学习路径页齐全。`,
);
