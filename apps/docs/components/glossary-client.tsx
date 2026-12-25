'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { localizeCurriculum, worldLayers, type Locale, type StageId, type WorldLayerId } from '@world-os/curriculum';
import { localizePath } from '@/lib/locales';
import { useLocale } from '@/lib/use-locale';
import type { ArchiveCase, GlossaryTerm } from '@/lib/glossary-data';

type GroupFilter = 'all' | StageId | 'dynamics';

const copy: Record<
  Locale,
  {
    termsTab: string;
    casesTab: string;
    searchPlaceholder: string;
    allGroups: string;
    stage: (n: StageId) => string;
    dynamics: string;
    allLayers: string;
    countLabel: (shown: number, total: number) => string;
    empty: string;
  }
> = {
  zh: {
    termsTab: '概念辞典',
    casesTab: '真实世界案例库',
    searchPlaceholder: '搜索概念、英文原词、历史事件、国家或章节…',
    allGroups: '全部',
    stage: (n) => `第 ${n} 阶段`,
    dynamics: '增补册',
    allLayers: '全部七层',
    countLabel: (s, t) => `显示 ${s} / ${t} 条`,
    empty: '没有找到匹配的结果，试试换一个关键词或清空筛选。',
  },
  en: {
    termsTab: 'Concept Glossary',
    casesTab: 'Real-World Case Archive',
    searchPlaceholder: 'Filter by term, historical case, country, era, or chapter…',
    allGroups: 'All',
    stage: (n) => `Stage ${n}`,
    dynamics: 'Supplement',
    allLayers: 'All 7 layers',
    countLabel: (s, t) => `Showing ${s} of ${t}`,
    empty: 'No matching entries. Try another keyword or clear filters.',
  },
  ja: {
    termsTab: '概念辞典',
    casesTab: '現実世界の事例集',
    searchPlaceholder: '用語・英語表記・歴史事例・地域・章で絞り込み…',
    allGroups: 'すべて',
    stage: (n) => `第${n}段階`,
    dynamics: '補冊',
    allLayers: '7層すべて',
    countLabel: (s, t) => `${t}件中 ${s}件を表示`,
    empty: '一致する項目が見つかりません。別の言葉や条件を試してください。',
  },
};

