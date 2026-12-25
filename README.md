# World OS · 现代文明底层课程

> 从 10 个人的荒岛，到 AI、机器人与未来文明。

这不是一门经济学课。它试图回答一个更大的问题：**人类创造的这个世界，究竟是怎样运行的？**

课程从一座只有 10 个人的荒岛出发，用 36 章、六个阶段，一路走到金融市场、国家、互联网、Blockchain、AI 和机器人。学完以后不要求背下大量定义，而是拥有一套能够分析现实世界的思维操作系统。

课程设计的原始需求见 [prd-v1.md](./prd-v1.md)。

## 版本

同一套课程内容，分三个版本交付：

| 版本 | 形态 | 状态 |
| --- | --- | --- |
| **V1 文档版** | Fumadocs 文档站：36 章全文、三种讲法、自测、分析工具箱、毕业项目手册 | 已上线：<https://world-os.eonloom.com/> |
| **V2 3D 荒岛** | 36 章各是一个可交互的 3D 场景，和文档站是同一个应用 | 已上线：<https://world-os.eonloom.com/world> |
| **V3 文明模拟器** | 毕业项目「重新创造一个文明」的可玩版本 | 规划中 |

三个版本共用 `packages/curriculum` 里的课程数据，详见站点的 `/docs/roadmap` 和 [ADR-001](./docs/decisions/ADR-001-curriculum-data-package.md)。V2 的技术方案和任务拆分见 [docs/V2-3D-PLAN.md](./docs/V2-3D-PLAN.md)。

## 设计文档

- [V2 3D 技术方案](./docs/V2-3D-PLAN.md)：技术选型、架构、里程碑和任务拆分。M0–M3 已完成，`/world` 已对外开放；后续待办见方案第 12 节「上线以后」。
- [World Dynamics 升级方案](./docs/WORLD-DYNAMICS-UPGRADE.md)：给 36 章增加「观察世界」的能力，含逐章升级地图和九个任务的拆分。已全部实施。
- [升级的新增正文](./docs/WORLD-DYNAMICS-NEW-CONTENT.md)：可直接插入课程的正文草稿。

## 六个阶段

| 阶段 | 章节 | 主题 | 岛的样子 |
| --- | --- | --- | --- |
| 一 | 1–6 | 如果世界只有 10 个人：稀缺、分工、交换、价格、货币 | 荒岛 |
| 二 | 7–12 | 为什么社会需要规则：产权、规则、权力、叙事、地位、国家 | 村庄 |
| 三 | 13–18 | 文明为什么不断变复杂：农业、城市、帝国、商人、机器、公司 | 农田、城市与工厂 |
| 四 | 19–24 | 金融世界为什么存在：信用、银行、利率、股票、债券与衍生品、泡沫 | 岛上的金融街 |
| 五 | 25–30 | 现代世界经济是怎样运转的：宏观、通胀、央行、政府债务、美元、全球化 | 岛国与世界 |
| 六 | 31–36 | 数字文明与未来社会：平台、数据、Blockchain、AI、机器人、World OS | 数字岛 |

## 每一章的结构

每章固定七步，对应页面上的七个二级标题：

```text
一个故事 → 冲突 → 你来决定 → 观察结果 → 它叫什么 → 真实世界 → 改一个变量
```

核心原则：**先看到现象，再理解机制，最后学习术语。**

七步之后是三个固定小节：三种讲法（故事层 6 岁+ / 模型层 12 岁+ / 现实层 16 岁+）、带走的问题（十二问示范）、本章自测。

## 增补册《世界现在怎么样》

正课 36 章解释世界为什么是今天这样。增补册补上另一半：世界现在处于什么状态、正在往哪个方向变。

