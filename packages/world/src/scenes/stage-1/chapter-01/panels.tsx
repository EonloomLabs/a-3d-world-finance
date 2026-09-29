'use client';

import { cast } from '@world-os/curriculum';
import { runChapter01, type Activity, type Chapter01Result } from '@world-os/sim';
import { useEffect, useEffectEvent } from 'react';
import { castColors } from '../../../art/palette.ts';
import { Blocks } from '../../../engine/overlay.tsx';
import { useWorldText, useWorldUi, WorldText } from '../../../engine/i18n.tsx';
import type { ScenePanelProps } from '../../../engine/scene-types.ts';
import { chapter01Keys } from './keys.ts';
import { observeInput, sandboxInput, type Chapter01State } from './layout.ts';

type Props = ScenePanelProps<Chapter01State>;

/** 界面上的动作名（和 V1「冲突」表格里的说法一致） */
const verbs: Record<Activity, string> = { fish: '捕鱼', build: '搭房子', water: '找水', tools: '做工具' };

/** 「你来决定」：以阿渔的身份，四件事里选一件。选完显示 V1 里这个选项的后果，可以换一个再看。 */
export function Decide({ script, state, setState }: Props) {
  const translate = useWorldText();
  const options = Object.entries(chapter01Keys.choices).map(([title, activity]) => ({
    activity,
    choice: script.choices.find((c) => (c.key ?? c.title) === title),
  }));
  const picked = options.find((o) => o.activity === state.choice)?.choice;

  // 数字键 1–4 直接选
  const onKey = useEffectEvent((event: KeyboardEvent) => {
    const index = Number(event.key) - 1;
    if (event.metaKey || event.ctrlKey || event.altKey || !(index >= 0 && index < options.length)) return;
    setState((s) => ({ ...s, choice: options[index].activity }));
  });
  useEffect(() => {
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="space-y-3">
      <Blocks blocks={script.steps['你来决定']} />
      <div role="group" aria-label={translate('阿渔的 10 分钟')} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {options.map(({ activity, choice }, i) => (
          <button
            key={activity}
            type="button"
            aria-pressed={state.choice === activity}
            onClick={() => setState((s) => ({ ...s, choice: activity }))}
            className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
              state.choice === activity
                ? 'border-fd-primary bg-fd-primary/10 font-medium text-fd-primary'
                : 'border-fd-border hover:border-fd-primary/40'
            }`}
          >
            <kbd className="rounded border border-fd-border px-1 text-[10px] text-fd-muted-foreground">{i + 1}</kbd>
            {choice?.title}
          </button>
        ))}
      </div>
      {picked ? (
        <div className="rounded-xl border border-fd-border bg-fd-card p-3">
          <Blocks blocks={picked.body} />
        </div>
      ) : (
        <p className="text-xs text-fd-muted-foreground"><WorldText source="也可以直接点岛上的地点。" /></p>
      )}
    </div>
  );
}

function Tiles({ result }: { result: Chapter01Result }) {
  const translate = useWorldText();
  const tiles = [
    { label: '今晚的鱼', value: `${result.fish} 条` },
    { label: '搭好的房子', value: `${result.shelters} 间` },
    { label: '水', value: result.waterFound ? '找到了' : '没找到' },
    { label: '做好的渔网', value: `${result.tools} 张` },
  ];
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {tiles.map((t) => (
        <div key={t.label} className="rounded-xl border border-fd-border bg-fd-card px-3 py-2">
          <div className="text-xs text-fd-muted-foreground">{translate(t.label)}</div>
          <div className="text-lg font-semibold tabular-nums text-fd-card-foreground">{translate(t.value)}</div>
        </div>
      ))}
    </div>
  );
}

function Badge({ ok, yes, no }: { ok: boolean; yes: string; no: string }) {
  const translate = useWorldText();
  return (
    <span className={`rounded-full px-1.5 py-0.5 text-[11px] ${ok ? 'bg-fd-primary/10 text-fd-primary' : 'bg-fd-muted text-fd-muted-foreground'}`}>
      {translate(ok ? yes : no)}
    </span>
  );
}

/** 每个人今天做了什么、今晚怎么样 */
function People({ result }: { result: Chapter01Result }) {
  const translate = useWorldText();
  return (
    <ul className="grid gap-1.5 sm:grid-cols-2">
      {cast
        .filter((c) => result.people[c.id])
        .map((c) => {
          const day = result.people[c.id]!;
          const did = day.tasks.map((t) => (t.done ? translate(verbs[t.activity]) : `${translate(verbs[t.activity])} (${t.minutes} ${translate('分钟')}, ${translate('没做完')})`));
          return (
            <li key={c.id} className="flex flex-wrap items-center gap-1.5 text-sm">
              <span className="size-2 shrink-0 rounded-full" style={{ background: castColors[c.id].main }} />
              <span className="font-medium">{translate(c.name)}</span>
              <span className="text-xs text-fd-muted-foreground">{did.join('、')}</span>
              <span className="flex gap-1">
                <Badge ok={day.fed} yes="吃饱" no="饿着" />
                <Badge ok={day.sheltered} yes="有屋顶" no="没屋顶" />
                <Badge ok={day.drank} yes="喝上水" no="口渴" />
              </span>
            </li>
          );
        })}
    </ul>
  );
}

/** 「观察结果」：十个人的选择加在一起，全岛今晚怎么样。数字由模拟模型算出。 */
export function Observe({ script, state }: Props) {
  const result = runChapter01(observeInput(state));
  return (
    <div className="space-y-4">
      <Tiles result={result} />
      <People result={result} />
      <Blocks blocks={script.steps['观察结果']} />
    </div>
  );
}

function Toggle({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: [string, string];
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  const translate = useWorldText();
  return (
    <div role="group" aria-label={translate(label)} className="flex shrink-0 rounded-full border border-fd-border p-0.5 text-xs">
      {options.map((text, i) => (
        <button
          key={text}
          type="button"
          aria-pressed={value === (i === 1)}
          onClick={() => onChange(i === 1)}
          className={`rounded-full px-2.5 py-1 ${value === (i === 1) ? 'bg-fd-primary text-fd-primary-foreground' : 'text-fd-muted-foreground'}`}
        >
          {translate(text)}
        </button>
      ))}
    </div>
  );
}

/**
 * 「改一个变量」：三个参数对应 V1 的三个「如果」。改了哪个，就显示那一条「如果」的正文，结果实时重算。
 * 深入模式下，时间可以用滑块在 10 到 60 分钟之间调。
 */
export function Sandbox({ script, state, setState, deep }: Props) {
  const m = useWorldUi();
  const result = runChapter01(sandboxInput(state));
  const whatIf = (keyword: string) => script.whatIfs.find((w) => (w.key ?? w.change).includes(keyword));
  const changed = [state.minutes !== 10, state.alone, state.hasNet].filter(Boolean).length;

  const rows = [
    {
      key: chapter01Keys.whatIfs.minutes,
      active: state.minutes !== 10,
      control: deep ? (
        <label className="flex shrink-0 items-center gap-2 text-xs">
          <input
            type="range"
            min={10}
            max={60}
            step={5}
            value={state.minutes}
            onChange={(e) => setState((s) => ({ ...s, minutes: Number(e.target.value) }))}
            className="w-28 accent-[var(--color-fd-primary)]"
          />
          <span className="w-12 tabular-nums">{state.minutes} <WorldText source="分钟" /></span>
        </label>
      ) : (
        <Toggle
          label="每人的时间"
          options={['10 分钟', '1 小时']}
          value={state.minutes === 60}
          onChange={(on) => setState((s) => ({ ...s, minutes: on ? 60 : 10 }))}
        />
      ),
    },
    {
      key: chapter01Keys.whatIfs.alone,
      active: state.alone,
      control: <Toggle label="岛上的人数" options={['10 个人', '只剩阿渔']} value={state.alone} onChange={(alone) => setState((s) => ({ ...s, alone }))} />,
    },
    {
      key: chapter01Keys.whatIfs.net,
      active: state.hasNet,
      control: <Toggle label="渔网" options={['没有', '有渔网']} value={state.hasNet} onChange={(hasNet) => setState((s) => ({ ...s, hasNet }))} />,
    },
  ];

  return (
    <div className="space-y-4">
      <Blocks blocks={script.steps['改一个变量']} />
      <div className="space-y-2.5">
        {rows.map((row) => {
          const w = whatIf(row.key);
          return (
            <div key={row.key} className={`rounded-xl border p-3 ${row.active ? 'border-fd-primary/40 bg-fd-primary/[0.05]' : 'border-fd-border'}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium">{m.if}{w?.change}</span>
                {row.control}
              </div>
              {row.active && w ? (
                <div className="mt-2 text-sm">
                  <Blocks blocks={w.body} />
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {changed > 1 ? <p className="text-xs text-fd-muted-foreground"><WorldText source="一次只改一个条件，更容易看清变化是它造成的。" /></p> : null}
      <Tiles result={result} />
      <People result={result} />
    </div>
  );
}
