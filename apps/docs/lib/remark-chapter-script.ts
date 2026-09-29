import {
  stepTitles,
  type Block,
  type ChapterScript,
  type Inline,
  type StepTitle,
} from '@world-os/world/script';
import { canonicalChapterHeading } from './chapter-headings.ts';

// 只用到 mdast 的一小部分结构，这里就地声明，不额外引入类型包
type MdastNode = {
  type: string;
  value?: string;
  url?: string;
  depth?: number;
  ordered?: boolean | null;
  name?: string | null;
  attributes?: { type: string; name?: string; value?: unknown }[];
  children?: MdastNode[];
};

type VFileLike = { path?: string; data: Record<string, unknown> };

const chapterFile = /stage-\d+[\\/]chapter-(\d+)(?:\.[a-zA-Z-]+)?\.mdx$/;

/**
 * 从正课章节的 MDX 抽出 3D 场景用的剧本，放进 `file.data.chapterScript`，
 * 再由 source.config.ts 的 valueToExport 导出，页面上通过 `page.data._exports.chapterScript` 读取。
 *
 * 插件只读语法树、不改语法树，所以不影响页面渲染、搜索和「复制 Markdown」。
 */
export function remarkChapterScript() {
  return (tree: MdastNode, file: VFileLike) => {
    const match = chapterFile.exec(file.path ?? '');
    if (match) file.data.chapterScript = extractChapterScript(tree, Number(match[1]));
  };
}

export function extractChapterScript(tree: MdastNode, chapterId: number): ChapterScript {
  const script: ChapterScript = {
    chapterId,
    steps: Object.fromEntries(stepTitles.map((title) => [title, []])) as unknown as Record<StepTitle, Block[]>,
    choices: [],
    terms: [],
    cases: [],
    whatIfs: [],
    activity: [],
  };

  let step: StepTitle | null = null;
  for (const node of tree.children ?? []) {
    if (node.type === 'heading' && node.depth === 2) {
      const title = canonicalChapterHeading(textOf(node));
      step = title && (stepTitles as readonly string[]).includes(title) ? (title as StepTitle) : null;
      continue;
    }
    if (node.type === 'mdxJsxFlowElement') {
      collectComponent(node, script);
      continue;
    }
    const block = toBlock(node);
    if (block && step) script.steps[step].push(block);
  }
  return script;
}

function collectComponent(node: MdastNode, script: ChapterScript) {
  const children = node.children ?? [];
  switch (node.name) {
    case 'Choices':
      for (const child of children) if (child.type === 'mdxJsxFlowElement') collectComponent(child, script);
      break;
    case 'Choice':
      script.choices.push({ title: attr(node, 'title') ?? '', body: toBlocks(children) });
      break;
    case 'Term':
      script.terms.push(compact({ name: attr(node, 'name') ?? '', en: attr(node, 'en'), body: toBlocks(children) }));
      break;
    case 'Case':
      script.cases.push(
        compact({ title: attr(node, 'title') ?? '', when: attr(node, 'when'), where: attr(node, 'where'), body: toBlocks(children) }),
      );
      break;
    case 'WhatIf':
      script.whatIfs.push({ change: attr(node, 'change') ?? '', body: toBlocks(children) });
      break;
    case 'AgeLayers': {
      // 三种讲法按故事层、模型层、现实层排列，第一栏是故事层
      const storyTab = children.find((child) => child.type === 'mdxJsxFlowElement' && child.name === 'Tab');
      if (storyTab) script.activity = toBlocks(storyTab.children ?? []);
      break;
    }
    // 其余组件（章节页头、反馈循环图、资产负债表……）是 V1 的版式，3D 版自己画
  }
}

function attr(node: MdastNode, name: string): string | undefined {
  const found = node.attributes?.find((a) => a.type === 'mdxJsxAttribute' && a.name === name);
  return typeof found?.value === 'string' ? found.value : undefined;
}

/** 去掉值为 undefined 的键：导出时要转成 JS 字面量，保持数据干净。 */
function compact<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as T;
}

function toBlocks(nodes: MdastNode[]): Block[] {
  return nodes.map(toBlock).filter((block): block is Block => block !== null);
}

function toBlock(node: MdastNode): Block | null {
  switch (node.type) {
    case 'paragraph':
      return { type: 'paragraph', content: inlines(node.children ?? []) };
    case 'list':
      return {
        type: 'list',
        ordered: node.ordered === true,
        items: (node.children ?? []).map((item) => inlines(flattenParagraphs(item))),
      };
    case 'blockquote':
      return { type: 'quote', content: inlines(flattenParagraphs(node)) };
    case 'table':
      return { type: 'table', rows: (node.children ?? []).map((row) => (row.children ?? []).map(textOf)) };
    default:
      return null;
  }
}

/** 列表项和引用里可能有多个段落，拼成一段。 */
function flattenParagraphs(node: MdastNode): MdastNode[] {
  return (node.children ?? []).flatMap((child) => (child.type === 'paragraph' ? (child.children ?? []) : [child]));
}

function inlines(nodes: MdastNode[], strong = false, href?: string): Inline[] {
  const out: Inline[] = [];
  const run = (text: string) => compact({ text, strong: strong ? (true as const) : undefined, href });

  for (const node of nodes) {
    if (node.type === 'text' || node.type === 'inlineCode') append(out, run(node.value ?? ''));
    else if (node.type === 'break') append(out, run('\n'));
    else if (node.type === 'strong') inlines(node.children ?? [], true, href).forEach((part) => append(out, part));
    else if (node.type === 'link') inlines(node.children ?? [], strong, node.url).forEach((part) => append(out, part));
    else if (node.children) inlines(node.children, strong, href).forEach((part) => append(out, part));
  }
  return out;
}

/** 相邻两段样式相同（同样加粗、同一个链接）就并成一段。 */
function append(out: Inline[], part: Inline) {
  const last = out.at(-1);
  if (last && last.strong === part.strong && last.href === part.href) last.text += part.text;
  else out.push({ ...part });
}

function textOf(node: MdastNode): string {
  return typeof node.value === 'string' ? node.value : (node.children ?? []).map(textOf).join('');
}
