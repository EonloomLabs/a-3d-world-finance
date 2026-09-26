import type { StageId } from '@world-os/curriculum';
import type { AssetId } from '../engine/asset-ids.ts';
import type { Point } from '../kit/formations.ts';
import { spots, terrain, type Placed } from './stage-one.ts';

/**
 * 各阶段岛上的建筑：同一座岛，一层层长出新东西。纯数据。
 * 每件建筑带一个占地半径，撒下的树和石头会让开这块地方。
 */

export interface Structure extends Placed {
  /** 占地半径（米），树和石头不长在这里 */
  clear: number;
}

/** 一件建筑：放在地面上，带占地半径 */
export function structureAt(asset: AssetId, x: number, z: number, rotation = 0, variant = 0, clear = 1.8, scale = 1): Structure {
  return { asset, variant, x, y: terrain.heightAt(x, z), z, rotation, scale, clear };
}

/** 朝向某个点（建筑的正面朝 +Z） */
const facing = (from: Point, to: Point) => Math.atan2(to.x - from.x, to.z - from.z);

/** 从 a 到 b 每隔 step 米放一段路或水渠，朝向沿线 */
export function along(asset: AssetId, a: Point, b: Point, step = 2): Structure[] {
  const length = Math.hypot(b.x - a.x, b.z - a.z);
  const n = Math.max(1, Math.round(length / step));
  const rotation = facing(a, b);
  return Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    return structureAt(asset, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t, rotation, 0, 0.8);
  });
}

/** 第一阶段的营地：四个资源点和篝火 */
function camp(withBuildSite: boolean): Structure[] {
  const { fishing, build, spring, workbench, camp: fire } = spots;
  return [
    structureAt('fishing-spot', fishing.x, fishing.z, fishing.facing, 0, 2.5),
    ...(withBuildSite ? [structureAt('build-site', build.x, build.z, build.facing, 0, 2.5)] : []),
    { ...structureAt('spring', spring.x, spring.z, spring.facing, 0, 2.2), y: spring.y - 0.05 },
    structureAt('workbench', workbench.x, workbench.z, workbench.facing, 0, 1.8),
    structureAt('campfire', fire.x, fire.z, 0, 0, 1.5),
  ];
}

/** 第二阶段的村庄的几个地标（各章场景会用到） */
export const village = {
  /** 村口的议事石圈（第 9 章） */
  meeting: { x: -4, z: 12 },
  /** 山顶的旗杆（第 10 章） */
  hilltop: { x: -7, z: -6 },
  /** 山坡上的苹果树（第 7 章） */
  appleTree: { x: -9.5, z: 1.5 },
  /** 学堂（第 11 章） */
  school: { x: 11, z: 2.5 },
  /** 海边晒鱼干的架子（第 8 章） */
  rack: { x: 20.5, z: 6.5 },
} satisfies Record<string, Point>;

/** 村里的木屋：围着营地（村子的广场），让开集市和东边的路 */
const cabins: Point[] = [
  { x: -0.5, z: 8.2 },
  { x: -5.5, z: 6 },
  { x: -5, z: 2 },
  { x: 1.8, z: 12.4 },
  { x: 5.5, z: 12.5 },
  { x: 0, z: 0.5 },
  { x: 8.5, z: 6.5 },
  { x: -1, z: 4.5 },
];

function villageLayer(stage: StageId): Structure[] {
  const square = spots.camp;
  const stones = Array.from({ length: 8 }, (_, k) => {
    const a = (k / 8) * Math.PI * 2;
    return structureAt('standing-stone', village.meeting.x + Math.sin(a) * 2.6, village.meeting.z + Math.cos(a) * 2.6, a, k, 0.8);
  });
  // 第五阶段起，村口的议事石圈上盖起了议事会大厅
  const meeting =
    stage >= 5
      ? [structureAt('council-hall', village.meeting.x, village.meeting.z, facing(village.meeting, square), 0, 3)]
      : [...stones, { ...structureAt('standing-stone', village.meeting.x, village.meeting.z, 0, 9, 1.5), scale: 0.6 }];
  return [
    ...cabins.map((p, k) => structureAt('cabin', p.x, p.z, facing(p, square), k, 2)),
    structureAt('school', village.school.x, village.school.z, facing(village.school, square) , 0, 3),
    ...meeting,
    structureAt('flag', village.hilltop.x, village.hilltop.z, 0.6, 0, 1),
    structureAt('apple-tree', village.appleTree.x, village.appleTree.z, 0, 4, 2),
    structureAt('fish-rack', village.rack.x, village.rack.z, facing(village.rack, square), 6, 1.2),
    // 从泉眼引到村里的水渠（第 9 章要修的就是它）
    ...along('channel', { x: spots.spring.x + 1.5, z: spots.spring.z + 1.2 }, { x: square.x - 2.4, z: square.z - 2 }),
    // 村里通往集市的路
    ...along('road', { x: square.x + 2.4, z: square.z + 1.2 }, { x: spots.market.x - 3, z: spots.market.z - 1 }),
    structureAt('boat', spots.fishing.x + 3.5, spots.fishing.z - 2, 0.3, 0, 0.5),
    structureAt('boat', spots.fishing.x + 4.5, spots.fishing.z + 2.5, -0.2, 2, 0.5),
  ];
}

