'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { runChapter01, type Activity } from '@world-os/sim';
import { useMemo } from 'react';
import { Vector3 } from 'three';
import { Walker } from '../../../cast/Walker.tsx';
import { Asset } from '../../../engine/assets.tsx';
import { useLabel } from '../../../engine/labels.tsx';
import type { SceneWorldProps } from '../../../engine/scene-types.ts';
import type { SceneStepId } from '../../../engine/step-machine.ts';
import { StageOneIsland } from '../../../island/StageOneIsland.tsx';
import { resourceSpots, terrain } from '../../../island/stage-one.ts';
import { observeInput, resultProps, sandboxInput, spotOf, standings, type Chapter01State } from './layout.ts';

/** 四个资源点的名字（场景里的地名，不是正文） */
const placeNames: Record<Activity, string> = { fish: '渔场', build: '搭房子的空地', water: '泉眼', tools: '工具台' };

function PlaceLabel({ activity, note }: { activity: Activity; note?: string }) {
  const spot = spotOf(activity);
  const anchor = useMemo(() => new Vector3(spot.x, spot.y + 2.6, spot.z), [spot]);
  useLabel({ id: `place:${activity}`, text: note ? `${placeNames[activity]} · ${note}` : placeNames[activity], kind: 'place', anchor });
  return null;
}

/** 「你来决定」时，四个资源点可以直接点：一根看不见的柱子罩住地点 */
function PickTarget({ activity, onPick }: { activity: Activity; onPick: (activity: Activity) => void }) {
  const spot = spotOf(activity);
  return (
    <mesh
      position={[spot.x, spot.y + 1.2, spot.z]}
      onClick={(event) => {
        event.stopPropagation();
        onPick(activity);
      }}
      onPointerOver={() => (document.body.style.cursor = 'pointer')}
      onPointerOut={() => (document.body.style.cursor = '')}
    >
      <cylinderGeometry args={[2.4, 2.4, 3, 12]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  );
}

/** 哪些站显示岛民的名字：故事里要认人；读术语、看档案时不打扰 */
function showNames(step: SceneStepId, id: CharacterId) {
  if (step === 'decide') return id === 'ayu';
  return step === 'story' || step === 'conflict' || step === 'observe' || step === 'whatif';
}

export function Chapter01World({ step, state, setState, animate }: SceneWorldProps<Chapter01State>) {
  const where = standings(step, state);
  const result =
    step === 'observe' ? runChapter01(observeInput(state)) : step === 'whatif' ? runChapter01(sandboxInput(state)) : null;
  const showPlaces = step === 'conflict' || step === 'decide' || step === 'observe' || step === 'whatif';
  const activities = Object.keys(resourceSpots) as Activity[];

  return (
    <>
      <StageOneIsland animate={animate} />

      {cast.map(({ id }) => {
        const s = where[id];
        return s ? (
          <Walker
            key={id}
            who={id}
            to={s}
            facing={s.facing}
            arrive={s.pose}
            ground={terrain.heightAt}
            animate={animate}
            showName={showNames(step, id)}
          />
        ) : null;
      })}

      {result
        ? resultProps(result).map((p, i) => (
            <Asset key={`${p.asset}:${i}`} asset={p.asset} variant={p.variant} position={[p.x, p.y, p.z]} rotation-y={p.rotation} />
          ))
        : null}

      {showPlaces
        ? activities.map((activity) => (
            <PlaceLabel key={activity} activity={activity} note={activity === 'water' && result?.waterFound ? '找到水了' : undefined} />
          ))
        : null}

      {step === 'decide'
        ? activities.map((activity) => (
            <PickTarget key={activity} activity={activity} onPick={(choice) => setState((s) => ({ ...s, choice }))} />
          ))
        : null}
    </>
  );
}
