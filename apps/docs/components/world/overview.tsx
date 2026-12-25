'use client';

import Link from 'next/link';
import { useState } from 'react';

export interface DirectoryChapterItem {
  id: number;
  title: string;
  href: string;
  inWorld: boolean;
}

export interface DirectoryStageItem {
  id: number;
  heading: string;
  chapters: DirectoryChapterItem[];
}

export interface DirectoryProps {
  stages: DirectoryStageItem[];
  labels: {
    chooseChapter: string;
    closeChapters: string;
    directory: string;
    enterIsland: string;
    availability: string;
    docsBadge: string;
  };
}

/**
 * 岛屿总览上的章节目录：数据与本地化文案由服务端预计算后传入，
 * 避免把全部多语言课程字典和 36 章场景键表打进 /world 首屏 JS。
 */
export function ChapterDirectory({ stages, labels }: DirectoryProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="pointer-events-auto flex max-h-full flex-col">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="self-start rounded-full border border-fd-border bg-fd-background/90 px-3.5 py-1.5 text-sm shadow-sm backdrop-blur md:hidden"
      >
        {open ? labels.closeChapters : labels.chooseChapter}
      </button>
      <nav
        aria-label={labels.directory}
        className={`${open ? 'mt-2 flex' : 'hidden'} min-h-0 w-[min(22rem,calc(100vw-1.5rem))] flex-col overflow-y-auto rounded-2xl border border-fd-border bg-fd-background/95 p-3 shadow-lg backdrop-blur md:flex`}
      >
        <p className="px-1 text-sm font-semibold">{labels.enterIsland}</p>
        <p className="mb-2 px-1 text-xs text-fd-muted-foreground">{labels.availability}</p>
        {stages.map((stage) => (
          <section key={stage.id} className="mb-2">
            <h2 className="px-1 py-1 text-xs text-fd-muted-foreground">{stage.heading}</h2>
            <ul className="grid gap-0.5">
              {stage.chapters.map((c) => (
                <li key={c.id}>
                  <Link
                    href={c.href}
                    className={`flex items-center gap-2 rounded-lg px-2 py-1 text-sm hover:bg-fd-accent ${c.inWorld ? '' : 'text-fd-muted-foreground'}`}
                  >
                    <span className="w-5 shrink-0 text-right text-xs tabular-nums">{c.id}</span>
                    <span className="flex-1 truncate">{c.title}</span>
                    <span className={`shrink-0 rounded-full px-1.5 text-[10px] ${c.inWorld ? 'bg-fd-primary/10 text-fd-primary' : 'border border-fd-border'}`}>
                      {c.inWorld ? '3D' : labels.docsBadge}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
    </div>
  );
}
