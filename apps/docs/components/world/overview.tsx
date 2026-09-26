'use client';

import { chapterPath, chaptersOfStage, stageLabel, stages, worldChapterPath } from '@world-os/curriculum';
import { hasScene } from '@world-os/world/catalog';
import Link from 'next/link';
import { useState } from 'react';

/**
 * 岛屿总览上的章节目录：按阶段列出 36 章。做好 3D 场景的章节直接走进岛上，
 * 其余的先链到文档页。手机上默认收起，点「选一章」展开。
 */
export function ChapterDirectory() {
  const [open, setOpen] = useState(false);
  const all = stages.flatMap((s) => chaptersOfStage(s.id));
  const ready = all.filter((c) => hasScene(c.id)).length;

  return (
    <div className="pointer-events-auto flex max-h-full flex-col">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="self-start rounded-full border border-fd-border bg-fd-background/90 px-3.5 py-1.5 text-sm shadow-sm backdrop-blur md:hidden"
      >
        {open ? '收起章节' : `选一章（${ready} 章已上岛）`}
      </button>
      <nav
        aria-label="章节目录"
        className={`${open ? 'mt-2 flex' : 'hidden'} min-h-0 w-[min(22rem,calc(100vw-1.5rem))] flex-col overflow-y-auto rounded-2xl border border-fd-border bg-fd-background/95 p-3 shadow-lg backdrop-blur md:flex`}
      >
        <p className="px-1 text-sm font-semibold">走进岛上</p>
        <p className="mb-2 px-1 text-xs text-fd-muted-foreground">
          {ready === all.length ? `${ready} 章都可以在 3D 岛上体验。` : `已有 ${ready} 章可以在 3D 岛上体验，其余章节先读文档版。`}
        </p>
        {stages.map((stage) => (
          <section key={stage.id} className="mb-2">
            <h2 className="px-1 py-1 text-xs text-fd-muted-foreground">
              {stageLabel(stage.id)} · {stage.title}
            </h2>
            <ul className="grid gap-0.5">
              {chaptersOfStage(stage.id).map((c) => {
                const inWorld = hasScene(c.id);
                return (
                  <li key={c.id}>
                    <Link
                      href={inWorld ? worldChapterPath(c.id) : chapterPath(c.id)}
                      className={`flex items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-fd-accent ${inWorld ? '' : 'text-fd-muted-foreground'}`}
                    >
                      <span className="w-5 shrink-0 text-right text-xs tabular-nums">{c.id}</span>
                      <span className="flex-1 truncate">{c.title}</span>
                      <span className={`shrink-0 rounded-full px-1.5 text-[10px] ${inWorld ? 'bg-fd-primary/10 text-fd-primary' : 'border border-fd-border'}`}>
                        {inWorld ? '3D' : '文档'}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </nav>
    </div>
  );
}