- **D1–D4 四章**：世界的六个读数（财政、货币与信用、通胀与供给、资本供给、资本需求、生产率）、一件事怎样传遍世界、现实与预期、格局与循环。用 D 编号，**不占用 1–36 的章节号**。
- **World OS Lab**：十五个反直觉的问题，每个按「常见的直觉 → 它漏掉了什么 → 传导链 → 谁受益谁承担成本 → 二阶与三阶 → 回看哪一章」拆解。
- **三个观察模板**：每日透镜、每周世界状态、格局。
- **正课的 20 章**加了升级内容，绝大多数只是一个术语卡或一个「如果」；第 21、28、34、36 章多了一个「往后看」小节。原有正文没有删改。

设计文档：[升级方案](./docs/WORLD-DYNAMICS-UPGRADE.md)、[新增正文草稿](./docs/WORLD-DYNAMICS-NEW-CONTENT.md)。

## 阅读模式与学习路径

不按程度另写几套内容，而是同一套 36 章，用两种方式适配不同读者：

- **阅读模式**（每章标题下方的开关，保存在读者本机）：故事模式收起术语、案例和练习，三种讲法默认打开故事层；标准模式显示全部、默认模型层；深入模式显示全部、默认现实层。收起的小节保留标题和「展开」按钮。
- **学习路径**（侧边栏最上方）：亲子路径（第 1–12 章，故事模式）、完整路径（36 章，标准模式）、金融速通路径（16 章，深入模式）、观察世界路径（5 章正课 + D1–D4，深入模式）。从路径页开始读，章节页会显示当前是第几站，底部给出路径里的上一站和下一站。

模式和路径的定义都在 `packages/curriculum/src/reader.ts`。

## 仓库结构

pnpm workspaces + Turborepo，结构参考 `ai-agent-dev-staff`：

```text
apps/
  docs/                       Fumadocs + Next.js 文档站（V1）
    content/docs/             课程正文 MDX：index、guide、paths、stage-1..6、dynamics（增补册）、
                              lab、lens、state、regime、toolkit、capstone、roadmap
    components/course.tsx     课程展示组件（章节页头、术语卡、案例卡、反馈循环图、资产负债表、七层模型……）
    components/interactive.tsx 需要交互状态的组件（你来决定的选项卡、复利与折现滑块）
    components/reader.tsx     阅读模式开关、可收起的小节、三种讲法标签页、学习路径导航
    app/(world)/world/        V2 的 3D 页面：岛屿总览和 36 章场景
    components/world/         3D 页面的外壳：WebGL 检测、按需加载 3D 代码、不支持时的说明
    lib/rehype-step-sections.ts 把章节的每个固定小节包成可收起的区块
    lib/remark-chapter-script.ts 从章节 MDX 抽出 3D 场景用的剧本（选项、术语、案例……）
    lib/reader-boot.ts        首帧前恢复阅读模式的脚本，以及按课程数据生成的收起样式
    scripts/check-content.mts 内容契约校验：MDX 正文必须和课程数据一致，3D 剧本抽取完整
    scripts/check-bundle.mts  包体积校验：文档页不含 three.js，/world 和 3D 引擎不超预算
packages/
  curriculum/                 课程数据：36 章元数据、六个阶段、十位岛民、七层模型、十二问、3D 场景设想、阅读模式、学习路径，
                              以及增补册的数据（六个世界变量、三个中间价格、外部冲击、四种格局、D1–D4、Lab 案例）
  sim/                        V2 起：各章的模拟模型，纯 TypeScript，不依赖渲染；带种子的随机数
  world/                      V2 起：3D 引擎和各章场景（three.js + React Three Fiber + drei），
                              目录说明见 docs/V2-3D-PLAN.md 第 4.3 节
```

## 本地开发

需要 Node 22.18 或更高版本（直接运行 `.ts` 脚本依赖 Node 的类型擦除）。

```bash
pnpm install
pnpm docs:dev         # 启动文档站
pnpm test             # 课程数据单测 + 内容契约校验
pnpm typecheck        # 全仓类型检查
pnpm docs:build       # 构建文档站
pnpm bundle:check     # 构建之后：检查包体积预算
```

3D 版在 `/world`：

