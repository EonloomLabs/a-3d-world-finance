'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Tabs } from 'fumadocs-ui/components/tabs';
import {
  getChapter,
  getLearningPath,
  getReadingMode,
  learningPathPath,
  pathStops,
  readingModes,
  stageLabel,
  teachingLayers,
  type DynamicsChapterId,
  type LearningPathId,
} from '@world-os/curriculum';
import { setLearningPath, setReadingMode, useLearningPath, useReadingMode } from '@/lib/reader-store';

/*
 * 阅读模式和学习路径：同一份正文，按读者选择的深度和路线来呈现。
 * 偏好只存在本机浏览器里。
 */

/** 页面顶部的阅读模式切换。 */
export function ReadingModeSwitch() {
  const mode = useReadingMode();
  return (
    <div
      role="radiogroup"
      aria-label="阅读模式"
      className="inline-flex items-center gap-0.5 rounded-lg border border-fd-border bg-fd-card p-0.5 text-xs"
    >
      <span className="px-1.5 text-fd-muted-foreground">阅读模式</span>
      {readingModes.map((m) => (
        <button
          key={m.id}
          type="button"
          role="radio"
          aria-checked={mode === m.id}
          title={`${m.name}：${m.description}`}
          onClick={() => setReadingMode(m.id)}
          className={
            mode === m.id
              ? 'rounded-md bg-fd-primary px-2.5 py-1 font-medium text-fd-primary-foreground'
              : 'rounded-md px-2.5 py-1 text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground'
          }
        >
          {m.short}
        </button>
      ))}
    </div>
  );
}

/**
 * 章节里的一个固定小节，由 lib/rehype-step-sections 自动包上。
 * 当前模式需要收起它时，只留标题和一条提示，读者可以就地展开。
 * 收起由 <html data-reading-mode> 上的 CSS 决定，首帧就正确，不依赖水合。
 */
export function StepSection({ step, children }: { step: string; children: ReactNode }) {
  const [expanded, setExpanded] = useState(false);
  const collapsedIn = readingModes
    .filter((m) => m.collapsed.includes(step))
    .map((m) => m.id)
    .join(' ');
  if (!collapsedIn) return <>{children}</>;

  return (
    <div data-collapsed-in={collapsedIn} data-expanded={expanded ? '' : undefined}>
      <div className="step-note not-prose my-4 items-center justify-between gap-3 rounded-xl border border-dashed border-fd-border px-4 py-3 text-sm text-fd-muted-foreground">
        <span>当前的阅读模式收起了这一节。</span>
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="shrink-0 rounded-md border border-fd-border bg-fd-background px-2.5 py-1 text-xs font-medium text-fd-foreground transition-colors hover:bg-fd-accent"
        >
          展开
        </button>
      </div>
      <div className="step-body">{children}</div>
    </div>
  );
}

/** 同一章内容的三种讲法。默认打开哪一栏，跟着阅读模式走。子元素按顺序放三个 <Tab>。 */
export function AgeLayers({ children }: { children: ReactNode }) {
  const mode = useReadingMode();
  const layer = getReadingMode(mode).layer;
  return (
    <Tabs
      key={mode}
      items={teachingLayers.map((l) => `${l.name} · ${l.age}`)}
      defaultIndex={teachingLayers.findIndex((l) => l.id === layer)}
    >
      {children}
    </Tabs>
  );
}

function usePathPosition(stopId: number | DynamicsChapterId) {
  const pathId = useLearningPath();
  if (!pathId) return null;
  const path = getLearningPath(pathId);
  const stops = pathStops(pathId);
  const index = stops.findIndex((stop) => stop.id === stopId);
  return index === -1 ? null : { path, stops, index };
}

/** 章节页顶部的小标记：正在读哪条路径、第几站。 */
export function PathBadge({ chapterId }: { chapterId: number | DynamicsChapterId }) {
  const position = usePathPosition(chapterId);
  if (!position) return null;
  const { path, stops, index } = position;
  return (
    <Link
      href={learningPathPath(path.id)}
      className="inline-flex items-center rounded-full bg-fd-primary/10 px-2.5 py-1 text-xs font-medium text-fd-primary hover:bg-fd-primary/15"
    >
      {path.title} · {index + 1} / {stops.length}
    </Link>
  );
}

