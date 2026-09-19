# ADR-001：课程数据独立成包，作为文档版与 3D 版的共同来源

- 状态：已采纳
- 日期：2026-09-19

## 背景

World OS 分版本交付：V1 是文档站，V2 是 3D 荒岛，V3 是文明模拟器。三个版本讲的是同一套课程，章节编号、人物、概念必须一致。

如果章节元数据只写在 MDX 的 frontmatter 里，V2 要拿到它，就得解析 MDX；如果每个版本各维护一份，迟早会不一致。

## 决定

把课程的**结构化元数据**放进独立的 TypeScript 包 `packages/curriculum`：

- 36 章：编号、slug、所属阶段、标题、核心问题、一句话结论、核心概念、涉及学科、World OS 层、出场人物、3D 场景设想。
- 六个阶段、十位岛民、七层模型、九个底层问题、十二问、七步结构、三层教学、六个权衡。
- 路由约定 `/docs/stage-N/chapter-NN`，由 `chapterPath()` 统一生成。

**正文**（故事、选项、案例、自测）仍然只写在 MDX 里。文档站的章节页头、阶段目录、首页、场景表从数据包读取。

`apps/docs/scripts/check-content.mts` 校验两边的契约：每章 MDX 存在、标题和 description 与数据一致、七步标题按顺序出现、三种讲法恰好三栏、导航顺序正确。它挂在 `pnpm test` 上。

## 取舍

- 数据包直接以 `.ts` 源码发布，由 Next 的 `transpilePackages` 编译、由 Node 的类型擦除直接运行测试，不单独构建。代价是要求 Node 22.18+，且源码只能用可擦除的 TypeScript 语法（`erasableSyntaxOnly`）。
- 章节标题和核心问题在数据包和 MDX frontmatter 里各写一次。保留 frontmatter 是为了让 Fumadocs 的导航、搜索和 `llms.txt` 照常工作；一致性交给校验脚本。
- `scene` 字段在 V1 只用于路线页展示，是 V2 的输入，不是 V1 的功能。
