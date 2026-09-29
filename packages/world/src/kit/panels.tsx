'use client';

import { useEffect, useEffectEvent } from 'react';
import { Blocks } from '../engine/overlay.tsx';
import type { ScenePanelProps } from '../engine/scene-types.ts';
import type { Control, KitConfig, KitState, Params, Tile } from './types.ts';
import { useWorldText, useWorldUi } from '../engine/i18n.tsx';

/** 数字卡片 */
export function Tiles({ tiles }: { tiles: Tile[] }) {
  const translate = useWorldText();
  return (
    <div className={`grid gap-2 ${tiles.length >= 4 ? 'grid-cols-2 sm:grid-cols-4' : tiles.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
      {tiles.map((t) => (
        <div
          key={t.label}
          className={`rounded-xl border px-3 py-2 ${t.changed ? 'border-fd-primary/50 bg-fd-primary/[0.06]' : 'border-fd-border bg-fd-card'}`}
        >
          <div className="text-xs text-fd-muted-foreground">{translate(t.label)}</div>
          <div className="text-lg font-semibold tabular-nums text-fd-card-foreground">{translate(t.value)}</div>
        </div>
      ))}
    </div>
  );
}

function ControlView({
  label,
  control,
  value,
  onChange,
}: {
  label: string;
  control: Control;
  value: boolean | number;
  onChange: (value: boolean | number) => void;
}) {
  const translate = useWorldText();
  if (control.kind === 'slider') {
    return (
      <label className="flex shrink-0 items-center gap-2 text-xs">
        <input
          type="range"
          aria-label={translate(label)}
          min={control.min}
          max={control.max}
          step={control.step}
          value={Number(value)}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-32 accent-[var(--color-fd-primary)]"
        />
        <span className="min-w-14 tabular-nums">{translate(control.format(Number(value)))}</span>
      </label>
    );
  }
  return (
    <div role="group" aria-label={translate(label)} className="flex shrink-0 rounded-full border border-fd-border p-0.5 text-xs">
      {control.options.map((text, i) => {
        const on = Boolean(value) === (i === 1);
        return (
          <button
            key={text}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(i === 1)}
            className={`rounded-full px-2.5 py-1 ${on ? 'bg-fd-primary text-fd-primary-foreground' : 'text-fd-muted-foreground'}`}
          >
            {translate(text)}
          </button>
        );
      })}
    </div>
  );
}

/** 用工具包的配置生成三个交互面板 */
export function makePanels<P extends Params, R>(config: KitConfig<P, R>) {
  type Props = ScenePanelProps<KitState<P>>;
  const choiceIds = config.keys.choices;

  function Decide({ script, state, setState }: Props) {
    const m = useWorldUi();
    // 选项按 V1 里的顺序排
    const options = script.choices.filter((c) => (c.key ?? c.title) in choiceIds).map((c) => ({ id: choiceIds[c.key ?? c.title], choice: c }));
    const picked = options.find((o) => o.id === state.choice)?.choice;

    const onKey = useEffectEvent((event: KeyboardEvent) => {
      const index = Number(event.key) - 1;
      if (event.metaKey || event.ctrlKey || event.altKey || !(index >= 0 && index < options.length)) return;
      setState((s) => ({ ...s, choice: options[index].id }));
    });
    useEffect(() => {
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, []);

    return (
      <div className="space-y-3">
        <Blocks blocks={script.steps['你来决定']} />
        <div role="group" aria-label={m.options} className={`grid gap-2 ${options.length > 4 ? 'sm:grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
          {options.map(({ id, choice }, i) => (
            <button
              key={id}
              type="button"
              aria-pressed={state.choice === id}
              onClick={() => setState((s) => ({ ...s, choice: id }))}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm transition-colors ${
                state.choice === id ? 'border-fd-primary bg-fd-primary/10 font-medium text-fd-primary' : 'border-fd-border hover:border-fd-primary/40'
              }`}
            >
              {i < 9 ? <kbd className="rounded border border-fd-border px-1 text-[10px] text-fd-muted-foreground">{i + 1}</kbd> : null}
              {choice.title}
            </button>
          ))}
        </div>
        {picked ? (
          <div className="rounded-xl border border-fd-border bg-fd-card p-3">
            <Blocks blocks={picked.body} />
          </div>
        ) : null}
      </div>
    );
  }

  function Observe({ script, state, deep }: Props) {
    const result = config.simulate(state.choice, config.defaults, false);
    const Extra = config.Extra;
    return (
      <div className="space-y-4">
        <Tiles tiles={config.tiles(result, state.choice, config.defaults)} />
        {Extra ? <Extra result={result} choice={state.choice} params={config.defaults} deep={deep} sandbox={false} /> : null}
        <Blocks blocks={script.steps['观察结果']} />
      </div>
    );
  }

  function Sandbox({ script, state, setState, deep }: Props) {
    const m = useWorldUi();
    const translate = useWorldText();
    const result = config.simulate(state.choice, state.params, true);
    const baseline = config.tiles(config.simulate(state.choice, config.defaults, true), state.choice, config.defaults);
    const tiles = config.tiles(result, state.choice, state.params).map((t, i) => ({ ...t, changed: t.value !== baseline[i]?.value }));
    const specs = config.params.filter((spec) => deep || !spec.deepOnly);
    const changed = specs.filter((spec) => state.params[spec.key] !== config.defaults[spec.key]).length;
    const Extra = config.Extra;

    return (
      <div className="space-y-4">
        <Blocks blocks={script.steps['改一个变量']} />
        <div className="space-y-2.5">
          {specs.map((spec) => {
            const whatIf = spec.whatIf ? script.whatIfs.find((w) => (w.key ?? w.change).includes(spec.whatIf!)) : undefined;
            const label = whatIf ? `${m.if}${whatIf.change}` : translate(spec.label ?? spec.key);
            const active = state.params[spec.key] !== config.defaults[spec.key];
            return (
              <div key={spec.key} className={`rounded-xl border p-3 ${active ? 'border-fd-primary/40 bg-fd-primary/[0.05]' : 'border-fd-border'}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium">{label}</span>
                  <ControlView
                    label={label}
                    control={spec.control}
                    value={state.params[spec.key]}
                    onChange={(value) => setState((s) => ({ ...s, params: { ...s.params, [spec.key]: value } }))}
                  />
                </div>
                {active && whatIf ? (
                  <div className="mt-2 text-sm">
                    <Blocks blocks={whatIf.body} />
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
        {changed > 1 ? <p className="text-xs text-fd-muted-foreground">{m.oneCondition}</p> : null}
        <Tiles tiles={tiles} />
        {Extra ? <Extra result={result} choice={state.choice} params={state.params} deep={deep} sandbox /> : null}
      </div>
    );
  }

  return { Decide, Observe, Sandbox };
}