- `/world`：岛屿总览，背景是整座岛，左边按阶段列出 36 章。
- `/world/stage-N/chapter-NN`：各章的 3D 场景，路径和文档章节页一一对应（`/docs/stage-N/chapter-NN`）。
- 入口：首页的「走进 3D 荒岛」、顶部导航的「3D 荒岛」、每个章节页标题下方的「在 3D 岛上体验这一章」、版本路线页场景表里的「进入 3D」。
- `/world/gallery`：开发用的陈列页（调色板、全部道具和十位岛民），生产环境返回 404。

## 发布

文档站和 3D 版是同一个 Next.js 应用，部署在 Vercel，一起发布，没有单独的开关或环境变量（上线前用过的 `WORLD_ENTRY` 已经删除）。推送之前在本地跑一遍：

```bash
pnpm test && pnpm typecheck && pnpm lint
pnpm docs:build && pnpm bundle:check
```

`bundle:check` 守着两条线：文档页首屏不含 three.js；`/world` 首屏 JS 不超过 250 KB、3D 引擎不超过 350 KB（gzip）。目前是 241 KB 和 271 KB，`/world` 首屏的余量不多，加东西之前先看一眼。

## 写内容的约定

- **改章节元数据**（标题、核心问题、核心概念、出场人物等），改 `packages/curriculum/src/chapters.ts`，再同步 MDX 的 frontmatter。`pnpm test` 会检查两者是否一致。
- **章节 MDX** 必须包含 `<ChapterHeader id={N} />`、按顺序出现的七个二级标题、恰好三个 `<Tab>` 的 `<AgeLayers>`，以及 `<KeyIdea id={N} />`。阅读模式靠二级标题的文字识别小节，改标题会影响收起。
- **改学习路径**（章节、推荐模式、读完去哪），改 `packages/curriculum/src/reader.ts`；路径页正文在 `apps/docs/content/docs/paths/`。
- 组件的字符串属性（比如 `Loop` 和 `Chain` 的 `caption`）里不会解析 Markdown，不要在里面写链接。
- **改了 `lib/rehype-step-sections.ts` 之后要清缓存**：编译好的 MDX 按文件内容缓存，不会因为插件变了而重新编译。执行 `rm -rf apps/docs/.next` 再构建或启动开发服务器，否则会看到旧结果。
- **章节里新增小节，标题一律用「往后看」**，放在「改一个变量」之后。它已经登记在 `chapterSections` 里，并在故事模式下收起。用别的标题，阅读模式会失效。
- **开发服务器开着时跑 `pnpm typecheck`**，偶尔会报 `.source/server.ts is not a module`。这是开发服务器和类型检查同时重新生成 MDX 类型文件导致的，重跑一次即可。
- `pnpm test` 里的内容校验会检查所有指向 `/docs/...` 的站内链接，链到不存在的页面会直接失败。
- MDX 正文里的 `{` 和 `<` 会被当成 JSX，正文中避免使用。
- 课程**不做投资建议**。涉及股票、债券、利率的章节只讲机制。
- **新增依赖遵守 pnpm 的最短发布时间策略。** 刚发布的版本装不上时，pnpm 会自动往 `pnpm-workspace.yaml` 写 `minimumReleaseAgeExclude`。不要保留这条豁免，改用上一个版本。
- **React 固定在 `~19.3.0`**，跟 React Three Fiber 的支持范围一起升级。
- **3D 代码只能按需加载。** 文档站的组件不要静态引用 `@world-os/world`；需要它的数据类型或剧本工具时，从 `@world-os/world/script` 引，这个入口不带 three.js。改完跑一次 `pnpm docs:build && pnpm bundle:check`。
- **3D 场景不写正文。** 场景需要的文字都从 MDX 抽取成剧本（`lib/remark-chapter-script.ts`），改正文只改 MDX。场景只用「键」找剧本里的内容（选项标题、「如果」里的关键词），键登记在 `packages/world/src/catalog.ts`，内容校验会检查键是否有效、场景代码有没有抄正文。
- **3D 的数字来自模拟模型。** 各章的模型在 `packages/sim`，只用 V1 正文写明的数字，并用测试锁定。
