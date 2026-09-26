import { along, settlement, type Structure } from '../../../island/settlements.ts';
import { terrain } from '../../../island/stage-one.ts';
import type { Point } from '../../../kit/formations.ts';

/**
 * 第 18 章的环岛铁路（纯数据，测试直接检查）。
 * 岛上建筑多，一圈铁路要绕开村子、城、码头和麦田：先沿着海岸取一圈路点，再在 1 米的网格上逐段找路。
 */

const ground = terrain.heightAt;
const occupied = settlement(3);
/**
 * 铁轨要让开的距离：建筑的占地半径是给树让位用的，比房子本身宽，这里只取七成，再留半米。
 * 用满占地半径的话，城和北边的麦田会把路全堵死。
 */
export function railClearance(s: Structure): number {
  return s.clear * 0.7 + 0.5;
}
const STEP = 1;
const HALF = 27;

function blocked(x: number, z: number): boolean {
  if (ground(x, z) < 0.5) return true;
  return occupied.some((s) => Math.hypot(s.x - x, s.z - z) < railClearance(s));
}

/** 沿着海岸的一圈路点：每个方向从外往里找第一个空着的地方 */
export function ringWaypoints(count: number): Point[] {
  const points: Point[] = [];
  for (let k = 0; k < count; k++) {
    const angle = (k / count) * Math.PI * 2;
    for (let f = 0.84; f >= 0.5; f -= 0.02) {
      const r = terrain.coastRadius(angle) * f;
      const p = { x: Math.round(Math.cos(angle) * r), z: Math.round(Math.sin(angle) * r) };
      if (!blocked(p.x, p.z)) {
        points.push(p);
        break;
      }
    }
  }
  return points;
}

/** 两个路点之间在网格上找一条最短的路（八个方向，A*） */
export function findPath(from: Point, to: Point): Point[] | null {
  const key = (x: number, z: number) => `${x},${z}`;
  const open = new Map<string, { x: number; z: number; g: number; f: number }>();
  const came = new Map<string, string>();
  const done = new Set<string>();
  const h = (x: number, z: number) => Math.hypot(to.x - x, to.z - z);
  open.set(key(from.x, from.z), { x: from.x, z: from.z, g: 0, f: h(from.x, from.z) });
  while (open.size > 0) {
    let current: { x: number; z: number; g: number; f: number } | null = null;
    for (const node of open.values()) if (!current || node.f < current.f) current = node;
    if (!current) break;
    const ck = key(current.x, current.z);
    if (current.x === to.x && current.z === to.z) {
      const path: Point[] = [];
      let k: string | undefined = ck;
      while (k) {
        const [x, z] = k.split(',').map(Number);
        path.unshift({ x, z });
        k = came.get(k);
      }
      return path;
    }
    open.delete(ck);
    done.add(ck);
    for (let dx = -STEP; dx <= STEP; dx += STEP) {
      for (let dz = -STEP; dz <= STEP; dz += STEP) {
        if (dx === 0 && dz === 0) continue;
        const x = current.x + dx;
        const z = current.z + dz;
        const nk = key(x, z);
        if (Math.abs(x) > HALF || Math.abs(z) > HALF || done.has(nk) || blocked(x, z)) continue;
        const g = current.g + Math.hypot(dx, dz);
        const known = open.get(nk);
        if (!known || g < known.g) {
          open.set(nk, { x, z, g, f: g + h(x, z) });
          came.set(nk, ck);
        }
      }
    }
  }
  return null;
}

/** 把网格上的路拉直一些：每隔几格取一个点，两点之间的直线不碰建筑就跳过中间的格子 */
function straighten(path: Point[]): Point[] {
  const clear = (a: Point, b: Point) => {
    const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.5);
    for (let i = 1; i < n; i++) if (blocked(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)) return false;
    return true;
  };
  const out: Point[] = [path[0]];
  let i = 0;
  while (i < path.length - 1) {
    let j = path.length - 1;
    while (j > i + 1 && !clear(path[i], path[j])) j--;
    out.push(path[j]);
    i = j;
  }
  return out;
}

function buildRoute(): Point[] {
  const waypoints = ringWaypoints(16);
  const route: Point[] = [];
  for (let k = 0; k < waypoints.length; k++) {
    const path = findPath(waypoints[k], waypoints[(k + 1) % waypoints.length]);
    if (!path) continue;
    const straight = straighten(path);
    route.push(...(route.length > 0 ? straight.slice(1) : straight));
  }
  return route;
}

/** 环岛铁路经过的点，首尾相接 */
export const railRoute: Point[] = buildRoute();

/** 一段段铁轨，按修的先后排好：修到几成就画前几段 */
export const railSegments: Structure[] = railRoute.flatMap((b, i) => (i === 0 ? [] : along('rail', railRoute[i - 1], b)));

/** 铁路修到哪儿：0 没动工，1 只修了一小段，2 修了三分之一（V1），3 修通 */
export function railFor(level: 0 | 1 | 2 | 3): Structure[] {
  const share = [0, 0.1, 1 / 3, 1][level];
  return railSegments.slice(0, Math.round(railSegments.length * share));
}
