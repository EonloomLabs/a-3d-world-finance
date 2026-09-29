import { chapterSections } from '@world-os/curriculum';
import { canonicalChapterHeading } from './chapter-headings.ts';

// 只用到 hast 的一小部分结构，这里就地声明，不额外引入类型包
type HastNode = {
  type: string;
  tagName?: string;
  value?: string;
  name?: string;
  attributes?: { type: 'mdxJsxAttribute'; name: string; value: string }[];
  children?: HastNode[];
};

// 正课的 stage-N/chapter-NN.mdx，以及增补册的 dynamics/dN.mdx
const chapterFile = /(stage-\d+[\\/]chapter-\d+|dynamics[\\/]d\d+)(?:\.[a-zA-Z-]+)?\.mdx$/;

function textOf(node: HastNode): string {
  return typeof node.value === 'string' ? node.value : (node.children ?? []).map(textOf).join('');
}

function isBoundary(node: HastNode): boolean {
  return (
    (node.type === 'element' && (node.tagName === 'h1' || node.tagName === 'h2' || node.tagName === 'hr')) ||
    (node.type === 'mdxJsxFlowElement' && node.name === 'KeyIdea')
  );
}

/**
 * 把章节页里每个固定小节（二级标题之后、下一个二级标题之前的内容）包进 <StepSection step="…">，
 * 阅读模式据此收起内容。标题留在外面，目录和锚点不受影响。
 *
 * 放在 rehype 阶段而不是 remark 阶段：搜索索引和「复制 Markdown」都取自 remark 阶段的结果，
 * 这样它们拿到的仍是原样的完整正文，不会带上这层包装。
 */
export function rehypeStepSections() {
  return (tree: HastNode, file: { path?: string }) => {
    if (!file.path || !chapterFile.test(file.path)) return;

    const source = tree.children ?? [];
    const out: HastNode[] = [];
    for (let i = 0; i < source.length; ) {
      const node = source[i++];
      out.push(node);
      if (node.type !== 'element' || node.tagName !== 'h2') continue;

      const title = canonicalChapterHeading(textOf(node).trim());
      if (!title || !chapterSections.includes(title)) continue;

      const body: HastNode[] = [];
      while (i < source.length && !isBoundary(source[i])) body.push(source[i++]);
      if (!body.some((n) => n.type !== 'text' || n.value?.trim())) {
        out.push(...body);
        continue;
      }

      out.push({
        type: 'mdxJsxFlowElement',
        name: 'StepSection',
        attributes: [{ type: 'mdxJsxAttribute', name: 'step', value: title }],
        children: body,
      });
    }
    tree.children = out;
  };
}
