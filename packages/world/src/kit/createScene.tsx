'use client';

import type { ChapterScene, SceneWorldProps } from '../engine/scene-types.ts';
import { makePanels } from './panels.tsx';
import type { KitConfig, KitState, Params } from './types.ts';

/**
 * 用工具包的配置生成一章的场景。
 * 「改一个变量」用沙盒里的参数；其余各站都用 V1 的设定（`defaults`），读者在「你来决定」里的选择贯穿全章。
 */
export function createScene<P extends Params, R>(config: KitConfig<P, R>): ChapterScene<KitState<P>> {
  const { Decide, Observe, Sandbox } = makePanels(config);

  function World({ step, part, state, setState, animate }: SceneWorldProps<KitState<P>>) {
    const sandbox = step === 'whatif';
    const params = sandbox ? state.params : config.defaults;
    const result = config.simulate(state.choice, params, sandbox);
    const Stage = config.World;
    return (
      <Stage
        step={step}
        part={part}
        choice={state.choice}
        params={params}
        result={result}
        animate={animate}
        pick={(choice) => setState((s) => ({ ...s, choice }))}
        sightline={config.shot(step, part, state)}
      />
    );
  }

  return {
    chapterId: config.chapterId,
    stage: config.stage,
    initialState: { choice: null, params: config.defaults },
    World,
    shot: config.shot,
    Decide,
    Observe,
    Sandbox,
    canAdvance: (step, state) => step !== 'decide' || state.choice !== null,
    blockedHint: () => config.blockedHint,
  };
}