/** 第三阶段的几个地标（各章场景会用到） */
export const town = {
  /** 粮仓（第 13 章） */
  granary: { x: 6.5, z: -9.5 },
  /** 城的中心：原来的集市（第 14 章） */
  center: spots.market,
  /** 码头：第一天登陆的海滩（第 16 章） */
  pier: spots.landing,
} satisfies Record<string, Point>;

/** 北边的麦田：每片田由 1 米见方的地块拼成，中心和大小（块） */
export const fieldPlots: { x: number; z: number; w: number; d: number }[] = [
  { x: -14, z: -12, w: 5, d: 4 },
  { x: 2.5, z: -12.5, w: 5, d: 4 },
  { x: -11, z: -17, w: 5, d: 3 },
  { x: -5.5, z: -17.5, w: 5, d: 3 },
  { x: 0, z: -17.5, w: 5, d: 3 },
  { x: -17, z: -7, w: 4, d: 3 },
  { x: 6, z: -15, w: 4, d: 3 },
];

/** 一片麦田的全部地块。variant 是麦子长到哪一步（见 fieldGeometry） */
export function fieldTiles(plot: (typeof fieldPlots)[number], variant: number): Structure[] {
  const tiles: Structure[] = [];
  for (let i = 0; i < plot.w; i++) {
    for (let j = 0; j < plot.d; j++) {
      tiles.push(structureAt('field', plot.x + i - (plot.w - 1) / 2, plot.z + j - (plot.d - 1) / 2, 0, variant, 0.8));
    }
  }
  return tiles;
}

/** 城里的作坊：围着原来的集市，门面朝着城中心；码头上岸那一头空着，从岸上能看到海 */
const workshops: Point[] = [
  { x: 18, z: 9.5 },
  { x: 17, z: 5 },
  { x: 11, z: 15.5 },
  { x: 7.5, z: 15.5 },
  { x: 19.5, z: 13 },
];

/** 第四阶段的金融街：占了城里三间作坊的位置 */
const financeStreet: (Point & { asset: AssetId })[] = [
  { x: 17, z: 5, asset: 'bank' },
  { x: 18, z: 9.5, asset: 'exchange' },
  { x: 19.5, z: 13, asset: 'bakery' },
];

/** 第四阶段的几个地标 */
export const street = {
  bank: financeStreet[0] as Point,
  exchange: financeStreet[1] as Point,
  bakery: financeStreet[2] as Point,
} satisfies Record<string, Point>;

/** 第六阶段的几个地标 */
export const digital = {
  /** 数据中心：盖在东北边的空地上（第三阶段的纺织作坊、第五阶段的芯片厂都在这里） */
  datacenter: { x: 11.5, z: -7 },
  /** 平台的大屏：原来的交易所 */
  screen: { x: 18, z: 9.5 },
  /** 田里和海边干活的机器人 */
  robots: [
    { x: -14, z: -9.5 },
    { x: 2.5, z: -10 },
    { x: -5.5, z: -15.5 },
    { x: 22, z: 2 },
  ] as Point[],
};

/** 第五阶段的几个地标 */
export const nation = {
  /** 储备银行（第 27 章）：在议事会大厅西边，城中心的空地留给各章摆东西 */
  reserveBank: { x: -10.5, z: 10.5 },
  /** 议事会大厅：村口原来的议事石圈 */
  councilHall: village.meeting,
  /** 集装箱港口的吊车：立在码头伸进海里的那一头 */
  crane: { x: spots.landing.x + Math.SQRT1_2 * 7.2, z: spots.landing.z + Math.SQRT1_2 * 7.2 },
  /** 码头边码集装箱的空地 */
  containers: { x: 11.8, z: 19 },
} satisfies Record<string, Point>;

/** 码头边两排集装箱，有的叠两层 */
function containerStacks(): Structure[] {
  const { x, z } = nation.containers;
  return [0, 1, 2, 3].map((k) => structureAt('container', x + (k % 2) * 1.2, z + Math.floor(k / 2) * 1.4 - 0.7, 0.2, k, 1.2));
}

/** 码头朝海的方向（第一天登陆的海滩朝着东南） */
const pierFacing = facing(spots.landing, { x: spots.landing.x * 2, z: spots.landing.z * 2 });

