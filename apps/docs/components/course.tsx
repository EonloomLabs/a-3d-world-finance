import type { ReactNode } from 'react';
import {
  analysisQuestions,
  cast,
  chapterPath,
  chapters,
  chaptersOfStage,
  coreQuestions,
  factors,
  getChapter,
  getCharacter,
  getDynamicsChapter,
  getFactor,
  getReadingMode,
  getStage,
  getWorldLayer,
  isDynamicsChapterId,
  learningPathPath,
  learningPaths,
  readingModes,
  regimes,
  stageLabel,
  stagePath,
  stages,
  teachingLayers,
  tradeoffs,
  worldChapterPath,
  worldLayers,
  type DynamicsChapterId,
  type FactorId,
  type StageId,
  type WorldLayerId,
} from '@world-os/curriculum';
import { hasScene } from '@world-os/world/catalog';
import { LocalizedCastDescription, LocalizedChapterCount, LocalizedChapterLabel, LocalizedLink as Link, LocalizedStageLabel, LocalizedText as T } from './localized-text';

/*
 * 课程页面用到的展示组件。全部是服务端组件，数据统一从 @world-os/curriculum 读取，
 * 这样 MDX 正文、文档站导航和之后的 3D 版看到的是同一份章节元数据。
 * 需要交互状态的组件放在 ./interactive.tsx，阅读模式和学习路径放在 ./reader.tsx。
 */

const trimEdges = '[&>*:first-child]:mt-0 [&>*:last-child]:mb-0';

function Chip({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'primary' }) {
  return (
    <span
      className={
        tone === 'primary'
          ? 'inline-flex items-center rounded-full bg-fd-primary/10 px-2.5 py-0.5 text-xs font-medium text-fd-primary'
          : 'inline-flex items-center rounded-full border border-fd-border bg-fd-background px-2.5 py-0.5 text-xs text-fd-muted-foreground'
      }
    >
      {children}
    </span>
  );
}

