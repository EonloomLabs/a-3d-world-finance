'use client';

import { useFrame } from '@react-three/fiber';
import type { StageId } from '@world-os/curriculum';
import { useMemo, useRef } from 'react';
import type { Group } from 'three';
import { Island } from './Island.tsx';
import { Lights } from './Lights.tsx';
import { Ocean } from './Ocean.tsx';
import { Scatter } from './Scatter.tsx';
import type { CameraShot } from '../engine/scene-types.ts';
import { clearAround, clearSightline, settlement, type Structure } from './settlements.ts';
import { Shoreline } from './Shoreline.tsx';
import { Sky } from './Sky.tsx';
import { scatterStageOne, terrain } from './stage-one.ts';

/** 篝火的火苗：两个橙黄的尖锥，轻轻跳动。 */
function Flame({ animate }: { animate: boolean }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    if (!animate || !ref.current) return;
    const t = clock.elapsedTime;
    ref.current.scale.set(1 + Math.sin(t * 9) * 0.08, 1 + Math.sin(t * 13) * 0.15, 1 + Math.cos(t * 11) * 0.08);
  });
  return (
    <group ref={ref} position={[0, 0.15, 0]}>
      <mesh position={[0, 0.3, 0]}>
        <coneGeometry args={[0.22, 0.65, 5]} />
        <meshBasicMaterial color="#ffb347" />
      </mesh>
      <mesh position={[0.05, 0.22, 0.04]}>
        <coneGeometry args={[0.13, 0.4, 5]} />
        <meshBasicMaterial color="#fff1a8" />
      </mesh>
    </group>
  );
}

/**
 * 某个阶段的岛：地形、海、天空（这一阶段的色调），撒满全岛的树和石头，以及这一阶段长出来的建筑。
 * hide 里的道具不画：有的章节要自己摆（比如第 7 章按规矩画出三年后的苹果树）。只藏岛上原有的，不藏 extra。
 * extra 是这一章额外长出来的建筑（比如第 12 章修的路、衙门），和岛上原有的建筑一样，树会让开。
 * sightline 是当前镜头，镜头和看点之间的树、石头让开。
 */
export function StageIsland({
  stage,
  animate,
  hide = [],
  extra,
  sightline,
}: {
  stage: StageId;
  animate: boolean;
  hide?: string[];
  extra?: Structure[];
  /** 当前镜头：视线上的树让开 */
  sightline?: CameraShot;
}) {
  const base = useMemo(() => settlement(stage), [stage]);
  const structures = useMemo(() => (extra && extra.length > 0 ? [...base, ...extra] : base), [base, extra]);
  const around = useMemo(() => clearAround(scatterStageOne(), structures), [structures]);
  const from = sightline?.position.join(',');
  const to = sightline?.target.join(',');
  const placed = useMemo(() => {
    if (!from || !to) return around;
    return clearSightline(around, from.split(',').map(Number) as [number, number, number], to.split(',').map(Number) as [number, number, number]);
  }, [around, from, to]);
  const hideKey = hide.join(',');
  // 建筑也用实例化渲染：同一种建筑的同一个变体只画一次（第三阶段的麦田有几百块）
  // hide 只藏岛上原有的建筑，这一章自己加的（extra）照画
  const shown = useMemo(() => [...base.filter((s) => !hideKey.split(',').includes(s.asset)), ...(extra ?? [])], [base, extra, hideKey]);
  const fire = structures.find((s) => s.asset === 'campfire');

  return (
    <>
      <Sky stage={stage} />
      <Lights stage={stage} />
      <Island terrain={terrain} />
      <Ocean animate={animate} stage={stage} />
      <Shoreline terrain={terrain} animate={animate} />
      <Scatter placed={placed} />
      <Scatter placed={shown} />
      {fire ? (
        <group position={[fire.x, fire.y, fire.z]}>
          <Flame animate={animate} />
        </group>
      ) : null}
    </>
  );
}
