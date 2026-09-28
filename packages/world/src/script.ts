/**
 * 一章的「剧本」：3D 场景需要的全部文字，编译时从 V1 的 MDX 抽取（见 apps/docs/lib/remark-chapter-script.ts）。
 * 场景代码只引用剧本里的内容，自己不写正文，两个版本的说法就不会不一致。
 */

/** 一段文字里的一小段：可能加粗，可能是链接（链接一般指回文档站）。 */
export interface Inline {
  text: string;
  strong?: true;
  href?: string;
}

export type Block =
  | { type: 'paragraph'; content: Inline[] }
  | { type: 'list'; ordered: boolean; items: Inline[][] }
  | { type: 'quote'; content: Inline[] }
  | { type: 'table'; rows: string[][] };

/** 七步结构的标题，与 V1 页面上的二级标题一致。 */
export const stepTitles = ['一个故事', '冲突', '你来决定', '观察结果', '它叫什么', '真实世界', '改一个变量'] as const;
export type StepTitle = (typeof stepTitles)[number];

export interface ScriptChoice {
  /** Stable source label for scene matching when the visible title is translated. */
  key?: string;
  title: string;
  body: Block[];
}

export interface ScriptTerm {
  name: string;
  en?: string;
  body: Block[];
}

export interface ScriptCase {
  title: string;
  when?: string;
  where?: string;
  body: Block[];
}

export interface ScriptWhatIf {
  /** Stable source condition for scene matching when the visible change is translated. */
  key?: string;
  change: string;
  body: Block[];
}

export interface ChapterScript {
  chapterId: number;
  /** 七步中每一步的普通段落，不含下面单独列出的组件 */
  steps: Record<StepTitle, Block[]>;
  /** 「你来决定」的选项 */
  choices: ScriptChoice[];
  /** 「它叫什么」的术语卡 */
  terms: ScriptTerm[];
  /** 「真实世界」的案例，3D 版陈列在历史档案馆 */
  cases: ScriptCase[];
  /** 「改一个变量」的每一个「如果」，3D 版对应沙盒参数 */
  whatIfs: ScriptWhatIf[];
  /** 三种讲法里故事层的小活动，故事模式的结尾用 */
  activity: Block[];
}

/** 把一段文字拼回纯文本，用于校验和无障碍标签。 */
export function plainText(content: Inline[]): string {
  return content.map((part) => part.text).join('');
}

/** 运行时的最低限度检查：页面数据里的剧本是不是这个形状。 */
export function isChapterScript(value: unknown): value is ChapterScript {
  if (typeof value !== 'object' || value === null) return false;
  const script = value as Partial<ChapterScript>;
  return (
    typeof script.chapterId === 'number' &&
    typeof script.steps === 'object' &&
    script.steps !== null &&
    stepTitles.every((title) => Array.isArray(script.steps?.[title])) &&
    Array.isArray(script.choices) &&
    Array.isArray(script.terms) &&
    Array.isArray(script.cases) &&
    Array.isArray(script.whatIfs) &&
    Array.isArray(script.activity)
  );
}
