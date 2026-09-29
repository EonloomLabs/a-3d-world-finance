'use client';

import { readingModes, type ReadingModeId } from '@world-os/curriculum';
import { Fragment, type ReactNode } from 'react';
import type { Block, Inline, ScriptCase, ScriptTerm } from '../script.ts';
import { type SceneStepId } from './step-machine.ts';
import { useWorldUi } from './i18n.tsx';

/*
 * 3D 版的文字叠层用到的小组件。颜色全部用文档站的主题变量（fd-*），深浅色模式跟着站点走。
 */

export function Inlines({ content }: { content: Inline[] }) {
  return content.map((part, i) => {
    let node: ReactNode = part.text;
    if (part.strong) node = <strong className="font-semibold text-fd-foreground">{node}</strong>;
    if (part.href) {
      node = (
        <a href={part.href} className="underline decoration-fd-primary/40 underline-offset-2 hover:text-fd-primary">
          {node}
        </a>
      );
    }
    return <Fragment key={i}>{node}</Fragment>;
  });
}

function BlockView({ block }: { block: Block }) {
  switch (block.type) {
    case 'paragraph':
      return (
        <p>
          <Inlines content={block.content} />
        </p>
      );
    case 'list': {
      const List = block.ordered ? 'ol' : 'ul';
      return (
        <List className={`space-y-1 pl-5 ${block.ordered ? 'list-decimal' : 'list-disc'}`}>
          {block.items.map((item, i) => (
            <li key={i}>
              <Inlines content={item} />
            </li>
          ))}
        </List>
      );
    }
    case 'quote':
      return (
        <blockquote className="border-l-2 border-fd-primary pl-3 font-medium text-fd-foreground">
          <Inlines content={block.content} />
        </blockquote>
      );
    case 'table': {
      const [head, ...rows] = block.rows;
      return (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs text-fd-muted-foreground">
              <tr>
                {head.map((cell, i) => (
                  <th key={i} className="border-b border-fd-border py-1.5 pr-3 font-medium">
                    {cell}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, i) => (
                    <td key={i} className="border-b border-fd-border/60 py-1.5 pr-3">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    }
  }
}

/** 剧本里的一组段落。 */
export function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-2.5 leading-relaxed text-fd-foreground/90">
      {blocks.map((block, i) => (
        <BlockView key={i} block={block} />
      ))}
    </div>
  );
}

/** 术语卡：名字、英文、解释。 */
export function TermCard({ term }: { term: ScriptTerm }) {
  return (
    <div className="rounded-xl border border-fd-primary/30 bg-fd-primary/[0.06] p-3.5">
      <p className="mb-1.5 flex flex-wrap items-baseline gap-x-2">
        <span className="text-lg font-semibold text-fd-foreground">{term.name}</span>
        {term.en ? <span className="text-xs text-fd-muted-foreground">{term.en}</span> : null}
      </p>
      <Blocks blocks={term.body} />
    </div>
  );
}

/** 档案馆的一件展品：真实世界的案例。 */
export function CaseCard({ item }: { item: ScriptCase }) {
  const meta = [item.when, item.where].filter(Boolean).join(' · ');
  return (
    <div className="rounded-xl border border-fd-border bg-fd-card p-3.5">
      <p className="mb-1.5 flex flex-wrap items-baseline gap-x-2">
        <span className="font-semibold text-fd-card-foreground">{item.title}</span>
        {meta ? <span className="text-xs text-fd-muted-foreground">{meta}</span> : null}
      </p>
      <Blocks blocks={item.body} />
    </div>
  );
}

/** 阅读模式开关：和文档页上的是同一个设置。 */
export function ModeSwitch({ mode, onChange }: { mode: ReadingModeId; onChange: (mode: ReadingModeId) => void }) {
  const m = useWorldUi();
  return (
    <div role="group" aria-label={m.modeLabel} className="flex rounded-full border border-fd-border bg-fd-background/90 p-0.5 text-xs shadow-sm backdrop-blur">
      {readingModes.map((modeItem) => (
        <button
          key={modeItem.id}
          type="button"
          aria-pressed={modeItem.id === mode}
          title={m.modes[modeItem.id].description}
          onClick={() => onChange(modeItem.id)}
          className={`rounded-full px-2.5 py-1 transition-colors ${
            modeItem.id === mode ? 'bg-fd-primary text-fd-primary-foreground' : 'text-fd-muted-foreground hover:text-fd-foreground'
          }`}
        >
          {m.modes[modeItem.id].short}
        </button>
      ))}
    </div>
  );
}

/** 这一章要走的站。走过的实心，当前的放大，没到的空心；可以点回走过的站。 */
export function StepProgress({
  steps,
  index,
  onJump,
}: {
  steps: SceneStepId[];
  index: number;
  onJump: (id: SceneStepId) => void;
}) {
  const m = useWorldUi();
  return (
    <ol className="flex items-center gap-1 rounded-full border border-fd-border bg-fd-background/90 px-2 py-1 shadow-sm backdrop-blur">
      {steps.map((id, i) => {
        const title = m.steps[id];
        const done = i < index;
        const current = i === index;
        return (
          <li key={id}>
            <button
              type="button"
              disabled={i > index}
              onClick={() => onJump(id)}
              aria-current={current ? 'step' : undefined}
              title={title}
              className={`flex items-center gap-1 rounded-full px-1.5 py-0.5 text-xs transition-colors disabled:cursor-default ${
                current ? 'bg-fd-primary/10 font-medium text-fd-primary' : done ? 'text-fd-foreground hover:text-fd-primary' : 'text-fd-muted-foreground'
              }`}
            >
              <span className={`size-1.5 rounded-full ${current || done ? 'bg-fd-primary' : 'border border-fd-muted-foreground'}`} />
              <span className={current ? '' : 'hidden lg:inline'}>{title}</span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
