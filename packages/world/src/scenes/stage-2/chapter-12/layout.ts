import { createRandom } from '@world-os/sim';
import { along, settlement, structureAt, type Structure } from '../../../island/settlements.ts';
import { spots, terrain } from '../../../island/stage-one.ts';
import { facingTo, type Point } from '../../../kit/formations.ts';

/**
 * 第 12 章的布局（纯数据，测试直接检查）：一百年后长出来的西村、东村到西村的路、衙门和税务所。
 * 都放在岛的北半边，镜头从南边高处看过去，底部的面板挡住的是南边的海滩。
 */

const ground = terrain.heightAt;
const square = spots.camp;

/** 镜头的方位角：衙门、税务所也朝这个方向 */
export const viewAzimuth = 0.55;

/** 西村：岛的西北边。东村就是原来的村子 */
export const west: Point = { x: -17, z: -9 };
export const westCabins: Structure[] = [
  { x: -18.5, z: -11.5 },
  { x: -15.2, z: -11 },
  { x: -19.8, z: -7.8 },
  { x: -16.5, z: -6.4 },
].map((p, k) => structureAt('cabin', p.x, p.z, facingTo(p, west), k + 3, 2));

/** 从西村绕过山顶北边，到东村的广场北面 */
export const route: Point[] = [
  { x: -14.5, z: -9.2 },
  { x: -3, z: -10.5 },
  { x: 4, z: -5 },
  { x: 3.8, z: 3.2 },
];
export const roadSegments: Structure[] = route.slice(1).flatMap((b, i) => along('road', route[i], b));

/** 衙门和税务所：盖在路进东村的拐角东边 */
export const courtAt: Point = { x: 11, z: -5.5 };
export const taxAt: Point = { x: 6.8, z: -9 };
export const court = structureAt('court', courtAt.x, courtAt.z, viewAzimuth, 0, 3);
export const taxHouse = structureAt('tax-house', taxAt.x, taxAt.z, viewAzimuth, 0, 2.2);

/** 最强大的家族：衙门外面围一圈墙（后面和两侧，正面朝镜头敞开） */
export const compound: Structure[] = (() => {
  const c = Math.cos(viewAzimuth);
  const s = Math.sin(viewAzimuth);
  const local = (x: number, z: number): Point => ({ x: courtAt.x + x * c + z * s, z: courtAt.z - x * s + z * c });
  return [
    [local(-3.5, -2.8), local(3.5, -2.8)],
    [local(-3.5, -2.8), local(-3.5, 2)],
    [local(3.5, -2.8), local(3.5, 2)],
  ].flatMap(([a, b]) => along('wall', a, b, 3));
})();

/** 哪几段路修好了：修通、修了东边一半、每个村各修一小段 */
export function builtRoad(road: number): Structure[] {
  if (road >= 1) return roadSegments;
  if (road >= 0.5) return roadSegments.slice(Math.floor(roadSegments.length / 2));
  if (road > 0) return roadSegments.filter((_, i) => Math.floor(i / 2) % 3 === 0);
  return [];
}

/** 这一章可能长出来的全部建筑（不含撒在空地上的木屋） */
export const planned: Structure[] = [...westCabins, ...roadSegments, court, taxHouse, ...compound];

/** 空地：村民和新盖的木屋放在这里，不压着建筑和路。位置固定，人多了就多用几个 */
const occupied: Structure[] = [...settlement(2), ...planned];
function freeSpots(seed: number, count: number, spacing: number, margin: number, taken: Structure[] = occupied): Point[] {
  const random = createRandom(seed);
  const found: Point[] = [];
  for (let tries = 0; found.length < count && tries < 20000; tries++) {
    const angle = random.next() * Math.PI * 2;
    const r = Math.sqrt(random.next()) * terrain.coastRadius(angle) * 0.82;
    const p = { x: Math.cos(angle) * r, z: Math.sin(angle) * r };
    if (ground(p.x, p.z) < 0.5) continue;
    if (taken.some((s) => Math.hypot(s.x - p.x, s.z - p.z) < s.clear + margin)) continue;
    if (found.some((q) => Math.hypot(q.x - p.x, q.z - p.z) < spacing)) continue;
    found.push(p);
  }
  return found;
}
export const cabinSpots = freeSpots(1201, 24, 4, 2);
export const newCabins: Structure[] = cabinSpots.map((p, k) => structureAt('cabin', p.x, p.z, facingTo(p, square), k, 2));
export const crowdSpots = freeSpots(1202, 160, 1, 0.4, [...occupied, ...newCabins]);

/** 四档人口画多少：村民、新木屋、周围岛上来做生意的船 */
export const scale = {
  villagers: [10, 30, 80, 160],
  cabins: [0, 0, 10, 24],
  traders: [0, 1, 2, 3],
};

export const traderSpots: (Point & { rotation: number })[] = [
  { x: 26, z: 12, rotation: 0.4 },
  { x: 16, z: 23, rotation: -1.1 },
  { x: -24, z: 9, rotation: 2 },
];
export const pirateSpots: (Point & { rotation: number })[] = [
  { x: 10, z: -23, rotation: 1.3 },
  { x: 20, z: -17, rotation: 0.6 },
  { x: -6, z: -27, rotation: -1.4 },
];
/** 巡海的船 */
export const patrolAt: Point = { x: 2, z: -25 };
