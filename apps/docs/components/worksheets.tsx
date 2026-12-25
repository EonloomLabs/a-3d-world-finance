'use client';

import { useCallback, useState, useSyncExternalStore } from 'react';
import { factors, localizeCurriculum, tradeoffs, type FactorId, type Locale } from '@world-os/curriculum';
import { useLocale } from '@/lib/use-locale';

/*
 * 交互式观察工作表（每周世界状态 / 每日透镜 / 毕业项目）。
 * 数据仅保存在读者本机 localStorage，支持一键复制 Markdown 复盘，不依赖任何后端。
 */

const storageListeners = new Set<() => void>();
const snapshotCache = new Map<string, { raw: string | null; value: unknown }>();

function emitStorage() {
  storageListeners.forEach((listener) => listener());
}

function subscribeStorage(listener: () => void) {
  storageListeners.add(listener);
  window.addEventListener('storage', listener);
  return () => {
    storageListeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
}

function useLocalJson<T>(key: string, fallback: T): [T, (next: T | ((prev: T) => T)) => void] {
  const getSnapshot = useCallback((): T => {
    try {
      const raw = window.localStorage.getItem(key);
      const cached = snapshotCache.get(key);
      if (cached && cached.raw === raw) return cached.value as T;
      const parsed = raw ? (JSON.parse(raw) as T) : fallback;
      snapshotCache.set(key, { raw, value: parsed });
      return parsed;
    } catch {
      return fallback;
    }
  }, [key, fallback]);

  const value = useSyncExternalStore(subscribeStorage, getSnapshot, () => fallback);

  const setValue = useCallback(
    (next: T | ((prev: T) => T)) => {
      const current = getSnapshot();
      const resolved = typeof next === 'function' ? (next as (prev: T) => T)(current) : next;
      try {
        const raw = JSON.stringify(resolved);
        window.localStorage.setItem(key, raw);
        snapshotCache.set(key, { raw, value: resolved });
      } catch {
        snapshotCache.set(key, { raw: null, value: resolved });
      }
      emitStorage();
    },
    [key, getSnapshot],
  );

  return [value, setValue];
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

/* ─── 1. 每周世界状态工作表 ─── */

interface WeeklyRow {
  level: string;
  momentum: string;
  note: string;
}

interface WeeklyEntry {
  id: string;
  date: string;
  rows: Record<FactorId, WeeklyRow>;
  regime: string;
  contradiction: string;
  risk: string;
  opportunity: string;
  watch: string;
}

const emptyWeeklyRows = (): Record<FactorId, WeeklyRow> =>
  Object.fromEntries(factors.map((f) => [f.id, { level: '', momentum: '', note: '' }])) as Record<FactorId, WeeklyRow>;

const weeklyText: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    factor: string;
    level: string;
    momentum: string;
    note: string;
    notePlaceholder: string;
    levelOptions: Record<'default' | 'inflation' | 'productivity', string[]>;
    momentumOptions: string[];
    unclear: string;
    fields: { regime: string; contradiction: string; risk: string; opportunity: string; watch: string };
    save: string;
    copy: string;
    copied: string;
    reset: string;
    savedList: string;
    delete: string;
    load: string;
    emptyHistory: string;
  }
> = {
  zh: {
    title: '在线填写本周世界状态',
    subtitle: '内容仅保存在当前浏览器。每周保存一条，三个月后就能看见格局的移动。',
    factor: '变量',
    level: '当前水平',
    momentum: '变化方向',
    note: '关键事件',
    notePlaceholder: '一句话记下本周关键变化',
    levelOptions: {
      default: ['松', '中性', '紧', '看不清'],
      inflation: ['低', '中', '高', '看不清'],
      productivity: ['慢', '中', '快', '看不清'],
    },
    momentumOptions: ['在变松', '基本不变', '在变紧', '看不清'],
    unclear: '看不清',
    fields: {
      regime: '当前格局（A / B / C / D 或过渡）',
      contradiction: '主要矛盾',
      risk: '主要风险',
      opportunity: '主要机会',
      watch: '继续观察的变量',
    },
    save: '保存本周快照',
    copy: '复制 Markdown',
    copied: '已复制',
    reset: '清空表单',
    savedList: '已保存的历史快照',
    delete: '删除',
    load: '载入',
    emptyHistory: '还没有保存过快照。填完后点「保存本周快照」，就能按周对比变化。',
  },
  en: {
    title: 'Interactive Weekly World State Worksheet',
    subtitle: 'Saved locally in your browser only. Record one snapshot per week and compare across months.',
    factor: 'Variable',
    level: 'Current Level',
    momentum: 'Direction',
    note: 'Key Event',
    notePlaceholder: 'One sentence on this week’s key shift',
    levelOptions: {
      default: ['Loose', 'Neutral', 'Tight', 'Unclear'],
      inflation: ['Low', 'Medium', 'High', 'Unclear'],
      productivity: ['Slow', 'Medium', 'Fast', 'Unclear'],
    },
    momentumOptions: ['Easing', 'Unchanged', 'Tightening', 'Unclear'],
    unclear: 'Unclear',
    fields: {
      regime: 'Current regime (A / B / C / D or transition)',
      contradiction: 'Main tension',
      risk: 'Main risk',
      opportunity: 'Main opportunity',
      watch: 'Variables to keep watching',
    },
    save: 'Save Weekly Snapshot',
    copy: 'Copy Markdown',
    copied: 'Copied',
    reset: 'Clear Form',
    savedList: 'Saved Weekly Snapshots',
    delete: 'Delete',
    load: 'Load',
    emptyHistory: 'No snapshots saved yet. Save one each week to track regime shifts over time.',
  },
  ja: {
    title: '週間ワールドステート記入シート',
    subtitle: '内容はこのブラウザー内のみに保存されます。毎週1件記録し、数か月後に局面の動きを振り返りましょう。',
    factor: '変数',
    level: '現在の水準',
    momentum: '変化の方向',
    note: '主な出来事',
    notePlaceholder: '今週の主な変化を一文で記録',
    levelOptions: {
      default: ['緩い', '中立', '引き締め', '見通せない'],
      inflation: ['低い', '中程度', '高い', '見通せない'],
      productivity: ['遅い', '中程度', '速い', '見通せない'],
    },
    momentumOptions: ['緩む方向', 'ほぼ変化なし', '引き締まる方向', '見通せない'],
    unclear: '見通せない',
    fields: {
      regime: '現在の局面（A / B / C / D または移行期）',
      contradiction: '主な対立点',
      risk: '主なリスク',
      opportunity: '主な機会',
      watch: '引き続き観察する変数',
    },
    save: '今週のスナップショットを保存',
    copy: 'Markdown をコピー',
    copied: 'コピーしました',
    reset: '入力をクリア',
    savedList: '保存済みの履歴',
    delete: '削除',
    load: '読み込む',
    emptyHistory: 'まだ保存された履歴がありません。毎週記録すると局面の変化が見えてきます。',
  },
};

const EMPTY_WEEKLY_DRAFT = {
  rows: emptyWeeklyRows(),
  summary: { regime: '', contradiction: '', risk: '', opportunity: '', watch: '' },
};
const EMPTY_WEEKLY_HISTORY: WeeklyEntry[] = [];

export function WeeklyStateWorksheet() {
  const locale = useLocale();
  const t = weeklyText[locale];
  const [draft, setDraft] = useLocalJson('world-os:weekly-draft', EMPTY_WEEKLY_DRAFT);
  const [history, setHistory] = useLocalJson<WeeklyEntry[]>('world-os:weekly-history', EMPTY_WEEKLY_HISTORY);
  const [copied, setCopied] = useState(false);

  const { rows, summary } = draft;

  const levelChoices = (id: FactorId) =>
    id === 'inflation' ? t.levelOptions.inflation : id === 'productivity' ? t.levelOptions.productivity : t.levelOptions.default;

  const updateRow = (id: FactorId, patch: Partial<WeeklyRow>) => {
    setDraft((prev) => ({
      ...prev,
      rows: { ...prev.rows, [id]: { ...prev.rows[id], ...patch } },
    }));
  };

  const setSummaryField = (key: keyof typeof summary, value: string) => {
    setDraft((prev) => ({ ...prev, summary: { ...prev.summary, [key]: value } }));
  };

  const toMarkdown = (date: string, r: Record<FactorId, WeeklyRow>, s: typeof summary) => {
    const lines = [
      `## World State · ${date}`,
      '',
      `| ${t.factor} | ${t.level} | ${t.momentum} | ${t.note} |`,
      '| --- | --- | --- | --- |',
      ...factors.map((f) => {
        const row = r[f.id];
        return `| ${localizeCurriculum(locale, f.name)} | ${row.level || t.unclear} | ${row.momentum || t.unclear} | ${row.note || '—'} |`;
      }),
      '',
      `- **${t.fields.regime}**: ${s.regime || '—'}`,
      `- **${t.fields.contradiction}**: ${s.contradiction || '—'}`,
      `- **${t.fields.risk}**: ${s.risk || '—'}`,
      `- **${t.fields.opportunity}**: ${s.opportunity || '—'}`,
      `- **${t.fields.watch}**: ${s.watch || '—'}`,
    ];
    return lines.join('\n');
  };

  const handleSave = () => {
    const entry: WeeklyEntry = { id: `${Date.now()}`, date: todayISO(), rows, ...summary };
    setHistory((prev) => [entry, ...prev].slice(0, 24));
  };

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(toMarkdown(todayISO(), rows, summary));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleReset = () => {
    setDraft(EMPTY_WEEKLY_DRAFT);
  };

  const removeHistory = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5">
      <div className="mb-4">
        <div className="text-base font-semibold text-fd-card-foreground">{t.title}</div>
        <p className="mt-1 text-xs text-fd-muted-foreground">{t.subtitle}</p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-fd-border">
        <table className="w-full text-sm">
          <thead className="bg-fd-muted/40 text-left text-xs text-fd-muted-foreground">
            <tr>
              <th className="px-3 py-2 font-medium">{t.factor}</th>
              <th className="px-3 py-2 font-medium">{t.level}</th>
              <th className="px-3 py-2 font-medium">{t.momentum}</th>
              <th className="px-3 py-2 font-medium">{t.note}</th>
            </tr>
          </thead>
          <tbody>
            {factors.map((f) => {
              const row = rows[f.id];
              return (
                <tr key={f.id} className="border-t border-fd-border">
                  <td className="px-3 py-2 font-medium whitespace-nowrap">{localizeCurriculum(locale, f.name)}</td>
                  <td className="px-3 py-2">
                    <select
                      aria-label={`${localizeCurriculum(locale, f.name)} ${t.level}`}
                      value={row.level}
                      onChange={(e) => updateRow(f.id, { level: e.target.value })}
                      className="rounded-md border border-fd-border bg-fd-background px-2 py-1 text-xs"
                    >
                      <option value="">—</option>
                      {levelChoices(f.id).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <select
                      aria-label={`${localizeCurriculum(locale, f.name)} ${t.momentum}`}
                      value={row.momentum}
                      onChange={(e) => updateRow(f.id, { momentum: e.target.value })}
                      className="rounded-md border border-fd-border bg-fd-background px-2 py-1 text-xs"
                    >
                      <option value="">—</option>
                      {t.momentumOptions.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-3 py-2">
                    <input
                      type="text"
                      value={row.note}
                      onChange={(e) => updateRow(f.id, { note: e.target.value })}
                      placeholder={t.notePlaceholder}
                      className="w-full min-w-[160px] rounded-md border border-fd-border bg-fd-background px-2.5 py-1 text-xs"
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {(Object.keys(t.fields) as (keyof typeof summary)[]).map((key) => (
          <label key={key} className={`flex flex-col gap-1 text-xs ${key === 'regime' ? 'sm:col-span-2' : ''}`}>
            <span className="text-fd-muted-foreground">{t.fields[key]}</span>
            <input
              type="text"
              value={summary[key]}
              onChange={(e) => setSummaryField(key, e.target.value)}
              className="rounded-md border border-fd-border bg-fd-background px-3 py-1.5 text-sm"
            />
          </label>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleSave}
          className="rounded-lg bg-fd-primary px-3.5 py-1.5 text-xs font-medium text-fd-primary-foreground hover:opacity-90"
        >
          {t.save}
        </button>
        <button
          type="button"
          onClick={handleCopy}
          className="rounded-lg border border-fd-border bg-fd-background px-3.5 py-1.5 text-xs font-medium hover:bg-fd-accent"
        >
          {copied ? t.copied : t.copy}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="rounded-lg border border-fd-border px-3 py-1.5 text-xs text-fd-muted-foreground hover:text-fd-foreground"
        >
          {t.reset}
        </button>
      </div>

      <div className="mt-5 border-t border-fd-border pt-4">
        <div className="text-xs font-semibold text-fd-muted-foreground">{t.savedList}</div>
        {history.length === 0 ? (
          <p className="mt-2 text-xs text-fd-muted-foreground">{t.emptyHistory}</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {history.map((item) => (
              <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-fd-border bg-fd-background px-3 py-2 text-xs">
                <div>
                  <span className="font-semibold tabular-nums">{item.date}</span>
                  {item.regime ? <span className="ml-2 text-fd-muted-foreground">{item.regime}</span> : null}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraft({
                        rows: item.rows,
                        summary: {
                          regime: item.regime,
                          contradiction: item.contradiction,
                          risk: item.risk,
                          opportunity: item.opportunity,
                          watch: item.watch,
                        },
                      });
                    }}
                    className="text-fd-primary hover:underline"
                  >
                    {t.load}
                  </button>
                  <button type="button" onClick={() => removeHistory(item.id)} className="text-fd-muted-foreground hover:text-fd-foreground">
                    {t.delete}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ─── 2. 每日透镜记录本 ─── */

interface LensEntry {
  id: string;
  date: string;
  event: string;
  selectedFactors: FactorId[];
  direction: string;
  expectation: string;
  realRate: string;
  riskPremium: string;
  currency: string;
  shortTerm: string;
  longTerm: string;
  secondOrder: string;
}

const lensText: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    event: string;
    eventPlaceholder: string;
    factors: string;
    direction: string;
    dirOptions: string[];
    expectation: string;
    expPlaceholder: string;
    prices: string;
    realRate: string;
    riskPremium: string;
    currency: string;
    priceOptions: string[];
    shortTerm: string;
    longTerm: string;
    secondOrder: string;
    save: string;
    copy: string;
    copied: string;
    historyTitle: string;
    reviewTip: string;
    empty: string;
    delete: string;
  }
> = {
  zh: {
    title: '今日新闻拆解记录本',
    subtitle: '只记真正改变读数的事件。保存在本机浏览器，一个月后回来核对直觉。',
    event: '1. 今天发生了什么？',
    eventPlaceholder: '例如：某国公布下一年度赤字计划扩大，新增支出投向电网',
    factors: '2. 它影响了六个读数中的哪几个？',
    direction: '3–5. 方向与变化',
    dirOptions: ['上行 / 变紧', '下行 / 变松', '方向相反 / 不确定'],
    expectation: '6. 与此前预期相比如何？',
    expPlaceholder: '高于预期 / 低于预期 / 已被计入价格',
    prices: '7–9. 三个中间价格倾向',
    realRate: '实际利率',
    riskPremium: '风险溢价',
    currency: '货币价值',
    priceOptions: ['偏上', '偏下', '不确定', '影响不大'],
    shortTerm: '12. 短期影响（几周到几个月）',
    longTerm: '13. 长期影响（取决于生产率与结构）',
    secondOrder: '14. 二阶效应（然后呢？）',
    save: '记入复盘日志',
    copy: '复制 Markdown',
    copied: '已复制',
    historyTitle: '我的透镜复盘日志',
    reviewTip: '建议 30 天后回看',
    empty: '暂无记录。遇到值得分析的新闻时写一条，一个月后对照结果。',
    delete: '删除',
  },
  en: {
    title: 'Daily Lens Practice Log',
    subtitle: 'Only log news that moves a reading. Saved locally so you can calibrate your judgment a month later.',
    event: '1. What happened today?',
    eventPlaceholder: 'e.g. A country raises its planned deficit to fund power grid upgrades',
    factors: '2. Which of the six readings does it affect?',
    direction: '3–5. Direction & Momentum',
    dirOptions: ['Up / Tightening', 'Down / Easing', 'Mixed / Uncertain'],
    expectation: '6. How does it compare to prior expectations?',
    expPlaceholder: 'Above expectations / Below expectations / Already priced in',
    prices: '7–9. Likely direction of the three intermediate prices',
    realRate: 'Real Interest Rate',
    riskPremium: 'Risk Premium',
    currency: 'Currency Value',
    priceOptions: ['Upward', 'Downward', 'Uncertain', 'Minimal'],
    shortTerm: '12. Short-term impact (weeks to months)',
    longTerm: '13. Long-term impact (productivity & structure)',
    secondOrder: '14. Second-order effects ("And then what?")',
    save: 'Save to Review Log',
    copy: 'Copy Markdown',
    copied: 'Copied',
    historyTitle: 'Saved Lens Entries',
    reviewTip: 'Revisit in 30 days',
    empty: 'No entries yet. Log a meaningful event and revisit it a month later.',
    delete: 'Delete',
  },
  ja: {
    title: 'デイリーレンズ実践ログ',
    subtitle: '指標を動かすニュースだけを記録します。ブラウザー内に保存し、1か月後に見直しましょう。',
    event: '1. 今日、何が起きたか？',
    eventPlaceholder: '例：来年度の財政赤字を拡大し、送電網の改修に充てる計画を発表',
    factors: '2. 6つの指標のうちどれに影響するか？',
    direction: '3–5. 方向と変化',
    dirOptions: ['上昇・引き締まり', '低下・緩み', '綱引き・不明'],
    expectation: '6. 事前の予想と比べてどうか？',
    expPlaceholder: '予想を上回る／予想を下回る／織り込み済み',
    prices: '7–9. 3つの中間価格の方向性',
    realRate: '実質金利',
    riskPremium: 'リスクプレミアム',
    currency: '通貨価値',
    priceOptions: ['上昇方向', '低下方向', '不明', '影響小'],
    shortTerm: '12. 短期的な影響（数週間〜数か月）',
    longTerm: '13. 長期的な影響（生産性と構造）',
    secondOrder: '14. 二次効果（その次に何が起きるか？）',
    save: '振り返りログに保存',
    copy: 'Markdown をコピー',
    copied: 'コピーしました',
    historyTitle: '保存済みのレンズ記録',
    reviewTip: '30日後に見直す',
    empty: 'まだ記録がありません。重要なニュースを1件書いて1か月後に見直しましょう。',
    delete: '削除',
  },
};

const EMPTY_LENS_LOG: LensEntry[] = [];

export function DailyLensWorksheet() {
  const locale = useLocale();
  const t = lensText[locale];
  const [event, setEvent] = useState('');
  const [selectedFactors, setSelectedFactors] = useState<FactorId[]>([]);
  const [direction, setDirection] = useState('');
  const [expectation, setExpectation] = useState('');
  const [realRate, setRealRate] = useState('');
  const [riskPremium, setRiskPremium] = useState('');
  const [currency, setCurrency] = useState('');
  const [shortTerm, setShortTerm] = useState('');
  const [longTerm, setLongTerm] = useState('');
  const [secondOrder, setSecondOrder] = useState('');
  const [entries, setEntries] = useLocalJson<LensEntry[]>('world-os:lens-log', EMPTY_LENS_LOG);
  const [copied, setCopied] = useState(false);

  const toggleFactor = (id: FactorId) => {
    setSelectedFactors((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const formatMarkdown = () =>
    [
      `## Daily Lens · ${todayISO()}`,
      `- **${t.event}**: ${event || '—'}`,
      `- **${t.factors}**: ${selectedFactors.map((id) => localizeCurriculum(locale, factors.find((f) => f.id === id)!.name)).join(', ') || '—'}`,
      `- **${t.direction}**: ${direction || '—'}`,
      `- **${t.expectation}**: ${expectation || '—'}`,
      `- **${t.realRate}**: ${realRate || '—'} | **${t.riskPremium}**: ${riskPremium || '—'} | **${t.currency}**: ${currency || '—'}`,
      `- **${t.shortTerm}**: ${shortTerm || '—'}`,
      `- **${t.longTerm}**: ${longTerm || '—'}`,
      `- **${t.secondOrder}**: ${secondOrder || '—'}`,
    ].join('\n');

  const handleSave = () => {
    if (!event.trim()) return;
    const item: LensEntry = {
      id: `${Date.now()}`,
      date: todayISO(),
      event: event.trim(),
      selectedFactors,
      direction,
      expectation,
      realRate,
      riskPremium,
      currency,
      shortTerm,
      longTerm,
      secondOrder,
    };
    setEntries((prev) => [item, ...prev].slice(0, 30));
    setEvent('');
    setSelectedFactors([]);
    setDirection('');
    setExpectation('');
    setRealRate('');
    setRiskPremium('');
    setCurrency('');
    setShortTerm('');
    setLongTerm('');
    setSecondOrder('');
  };

  const handleCopy = async () => {
    await navigator.clipboard?.writeText(formatMarkdown());
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const removeEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5">
      <div className="mb-4">
        <div className="text-base font-semibold text-fd-card-foreground">{t.title}</div>
        <p className="mt-1 text-xs text-fd-muted-foreground">{t.subtitle}</p>
      </div>

      <div className="flex flex-col gap-3">
        <label className="flex flex-col gap-1 text-xs">
          <span className="font-medium text-fd-foreground">{t.event}</span>
          <input
            type="text"
            value={event}
            onChange={(e) => setEvent(e.target.value)}
            placeholder={t.eventPlaceholder}
            className="rounded-md border border-fd-border bg-fd-background px-3 py-1.5 text-sm"
          />
        </label>

        <div>
          <div className="mb-1.5 text-xs font-medium text-fd-foreground">{t.factors}</div>
          <div className="flex flex-wrap gap-1.5">
            {factors.map((f) => {
              const active = selectedFactors.includes(f.id);
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => toggleFactor(f.id)}
                  className={
                    active
                      ? 'rounded-full border border-fd-primary bg-fd-primary/15 px-3 py-1 text-xs font-medium text-fd-primary'
                      : 'rounded-full border border-fd-border bg-fd-background px-3 py-1 text-xs text-fd-muted-foreground hover:border-fd-primary/40'
                  }
                >
                  {localizeCurriculum(locale, f.name)}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-fd-foreground">{t.direction}</span>
            <select
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
              className="rounded-md border border-fd-border bg-fd-background px-2.5 py-1.5 text-sm"
            >
              <option value="">—</option>
              {t.dirOptions.map((o) => (
                <option key={o} value={o}>
                  {o}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-fd-foreground">{t.expectation}</span>
            <input
              type="text"
              value={expectation}
              onChange={(e) => setExpectation(e.target.value)}
              placeholder={t.expPlaceholder}
              className="rounded-md border border-fd-border bg-fd-background px-3 py-1.5 text-sm"
            />
          </label>
        </div>

        <div>
          <div className="mb-1.5 text-xs font-medium text-fd-foreground">{t.prices}</div>
          <div className="grid gap-2 sm:grid-cols-3">
            {[
              { label: t.realRate, value: realRate, set: setRealRate },
              { label: t.riskPremium, value: riskPremium, set: setRiskPremium },
              { label: t.currency, value: currency, set: setCurrency },
            ].map((item) => (
              <label key={item.label} className="flex flex-col gap-1 text-xs">
                <span className="text-fd-muted-foreground">{item.label}</span>
                <select
                  value={item.value}
                  onChange={(e) => item.set(e.target.value)}
                  className="rounded-md border border-fd-border bg-fd-background px-2.5 py-1.5 text-xs"
                >
                  <option value="">—</option>
                  {t.priceOptions.map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { label: t.shortTerm, value: shortTerm, set: setShortTerm },
            { label: t.longTerm, value: longTerm, set: setLongTerm },
            { label: t.secondOrder, value: secondOrder, set: setSecondOrder },
          ].map((item) => (
            <label key={item.label} className="flex flex-col gap-1 text-xs">
              <span className="font-medium text-fd-foreground">{item.label}</span>
              <input
                type="text"
                value={item.value}
                onChange={(e) => item.set(e.target.value)}
                className="rounded-md border border-fd-border bg-fd-background px-2.5 py-1.5 text-sm"
              />
            </label>
          ))}
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={handleSave}
            disabled={!event.trim()}
            className="rounded-lg bg-fd-primary px-3.5 py-1.5 text-xs font-medium text-fd-primary-foreground hover:opacity-90 disabled:opacity-40"
          >
            {t.save}
          </button>
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-lg border border-fd-border bg-fd-background px-3.5 py-1.5 text-xs font-medium hover:bg-fd-accent"
          >
            {copied ? t.copied : t.copy}
          </button>
        </div>
      </div>

      <div className="mt-5 border-t border-fd-border pt-4">
        <div className="text-xs font-semibold text-fd-muted-foreground">{t.historyTitle}</div>
        {entries.length === 0 ? (
          <p className="mt-2 text-xs text-fd-muted-foreground">{t.empty}</p>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {entries.map((item) => (
              <li key={item.id} className="rounded-lg border border-fd-border bg-fd-background p-3 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-medium text-fd-foreground">
                    <span className="mr-2 tabular-nums text-fd-muted-foreground">{item.date}</span>
                    {item.event}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-fd-muted px-2 py-0.5 text-[11px] text-fd-muted-foreground">{t.reviewTip}</span>
                    <button type="button" onClick={() => removeEntry(item.id)} className="text-fd-muted-foreground hover:text-fd-foreground">
                      {t.delete}
                    </button>
                  </div>
                </div>
                {item.secondOrder ? <p className="mt-1.5 text-fd-muted-foreground">{item.secondOrder}</p> : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ─── 3. 毕业项目：星球制度设计板与抽卡推演 ─── */

interface InstitutionItem {
  id: string;
  zh: string;
  en: string;
  ja: string;
}

const institutions: InstitutionItem[] = [
  { id: 'currency', zh: '货币', en: 'Currency', ja: '貨幣' },
  { id: 'market', zh: '市场', en: 'Markets', ja: '市場' },
  { id: 'property', zh: '产权', en: 'Property Rights', ja: '財産権' },
  { id: 'company', zh: '公司', en: 'Corporations', ja: '会社制度' },
  { id: 'trade', zh: '国际贸易', en: 'International Trade', ja: '国際貿易' },
  { id: 'banking', zh: '银行', en: 'Banking', ja: '銀行' },
  { id: 'central-bank', zh: '央行', en: 'Central Bank', ja: '中央銀行' },
  { id: 'government', zh: '政府', en: 'Government', ja: '政府' },
  { id: 'election', zh: '选举', en: 'Elections', ja: '選挙' },
  { id: 'judiciary', zh: '司法', en: 'Judiciary', ja: '司法' },
  { id: 'tax', zh: '税收', en: 'Taxation', ja: '税制' },
  { id: 'welfare', zh: '福利', en: 'Welfare', ja: '社会保障' },
  { id: 'education', zh: '教育', en: 'Education', ja: '教育' },
  { id: 'data', zh: '数据制度', en: 'Data Governance', ja: 'データ制度' },
  { id: 'ai', zh: 'AI 制度', en: 'AI Governance', ja: 'AI 制度' },
  { id: 'robots', zh: '机器人所有权', en: 'Robot Ownership', ja: 'ロボットの所有権' },
];

interface EventCard {
  id: string;
  zh: { name: string; desc: string };
  en: { name: string; desc: string };
  ja: { name: string; desc: string };
}

const eventCards: EventCard[] = [
  { id: 'famine', zh: { name: '粮食危机', desc: '连续两年歉收，粮食减产四成。' }, en: { name: 'Food Crisis', desc: 'Two poor harvests in a row cut grain output by 40%.' }, ja: { name: '食糧危機', desc: '2年連続の不作で穀物生産が4割減少。' } },
  { id: 'bank-run', zh: { name: '银行挤兑', desc: '一家大银行传出坏账，储户排起长队。' }, en: { name: 'Bank Run', desc: 'Bad loans surface at a major bank; depositors rush to withdraw.' }, ja: { name: '銀行取り付け', desc: '大手銀行の不良債権が報じられ、預金者が長蛇の列。' } },
  { id: 'housing', zh: { name: '房地产泡沫', desc: '房价三年翻了三倍，一半家庭借钱买房。' }, en: { name: 'Housing Bubble', desc: 'Home prices triple in three years; half of households borrow to buy.' }, ja: { name: '不動産バブル', desc: '住宅価格が3年で3倍になり、半数の世帯が借入で購入。' } },
  { id: 'war', zh: { name: '战争威胁', desc: '邻近星球的舰队出现在边境。' }, en: { name: 'War Threat', desc: 'A neighboring planet’s fleet appears on the border.' }, ja: { name: '戦争の脅威', desc: '隣接惑星の艦隊が国境に現れる。' } },
  { id: 'energy-tech', zh: { name: '技术突破', desc: '一种新能源让能源成本下降九成。' }, en: { name: 'Energy Breakthrough', desc: 'A new energy source cuts power costs by 90%.' }, ja: { name: '技術突破', desc: '新エネルギーにより発電コストが9割低下。' } },
  { id: 'pandemic', zh: { name: '疫情冲击', desc: '传染病让三成的人无法工作三个月。' }, en: { name: 'Pandemic Shock', desc: 'A contagious outbreak keeps 30% of workers home for three months.' }, ja: { name: 'パンデミック', desc: '感染症により人口の3割が3か月働けなくなる。' } },
  { id: 'ai-jobs', zh: { name: 'AI 失业潮', desc: 'AI 让四成的办公室工作不再需要人。' }, en: { name: 'AI Displacement', desc: 'AI automates 40% of office jobs.' }, ja: { name: 'AI 失業', desc: 'AI が事務職の4割を代替する。' } },
  { id: 'energy-cut', zh: { name: '能源危机', desc: '唯一的能源供应地被切断。' }, en: { name: 'Energy Cutoff', desc: 'The planet’s sole energy supply route is severed.' }, ja: { name: 'エネルギー危機', desc: '唯一のエネルギー供給ルートが遮断される。' } },
  { id: 'aging', zh: { name: '人口老龄化', desc: '二十年后，老人占人口的三分之一。' }, en: { name: 'Aging Population', desc: 'Twenty years later, one-third of residents are elderly.' }, ja: { name: '少子高齢化', desc: '20年後、高齢者が人口の3分の1を占める。' } },
  { id: 'currency-run', zh: { name: '货币危机', desc: '人们不再相信本币，纷纷换成外币。' }, en: { name: 'Currency Crisis', desc: 'Residents lose trust in local money and flee into foreign currency.' }, ja: { name: '通貨危機', desc: '自国通貨への信頼が崩れ、外貨への逃避が加速。' } },
];

interface CapstoneRound {
  id: string;
  eventId: string;
  revision: string;
  better: string;
  worse: string;
}

const capstoneText: Record<
  Locale,
  {
    title: string;
    subtitle: string;
    tabDesign: string;
    tabEvents: string;
    progress: string;
    designPlaceholder: string;
    drawRandom: string;
    currentCard: string;
    revisionLabel: string;
    revisionPlaceholder: string;
    better: string;
    worse: string;
    recordRound: string;
    copyAll: string;
    copied: string;
    history: string;
    noRounds: string;
  }
> = {
  zh: {
    title: '星球制度工作台（V3 轻量预演）',
    subtitle: '先写下你的 16 项制度，再抽取事件卡推演并记录每次权衡。数据保存在本机，可一键导出完整星球史。',
    tabDesign: '16 项制度设计',
    tabEvents: '抽取事件卡与推演',
    progress: '已填写',
    designPlaceholder: '写下你的规则、理由，以及它在什么条件下会失效…',
    drawRandom: '随机抽一张事件卡',
    currentCard: '当前事件卡',
    revisionLabel: '推演与制度修改记录',
    revisionPlaceholder: '它先冲击哪一层、哪个读数？你准备怎么改制度、谁受益谁承担成本？',
    better: '哪个目标变好了',
    worse: '哪个目标变差了',
    recordRound: '写入星球史',
    copyAll: '导出我的星球史 (Markdown)',
    copied: '已复制',
    history: '已记录的推演回合',
    noRounds: '还没有推演记录。抽一张事件卡开始第一轮危机应对。',
  },
  en: {
    title: 'Planet Institution Workbench (V3 Lite Preview)',
    subtitle: 'Draft your 16 institutions, draw crisis cards, and log every tradeoff. Saved locally with one-click Markdown export.',
    tabDesign: '16 Institutions',
    tabEvents: 'Draw Event Cards',
    progress: 'Completed',
    designPlaceholder: 'Write your rule, rationale, and under what conditions it breaks down…',
    drawRandom: 'Draw Random Event Card',
    currentCard: 'Active Event Card',
    revisionLabel: 'Simulation & Institutional Revision',
    revisionPlaceholder: 'Which layer and reading does it hit first? How do you revise your rules, and who bears the cost?',
    better: 'Goal improved',
    worse: 'Goal worsened',
    recordRound: 'Log to Planet History',
    copyAll: 'Export Planet History (Markdown)',
    copied: 'Copied',
    history: 'Recorded Crisis Rounds',
    noRounds: 'No rounds logged yet. Draw an event card to test your civilization.',
  },
  ja: {
    title: '惑星制度ワークベンチ（V3 先行プレビュー）',
    subtitle: '16の制度を設計し、イベントカードを引いてトレードオフを記録できます。ブラウザーに保存され、Markdown で出力可能です。',
    tabDesign: '16の制度設計',
    tabEvents: 'イベントカード推演',
    progress: '記入済み',
    designPlaceholder: '制度の内容、理由、そしてどの条件で機能しなくなるかを記入…',
    drawRandom: 'ランダムに1枚引く',
    currentCard: '現在のイベントカード',
    revisionLabel: 'シミュレーションと制度修正の記録',
    revisionPlaceholder: 'どの層・どの指標に最初に当たるか？どう制度を直し、誰がコストを負うか？',
    better: '改善した目標',
    worse: '悪化した目標',
    recordRound: '惑星史に記録する',
    copyAll: '惑星史を出力 (Markdown)',
    copied: 'コピーしました',
    history: '記録済みの危機ラウンド',
    noRounds: 'まだ記録がありません。イベントカードを引いて最初の危機に挑みましょう。',
  },
};

const EMPTY_CAPSTONE_DESIGNS: Record<string, string> = {};
const EMPTY_CAPSTONE_ROUNDS: CapstoneRound[] = [];

export function CapstoneWorksheet() {
  const locale = useLocale();
  const t = capstoneText[locale];
  const [tab, setTab] = useState<'design' | 'events'>('design');
  const [selectedInst, setSelectedInst] = useState<string>(institutions[0].id);
  const [designs, setDesigns] = useLocalJson<Record<string, string>>('world-os:capstone-designs', EMPTY_CAPSTONE_DESIGNS);
  const [activeEventId, setActiveEventId] = useState<string>(eventCards[0].id);
  const [revision, setRevision] = useState('');
  const [better, setBetter] = useState(tradeoffs[0]);
  const [worse, setWorse] = useState(tradeoffs[1]);
  const [rounds, setRounds] = useLocalJson<CapstoneRound[]>('world-os:capstone-rounds', EMPTY_CAPSTONE_ROUNDS);
  const [copied, setCopied] = useState(false);

  const filledCount = institutions.filter((i) => (designs[i.id] ?? '').trim().length > 0).length;
  const currentInst = institutions.find((i) => i.id === selectedInst) ?? institutions[0];
  const currentCard = eventCards.find((e) => e.id === activeEventId) ?? eventCards[0];

  const drawRandom = () => {
    const unused = eventCards.filter((c) => !rounds.some((r) => r.eventId === c.id));
    const pool = unused.length > 0 ? unused : eventCards;
    const picked = pool[Math.floor(Math.random() * pool.length)];
    setActiveEventId(picked.id);
  };

  const addRound = () => {
    if (!revision.trim()) return;
    setRounds((prev) => [{ id: `${Date.now()}`, eventId: activeEventId, revision: revision.trim(), better, worse }, ...prev]);
    setRevision('');
  };

  const exportMarkdown = async () => {
    const md = [
      `# World OS Capstone · ${todayISO()}`,
      '',
      `## ${t.tabDesign} (${filledCount}/${institutions.length})`,
      ...institutions.map((inst) => `- **${inst[locale]}**: ${(designs[inst.id] ?? '').trim() || '—'}`),
      '',
      `## ${t.history}`,
      ...rounds.map((r, idx) => {
        const card = eventCards.find((e) => e.id === r.eventId);
        return `${idx + 1}. **${card?.[locale].name ?? r.eventId}** (+${localizeCurriculum(locale, r.better)} / -${localizeCurriculum(locale, r.worse)}): ${r.revision}`;
      }),
    ].join('\n');
    await navigator.clipboard?.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="text-base font-semibold text-fd-card-foreground">{t.title}</div>
          <p className="mt-1 text-xs text-fd-muted-foreground">{t.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={exportMarkdown}
          className="rounded-lg border border-fd-border bg-fd-background px-3 py-1.5 text-xs font-medium hover:bg-fd-accent"
        >
          {copied ? t.copied : t.copyAll}
        </button>
      </div>

      <div className="mt-4 flex gap-2 border-b border-fd-border pb-3">
        <button
          type="button"
          onClick={() => setTab('design')}
          className={
            tab === 'design'
              ? 'rounded-lg bg-fd-primary px-3 py-1.5 text-xs font-medium text-fd-primary-foreground'
              : 'rounded-lg border border-fd-border px-3 py-1.5 text-xs text-fd-muted-foreground'
          }
        >
          {t.tabDesign} ({filledCount}/{institutions.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('events')}
          className={
            tab === 'events'
              ? 'rounded-lg bg-fd-primary px-3 py-1.5 text-xs font-medium text-fd-primary-foreground'
              : 'rounded-lg border border-fd-border px-3 py-1.5 text-xs text-fd-muted-foreground'
          }
        >
          {t.tabEvents} ({rounds.length})
        </button>
      </div>

      {tab === 'design' ? (
        <div className="mt-4">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {institutions.map((inst) => {
              const filled = (designs[inst.id] ?? '').trim().length > 0;
              const active = inst.id === selectedInst;
              return (
                <button
                  key={inst.id}
                  type="button"
                  onClick={() => setSelectedInst(inst.id)}
                  className={
                    active
                      ? 'rounded-full border border-fd-primary bg-fd-primary/15 px-3 py-1 text-xs font-medium text-fd-primary'
                      : filled
                        ? 'rounded-full border border-fd-primary/40 bg-fd-background px-3 py-1 text-xs text-fd-foreground'
                        : 'rounded-full border border-fd-border bg-fd-background px-3 py-1 text-xs text-fd-muted-foreground'
                  }
                >
                  {filled ? '✓ ' : ''}
                  {inst[locale]}
                </button>
              );
            })}
          </div>
          <label className="flex flex-col gap-1.5 text-xs">
            <span className="font-semibold text-fd-foreground">
              {currentInst[locale]} · {t.progress} {filledCount} / {institutions.length}
            </span>
            <textarea
              rows={4}
              value={designs[currentInst.id] ?? ''}
              onChange={(e) => setDesigns((prev) => ({ ...prev, [currentInst.id]: e.target.value }))}
              placeholder={t.designPlaceholder}
              className="rounded-lg border border-fd-border bg-fd-background p-3 text-sm leading-relaxed"
            />
          </label>
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={drawRandom}
              className="rounded-lg bg-fd-primary px-3.5 py-1.5 text-xs font-medium text-fd-primary-foreground hover:opacity-90"
            >
              {t.drawRandom}
            </button>
            <select
              aria-label={t.currentCard}
              value={activeEventId}
              onChange={(e) => setActiveEventId(e.target.value)}
              className="rounded-lg border border-fd-border bg-fd-background px-2.5 py-1.5 text-xs"
            >
              {eventCards.map((c) => (
                <option key={c.id} value={c.id}>
                  {c[locale].name}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-lg border border-fd-primary/30 bg-fd-primary/[0.05] px-4 py-3">
            <div className="text-xs font-semibold text-fd-primary">{t.currentCard}</div>
            <div className="mt-1 text-sm font-semibold text-fd-foreground">{currentCard[locale].name}</div>
            <p className="mt-0.5 text-xs text-fd-muted-foreground">{currentCard[locale].desc}</p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-fd-muted-foreground">{t.better}</span>
              <select
                value={better}
                onChange={(e) => setBetter(e.target.value)}
                className="rounded-md border border-fd-border bg-fd-background px-2.5 py-1.5 text-xs"
              >
                {tradeoffs.map((goal) => (
                  <option key={goal} value={goal}>
                    {localizeCurriculum(locale, goal)}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-xs">
              <span className="text-fd-muted-foreground">{t.worse}</span>
              <select
                value={worse}
                onChange={(e) => setWorse(e.target.value)}
                className="rounded-md border border-fd-border bg-fd-background px-2.5 py-1.5 text-xs"
              >
                {tradeoffs.map((goal) => (
                  <option key={goal} value={goal}>
                    {localizeCurriculum(locale, goal)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1 text-xs">
            <span className="font-medium text-fd-foreground">{t.revisionLabel}</span>
            <textarea
              rows={3}
              value={revision}
              onChange={(e) => setRevision(e.target.value)}
              placeholder={t.revisionPlaceholder}
              className="rounded-lg border border-fd-border bg-fd-background p-3 text-sm"
            />
          </label>

          <div>
            <button
              type="button"
              onClick={addRound}
              disabled={!revision.trim()}
              className="rounded-lg bg-fd-primary px-3.5 py-1.5 text-xs font-medium text-fd-primary-foreground hover:opacity-90 disabled:opacity-40"
            >
              {t.recordRound}
            </button>
          </div>

          <div className="border-t border-fd-border pt-3">
            <div className="text-xs font-semibold text-fd-muted-foreground">{t.history}</div>
            {rounds.length === 0 ? (
              <p className="mt-1.5 text-xs text-fd-muted-foreground">{t.noRounds}</p>
            ) : (
              <ul className="mt-2 flex flex-col gap-2">
                {rounds.map((r) => {
                  const card = eventCards.find((e) => e.id === r.eventId);
                  return (
                    <li key={r.id} className="rounded-lg border border-fd-border bg-fd-background p-3 text-xs">
                      <div className="flex flex-wrap items-center gap-2 font-medium">
                        <span>{card?.[locale].name ?? r.eventId}</span>
                        <span className="rounded-full bg-fd-primary/10 px-2 py-0.5 text-[11px] text-fd-primary">
                          +{localizeCurriculum(locale, r.better)} / −{localizeCurriculum(locale, r.worse)}
                        </span>
                      </div>
                      <p className="mt-1 text-fd-muted-foreground">{r.revision}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
