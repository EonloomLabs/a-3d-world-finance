import type { CharacterId } from '@world-os/curriculum';
import type { Pose } from '../cast/Islander.tsx';

/*
 * 站位：一群人怎么站。纯函数，各章场景拿来组合。
 * 方向约定和人物一致：facing 是绕 Y 轴的弧度，0 朝 +Z。
 */

export interface Point {
  x: number;
  z: number;
}

export interface Standing extends Point {
  facing: number;
  pose: Pose;
}

export type Standings = Partial<Record<CharacterId, Standing>>;

/** 从 from 看向 to 的朝向 */
export function facingTo(from: Point, to: Point): number {
  return Math.atan2(to.x - from.x, to.z - from.z);
}

/** 围成一圈，面朝圆心 */
export function ring(center: Point, ids: CharacterId[], radius: number, pose: Pose = 'idle', start = 0): Standings {
  return Object.fromEntries(
    ids.map((id, k) => {
      const angle = start + (k / ids.length) * Math.PI * 2;
      const x = center.x + Math.sin(angle) * radius;
      const z = center.z + Math.cos(angle) * radius;
      return [id, { x, z, facing: angle + Math.PI, pose }];
    }),
  );
}

/** 站成一排：以 center 为中点，沿 facing 的垂直方向排开，全都面朝 facing */
export function row(center: Point, ids: CharacterId[], spacing: number, facing: number, pose: Pose = 'idle'): Standings {
  const along = { x: Math.cos(facing), z: -Math.sin(facing) };
  return Object.fromEntries(
    ids.map((id, k) => {
      const t = (k - (ids.length - 1) / 2) * spacing;
      return [id, { x: center.x + along.x * t, z: center.z + along.z * t, facing, pose }];
    }),
  );
}

/** 围在一个点的一侧（朝 toward 那一侧），站成一段弧，面朝这个点。干活、围观都用它 */
export function around(spot: Point, ids: CharacterId[], radius: number, toward: Point, pose: Pose = 'idle'): Standings {
  const base = facingTo(spot, toward);
  return Object.fromEntries(
    ids.map((id, k) => {
      const angle = base + (k - (ids.length - 1) / 2) * 0.6;
      return [id, { x: spot.x + Math.sin(angle) * radius, z: spot.z + Math.cos(angle) * radius, facing: angle + Math.PI, pose }];
    }),
  );
}

/** 一群人面朝 toward 站成几排：第一排在 front，往后每排退 gap。围观、排在摊位前都用它 */
export function crowd(front: Point, ids: CharacterId[], toward: Point, perRow = 4, gap = 1.0, pose: Pose = 'idle'): Standings {
  const facing = facingTo(front, toward);
  const back = { x: -Math.sin(facing), z: -Math.cos(facing) };
  const along = { x: Math.cos(facing), z: -Math.sin(facing) };
  const rows = Math.ceil(ids.length / perRow);
  return Object.fromEntries(
    ids.map((id, i) => {
      const r = Math.floor(i / perRow);
      const inRow = r === rows - 1 ? ids.length - r * perRow : perRow;
      // 后排错开半格，前排的人不会正好挡住后排
      const t = (i % perRow) - (inRow - 1) / 2 + (r % 2) * 0.5;
      return [id, { x: front.x + back.x * r * gap + along.x * t * gap, z: front.z + back.z * r * gap + along.z * t * gap, facing, pose }];
    }),
  );
}

/** 两人面对面站着（交换、说话） */
export function faceToFace(center: Point, a: CharacterId, b: CharacterId, gap: number, axis: number, pose: Pose = 'idle'): Standings {
  const dx = Math.sin(axis) * (gap / 2);
  const dz = Math.cos(axis) * (gap / 2);
  return {
    [a]: { x: center.x - dx, z: center.z - dz, facing: axis, pose },
    [b]: { x: center.x + dx, z: center.z + dz, facing: axis + Math.PI, pose },
  };
}

/** 把 n 件东西排成整齐的一小堆：每行 perRow 件，间隔 gap，返回相对中心的偏移 */
export function pileOffsets(n: number, perRow: number, gap: number): Point[] {
  const rows = Math.ceil(n / perRow);
  return Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / perRow);
    const inRow = r === rows - 1 ? n - r * perRow : perRow;
    const c = i % perRow;
    return { x: (c - (inRow - 1) / 2) * gap, z: (r - (rows - 1) / 2) * gap };
  });
}