/** 增补册章节的页顶信息卡。增补册没有阶段和学科，改为显示本章正式命名的变量。 */
function DynamicsHeader({ id }: { id: DynamicsChapterId }) {
  const chapter = getDynamicsChapter(id);

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-fd-border bg-fd-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/40 px-5 py-2.5 text-xs text-fd-muted-foreground">
        <span><T source="增补册 · 世界现在怎么样" /></span>
        <span>{chapter.id}</span>
      </div>
      <dl className="grid gap-4 px-5 py-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="mb-1.5 text-xs text-fd-muted-foreground"><T source="出场人物" /></dt>
          <dd className="flex flex-wrap gap-1.5">
            {chapter.cast.map((c) => (
              <Chip key={c}><T source={getCharacter(c).name} /></Chip>
            ))}
          </dd>
        </div>
        <div>
          <dt className="mb-1.5 text-xs text-fd-muted-foreground"><T source="本章命名的变量" /></dt>
          <dd className="flex flex-wrap gap-1.5">
            {chapter.factors.map((f) => (
              <Chip key={f} tone="primary">
                <T source={getFactor(f).name} />
              </Chip>
            ))}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/**
 * 章节页顶部信息卡。核心问题已经是页面 description，这里不重复。
 * 按"先现象、后术语"的原则，这里也不列核心概念，概念留到"它叫什么"再出现。
 *
 * 正课传数字章节号，增补册传 "D1" 这样的编号。
 */
export function ChapterHeader({ id }: { id: number | DynamicsChapterId }) {
  if (isDynamicsChapterId(id)) return <DynamicsHeader id={id} />;

  const chapter = getChapter(id as number);
  const stage = getStage(chapter.stage);

  return (
    <div className="not-prose my-6 overflow-hidden rounded-xl border border-fd-border bg-fd-card">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fd-border bg-fd-muted/40 px-5 py-2.5 text-xs text-fd-muted-foreground">
        <Link href={stagePath(stage.id)} className="hover:text-fd-primary">
          <LocalizedStageLabel id={stage.id} /> · <T source={stage.title} />
        </Link>
        <span><T source="岛的样子：" /><T source={stage.setting} /></span>
      </div>
      <dl className="grid gap-4 px-5 py-4 text-sm sm:grid-cols-3">
        <div>
          <dt className="mb-1.5 text-xs text-fd-muted-foreground"><T source="出场人物" /></dt>
          <dd className="flex flex-wrap gap-1.5">
            {chapter.cast.map((c) => (
              <Chip key={c}><T source={getCharacter(c).name} /></Chip>
            ))}
          </dd>
        </div>
        <div>
          <dt className="mb-1.5 text-xs text-fd-muted-foreground"><T source="涉及学科" /></dt>
          <dd className="flex flex-wrap gap-1.5">
            {chapter.disciplines.map((d) => (
              <Chip key={d}><T source={d} /></Chip>
            ))}
          </dd>
        </div>
        <div>
          <dt className="mb-1.5 text-xs text-fd-muted-foreground"><T source="World OS 层" /></dt>
          <dd className="flex flex-wrap gap-1.5">
            {chapter.layers.map((l) => (
              <Chip key={l} tone="primary">
                <T source={getWorldLayer(l).name} />
              </Chip>
            ))}
          </dd>
        </div>
      </dl>
    </div>
  );
}

/** 章末的一句话结论，文字来自课程数据的 keyIdea。正课传数字，增补册传 "D1"。 */
export function KeyIdea({ id }: { id: number | DynamicsChapterId }) {
  const keyIdea = isDynamicsChapterId(id) ? getDynamicsChapter(id).keyIdea : getChapter(id as number).keyIdea;

  return (
    <div className="not-prose my-8 rounded-xl border border-fd-primary/30 bg-fd-primary/[0.06] px-5 py-4">
      <p className="text-xs font-semibold text-fd-primary"><T source="一句话带走" /></p>
      <p className="mt-1.5 text-base font-medium leading-relaxed text-fd-foreground"><T source={keyIdea} /></p>
    </div>
  );
}

/** 六个世界变量的卡片。名称、核心问题和观察清单来自课程数据，正文由 MDX 补充。 */
export function FactorCard({ id, children }: { id: FactorId; children: ReactNode }) {
  const factor = getFactor(id);

  return (
    <div className="my-4 rounded-xl border border-fd-border bg-fd-card px-4 py-3">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-base font-semibold text-fd-card-foreground">
          <span className="mr-1.5 text-fd-muted-foreground tabular-nums">{factor.order}</span>
          <T source={factor.name} />
        </span>
        <span className="text-xs text-fd-muted-foreground">{factor.en}</span>
      </div>
      <p className="mt-1 text-sm font-medium text-fd-foreground"><T source={factor.coreQuestion} /></p>
      <div className={`mt-1.5 text-sm leading-relaxed ${trimEdges}`}>{children}</div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 text-xs text-fd-muted-foreground"><T source="看什么" /></span>
        {factor.watch.map((item) => (
          <Chip key={item}><T source={item} /></Chip>
        ))}
      </div>
    </div>
  );
}

/** "它叫什么"里的术语卡。 */
export function Term({ name, en, children }: { name: string; en?: string; children: ReactNode }) {
  return (
    <div className="my-4 rounded-xl border border-fd-border bg-fd-card px-4 py-3">
      <div className="flex flex-wrap items-baseline gap-x-2">
        <span className="text-base font-semibold text-fd-card-foreground">{name}</span>
        {en ? <span className="text-xs text-fd-muted-foreground">{en}</span> : null}
      </div>
      <div className={`mt-1.5 text-sm leading-relaxed ${trimEdges}`}>{children}</div>
    </div>
  );
}

/** "真实世界"里的案例卡。 */
export function Case({
  title,
  when,
  where,
  children,
}: {
  title: string;
  when?: string;
  where?: string;
  children: ReactNode;
}) {
  return (
    <div className="my-4 rounded-xl border border-fd-border bg-fd-card px-4 py-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold text-fd-card-foreground">{title}</span>
        {when ? <Chip>{when}</Chip> : null}
        {where ? <Chip>{where}</Chip> : null}
      </div>
      <div className={`mt-2 text-sm leading-relaxed ${trimEdges}`}>{children}</div>
    </div>
  );
}

/** "改一个变量"：如果……那么……。 */
export function WhatIf({ change, children }: { change: string; children: ReactNode }) {
  return (
    <div className="my-3 grid overflow-hidden rounded-xl border border-fd-border sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="border-b border-fd-border bg-fd-muted/40 px-4 py-3 sm:border-r sm:border-b-0">
        <span className="block text-xs text-fd-muted-foreground"><T source="如果" /></span>
        <span className="mt-0.5 block text-sm font-medium text-fd-foreground">{change}</span>
      </div>
      <div className={`px-4 py-3 text-sm leading-relaxed ${trimEdges}`}>{children}</div>
    </div>
  );
}

/** 十二问框架里的一问，加上这一章的具体用法。 */
export function Ask({ n, children }: { n: number; children: ReactNode }) {
  const question = analysisQuestions[n - 1];
  if (!question) throw new Error(`十二问里没有第 ${n} 问`);

  return (
    <div className="my-3 flex gap-3 rounded-xl border border-fd-border bg-fd-card px-4 py-3">
      <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-fd-primary text-xs font-semibold text-fd-primary-foreground">
        {n}
      </span>
      <div className="min-w-0">
        <span className="block font-medium text-fd-card-foreground"><T source={question} /></span>
        <div className={`mt-1 text-sm leading-relaxed text-fd-muted-foreground ${trimEdges}`}>{children}</div>
      </div>
    </div>
  );
}

/** 图解包装：统一边框、留白与图注。SVG 直接写在 MDX 里，用 fd- 变量跟随主题。 */
export function Figure({ caption, children }: { caption?: ReactNode; children: ReactNode }) {
  return (
    <figure className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="[&_svg]:mx-auto [&_svg]:w-full [&_svg]:max-w-full">{children}</div>
      {caption ? (
        <figcaption className="mt-3 text-center text-xs leading-relaxed text-fd-muted-foreground">{caption}</figcaption>
      ) : null}
    </figure>
  );
}

/** 横向演化链：贝壳 → 金银 → 纸币……窄屏自动换行。 */
export function Chain({ items, caption }: { items: string[]; caption?: ReactNode }) {
  return (
    <figure className="not-prose my-6">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-2">
        {items.map((item, i) => (
          <li key={item} className="flex items-center gap-1.5">
            <span className="rounded-lg border border-fd-border bg-fd-card px-3 py-1.5 text-sm text-fd-card-foreground">
              {item}
            </span>
            {i < items.length - 1 ? (
              <span aria-hidden className="text-fd-muted-foreground">
                →
              </span>
            ) : null}
          </li>
        ))}
      </ol>
      {caption ? <figcaption className="mt-3 text-xs leading-relaxed text-fd-muted-foreground">{caption}</figcaption> : null}
    </figure>
  );
}

function textWidth(text: string, size: number) {
  let w = 0;
  for (const ch of text) w += ch.charCodeAt(0) > 0xff ? size : size * 0.6;
  return w;
}

function hash(text: string) {
  let h = 0;
  for (const ch of text) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return Math.abs(h).toString(36);
}

/** 反馈循环图：节点排成一圈，箭头首尾相接。用于泡沫、网络效应、支出-收入循环等。 */
export function Loop({ nodes, center, caption }: { nodes: string[]; center?: string; caption?: ReactNode }) {
  const W = 440;
  const H = 300;
  const cx = W / 2;
  const cy = H / 2;
  const rx = 160;
  const ry = 105;
  const bh = 30;
  const fontSize = 12;
  const markerId = `loop-${hash(nodes.join('|'))}`;

  const boxes = nodes.map((label, i) => {
    const angle = -Math.PI / 2 + (i * 2 * Math.PI) / nodes.length;
    return {
      label,
      x: cx + rx * Math.cos(angle),
      y: cy + ry * Math.sin(angle),
      w: Math.max(64, textWidth(label, fontSize) + 24),
    };
  });

  const edge = (from: (typeof boxes)[number], to: (typeof boxes)[number]) => {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const len = Math.hypot(dx, dy);
    const ux = dx / len;
    const uy = dy / len;
    const clip = (b: (typeof boxes)[number]) =>
      Math.min(Math.abs(ux) > 1e-6 ? (b.w / 2 + 6) / Math.abs(ux) : Infinity, Math.abs(uy) > 1e-6 ? (bh / 2 + 6) / Math.abs(uy) : Infinity);
    const sx = from.x + ux * clip(from);
    const sy = from.y + uy * clip(from);
    const ex = to.x - ux * clip(to);
    const ey = to.y - uy * clip(to);
    const mx = (sx + ex) / 2;
    const my = (sy + ey) / 2;
    const ox = mx - cx;
    const oy = my - cy;
    const olen = Math.hypot(ox, oy) || 1;
    const bend = 16;
    return `M${sx.toFixed(1)},${sy.toFixed(1)} Q${(mx + (ox / olen) * bend).toFixed(1)},${(my + (oy / olen) * bend).toFixed(1)} ${ex.toFixed(1)},${ey.toFixed(1)}`;
  };

  return (
    <Figure caption={caption}>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" className="max-w-[440px]">
        <title><T source="反馈循环" />: {nodes.join(' → ')}</title>
        <defs>
          <marker id={markerId} markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
            <path d="M0,0 L8,4 L0,8 z" className="fill-fd-primary" />
          </marker>
        </defs>
        {boxes.map((b, i) => (
          <path
            key={`e${i}`}
            d={edge(b, boxes[(i + 1) % boxes.length])}
            fill="none"
            strokeWidth="1.5"
            className="stroke-fd-primary/70"
            markerEnd={`url(#${markerId})`}
          />
        ))}
        {boxes.map((b) => (
          <g key={b.label}>
            <rect
              x={b.x - b.w / 2}
              y={b.y - bh / 2}
              width={b.w}
              height={bh}
              rx="8"
              className="fill-fd-background stroke-fd-border"
            />
            <text x={b.x} y={b.y + 4} textAnchor="middle" className="fill-fd-foreground" fontSize={fontSize}>
              {b.label}
            </text>
          </g>
        ))}
        {center ? (
          <text x={cx} y={cy + 5} textAnchor="middle" className="fill-fd-muted-foreground" fontSize="13" fontWeight="600">
            {center}
          </text>
        ) : null}
      </svg>
    </Figure>
  );
}

type Row = [label: string, amount: number];

function SheetColumn({ title, groups }: { title: string; groups: { name?: string; rows: Row[] }[] }) {
  const total = groups.flatMap((g) => g.rows).reduce((s, [, v]) => s + v, 0);
  return (
    <div className="flex flex-col">
      <div className="border-b border-fd-border bg-fd-muted/40 px-4 py-2 text-xs font-semibold text-fd-muted-foreground">
        <T source={title} />
      </div>
      <div className="flex-1 px-4 py-2">
        {groups.map((g, gi) => (
          <div key={gi} className={gi > 0 ? 'mt-2 border-t border-dashed border-fd-border pt-2' : ''}>
            {g.name ? <div className="mb-1 text-xs text-fd-muted-foreground"><T source={g.name} /></div> : null}
            {g.rows.map(([label, value]) => (
              <div key={label} className="flex justify-between gap-3 py-0.5 text-sm">
                <span>{label}</span>
                <span className="tabular-nums">{value}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="flex justify-between border-t border-fd-border px-4 py-2 text-sm font-semibold">
        <span><T source="合计" /></span>
        <span className="tabular-nums">{total}</span>
      </div>
    </div>
  );
}

/** 资产负债表（T 字账）。左边资产，右边负债 + 权益，两边合计必须相等。 */
export function BalanceSheet({
  title,
  assets,
  liabilities,
  equity,
  caption,
}: {
  title?: string;
  assets: Row[];
  liabilities: Row[];
  equity: Row[];
  caption?: ReactNode;
}) {
  return (
    <figure className="not-prose my-6">
      {title ? <div className="mb-2 text-sm font-semibold">{title}</div> : null}
      <div className="grid overflow-hidden rounded-xl border border-fd-border bg-fd-card sm:grid-cols-2 sm:divide-x sm:divide-fd-border">
        <SheetColumn title="资产：我拥有什么、别人欠我什么" groups={[{ rows: assets }]} />
        <SheetColumn
          title="负债 + 权益：这些资产的钱从哪来"
          groups={[
            { name: '负债（欠别人的）', rows: liabilities },
            { name: '权益（属于自己的）', rows: equity },
          ]}
        />
      </div>
      {caption ? <figcaption className="mt-2 text-xs leading-relaxed text-fd-muted-foreground">{caption}</figcaption> : null}
    </figure>
  );
}

/** World OS 七层模型。highlight 为空时全部高亮。 */
export function WorldOSStack({ highlight }: { highlight?: WorldLayerId[] }) {
  const on = (id: WorldLayerId) => !highlight || highlight.includes(id);
  return (
    <div className="not-prose my-6 flex flex-col-reverse gap-1.5">
      {worldLayers.map((layer) => (
        <div
          key={layer.id}
          className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 rounded-lg border px-4 py-2.5 transition-opacity ${
            on(layer.id) ? 'border-fd-primary/30 bg-fd-primary/[0.06]' : 'border-fd-border bg-fd-card opacity-45'
          }`}
        >
          <span className="w-24 shrink-0 text-sm font-semibold">
            <span className="mr-1 text-fd-muted-foreground tabular-nums">{layer.order}</span>
            <T source={layer.name} />
          </span>
          <span className="flex flex-wrap gap-1.5">
            {layer.items.map((item) => (
              <Chip key={item}><T source={item} /></Chip>
            ))}
          </span>
        </div>
      ))}
    </div>
  );
}

/** 阶段导读页的章节列表，面向老师和家长，所以这里列出核心概念。 */
export function StageChapters({ stage }: { stage: StageId }) {
  return (
    <div className="not-prose my-6 flex flex-col gap-3">
      {chaptersOfStage(stage).map((chapter) => (
        <Link
          key={chapter.id}
          href={chapterPath(chapter.id)}
          className="group rounded-xl border border-fd-border bg-fd-card px-4 py-3 transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40"
        >
          <div className="flex items-baseline gap-2">
            <span className="shrink-0 text-xs text-fd-muted-foreground tabular-nums"><LocalizedChapterLabel id={chapter.id} /></span>
            <span className="font-semibold text-fd-card-foreground group-hover:text-fd-primary"><T source={chapter.title} /></span>
          </div>
          <p className="mt-1 text-sm text-fd-muted-foreground"><T source={chapter.coreQuestion} /></p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {chapter.concepts.map((c) => (
              <Chip key={c}><T source={c} /></Chip>
            ))}
          </div>
        </Link>
      ))}
    </div>
  );
}

/** 六个阶段总览。 */
export function StageList() {
  return (
    <div className="not-prose my-6 grid gap-3 sm:grid-cols-2">
      {stages.map((stage) => {
        const list = chaptersOfStage(stage.id);
        return (
          <Link
            key={stage.id}
            href={stagePath(stage.id)}
            className="group rounded-xl border border-fd-border bg-fd-card px-4 py-3 transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40"
          >
            <div className="text-xs text-fd-muted-foreground">
              <LocalizedStageLabel id={stage.id} /> · <LocalizedChapterLabel id={list[0].id} />–<LocalizedChapterLabel id={list[list.length - 1].id} /> · <T source={stage.setting} />
            </div>
            <div className="mt-1 font-semibold text-fd-card-foreground group-hover:text-fd-primary"><T source={stage.title} /></div>
            <p className="mt-1 text-sm text-fd-muted-foreground"><T source={stage.goal} /></p>
          </Link>
        );
      })}
    </div>
  );
}

/** 全部 36 章的一览表。 */
export function ChapterIndex() {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-fd-border">
      <table className="w-full text-sm">
        <thead className="bg-fd-muted/40 text-left text-xs text-fd-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium"><T source="章" /></th>
            <th className="px-3 py-2 font-medium"><T source="标题" /></th>
            <th className="px-3 py-2 font-medium"><T source="核心问题" /></th>
          </tr>
        </thead>
        <tbody>
          {chapters.map((c) => (
            <tr key={c.id} className="border-t border-fd-border">
              <td className="px-3 py-2 tabular-nums text-fd-muted-foreground">{c.id}</td>
              <td className="px-3 py-2">
                <Link href={chapterPath(c.id)} className="font-medium hover:text-fd-primary">
                  <T source={c.title} />
                </Link>
              </td>
              <td className="px-3 py-2 text-fd-muted-foreground"><T source={c.coreQuestion} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** V2 3D 版每章的场景设想，直接读课程数据里的 scene 字段；做好了 3D 场景的章节附上入口。 */
export function SceneTable({ stage }: { stage: StageId }) {
  return (
    <div className="not-prose my-4 overflow-x-auto rounded-xl border border-fd-border">
      <table className="w-full text-sm">
        <tbody>
          {chaptersOfStage(stage).map((c) => (
            <tr key={c.id} className="border-t border-fd-border first:border-t-0">
              <td className="w-40 px-3 py-2 align-top">
                <Link href={chapterPath(c.id)} className="font-medium hover:text-fd-primary">
                  {c.id}. <T source={c.title} />
                </Link>
              </td>
              <td className="px-3 py-2 text-fd-muted-foreground"><T source={c.scene} /></td>
              <td className="w-20 px-3 py-2 text-right align-top">
                {hasScene(c.id) ? (
                  <Link href={worldChapterPath(c.id)} className="whitespace-nowrap text-xs font-medium text-fd-primary hover:underline">
                    <T source="进入 3D" />
                  </Link>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** 十位岛民。 */
export function CastList() {
  return (
    <div className="not-prose my-6 grid gap-2 sm:grid-cols-2">
      {cast.map((c) => (
        <div key={c.id} className="flex items-baseline gap-3 rounded-lg border border-fd-border bg-fd-card px-4 py-2.5">
          <span className="w-14 shrink-0 font-semibold"><T source={c.name} /></span>
          <span className="text-sm text-fd-muted-foreground">
            <LocalizedCastDescription skill={c.skill} role={c.role} />
          </span>
        </div>
      ))}
    </div>
  );
}

/** 学习路径的入口卡片。 */
export function PathCards() {
  return (
    <div className="not-prose my-6 grid gap-3 sm:grid-cols-2">
      {learningPaths.map((path) => (
        <Link
          key={path.id}
          href={learningPathPath(path.id)}
          className="group flex flex-col rounded-xl border border-fd-border bg-fd-card p-4 transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40"
        >
          <span className="font-semibold group-hover:text-fd-primary"><T source={path.title} /></span>
          <span className="mt-0.5 text-xs text-fd-muted-foreground"><T source={path.audience} /></span>
          <span className="mt-2 flex-1 text-sm text-fd-muted-foreground"><T source={path.goal} /></span>
          <span className="mt-3 flex flex-wrap gap-1.5">
            <Chip><LocalizedChapterCount count={path.chapters.length} /></Chip>
            {path.dynamics?.length ? <Chip><T source="增补册" />{' '}<LocalizedChapterCount count={path.dynamics.length} /></Chip> : null}
            <Chip tone="primary"><T source={getReadingMode(path.mode).name} /></Chip>
          </span>
        </Link>
      ))}
    </div>
  );
}

/** 三种阅读模式说明，和三层教学对照。 */
export function ReadingModeList() {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-fd-border">
      <table className="w-full text-sm">
        <thead className="bg-fd-muted/40 text-left text-xs text-fd-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium"><T source="模式" /></th>
            <th className="px-3 py-2 font-medium"><T source="对应" /></th>
            <th className="px-3 py-2 font-medium"><T source="显示什么" /></th>
          </tr>
        </thead>
        <tbody>
          {readingModes.map((m) => {
            const layer = teachingLayers.find((l) => l.id === m.layer);
            return (
              <tr key={m.id} className="border-t border-fd-border">
                <td className="px-3 py-2 font-medium whitespace-nowrap"><T source={m.name} /></td>
                <td className="px-3 py-2 whitespace-nowrap text-fd-muted-foreground">
                  {layer?.name ? <T source={layer.name} /> : null} · {layer?.age ? <T source={layer.age} /> : null}
                </td>
                <td className="px-3 py-2 text-fd-muted-foreground"><T source={m.description} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/**
 * 每周世界状态表。不传 rows 时是空模板，传了就是填好的示例。
 * 六个变量的顺序和名称来自课程数据。
 */
export function StateSnapshot({
  rows,
}: {
  rows?: Partial<Record<FactorId, { level: string; momentum: string; note?: string }>>;
}) {
  return (
    <div className="not-prose my-6 overflow-x-auto rounded-xl border border-fd-border">
      <table className="w-full text-sm">
        <thead className="bg-fd-muted/40 text-left text-xs text-fd-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium"><T source="变量" /></th>
            <th className="px-3 py-2 font-medium"><T source="当前水平" /></th>
            <th className="px-3 py-2 font-medium"><T source="变化方向" /></th>
            <th className="px-3 py-2 font-medium"><T source="关键事件" /></th>
          </tr>
        </thead>
        <tbody>
          {factors.map((factor) => {
            const row = rows?.[factor.id];
            const cell = (value?: string) =>
              value ? <span><T source={value} /></span> : <span className="text-fd-muted-foreground/50">—</span>;
            return (
              <tr key={factor.id} className="border-t border-fd-border">
                <td className="px-3 py-2 font-medium whitespace-nowrap"><T source={factor.name} /></td>
                <td className="px-3 py-2">{cell(row?.level)}</td>
                <td className="px-3 py-2">{cell(row?.momentum)}</td>
                <td className="px-3 py-2 text-fd-muted-foreground">{cell(row?.note)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** 四种格局，数据来自课程数据包。 */
export function RegimeTable() {
  return (
    <div className="not-prose my-6 flex flex-col gap-3">
      {regimes.map((regime) => (
        <div key={regime.id} className="rounded-xl border border-fd-border bg-fd-card px-4 py-3">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="font-semibold text-fd-card-foreground">
              <span className="mr-1.5 text-fd-muted-foreground uppercase">{regime.id}</span>
              <T source={regime.name} />
            </span>
            <span className="text-xs text-fd-muted-foreground"><T source={regime.era} /></span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {regime.features.map((feature) => (
              <Chip key={feature}><T source={feature} /></Chip>
            ))}
          </div>
          <p className="mt-2 text-sm text-fd-muted-foreground"><T source={regime.feel} /></p>
        </div>
      ))}
    </div>
  );
}

/** 毕业项目的六个权衡目标，也是 V3 文明模拟器的评分维度。 */
export function Tradeoffs() {
  return (
    <div className="not-prose my-6 grid grid-cols-3 gap-2 sm:grid-cols-6">
      {tradeoffs.map((t) => (
        <div
          key={t}
          className="rounded-lg border border-fd-primary/30 bg-fd-primary/[0.06] px-3 py-2.5 text-center text-sm font-semibold"
        >
          <T source={t} />
        </div>
      ))}
    </div>
  );
}

/** 九个底层问题 / 十二问框架。 */
export function QuestionList({ set }: { set: 'core' | 'analysis' }) {
  const list = set === 'core' ? coreQuestions : analysisQuestions;
  return (
    <ol className="not-prose my-6 grid gap-2 sm:grid-cols-2">
      {list.map((q, i) => (
        <li key={q} className="flex items-center gap-3 rounded-lg border border-fd-border bg-fd-card px-4 py-2.5 text-sm">
          <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-fd-primary/10 text-xs font-semibold text-fd-primary">
            {i + 1}
          </span>
          <T source={q} />
        </li>
      ))}
    </ol>
  );
}
