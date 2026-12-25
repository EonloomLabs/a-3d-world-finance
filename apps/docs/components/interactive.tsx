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

/** 第 20 章：小算银行资产负债表互动实验（贷款创造存款、坏账吃掉权益、挤兑贱卖）。 */
export function BankBalanceSim() {
  const locale = useLocale();
  const [lendMaimai, setLendMaimai] = useState(true);
  const [fishLoss, setFishLoss] = useState(false);
  const [extraCapital, setExtraCapital] = useState(false);
  const [fireSale, setFireSale] = useState(false);

  const labels =
    locale === 'en'
      ? {
          title: 'Interactive Balance Sheet: Xiaosuan Bank',
          subtitle: 'Toggle events to watch how lending creates deposits and how losses hit equity.',
          toggles: [
            { key: 'lend', label: 'Issue loan to Maimai (+80)', on: lendMaimai, toggle: () => setLendMaimai((v) => !v) },
            { key: 'loss', label: 'Ayu’s boat sinks (50 loan loss)', on: fishLoss, toggle: () => setFishLoss((v) => !v) },
            { key: 'cap', label: 'Add capital cushion (+30 equity)', on: extraCapital, toggle: () => setExtraCapital((v) => !v) },
            { key: 'sale', label: 'Fire-sale loans at 60% in a run', on: fireSale, toggle: () => setFireSale((v) => !v) },
          ],
          assets: 'Assets',
          liabEq: 'Liabilities + Equity',
          cash: 'Vault cash',
          loans: 'Loans outstanding',
          deposits: 'Customer deposits',
          equity: 'Bank equity (cushion)',
          total: 'Total',
          healthy: 'Solvent: equity covers losses, though vault cash is still smaller than total deposits (liquidity risk).',
          insolvent: 'Insolvent: equity turned negative—assets are worth less than deposits owed.',
        }
      : locale === 'ja'
        ? {
            title: '体験バランスシート：シャオスアン銀行',
            subtitle: '出来事を切り替えて、貸出による預金創造や損失が自己資本を削る仕組みを確かめます。',
            toggles: [
              { key: 'lend', label: 'マイマイへ融資 (+80)', on: lendMaimai, toggle: () => setLendMaimai((v) => !v) },
              { key: 'loss', label: 'アユの船が沈没（貸倒損失 −50）', on: fishLoss, toggle: () => setFishLoss((v) => !v) },
              { key: 'cap', label: '自己資本を増強 (+30)', on: extraCapital, toggle: () => setExtraCapital((v) => !v) },
              { key: 'sale', label: '取り付け時に融資を6割で急売', on: fireSale, toggle: () => setFireSale((v) => !v) },
            ],
            assets: '資産',
            liabEq: '負債 ＋ 自己資本',
            cash: '金庫の現金',
            loans: '貸出金',
            deposits: '顧客の預金',
            equity: '自己資本（安全クッション）',
            total: '合計',
            healthy: '支払い能力あり：自己資本はプラスですが、金庫の現金は預金総額より少なく流動性リスクは残ります。',
            insolvent: '債務超過：自己資本がマイナスになり、資産価値が預金総額を下回りました。',
          }
        : {
            title: '互动资产负债表：小算银行',
            subtitle: '切换下面四个事件，实时观察「贷款创造存款」「坏账吃掉权益」和「挤兑贱卖」的变化。',
            toggles: [
              { key: 'lend', label: '给麦麦放贷 (+80)', on: lendMaimai, toggle: () => setLendMaimai((v) => !v) },
              { key: 'loss', label: '阿渔船沉坏账 (−50)', on: fishLoss, toggle: () => setFishLoss((v) => !v) },
              { key: 'cap', label: '增厚自有权益 (+30)', on: extraCapital, toggle: () => setExtraCapital((v) => !v) },
              { key: 'sale', label: '挤兑时六折贱卖贷款', on: fireSale, toggle: () => setFireSale((v) => !v) },
            ],
            assets: '资产',
            liabEq: '负债 + 权益',
            cash: '金库现金',
            loans: '发放的贷款',
            deposits: '大家的存款',
            equity: '银行自有权益（安全垫）',
            total: '合计',
            healthy: '账面安全：权益为正，但金库现金仍远小于全部存款（平时靠信任，怕挤兑）。',
            insolvent: '资不抵债：权益已经跌破零，资产价值不够还大家的存款。',
          };

  const baseCash = 20 + (extraCapital ? 30 : 0);
  const rawLoans = 80 + (lendMaimai ? 80 : 0) - (fishLoss ? 50 : 0);
  const cash = fireSale ? Math.round(baseCash + rawLoans * 0.6) : baseCash;
  const loans = fireSale ? 0 : rawLoans;
  const totalAssets = cash + loans;
  const deposits = 90 + (lendMaimai ? 80 : 0);
  const equity = totalAssets - deposits;
  const insolvent = equity < 0;

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="text-sm font-semibold text-fd-card-foreground">{labels.title}</div>
      <p className="mt-0.5 text-xs text-fd-muted-foreground">{labels.subtitle}</p>

      <div className="mt-3 flex flex-wrap gap-2">
        {labels.toggles.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={item.toggle}
            className={
              item.on
                ? 'rounded-full border border-fd-primary bg-fd-primary/15 px-3 py-1 text-xs font-medium text-fd-primary'
                : 'rounded-full border border-fd-border bg-fd-background px-3 py-1 text-xs text-fd-muted-foreground hover:border-fd-primary/40'
            }
          >
            {item.on ? '✓ ' : '+ '}
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid overflow-hidden rounded-lg border border-fd-border sm:grid-cols-2 sm:divide-x sm:divide-fd-border">
        <div className="flex flex-col">
          <div className="border-b border-fd-border bg-fd-muted/40 px-3 py-1.5 text-xs font-semibold text-fd-muted-foreground">
            {labels.assets}
          </div>
          <div className="flex-1 px-3 py-2 text-sm">
            <div className="flex justify-between py-0.5">
              <span>{labels.cash}</span>
              <span className="tabular-nums">{cash}</span>
            </div>
            <div className="flex justify-between py-0.5">
              <span>{labels.loans}</span>
              <span className="tabular-nums">{loans}</span>
            </div>
          </div>
          <div className="flex justify-between border-t border-fd-border px-3 py-1.5 text-sm font-semibold">
            <span>{labels.total}</span>
            <span className="tabular-nums">{totalAssets}</span>
          </div>
        </div>

        <div className="flex flex-col border-t border-fd-border sm:border-t-0">
          <div className="border-b border-fd-border bg-fd-muted/40 px-3 py-1.5 text-xs font-semibold text-fd-muted-foreground">
            {labels.liabEq}
          </div>
          <div className="flex-1 px-3 py-2 text-sm">
            <div className="flex justify-between py-0.5">
              <span>{labels.deposits}</span>
              <span className="tabular-nums">{deposits}</span>
            </div>
            <div className={`flex justify-between py-0.5 font-medium ${insolvent ? 'text-red-600 dark:text-red-400' : 'text-fd-primary'}`}>
              <span>{labels.equity}</span>
              <span className="tabular-nums">{equity}</span>
            </div>
          </div>
          <div className="flex justify-between border-t border-fd-border px-3 py-1.5 text-sm font-semibold">
            <span>{labels.total}</span>
            <span className="tabular-nums">{deposits + equity}</span>
          </div>
        </div>
      </div>

      <p className={`mt-3 text-xs ${insolvent ? 'font-medium text-red-600 dark:text-red-400' : 'text-fd-muted-foreground'}`}>
        {insolvent ? labels.insolvent : labels.healthy}
      </p>
    </div>
  );
}

