/**
 * 内容契约校验：课程数据包（@world-os/curriculum）与 MDX 正文必须一致。
 * V2 3D 版按课程数据里的 slug 定位章节，所以这里一旦不一致就直接失败。
 *
 * 用法：node scripts/check-content.mts
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import {
  chapters,
  chaptersOfStage,
  dynamicsChapters,
  labCases,
  learningPaths,
  sevenSteps,
  stageLabel,
  stages,
} from '@world-os/curriculum';
import remarkGfm from 'remark-gfm';
import remarkMdx from 'remark-mdx';
import remarkParse from 'remark-parse';
import { unified } from 'unified';
import { sceneCatalog } from '@world-os/world/catalog';
import { plainText, type Block, type ChapterScript } from '@world-os/world/script';
import { extractChapterScript } from '../lib/remark-chapter-script.ts';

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

/** 递归列出 content/docs 下所有 MDX 文件 */
function mdxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return mdxFiles(full);
    return name.endsWith('.mdx') ? [full] : [];
  });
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
      if (file.endsWith('.mdx') && !/\.[a-zA-Z-]+\.mdx$/.test(file) && !known.has(file)) errors.push(`${stage.slug}/${file} 不在课程数据里`);
    }
  }
}

/** 七步结构 + 三层讲法：正课和增补册用同一套检查 */
function checkChapterBody(source: string, where: string) {
  const headings = [...source.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
  let cursor = -1;
  for (const step of sevenSteps) {
    const at = headings.indexOf(step.title);
    if (at === -1) errors.push(`${where} 缺少七步结构标题「## ${step.title}」`);
    else if (at < cursor) errors.push(`${where} 标题「## ${step.title}」顺序不对`);
    else cursor = at;
  }

  const layers = /<AgeLayers>([\s\S]*?)<\/AgeLayers>/.exec(source);
  if (!layers) errors.push(`${where} 缺少 <AgeLayers> 三层讲法`);
  else if ((layers[1].match(/<Tab>/g) ?? []).length !== 3) errors.push(`${where} 的 <AgeLayers> 里应恰好有 3 个 <Tab>`);
}

/**
 * 3D 版的剧本：用和编译时相同的抽取函数解析一遍，确认每个组件都被抽到、没有空内容。
 * 数量和 MDX 原文里的组件标签逐一对照。
 */
const mdxParser = unified().use(remarkParse).use(remarkMdx).use(remarkGfm);
const scriptTotals = { choices: 0, terms: 0, cases: 0, whatIfs: 0 };
const scenesChecked: number[] = [];

function checkChapterScript(source: string, chapterId: number, where: string) {
  const body = source.replace(/^---\n[\s\S]*?\n---\n/, '');
  const script = extractChapterScript(mdxParser.parse(body), chapterId);
  if (chapterId in sceneCatalog) checkScene(script, where);
  const count = (tag: string) => (source.match(new RegExp(`<${tag}[\\s>]`, 'g')) ?? []).length;

  const expected = { choices: count('Choice'), terms: count('Term'), cases: count('Case'), whatIfs: count('WhatIf') };
  for (const key of Object.keys(expected) as (keyof typeof expected)[]) {
    if (script[key].length !== expected[key]) {
      errors.push(`${where} 的 3D 剧本抽到 ${script[key].length} 个 ${key}，原文有 ${expected[key]} 个`);
    }
    scriptTotals[key] += script[key].length;
  }

  for (const step of ['一个故事', '冲突'] as const) {
    if (script.steps[step].length === 0) errors.push(`${where} 的 3D 剧本里「${step}」没有正文`);
  }
  if (script.activity.length === 0) errors.push(`${where} 的 3D 剧本没有抽到故事层的小活动`);

  const empty = [
    ...script.choices.filter((c) => !c.title || c.body.length === 0).map((c) => `选项「${c.title}」`),
    ...script.terms.filter((t) => !t.name || t.body.length === 0).map((t) => `术语「${t.name}」`),
    ...script.cases.filter((c) => !c.title || c.body.length === 0).map((c) => `案例「${c.title}」`),
    ...script.whatIfs.filter((w) => !w.change || w.body.length === 0).map((w) => `「如果${w.change}」`),
  ];
  for (const item of empty) errors.push(`${where} 的 3D 剧本里${item}缺标题或正文`);
}

/** 剧本里所有成段的文字，用来检查场景代码有没有自己抄一份正文 */
function scriptTexts(script: ChapterScript): string[] {
  const fromBlocks = (blocks: Block[]) =>
    blocks.flatMap((b) =>
      b.type === 'paragraph' || b.type === 'quote'
        ? [plainText(b.content)]
        : b.type === 'list'
          ? b.items.map(plainText)
          : b.rows.flat(),
    );
  return [
    ...Object.values(script.steps).flatMap(fromBlocks),
    ...script.choices.flatMap((c) => fromBlocks(c.body)),
    ...script.terms.flatMap((t) => fromBlocks(t.body)),
    ...script.cases.flatMap((c) => fromBlocks(c.body)),
    ...script.whatIfs.flatMap((w) => [w.change, ...fromBlocks(w.body)]),
    ...fromBlocks(script.activity),
  ]
    .map((text) => text.trim())
    .filter((text) => text.length >= copyWindow);
}

/** 场景代码里出现正文中连续这么多个字，就算抄了正文。场景里的界面文字都比这短 */
const copyWindow = 16;

/**
 * 3D 场景和正文的契约：场景引用的每个键都能在 MDX 里找到且只对应一条；
 * 场景代码里不出现本章的正文（正文只能来自剧本）。
 */
function checkScene(script: ChapterScript, where: string) {
  const keys = sceneCatalog[script.chapterId];
  for (const title of Object.keys(keys.choices)) {
    const found = script.choices.filter((c) => c.title === title).length;
    if (found !== 1) errors.push(`${where} 的 3D 场景引用了选项「${title}」，MDX 里找到 ${found} 个`);
  }
  for (const [param, keyword] of Object.entries(keys.whatIfs)) {
    const found = script.whatIfs.filter((w) => w.change.includes(keyword)).length;
    if (found !== 1) errors.push(`${where} 的 3D 场景用「${keyword}」找「如果」（${param}），MDX 里找到 ${found} 个`);
  }
  // 反过来：V1 的每个选项、每个「如果」都要在 3D 里出现，不能漏
  for (const choice of script.choices) {
    if (!(choice.title in keys.choices)) errors.push(`${where} 的选项「${choice.title}」在 3D 场景里没有对应`);
  }
  for (const whatIf of script.whatIfs) {
    if (!Object.values(keys.whatIfs).some((keyword) => whatIf.change.includes(keyword))) {
      errors.push(`${where} 的「如果${whatIf.change}」在 3D 场景里没有对应的参数`);
    }
  }

  const chapter = chapters.find((c) => c.id === script.chapterId)!;
  const sceneDir = join(import.meta.dirname, '..', '..', '..', 'packages', 'world', 'src', 'scenes', `stage-${chapter.stage}`, chapter.slug);
  if (!existsSync(sceneDir)) {
    errors.push(`${where} 登记了 3D 场景，但缺少目录 ${relative(process.cwd(), sceneDir)}`);
    return;
  }
  const code = readdirSync(sceneDir)
    .filter((f) => /\.(ts|tsx)$/.test(f))
    .map((f) => readFileSync(join(sceneDir, f), 'utf8'))
    .join('\n');
  const copied = new Set<string>();
  for (const text of scriptTexts(script)) {
    for (let i = 0; i + copyWindow <= text.length; i++) {
      const piece = text.slice(i, i + copyWindow);
      if (code.includes(piece)) {
        copied.add(text.slice(0, 20));
        break;
      }
    }
  }
  for (const text of copied) errors.push(`${where} 的 3D 场景代码里抄了正文：「${text}…」，应该从剧本读取`);
  scenesChecked.push(script.chapterId);
}

// 增补册：已经写好的 D 章，要和正课遵守同样的结构契约
const dynamicsDir = join(root, 'dynamics');
const writtenDynamics = dynamicsChapters.filter((c) => existsSync(join(dynamicsDir, `${c.slug}.mdx`)));
const pendingDynamics = dynamicsChapters.filter((c) => !writtenDynamics.includes(c));

if (writtenDynamics.length > 0) {
  if (!rootPages.includes('...dynamics')) errors.push('content/docs/meta.json 没有列出 ...dynamics');

  const meta = readMeta(dynamicsDir);
  const expectedTitle = '增补册 · 世界现在怎么样';
  if (meta.title !== expectedTitle) errors.push(`dynamics/meta.json 标题应为「${expectedTitle}」，实际为「${meta.title}」`);
  const expectedPages = writtenDynamics.map((c) => c.slug);
  if (JSON.stringify(meta.pages) !== JSON.stringify(expectedPages)) {
    errors.push(`dynamics/meta.json 应列出已写好的 ${expectedPages.join(', ')}，实际为 ${meta.pages.join(', ')}`);
  }

  for (const chapter of writtenDynamics) {
    const rel = `dynamics/${chapter.slug}.mdx`;
    const source = readFileSync(join(root, rel), 'utf8');
    const where = `${chapter.id}（${rel}）`;

    const expectedChapterTitle = `${chapter.id} · ${chapter.title}`;
    if (frontmatter(source, 'title') !== expectedChapterTitle) {
      errors.push(`${where} 标题应为「${expectedChapterTitle}」`);
    }
    if (frontmatter(source, 'description') !== chapter.coreQuestion) {
      errors.push(`${where} description 应为核心问题「${chapter.coreQuestion}」`);
    }
    if (!source.includes(`<ChapterHeader id="${chapter.id}" />`)) errors.push(`${where} 缺少 <ChapterHeader id="${chapter.id}" />`);
    if (!source.includes(`<KeyIdea id="${chapter.id}" />`)) errors.push(`${where} 缺少 <KeyIdea id="${chapter.id}" />`);
    checkChapterBody(source, where);
  }
}

// World OS Lab：十个案例页，结构比章节简单，用六个固定小节校验
const labSections = ['常见的直觉', '它漏掉了什么', '传导链', '谁受益，谁承担成本', '二阶与三阶', '回看'];
const labDir = join(root, 'lab');

if (existsSync(labDir)) {
  if (!rootPages.includes('lab')) errors.push('content/docs/meta.json 没有列出 lab');
  if (!existsSync(join(labDir, 'index.mdx'))) errors.push('缺少 lab/index.mdx');

  const meta = readMeta(labDir);
  if (meta.title !== 'World OS Lab') errors.push(`lab/meta.json 标题应为「World OS Lab」，实际为「${meta.title}」`);
  const expectedPages = ['index', ...labCases.map((c) => c.slug)];
  if (JSON.stringify(meta.pages) !== JSON.stringify(expectedPages)) {
    errors.push(`lab/meta.json 顺序应为 ${expectedPages.join(', ')}，实际为 ${meta.pages.join(', ')}`);
  }

  for (const labCase of labCases) {
    const rel = `lab/${labCase.slug}.mdx`;
    if (!existsSync(join(root, rel))) {
      errors.push(`缺少案例页：${rel}`);
      continue;
    }
    const source = readFileSync(join(root, rel), 'utf8');
    const where = `Case ${String(labCase.id).padStart(2, '0')}（${rel}）`;

    const expectedTitle = `Case ${String(labCase.id).padStart(2, '0')} · ${labCase.title}`;
    if (frontmatter(source, 'title') !== expectedTitle) errors.push(`${where} 标题应为「${expectedTitle}」`);
    if (frontmatter(source, 'description') !== labCase.question) {
      errors.push(`${where} description 应为「${labCase.question}」`);
    }

    const headings = [...source.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
    for (const section of labSections) {
      if (!headings.includes(section)) errors.push(`${where} 缺少小节「## ${section}」`);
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

  checkChapterBody(source, where);
  checkChapterScript(source, chapter.id, where);
}

// 三个观察工具页
for (const page of ['lens', 'state', 'regime']) {
  if (!existsSync(join(root, `${page}.mdx`))) errors.push(`缺少工具页：${page}.mdx`);
  else if (!rootPages.includes(page)) errors.push(`content/docs/meta.json 没有列出 ${page}`);
}

// 站内链接：正文里指向 /docs/... 的链接，必须能落到一个真实存在的页面
const allPages = new Set<string>();
for (const file of mdxFiles(root)) {
  const route = `/docs/${relative(root, file).replace(/\.mdx$/, '').replace(/\\/g, '/')}`;
  allPages.add(route.replace(/\/index$/, '') || '/docs');
}
allPages.add('/docs');

for (const file of mdxFiles(root)) {
  const source = readFileSync(file, 'utf8');
  const rel = relative(root, file).replace(/\\/g, '/');
  for (const match of source.matchAll(/\]\((\/docs[^)\s]*)\)/g)) {
    const target = match[1].split('#')[0].replace(/\/$/, '');
    if (target && !allPages.has(target)) errors.push(`${rel} 链接到了不存在的页面：${match[1]}`);
  }
}

if (errors.length > 0) {
  console.error(`内容校验失败，共 ${errors.length} 处：\n`);
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `内容校验通过：${stages.length} 个阶段，${chapters.length} 章，全部符合七步结构与三层讲法；${learningPaths.length} 条学习路径页齐全。`,
);
console.log(
  pendingDynamics.length === 0
    ? `增补册：${writtenDynamics.length} 章全部就位。`
    : `增补册：已写 ${writtenDynamics.map((c) => c.id).join('、') || '无'}；待写 ${pendingDynamics.map((c) => c.id).join('、')}。`,
);
console.log(existsSync(labDir) ? `World OS Lab：${labCases.length} 个案例页齐全。` : 'World OS Lab：尚未开始。');
console.log(
  `3D 剧本：${chapters.length} 章全部抽取完整，共 ${scriptTotals.choices} 个选项、${scriptTotals.terms} 个术语、${scriptTotals.cases} 个案例、${scriptTotals.whatIfs} 个「如果」。`,
);
console.log(`3D 场景：第 ${scenesChecked.join('、')} 章引用的键全部有效，场景代码不含正文。`);