function townLayer(stage: StageId): Structure[] {
  const center = town.center;
  const out = { x: Math.sin(pierFacing), z: Math.cos(pierFacing) };
  const side = { x: out.z, z: -out.x };
  const shipAt = { x: town.pier.x + out.x * 6 + side.x * 2.4, z: town.pier.z + out.z * 6 + side.z * 2.4 };
  return [
    ...fieldPlots.flatMap((plot) => fieldTiles(plot, 2)),
    structureAt('granary', town.granary.x, town.granary.z, facing(town.granary, center), 0, 1.8),
    ...workshops.map((p, k) => {
      // 第四阶段起，城里的几间作坊换成了金融街：银行、交易所、港口边的面包店
      const finance = stage >= 4 ? financeStreet.find((f) => f.x === p.x && f.z === p.z) : undefined;
      // 第六阶段起，交易所的位置立起了平台的大屏
      const asset = finance && stage >= 6 && finance.asset === 'exchange' ? 'screen' : finance?.asset;
      return asset ? structureAt(asset, p.x, p.z, facing(p, center), 0, 2.4) : structureAt('workshop', p.x, p.z, facing(p, center), k, 2);
    }),
    { ...structureAt('pier', town.pier.x, town.pier.z, pierFacing, 0, 1), y: 0 },
    // 第五阶段起，码头停的是货轮，旁边立起吊车、码着集装箱；城中心旁边盖了储备银行
    ...(stage >= 5
      ? [
          { ...structureAt('freighter', shipAt.x + side.x * 1.5, shipAt.z + side.z * 1.5, pierFacing, 0, 1), y: 0 },
          { ...structureAt('crane', nation.crane.x, nation.crane.z, pierFacing, 0, 1.8), y: 0.9 },
          ...containerStacks(),
          structureAt('reserve-bank', nation.reserveBank.x, nation.reserveBank.z, facing(nation.reserveBank, village.meeting) + 0.6, 0, 2.6),
        ]
      : [{ ...structureAt('ship', shipAt.x, shipAt.z, pierFacing, 0, 1), y: 0 }]),
    // 第六阶段起，东北边盖了数据中心，田里、海边干活的是机器人
    ...(stage >= 6
      ? [
          structureAt('datacenter', digital.datacenter.x, digital.datacenter.z, 0.15, 0, 3.6),
          ...digital.robots.map((p, k) => structureAt('robot', p.x, p.z, facing(p, center), k, 0.6)),
        ]
      : []),
  ];
}

/** 某个阶段岛上的全部建筑 */
export function settlement(stage: StageId): Structure[] {
  if (stage === 1) return camp(true);
  // 第二阶段起：营地的篝火成了村子的广场，搭房子的空地盖满了木屋
  if (stage === 2) return [...camp(false), ...villageLayer(stage)];
  // 第三阶段起：北边开出了麦田，集市变成了城，登陆的海滩修了码头；第四阶段起城里有了金融街
  return [...camp(false), ...villageLayer(stage), ...townLayer(stage)];
}

/** 让开建筑：撒下的树、石头、草不长在建筑的占地范围里 */
export function clearAround(placed: Placed[], structures: Structure[]): Placed[] {
  return placed.filter((p) => structures.every((s) => Math.hypot(s.x - p.x, s.z - p.z) > s.clear + 0.6));
}

/** 各种道具挡视线的半径：棕榈树冠最大，草丛不挡 */
const blockRadius: Partial<Record<AssetId, number>> = { palm: 3.2, 'fruit-tree': 2.2, bush: 1.2, rock: 1 };

/** 视线两侧让开的范围往镜头那边张开：离看点每远 1 米，两侧多让 0.55 米，前景的树不会挤在画面边上 */
const sightlineSpread = 0.55;

/**
 * 让开镜头的视线：从镜头到看点、朝镜头张开的一片楔形里的树和石头不画，免得近景被一棵棕榈挡住半个画面。
 * 只看水平距离；看点背后的东西只让开树冠那么大。只在近景（30 米以内）生效。
 */
export function clearSightline(placed: Placed[], from: [number, number, number], to: [number, number, number]): Placed[] {
  const [bx, by, bz] = to;
  // 远景（30 米以外）又高又远，树挡不住，也不该在岛上清出一条光秃秃的走廊
  if (Math.hypot(from[0] - bx, from[1] - by, from[2] - bz) > 30) return placed;
  // 竖屏时镜头会沿视线往后拉（最多 1.9 倍），视线的起点跟着往后延
  const ax = bx + (from[0] - bx) * 1.9;
  const az = bz + (from[2] - bz) * 1.9;
  const dx = bx - ax;
  const dz = bz - az;
  const length2 = dx * dx + dz * dz || 1;
  const length = Math.sqrt(length2);
  return placed.filter((p) => {
    const radius = blockRadius[p.asset];
    if (!radius) return true;
    const t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / length2));
    const fromTarget = (1 - t) * length;
    return Math.hypot(p.x - (ax + dx * t), p.z - (az + dz * t)) > radius + fromTarget * sightlineSpread;
  });
}