/** 第 22 章：资产估值交互器（资产价格 ≈ 未来现金流 ÷ 折现率）。 */
export function ValuationExplorer() {
  const locale = useLocale();
  const [cashFlow, setCashFlow] = useState(2);
  const [discount, setDiscount] = useState(10);

  const price = cashFlow / (discount / 100);
  const pe = 100 / discount;
  const baseline = 20;
  const maxBar = Math.max(baseline, price, 60);

  const copy =
    locale === 'en'
      ? {
          title: 'Valuation Explorer: Cash Flow ÷ Discount Rate',
          cf: 'Expected annual profit per share',
          dr: 'Discount rate (required return)',
          unitCf: ' yuan',
          priceLabel: 'Implied share price',
          peLabel: 'Implied P/E multiple',
          baseLabel: 'Opening price (2 ÷ 10%)',
          currLabel: 'Current scenario',
          presets: [
            { name: 'Baseline', cf: 2, dr: 10 },
            { name: 'New pier (+profit)', cf: 3, dr: 10 },
            { name: 'Rate hike (+discount)', cf: 2, dr: 14 },
            { name: 'Tech shock (both rise)', cf: 4, dr: 14 },
          ],
          note: 'Notice the last preset: when technology lifts both profit and interest rates, the numerator and denominator race against each other.',
        }
      : locale === 'ja'
        ? {
            title: 'バリュエーション体験：将来利益 ÷ 割引率',
            cf: '1株あたり年間予想利益',
            dr: '割引率（要求利回り）',
            unitCf: ' 元',
            priceLabel: '理論株価の目安',
            peLabel: 'PER（株価収益率）',
            baseLabel: '当初水準（2 ÷ 10%）',
            currLabel: '現在の条件',
            presets: [
              { name: '基準', cf: 2, dr: 10 },
              { name: '新桟橋（利益増）', cf: 3, dr: 10 },
              { name: '利上げ（割引率上昇）', cf: 2, dr: 14 },
              { name: '技術革新（両方上昇）', cf: 4, dr: 14 },
            ],
            note: '最後の条件に注目：技術革新が利益と金利を同時に押し上げるとき、分子と分母のどちらが速く動くかで株価が決まります。',
          }
        : {
            title: '估值直觉实验：资产价格 ≈ 现金流 ÷ 折现率',
            cf: '预期每份年利润（分子）',
            dr: '折现率 / 要求回报率（分母）',
            unitCf: ' 元',
            priceLabel: '合理价格估算',
            peLabel: '对应市盈率',
            baseLabel: '初始价格（2 ÷ 10%）',
            currLabel: '当前情景',
            presets: [
              { name: '基准情景', cf: 2, dr: 10 },
              { name: '新码头（利润涨）', cf: 3, dr: 10 },
              { name: '加息（折现率涨）', cf: 2, dr: 14 },
              { name: '技术冲击（同涨）', cf: 4, dr: 14 },
            ],
            note: '试试点「技术冲击（同涨）」：分子和分母同时变大时，价格涨跌取决于谁跑得更快。',
          };

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="text-sm font-semibold text-fd-card-foreground">{copy.title}</div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {copy.presets.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => {
              setCashFlow(p.cf);
              setDiscount(p.dr);
            }}
            className="rounded-full border border-fd-border bg-fd-background px-2.5 py-1 text-xs text-fd-muted-foreground hover:border-fd-primary/40 hover:text-fd-foreground"
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Slider label={copy.cf} value={cashFlow} min={1} max={6} step={0.5} unit={copy.unitCf} onChange={setCashFlow} />
        <Slider label={copy.dr} value={discount} min={4} max={16} step={0.5} unit="%" onChange={setDiscount} />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-fd-muted/50 px-3 py-2.5">
          <div className="text-xs text-fd-muted-foreground">{copy.priceLabel}</div>
          <div className="mt-0.5 text-lg font-semibold tabular-nums text-fd-primary">
            {price.toFixed(1)}
            {copy.unitCf}
          </div>
        </div>
        <div className="rounded-lg bg-fd-muted/50 px-3 py-2.5">
          <div className="text-xs text-fd-muted-foreground">{copy.peLabel}</div>
          <div className="mt-0.5 text-lg font-semibold tabular-nums">{pe.toFixed(1)}×</div>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 text-xs">
        <div>
          <div className="mb-1 flex justify-between text-fd-muted-foreground">
            <span>{copy.baseLabel}</span>
            <span className="tabular-nums">{baseline.toFixed(1)}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-fd-muted">
            <div className="h-full rounded-full bg-fd-muted-foreground/45" style={{ width: `${(baseline / maxBar) * 100}%` }} />
          </div>
        </div>
        <div>
          <div className="mb-1 flex justify-between font-medium">
            <span>{copy.currLabel}</span>
            <span className="tabular-nums">{price.toFixed(1)}</span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-fd-muted">
            <div className="h-full rounded-full bg-fd-primary" style={{ width: `${Math.min(100, (price / maxBar) * 100)}%` }} />
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-fd-muted-foreground">{copy.note}</p>
    </div>
  );
}

