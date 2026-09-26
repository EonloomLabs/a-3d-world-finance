'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { useMemo } from 'react';
import { Vector3 } from 'three';
import { Walker } from '../cast/Walker.tsx';
import type { AssetId } from '../engine/asset-ids.ts';
import { useLabel } from '../engine/labels.tsx';
import { Scatter } from '../island/Scatter.tsx';
import type { Placed } from '../island/stage-one.ts';
import { pileOffsets, type Point, type Standings } from './formations.ts';

/*
 * 各章 3D 演出常用的积木：一群人、一堆东西、一个地名。
 */

export type Ground = (x: number, z: number) => number;

/** 海面：钉在海上的标签（船、远处的岛）用它当地面 */
export const seaLevel: Ground = () => 0;

/**
 * 一群岛民按站位就位；站位变了就走过去。names 决定谁头顶显示名字，notes 是名字后面的说明。
 * aliases 是这一章里的名字：第四阶段起出场的是岛民的后代（麦麦是阿禾家的），外形沿用祖辈。
 */
export function Cast({
  where,
  ground,
  animate,
  names = false,
  notes,
  aliases,
}: {
  where: Standings;
  ground: Ground;
  animate: boolean;
  names?: boolean | ((id: CharacterId) => boolean);
  notes?: Partial<Record<CharacterId, string>>;
  aliases?: Partial<Record<CharacterId, string>>;
}) {
  return (
    <>
      {cast.map(({ id }) => {
        const s = where[id];
        if (!s) return null;
        const showName = typeof names === 'function' ? names(id) : names;
        return (
          <Walker
            key={id}
            who={id}
            to={s}
            facing={s.facing}
            arrive={s.pose}
            ground={ground}
            animate={animate}
            showName={showName}
            note={notes?.[id]}
            alias={aliases?.[id]}
          />
        );
      })}
    </>
  );
}

/** 一堆同样的东西：整齐排开，数量一变就重新摆 */
export function Pile({
  asset,
  count,
  at,
  ground,
  perRow = 5,
  gap = 0.32,
  lift = 0,
  variant = 0,
}: {
  asset: AssetId;
  count: number;
  at: Point;
  ground: Ground;
  perRow?: number;
  gap?: number;
  /** 放在桌面、架子上时抬高多少 */
  lift?: number;
  variant?: number;
}) {
  const placed = useMemo<Placed[]>(() => {
    const n = Math.max(0, Math.round(count));
    return pileOffsets(n, perRow, gap).map((o, i) => {
      const x = at.x + o.x;
      const z = at.z + o.z;
      return { asset, variant, x, y: ground(x, z) + lift, z, rotation: (i * 2.4) % (Math.PI * 2), scale: 1 };
    });
  }, [asset, count, at.x, at.z, ground, perRow, gap, lift, variant]);
  return placed.length > 0 ? <Scatter placed={placed} /> : null;
}

/** 地名标签，钉在一个点的上空 */
export function PlaceLabel({ id, text, at, ground, height = 2.6 }: { id: string; text: string; at: Point; ground: Ground; height?: number }) {
  const anchor = useMemo(() => new Vector3(at.x, ground(at.x, at.z) + height, at.z), [at.x, at.z, ground, height]);
  useLabel({ id: `place:${id}`, text, kind: 'place', anchor });
  return null;
}