/** 章节页底部：在当前学习路径里的上一站、下一站。 */
export function PathNav({ chapterId }: { chapterId: number | DynamicsChapterId }) {
  const position = usePathPosition(chapterId);
  if (!position) return null;
  const { path, stops, index } = position;
  const prev = stops[index - 1];
  const next = stops[index + 1];
  const card =
    'flex flex-col rounded-lg border border-fd-border bg-fd-card px-4 py-3 text-sm transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40';

  return (
    <nav aria-label={`${path.title}导航`} className="not-prose mt-10 rounded-xl border border-fd-primary/30 bg-fd-primary/[0.04] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-fd-muted-foreground">
        <span>
          你正在读
          <Link href={learningPathPath(path.id)} className="mx-1 font-medium text-fd-primary hover:underline">
            {path.title}
          </Link>
          · 第 {index + 1} / {stops.length} 站
        </span>
        <button type="button" onClick={() => setLearningPath(null)} className="hover:text-fd-foreground">
          退出路径
        </button>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {prev ? (
          <Link href={prev.href} className={card}>
            <span className="text-xs text-fd-muted-foreground">← 上一站 · {prev.label}</span>
            <span className="mt-0.5 font-medium">{prev.title}</span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next ? (
          <Link href={next.href} className={`${card} sm:items-end sm:text-right`}>
            <span className="text-xs text-fd-muted-foreground">下一站 · {next.label} →</span>
            <span className="mt-0.5 font-medium">{next.title}</span>
          </Link>
        ) : (
          <Link href={path.next.href} className={`${card} sm:items-end sm:text-right`}>
            <span className="text-xs text-fd-muted-foreground">这条路径读完了 →</span>
            <span className="mt-0.5 font-medium">{path.next.label}</span>
          </Link>
        )}
      </div>
    </nav>
  );
}

/** 学习路径页的主体：这条路径是给谁的、推荐的模式、开始按钮和章节清单。 */
export function PathOverview({ id }: { id: LearningPathId }) {
  const path = getLearningPath(id);
  const mode = getReadingMode(path.mode);
  const current = useLearningPath();
  const stops = pathStops(id);
  const first = stops[0];

  return (
    <div className="not-prose my-6">
      <dl className="grid gap-3 rounded-xl border border-fd-border bg-fd-card p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-fd-muted-foreground">适合谁</dt>
          <dd className="mt-1">{path.audience}</dd>
        </div>
        <div>
          <dt className="text-xs text-fd-muted-foreground">节奏</dt>
          <dd className="mt-1">{path.pace}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs text-fd-muted-foreground">目标</dt>
          <dd className="mt-1">{path.goal}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs text-fd-muted-foreground">推荐阅读模式 · {mode.name}</dt>
          <dd className="mt-1 text-fd-muted-foreground">{mode.description}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link
          href={first.href}
          onClick={() => {
            setLearningPath(path.id);
            setReadingMode(path.mode);
          }}
          className="rounded-full bg-fd-primary px-5 py-2 text-sm font-medium text-fd-primary-foreground"
        >
          {current === path.id ? '从头再读一遍' : `用${mode.name}开始`}
        </Link>
        <span className="text-xs text-fd-muted-foreground">
          {current === path.id
            ? '你正在读这条路径。每章底部会显示上一站和下一站。'
            : `会同时切换到${mode.name}，之后随时可以在页面顶部改。`}
        </span>
      </div>

      <ol className="mt-6 flex flex-col gap-2">
        {stops.map((stop, i) => {
          const previous = stops[i - 1];
          const group =
            stop.kind === 'dynamics'
              ? previous?.kind === 'dynamics'
                ? null
                : '增补册 · 世界现在怎么样'
              : i === 0 || getChapter(previous.id as number).stage !== getChapter(stop.id as number).stage
                ? stageLabel(getChapter(stop.id as number).stage)
                : null;
          return (
            <li key={stop.href}>
              {group ? <div className="mt-3 mb-2 text-xs font-medium text-fd-muted-foreground">{group}</div> : null}
              <Link
                href={stop.href}
                onClick={() => setLearningPath(path.id)}
                className="group flex gap-3 rounded-xl border border-fd-border bg-fd-card px-4 py-3 transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-fd-primary/10 text-xs font-semibold text-fd-primary tabular-nums">
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block font-medium group-hover:text-fd-primary">
                    {stop.label} · {stop.title}
                  </span>
                  <span className="mt-0.5 block text-sm text-fd-muted-foreground">{stop.question}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
