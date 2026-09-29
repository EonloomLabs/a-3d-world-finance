'use client';

import { useId, useState, type ReactNode } from 'react';
import { useLocale } from '@/lib/use-locale';
import { localizeComponentText } from '@/lib/component-text';

/*
 * 需要交互状态的组件。它们是 V2 3D 版"改变变量、重新模拟"的最小文字预演：
 * 先让读者自己做决定，再看结果。
 */

/** "你来决定"的选项组。 */
export function Choices({ children }: { children: ReactNode }) {
  return <div className="not-prose my-6 grid items-start gap-3 sm:grid-cols-2">{children}</div>;
}

/** 一个选项。先让读者想，点开才看到后果。 */
export function Choice({ title, children }: { title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const locale = useLocale();

  return (
    <div
      className={`rounded-xl border bg-fd-card transition-colors ${
        open ? 'border-fd-primary/40' : 'border-fd-border hover:border-fd-primary/30'
      }`}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
      >
        <span className="font-medium text-fd-card-foreground">{title}</span>
        <span className="shrink-0 text-xs text-fd-muted-foreground">{localizeComponentText(locale, open ? '收起' : '会怎样？')}</span>
      </button>
      {open ? (
        <div
          id={panelId}
          className="border-t border-fd-border px-4 py-3 text-sm leading-relaxed text-fd-foreground/85 [&_p+p]:mt-2"
        >
          {children}
        </div>
      ) : null}
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="font-semibold tabular-nums">
          {value}
          {unit}
        </span>
      </label>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-[var(--color-fd-primary)]"
      />
    </div>
  );
}

const fmt = (n: number, locale: string) => (n >= 10000 ? Math.round(n).toLocaleString(locale === 'zh' ? 'zh-CN' : locale === 'ja' ? 'ja-JP' : 'en-US') : n.toFixed(n >= 100 ? 0 : 1));

/** 复利与折现：同一个利率，往前看是复利，往回看是折现。 */
export function CompoundGrowth() {
  const locale = useLocale();
  const t = (source: string) => localizeComponentText(locale, source);
  const [rate, setRate] = useState(5);
  const [years, setYears] = useState(10);

  const r = rate / 100;
  const future = 100 * (1 + r) ** years;
  const present = 100 / (1 + r) ** years;
  const values = Array.from({ length: years + 1 }, (_, n) => 100 * (1 + r) ** n);
  const max = values[values.length - 1];

  const W = 400;
  const H = 150;
  const gap = 2;
  const bw = (W - gap * years) / (years + 1);

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label={t('年利率')} value={rate} min={0} max={15} step={0.5} unit="%" onChange={setRate} />
        <Slider label={t('年数')} value={years} min={1} max={50} step={1} unit={locale === 'en' ? ' years' : locale === 'ja' ? '年' : ' 年'} onChange={setYears} />
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label={locale === 'en' ? `100 yuan today becomes ${fmt(future, locale)} yuan in ${years} years` : locale === 'ja' ? `現在の100元は${years}年後に${fmt(future, locale)}元になる` : `今天的 100 元在 ${years} 年后变成 ${fmt(future, locale)} 元`}>
        {values.map((v, n) => {
          const h = Math.max(1, (v / max) * (H - 4));
          return (
            <rect
              key={n}
              x={n * (bw + gap)}
              y={H - h}
              width={bw}
              height={h}
              rx={Math.min(2, bw / 2)}
              className={n === 0 ? 'fill-fd-muted-foreground/50' : 'fill-fd-primary/70'}
            />
          );
        })}
      </svg>
      <div className="mt-1 flex justify-between text-xs text-fd-muted-foreground">
        <span>{t('今天')}</span>
        <span>{years} {t('年后')}</span>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-fd-muted/50 px-3 py-2.5">
          <div className="text-xs text-fd-muted-foreground">{t('往前看 · 复利')}</div>
          <div className="mt-0.5 text-sm">
            {locale === 'en' ? '100 yuan today → ' : locale === 'ja' ? '現在の100元 → ' : '今天的 100 元 → '}{years}{locale === 'en' ? ' years later ' : locale === 'ja' ? '年後 ' : ' 年后 '}<strong className="tabular-nums">{fmt(future, locale)}</strong> {locale === 'en' ? 'yuan' : '元'}
          </div>
        </div>
        <div className="rounded-lg bg-fd-muted/50 px-3 py-2.5">
          <div className="text-xs text-fd-muted-foreground">{t('往回看 · 折现')}</div>
          <div className="mt-0.5 text-sm">
            {years}{locale === 'en' ? ' years from now, 100 yuan → worth ' : locale === 'ja' ? '年後の100元 → 現在の価値は ' : ' 年后的 100 元 → 今天只值 '}<strong className="tabular-nums">{fmt(present, locale)}</strong> {locale === 'en' ? 'yuan today' : '元'}
          </div>
        </div>
      </div>
      <p className="mt-3 text-xs text-fd-muted-foreground">
        {rate > 0
          ? locale === 'en' ? `Rule of 72: divide 72 by the interest rate to estimate the years needed to double. At ${rate}%, that is about ${(72 / rate).toFixed(1)} years.` : locale === 'ja' ? `72の法則：72を金利で割ると、倍増までのおおよその年数が分かります。金利${rate}%なら約${(72 / rate).toFixed(1)}年です。` : `72 法则：用 72 除以利率，大约就是翻倍需要的年数。${rate}% 的利率约 ${(72 / rate).toFixed(1)} 年翻一倍。`
          : t('利率为 0 时，时间没有价格：今天的 100 元和将来的 100 元一样。')}
      </p>
    </div>
  );
}
