'use client';

import { Asset } from '../engine/assets.tsx';
import type { Point } from './formations.ts';
import { PlaceLabel, type Ground } from './staging.tsx';

/*
 * 把数字搬到岛上：一截截叠起来的柱子（开店要的钱、银行账本的两边），一排高低不同的柱子（价格、利率）。
 * 柱子的高度就是数值：metre 是 1 米代表多少。
 */

export interface TowerPart {
  value: number;
  /** 柱子的颜色（见 barGeometry） */
  variant: number;
  label?: string;
}

/** 每一截从多高开始、有多高 */
function stack(parts: TowerPart[], metre: number) {
  const heights = parts.map((p) => Math.max(0, p.value) / metre);
  return parts.map((p, i) => ({ ...p, key: i, h: heights[i], y: heights.slice(0, i).reduce((sum, h) => sum + h, 0) }));
}

/**
 * 一座柱子塔：几截叠在一起，每截旁边写着是什么、多少；顶上写总的标题。
 * labelOffset 把每截的标签挪到柱子一侧，两座塔挨着时标签不会叠在一起。
 */
export function Tower({
  at,
  ground,
  metre,
  parts,
  title,
  width = 1,
  labelOffset = { x: 0, z: 0 },
}: {
  at: Point;
  ground: Ground;
  metre: number;
  parts: TowerPart[];
  title?: string;
  width?: number;
  labelOffset?: Point;
}) {
  const base = ground(at.x, at.z);
  const pieces = stack(parts, metre);
  const top = pieces.reduce((sum, p) => sum + p.h, 0);
  return (
    <>
      {pieces.map((p) =>
        p.h > 0 || p.label ? (
          <group key={p.key}>
            {/* 高度是 0（比如自己的钱亏成了负数）时只写标签 */}
            {p.h > 0 ? <Asset asset="bar" variant={p.variant} position={[at.x, base + p.y, at.z]} scale={[width, p.h, width]} /> : null}
            {p.label ? (
              <PlaceLabel id={`tower:${title ?? ''}:${at.x}:${p.key}`} text={p.label} at={{ x: at.x + labelOffset.x, z: at.z + labelOffset.z }} ground={ground} height={p.y + Math.max(p.h / 2, 0.3)} />
            ) : null}
          </group>
        ) : null,
      )}
      {title ? <PlaceLabel id={`tower:${title}:${at.x}:title`} text={title} at={at} ground={ground} height={top + 0.6} /> : null}
    </>
  );
}

/** 一排柱子：从左到右排开，每根下面（或者上面）写着名字和数值 */
export function Columns({
  from,
  step,
  ground,
  metre,
  values,
  id,
}: {
  from: Point;
  /** 相邻两根柱子之间的间隔（米） */
  step: Point;
  ground: Ground;
  metre: number;
  values: { value: number; variant: number; label?: string }[];
  id: string;
}) {
  return (
    <>
      {values.map((v, i) => {
        const p = { x: from.x + step.x * i, z: from.z + step.z * i };
        const h = Math.max(0.02, v.value / metre);
        return (
          <group key={i}>
            <Asset asset="bar" variant={v.variant} position={[p.x, ground(p.x, p.z), p.z]} scale={[0.8, h, 0.8]} />
            {v.label ? <PlaceLabel id={`${id}:${i}`} text={v.label} at={p} ground={ground} height={h + 0.5} /> : null}
          </group>
        );
      })}
    </>
  );
}

/** 两点之间的一根细长连线（航线、兑换关系）：用柱子拉长、放倒，浮在 y 这个高度 */
export function Beam({ from, to, y, width = 0.25, variant = 4 }: { from: Point; to: Point; y: number; width?: number; variant?: number }) {
  const dx = to.x - from.x;
  const dz = to.z - from.z;
  const length = Math.hypot(dx, dz);
  if (length === 0) return null;
  // 柱子 0.8 米见方、从底往上 1 米高：绕 X 轴放倒后朝 +Z，再绕 Y 轴转向终点，从起点一直伸到终点
  return (
    <Asset
      asset="bar"
      variant={variant}
      position={[from.x, y, from.z]}
      rotation={[Math.PI / 2, Math.atan2(dx, dz), 0, 'YXZ']}
      scale={[width / 0.8, length, width / 0.8]}
    />
  );
}
