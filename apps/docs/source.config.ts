import { defineConfig, defineDocs } from 'fumadocs-mdx/config';
import { metaSchema, pageSchema } from 'fumadocs-core/source/schema';
import { rehypeStepSections } from './lib/rehype-step-sections';
import { remarkChapterScript } from './lib/remark-chapter-script';

export const docs = defineDocs({
  dir: 'content/docs',
  docs: {
    schema: pageSchema,
    postprocess: {
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

export default defineConfig({
  mdxOptions: {
    // 正课章节抽出 3D 场景用的剧本，作为 chapterScript 从 MDX 模块导出
    remarkPlugins: [remarkChapterScript],
    valueToExport: ['chapterScript'],
    // 章节页的固定小节包进 <StepSection>，供阅读模式收起
    rehypePlugins: [rehypeStepSections],
  },
});