/** 第 28 章：政府债务可持续性推演（r − g 与基本赤字决定 20 年债务/GDP 曲线）。 */
export function DebtDynamicsSim() {
  const locale = useLocale();
  const [initialDebt, setInitialDebt] = useState(60);
  const [realRate, setRealRate] = useState(2);
  const [growth, setGrowth] = useState(5);
  const [primaryDeficit, setPrimaryDeficit] = useState(1);

  const years = 20;
  const series: number[] = [initialDebt];
  for (let t = 0; t < years; t++) {
    const prev = series[t];
    const next = Math.max(0, prev * ((1 + realRate / 100) / (1 + growth / 100)) + primaryDeficit);
    series.push(next);
  }
  const endDebt = series[years];
  const diff = Number((realRate - growth).toFixed(1));
  const maxVal = Math.max(120, ...series);

  const W = 400;
  const H = 135;
  const points = series
    .map((v, i) => {
      const x = (i / years) * (W - 16) + 8;
      const y = H - 10 - (v / maxVal) * (H - 22);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  const copy =
    locale === 'en'
      ? {
          title: '20-Year Debt-to-GDP Trajectory (r − g)',
          init: 'Starting Debt / GDP',
          r: 'Real financing rate (r)',
          g: 'Economic growth rate (g)',
          def: 'Primary deficit (% of GDP)',
          presets: [
            { name: 'Island baseline (r < g)', d: 60, r: 2, g: 5, def: 1 },
            { name: 'Rate spike (r = 8%)', d: 60, r: 8, g: 5, def: 1 },
            { name: 'Productive port (g = 6%)', d: 60, r: 3, g: 6, def: 0 },
          ],
          rg: 'r − g',
          end: 'After 20 years',
          today: 'Today',
          y20: 'Year 20',
          favorable: 'r < g: growth outpaces interest, helping dilute old debt over time.',
          adverse: 'r > g: interest outpaces growth—without primary surpluses, the debt ratio snowballs.',
        }
      : locale === 'ja'
        ? {
            title: '20年間の債務対GDP比シミュレーション（r − g）',
            init: '初期の債務対GDP比',
            r: '実質金利 (r)',
            g: '経済成長率 (g)',
            def: '基礎的財政赤字（対GDP比）',
            presets: [
              { name: '啓明島の基準 (r < g)', d: 60, r: 2, g: 5, def: 1 },
              { name: '金利急騰 (r = 8%)', d: 60, r: 8, g: 5, def: 1 },
              { name: '港湾投資が奏功 (g = 6%)', d: 60, r: 3, g: 6, def: 0 },
            ],
            rg: 'r − g',
            end: '20年後の債務比率',
            today: '現在',
            y20: '20年後',
            favorable: 'r < g：成長が金利を上回り、時間とともに既存債務の負担が軽くなります。',
            adverse: 'r > g：金利が成長を上回り、基礎的収支を黒字にしない限り債務比率は雪だるま式に膨らみます。',
          }
        : {
            title: '20 年债务 / GDP 走势推演（r − g）',
            init: '初始债务占 GDP 比例',
            r: '真实融资成本 r',
            g: '经济增长率 g',
            def: '每年基本赤字（占 GDP）',
            presets: [
              { name: '启明岛基准 (r < g)', d: 60, r: 2, g: 5, def: 1 },
              { name: '利率跳升 (r = 8%)', d: 60, r: 8, g: 5, def: 1 },
              { name: '修港提效 (g = 6%)', d: 60, r: 3, g: 6, def: 0 },
            ],
            rg: '当前 r − g',
            end: '20 年后债务 / GDP',
            today: '今天',
            y20: '20 年后',
            favorable: 'r < g：经济跑得比利息快，旧债负担会随增长自然变轻。',
            adverse: 'r > g：利息跑得比经济快；如果没有基本盈余，债务比例会自己滚雪球。',
          };

  return (
    <div className="not-prose my-6 rounded-xl border border-fd-border bg-fd-card p-4">
      <div className="text-sm font-semibold text-fd-card-foreground">{copy.title}</div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {copy.presets.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => {
              setInitialDebt(p.d);
              setRealRate(p.r);
              setGrowth(p.g);
              setPrimaryDeficit(p.def);
            }}
            className="rounded-full border border-fd-border bg-fd-background px-2.5 py-1 text-xs text-fd-muted-foreground hover:border-fd-primary/40 hover:text-fd-foreground"
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Slider label={copy.init} value={initialDebt} min={30} max={150} step={5} unit="%" onChange={setInitialDebt} />
        <Slider label={copy.r} value={realRate} min={0} max={10} step={0.5} unit="%" onChange={setRealRate} />
        <Slider label={copy.g} value={growth} min={0} max={8} step={0.5} unit="%" onChange={setGrowth} />
        <Slider label={copy.def} value={primaryDeficit} min={-2} max={5} step={0.5} unit="%" onChange={setPrimaryDeficit} />
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="mt-4 w-full" role="img" aria-label={copy.title}>
        <line x1="8" y1={H - 10} x2={W - 8} y2={H - 10} strokeWidth="1" className="stroke-fd-border" />
        <polyline
          fill="none"
          strokeWidth="2.5"
          strokeLinejoin="round"
          strokeLinecap="round"
          className={diff > 0 ? 'stroke-red-500' : 'stroke-fd-primary'}
          points={points}
        />
      </svg>
      <div className="flex justify-between text-xs text-fd-muted-foreground">
        <span>
          {copy.today} ({initialDebt}%)
        </span>
        <span>
          {copy.y20} ({endDebt.toFixed(0)}%)
        </span>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="rounded-lg bg-fd-muted/50 px-3 py-2">
          <div className="text-xs text-fd-muted-foreground">{copy.rg}</div>
          <div className={`mt-0.5 text-base font-semibold tabular-nums ${diff > 0 ? 'text-red-600 dark:text-red-400' : 'text-fd-primary'}`}>
            {diff > 0 ? `+${diff}` : diff}%
          </div>
        </div>
        <div className="rounded-lg bg-fd-muted/50 px-3 py-2">
          <div className="text-xs text-fd-muted-foreground">{copy.end}</div>
          <div className="mt-0.5 text-base font-semibold tabular-nums">{endDebt.toFixed(1)}%</div>
        </div>
      </div>

      <p className="mt-2.5 text-xs text-fd-muted-foreground">{diff > 0 ? copy.adverse : copy.favorable}</p>
    </div>
  );
}
