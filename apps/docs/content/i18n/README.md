# 多语言内容维护

语言清单统一定义在 `packages/curriculum/src/locale.ts`。中文正文是课程与 3D 场景的内容基准；界面显示、课程数据和场景计算各自保留稳定的 ID，不依赖译文做匹配。

## 内容归属

| 内容 | 位置 | 维护方式 |
| --- | --- | --- |
| 正文、3D 章节剧本 | `apps/docs/content/docs/**/*.mdx` | 中文原稿，英文和日文分别用 `.en.mdx`、`.ja.mdx`；3D 剧本在构建时从同语言正文抽取 |
| 文档目录 | 同目录下的 `meta.json`、`meta.en.json`、`meta.ja.json` | 每个目录一份；页面 slug 保持一致 |
| 站点界面 | `apps/docs/content/i18n/ui/{zh,en,ja}.json` | 按 `common`、`home`、`world`、`reader` 分类 |
| 课程元数据 | `packages/curriculum/src/i18n/{common,stages,chapters,reader,dynamics,names}.{en,ja}.json` | 中文课程数据中的原文作键，按数据归属分类；人物名单独维护，保证全站一致 |
| 文档组件界面 | `apps/docs/content/i18n/components/*.json` | 课程图表、阅读控件和开发工具的固定文案 |
| 3D 播放器界面 | `packages/world/src/i18n/ui.{zh,en,ja}.json` | 模式、步骤、导航等通用文案 |
| 3D 场景文字 | `packages/world/src/i18n/scenes/{common,chapter-01…chapter-36}.{en,ja}.json` | 通用词和各章场景词分别维护；场景计算代码继续使用稳定键 |
| 3D 动态数值文案 | `packages/world/src/i18n/templates/chapter-*.{en,ja}.json` | `{0}`、`{1}` 是运行时变量，译文中必须保留，可调整语序 |
| 章节结构标题 | `apps/docs/content/i18n/chapter-headings.json` | 七步标题及其他约定标题的对应关系 |

`apps/docs/content/i18n/residual` 收纳 MDX 表达式、图表节点和代码示例中不能由普通段落提取器处理的译文。

## 新增语言

1. 在 `packages/curriculum/src/locale.ts` 加入语言代码和显示名。
2. 复制一套站点、播放器、课程、场景、组件词表，并逐项翻译。为每篇正文建立语言后缀文件，为每个有 `meta.json` 的目录建立对应目录文件。
3. 在 `apps/docs/lib/messages.ts`、`apps/docs/app/[lang]/layout.tsx` 和各词表加载处注册语言。运行 `node packages/world/scripts/i18n-index.mjs` 生成场景词表入口。
4. 运行 `pnpm --filter docs i18n:check`、`pnpm --filter docs content:check` 和 `pnpm --filter docs build`。核对 3D 决策、沙盒控制、图表、内部链接与语言切换。

`apps/docs/scripts/i18n-extract.mjs`、`packages/curriculum/scripts/i18n-extract.mjs` 和 `packages/world/scripts/i18n-extract.mjs` 可重新列出需要维护的文字。抽取脚本只列出待维护内容；译文由编辑逐章对照中文原稿校对，重点核查事实、数字、术语和人物名称。