export function GlossaryClient({ terms, cases }: { terms: GlossaryTerm[]; cases: ArchiveCase[] }) {
  const locale = useLocale();
  const t = copy[locale];
  const [tab, setTab] = useState<'terms' | 'cases'>('terms');
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<GroupFilter>('all');
  const [layer, setLayer] = useState<'all' | WorldLayerId>('all');

  const q = query.trim().toLowerCase();

  const filteredTerms = useMemo(
    () =>
      terms.filter((item) => {
        if (group !== 'all' && item.group !== group) return false;
        if (layer !== 'all' && !item.layers.includes(layer)) return false;
        if (!q) return true;
        return (
          item.name.toLowerCase().includes(q) ||
          (item.en?.toLowerCase().includes(q) ?? false) ||
          item.summary.toLowerCase().includes(q) ||
          item.chapterTitle.toLowerCase().includes(q) ||
          item.chapterLabel.toLowerCase().includes(q)
        );
      }),
    [terms, group, layer, q],
  );

  const filteredCases = useMemo(
    () =>
      cases.filter((item) => {
        if (group !== 'all' && item.group !== group) return false;
        if (!q) return true;
        return (
          item.title.toLowerCase().includes(q) ||
          (item.where?.toLowerCase().includes(q) ?? false) ||
          (item.when?.toLowerCase().includes(q) ?? false) ||
          item.summary.toLowerCase().includes(q) ||
          item.chapterTitle.toLowerCase().includes(q)
        );
      }),
    [cases, group, q],
  );

  const groupOptions: { id: GroupFilter; label: string }[] = [
    { id: 'all', label: t.allGroups },
    { id: 1, label: t.stage(1) },
    { id: 2, label: t.stage(2) },
    { id: 3, label: t.stage(3) },
    { id: 4, label: t.stage(4) },
    { id: 5, label: t.stage(5) },
    { id: 6, label: t.stage(6) },
    { id: 'dynamics', label: t.dynamics },
  ];

  const total = tab === 'terms' ? terms.length : cases.length;
  const shown = tab === 'terms' ? filteredTerms.length : filteredCases.length;

  return (
    <div className="not-prose my-6">
      <div className="flex flex-wrap items-center gap-2 border-b border-fd-border pb-3">
        <button
          type="button"
          onClick={() => setTab('terms')}
          className={
            tab === 'terms'
              ? 'rounded-lg bg-fd-primary px-3.5 py-1.5 text-sm font-medium text-fd-primary-foreground'
              : 'rounded-lg border border-fd-border px-3.5 py-1.5 text-sm text-fd-muted-foreground hover:text-fd-foreground'
          }
        >
          {t.termsTab} ({terms.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('cases')}
          className={
            tab === 'cases'
              ? 'rounded-lg bg-fd-primary px-3.5 py-1.5 text-sm font-medium text-fd-primary-foreground'
              : 'rounded-lg border border-fd-border px-3.5 py-1.5 text-sm text-fd-muted-foreground hover:text-fd-foreground'
          }
        >
          {t.casesTab} ({cases.length})
        </button>
        <span className="ms-auto text-xs text-fd-muted-foreground tabular-nums">{t.countLabel(shown, total)}</span>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full rounded-lg border border-fd-border bg-fd-background px-3.5 py-2 text-sm"
        />

        <div className="flex flex-wrap gap-1.5">
          {groupOptions.map((opt) => (
            <button
              key={String(opt.id)}
              type="button"
              onClick={() => setGroup(opt.id)}
              className={
                group === opt.id
                  ? 'rounded-full bg-fd-primary/15 px-3 py-1 text-xs font-medium text-fd-primary'
                  : 'rounded-full border border-fd-border bg-fd-card px-3 py-1 text-xs text-fd-muted-foreground hover:border-fd-primary/40'
              }
            >
              {opt.label}
            </button>
          ))}
        </div>

        {tab === 'terms' ? (
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setLayer('all')}
              className={
                layer === 'all'
                  ? 'rounded-full bg-fd-primary/15 px-2.5 py-0.5 text-xs font-medium text-fd-primary'
                  : 'rounded-full border border-fd-border px-2.5 py-0.5 text-xs text-fd-muted-foreground'
              }
            >
              {t.allLayers}
            </button>
            {worldLayers.map((wl) => (
              <button
                key={wl.id}
                type="button"
                onClick={() => setLayer(wl.id)}
                className={
                  layer === wl.id
                    ? 'rounded-full bg-fd-primary/15 px-2.5 py-0.5 text-xs font-medium text-fd-primary'
                    : 'rounded-full border border-fd-border px-2.5 py-0.5 text-xs text-fd-muted-foreground'
                }
              >
                {localizeCurriculum(locale, wl.name)}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {shown === 0 ? (
        <p className="mt-6 rounded-xl border border-dashed border-fd-border p-6 text-center text-sm text-fd-muted-foreground">{t.empty}</p>
      ) : tab === 'terms' ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {filteredTerms.map((item, idx) => (
            <Link
              key={`${item.href}-${item.name}-${idx}`}
              href={localizePath(item.href, locale)}
              className="group flex flex-col rounded-xl border border-fd-border bg-fd-card p-4 transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/30"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-x-2">
                  <span className="font-semibold text-fd-card-foreground group-hover:text-fd-primary">{item.name}</span>
                  {item.en ? <span className="text-xs text-fd-muted-foreground">{item.en}</span> : null}
                </div>
                <span className="shrink-0 rounded-full bg-fd-primary/10 px-2 py-0.5 text-[11px] font-medium text-fd-primary">
                  {item.chapterLabel}
                </span>
              </div>
              <p className="mt-1.5 flex-1 text-xs leading-relaxed text-fd-muted-foreground">{item.summary}</p>
              <div className="mt-2 text-[11px] text-fd-muted-foreground/80">{item.chapterTitle}</div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {filteredCases.map((item, idx) => (
            <Link
              key={`${item.href}-${item.title}-${idx}`}
              href={localizePath(item.href, locale)}
              className="group flex flex-col rounded-xl border border-fd-border bg-fd-card p-4 transition-colors hover:border-fd-primary/40 hover:bg-fd-accent/30"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-semibold text-fd-card-foreground group-hover:text-fd-primary">{item.title}</span>
                <span className="shrink-0 rounded-full bg-fd-primary/10 px-2 py-0.5 text-[11px] font-medium text-fd-primary">
                  {item.chapterLabel}
                </span>
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {item.when ? (
                  <span className="rounded-full border border-fd-border bg-fd-background px-2 py-0.5 text-[11px] text-fd-muted-foreground">
                    {item.when}
                  </span>
                ) : null}
                {item.where ? (
                  <span className="rounded-full border border-fd-border bg-fd-background px-2 py-0.5 text-[11px] text-fd-muted-foreground">
                    {item.where}
                  </span>
                ) : null}
              </div>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-fd-muted-foreground">{item.summary}</p>
              <div className="mt-2 text-[11px] text-fd-muted-foreground/80">{item.chapterTitle}</div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
