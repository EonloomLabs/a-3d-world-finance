'use client';

import Link from 'next/link';
import { useState, type ReactNode } from 'react';
import { Tabs } from 'fumadocs-ui/components/tabs';
import {
  getChapter,
  getLearningPath,
  getReadingMode,
  learningPathPath,
  localizeCurriculum,
  pathStops,
  readingModes,
  stageLabel,
  teachingLayers,
  type DynamicsChapterId,
  type LearningPathId,
} from '@world-os/curriculum';
import { setLearningPath, setReadingMode, useLearningPath, useReadingMode } from '@/lib/reader-store';
import { useLocale } from '@/lib/use-locale';
import { localizePath } from '@/lib/locales';
import { formatMessage, getMessages } from '@/lib/messages';

/*
 * 阅读模式和学习路径：同一份正文，按读者选择的深度和路线来呈现。
 * 偏好只存在本机浏览器里。
 */

/** 页面顶部的阅读模式切换。 */
export function ReadingModeSwitch() {
  const mode = useReadingMode();
  const locale = useLocale();
  const m = getMessages(locale);
  return (
    <div
      role="radiogroup"
      aria-label={m.reader.mode}
      className="inline-flex items-center gap-0.5 rounded-lg border border-fd-border bg-fd-card p-0.5 text-xs"
    >
      <span className="px-1.5 text-fd-muted-foreground">{m.reader.mode}</span>
      {readingModes.map((m) => (
        <button
          key={m.id}
          type="button"
          role="radio"
          aria-checked={mode === m.id}
          title={`${localizeCurriculum(locale, m.name)}：${localizeCurriculum(locale, m.description)}`}
          onClick={() => setReadingMode(m.id)}
          className={
            mode === m.id
              ? 'rounded-md bg-fd-primary px-2.5 py-1 font-medium text-fd-primary-foreground'
              : 'rounded-md px-2.5 py-1 text-fd-muted-foreground transition-colors hover:bg-fd-accent hover:text-fd-accent-foreground'
          }
        >
          {localizeCurriculum(locale, m.short)}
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
  const m = getMessages(useLocale());
  const collapsedIn = readingModes
    .filter((m) => m.collapsed.includes(step))
    .map((m) => m.id)
    .join(' ');
  if (!collapsedIn) return <>{children}</>;

  return (
    <div data-collapsed-in={collapsedIn} data-expanded={expanded ? '' : undefined}>
      <div className="step-note not-prose my-4 items-center justify-between gap-3 rounded-xl border border-dashed border-fd-border px-4 py-3 text-sm text-fd-muted-foreground">
        <span>{m.reader.hidden}</span>
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="shrink-0 rounded-md border border-fd-border bg-fd-background px-2.5 py-1 text-xs font-medium text-fd-foreground transition-colors hover:bg-fd-accent"
        >
          {m.reader.expand}
        </button>
      </div>
      <div className="step-body">{children}</div>
    </div>
  );
}

/** 同一章内容的三种讲法。默认打开哪一栏，跟着阅读模式走。子元素按顺序放三个 <Tab>。 */
export function AgeLayers({ children }: { children: ReactNode }) {
  const mode = useReadingMode();
  const locale = useLocale();
  const layer = getReadingMode(mode).layer;
  return (
    <Tabs
      key={mode}
      items={teachingLayers.map((l) => `${localizeCurriculum(locale, l.name)} · ${localizeCurriculum(locale, l.age)}`)}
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
  const locale = useLocale();
  const position = usePathPosition(chapterId);
  if (!position) return null;
  const { path, stops, index } = position;
  return (
    <Link
      href={localizePath(learningPathPath(path.id), locale)}
      className="inline-flex items-center rounded-full bg-fd-primary/10 px-2.5 py-1 text-xs font-medium text-fd-primary hover:bg-fd-primary/15"
    >
      {localizeCurriculum(locale, path.title)} · {index + 1} / {stops.length}
    </Link>
  );
}

/** 章节页底部：在当前学习路径里的上一站、下一站。 */
export function PathNav({ chapterId }: { chapterId: number | DynamicsChapterId }) {
  const locale = useLocale();
  const m = getMessages(locale);
  const position = usePathPosition(chapterId);
  if (!position) return null;
  const { path, stops, index } = position;
  const prev = stops[index - 1];
  const next = stops[index + 1];
  const card =
    'flex flex-col rounded-lg border border-fd-border bg-fd-card px-4 py-3 text-sm transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40';

  return (
    <nav aria-label={`${localizeCurriculum(locale, path.title)} · ${m.reader.directory}`} className="not-prose mt-10 rounded-xl border border-fd-primary/30 bg-fd-primary/[0.04] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-fd-muted-foreground">
        <span>
          {m.reader.reading}
          <Link href={localizePath(learningPathPath(path.id), locale)} className="mx-1 font-medium text-fd-primary hover:underline">
            {localizeCurriculum(locale, path.title)}
          </Link>
          · {formatMessage(m.reader.station, { n: index + 1, total: stops.length })}
        </span>
        <button type="button" onClick={() => setLearningPath(null)} className="hover:text-fd-foreground">
          {m.reader.exit}
        </button>
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {prev ? (
          <Link href={localizePath(prev.href, locale)} className={card}>
            <span className="text-xs text-fd-muted-foreground">← {m.reader.previous} · {prev.kind === 'chapter' && locale !== 'zh' ? `${m.common.chapter} ${prev.id}` : prev.label}</span>
            <span className="mt-0.5 font-medium">{localizeCurriculum(locale, prev.title)}</span>
          </Link>
        ) : (
          <span className="hidden sm:block" />
        )}
        {next ? (
          <Link href={localizePath(next.href, locale)} className={`${card} sm:items-end sm:text-right`}>
            <span className="text-xs text-fd-muted-foreground">{m.reader.next} · {next.kind === 'chapter' && locale !== 'zh' ? `${m.common.chapter} ${next.id}` : next.label} →</span>
            <span className="mt-0.5 font-medium">{localizeCurriculum(locale, next.title)}</span>
          </Link>
        ) : (
          <Link href={localizePath(path.next.href, locale)} className={`${card} sm:items-end sm:text-right`}>
            <span className="text-xs text-fd-muted-foreground">{m.reader.complete} →</span>
            <span className="mt-0.5 font-medium">{localizeCurriculum(locale, path.next.label)}</span>
          </Link>
        )}
      </div>
    </nav>
  );
}

/** 学习路径页的主体：这条路径是给谁的、推荐的模式、开始按钮和章节清单。 */
export function PathOverview({ id }: { id: LearningPathId }) {
  const locale = useLocale();
  const m = getMessages(locale);
  const path = getLearningPath(id);
  const mode = getReadingMode(path.mode);
  const current = useLearningPath();
  const stops = pathStops(id);
  const first = stops[0];

  return (
    <div className="not-prose my-6">
      <dl className="grid gap-3 rounded-xl border border-fd-border bg-fd-card p-4 text-sm sm:grid-cols-2">
        <div>
          <dt className="text-xs text-fd-muted-foreground">{m.reader.audience}</dt>
          <dd className="mt-1">{localizeCurriculum(locale, path.audience)}</dd>
        </div>
        <div>
          <dt className="text-xs text-fd-muted-foreground">{m.reader.pace}</dt>
          <dd className="mt-1">{localizeCurriculum(locale, path.pace)}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs text-fd-muted-foreground">{m.reader.goal}</dt>
          <dd className="mt-1">{localizeCurriculum(locale, path.goal)}</dd>
        </div>
        <div className="sm:col-span-2">
          <dt className="text-xs text-fd-muted-foreground">{m.reader.recommendedMode} · {localizeCurriculum(locale, mode.name)}</dt>
          <dd className="mt-1 text-fd-muted-foreground">{localizeCurriculum(locale, mode.description)}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Link
          href={localizePath(first.href, locale)}
          onClick={() => {
            setLearningPath(path.id);
            setReadingMode(path.mode);
          }}
          className="rounded-full bg-fd-primary px-5 py-2 text-sm font-medium text-fd-primary-foreground"
        >
          {current === path.id ? m.reader.restart : formatMessage(m.reader.startWithMode, { mode: localizeCurriculum(locale, mode.name) })}
        </Link>
        <span className="text-xs text-fd-muted-foreground">
          {current === path.id
            ? m.reader.alreadyReading
            : formatMessage(m.reader.switchesMode, { mode: localizeCurriculum(locale, mode.name) })}
        </span>
      </div>

      <ol className="mt-6 flex flex-col gap-2">
        {stops.map((stop, i) => {
          const previous = stops[i - 1];
          const group =
            stop.kind === 'dynamics'
              ? previous?.kind === 'dynamics'
                ? null
                : m.reader.supplement
              : i === 0 || getChapter(previous.id as number).stage !== getChapter(stop.id as number).stage
                ? locale === 'zh' ? stageLabel(getChapter(stop.id as number).stage) : `${m.common.stage} ${getChapter(stop.id as number).stage}`
                : null;
          return (
            <li key={stop.href}>
              {group ? <div className="mt-3 mb-2 text-xs font-medium text-fd-muted-foreground">{group}</div> : null}
              <Link
                href={localizePath(stop.href, locale)}
                onClick={() => setLearningPath(path.id)}
                className="group flex gap-3 rounded-xl border border-fd-border bg-fd-card px-4 py-3 transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/40"
              >
                <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-fd-primary/10 text-xs font-semibold text-fd-primary tabular-nums">
                  {i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block font-medium group-hover:text-fd-primary">
                    {stop.kind === 'chapter' && locale !== 'zh' ? `${m.common.chapter} ${stop.id}` : stop.label} · {localizeCurriculum(locale, stop.title)}
                  </span>
                  <span className="mt-0.5 block text-sm text-fd-muted-foreground">{localizeCurriculum(locale, stop.question)}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
