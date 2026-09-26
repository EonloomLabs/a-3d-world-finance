import { createRandom } from '@world-os/sim';
import type { AssetId } from '../engine/asset-ids.ts';
import { createIslandTerrain, SEA_LEVEL, stageOneIsland, type IslandTerrain, type Pad } from './terrain.ts';

/**
 * 第一阶段荒岛的布局：几个有名字的地点，以及按种子撒下的树、石头和草。
 * 纯数据，不依赖渲染，场景用它放人、放道具、定镜头。
 */

export interface Spot {
  x: number;
  y: number;
  z: number;
  /** 道具或人物朝向（绕 Y 轴的弧度） */
  facing: number;
}

export type SpotId = 'landing' | 'camp' | 'fishing' | 'build' | 'spring' | 'workbench' | 'grove' | 'market';

/** 营地和三个内陆资源点的位置。它们脚下的地面压平，道具不会一半悬空 */
const flat = {
  camp: { x: 4, z: 6, radius: 3 },
  build: { x: -3, z: 6, radius: 2.8 },
  spring: { x: -2.4, z: -1.8, radius: 2 },
  workbench: { x: 6, z: -1.5, radius: 1.8 },
  market: { x: 12, z: 10, radius: 3.2 },
} satisfies Record<string, Pad>;

export const terrain: IslandTerrain = createIslandTerrain({ ...stageOneIsland, pads: Object.values(flat) });

function at(x: number, z: number, facing = 0): Spot {
  return { x, y: terrain.heightAt(x, z), z, facing };
}

/** 海岸线上某个方向、离岛心 d 倍海岸半径的一点，朝向大海 */
function onShore(angle: number, d: number): Spot {
  const r = terrain.coastRadius(angle) * d;
  return at(Math.cos(angle) * r, Math.sin(angle) * r, Math.PI / 2 - angle);
}

/**
 * 默认镜头从东南方（+x、+z）看过来，所以故事发生的地方都放在朝向镜头的一侧：
 * 岛民在东南的海滩上岸，营地在岛心偏南，四个资源点围着营地，果树林在东北。
 */
export const spots: Record<SpotId, Spot> = {
  landing: onShore(Math.PI / 4, 0.9),
  camp: at(flat.camp.x, flat.camp.z),
  fishing: onShore(0.15, 0.97),
  build: at(flat.build.x, flat.build.z, 0.4),
  spring: at(flat.spring.x, flat.spring.z, 0.6),
  workbench: at(flat.workbench.x, flat.workbench.z, -0.5),
  grove: at(9, -9),
  /** 集市空地：第 4 章起大家在这里交换 */
  market: at(flat.market.x, flat.market.z),
};

/** 四个资源点，对应第 1 章「冲突」里的四件事 */
export const resourceSpots = {
  fish: 'fishing',
  build: 'build',
  water: 'spring',
  tools: 'workbench',
} as const satisfies Record<string, SpotId>;

export interface Placed {
  asset: AssetId;
  variant: number;
  x: number;
  y: number;
  z: number;
  rotation: number;
  scale: number;
}

const keepClear = 3.5;
/** 集市周围要站一圈人、摆一圈摊位，树离得更远一些，不挡镜头 */
const extraClear: Partial<Record<SpotId, number>> = { market: 8 };

function clearOfSpots(x: number, z: number, radius = keepClear) {
  return (Object.entries(spots) as [SpotId, Spot][]).every(
    ([id, s]) => id === 'grove' || Math.hypot(s.x - x, s.z - z) > Math.max(radius, extraClear[id] ?? 0),
  );
}

/** 撒植物和石头：确定的种子，同一座岛永远长一个样。 */
export function scatterStageOne(seed = 11): Placed[] {
  const random = createRandom(seed);
  const placed: Placed[] = [];
  const spaced = (x: number, z: number, gap: number) => placed.every((p) => Math.hypot(p.x - x, p.z - z) > gap);

  const put = (asset: AssetId, variants: number, x: number, z: number, scale = 1) => {
    placed.push({
      asset,
      variant: random.int(0, variants - 1),
      x,
      y: terrain.heightAt(x, z),
      z,
      rotation: random.next() * Math.PI * 2,
      scale: scale * (0.85 + random.next() * 0.3),
    });
  };

  // 棕榈树沿着海滩长一圈
  for (let tries = 0; tries < 400 && placed.length < 26; tries++) {
    const angle = random.next() * Math.PI * 2;
    const d = 0.78 + random.next() * 0.14;
    const r = terrain.coastRadius(angle) * d;
    const x = Math.cos(angle) * r;
    const z = Math.sin(angle) * r;
    if (terrain.heightAt(x, z) > SEA_LEVEL + 0.4 && clearOfSpots(x, z, 5) && spaced(x, z, 2.6)) put('palm', 4, x, z);
  }

  // 果树林：围着林子中心的七棵果树
  const { grove } = spots;
  for (let i = 0; i < 7; i++) {
    const angle = (i / 7) * Math.PI * 2 + random.next() * 0.4;
    const r = i === 0 ? 0 : 2.4 + random.next() * 1.6;
    put('fruit-tree', 3, grove.x + Math.cos(angle) * r, grove.z + Math.sin(angle) * r);
  }

  // 灌木、石头、草丛：内陆随机撒
  const inland = (asset: AssetId, variants: number, count: number, gap: number, minHeight: number) => {
    let n = 0;
    for (let tries = 0; tries < count * 30 && n < count; tries++) {
      const angle = random.next() * Math.PI * 2;
      const r = terrain.coastRadius(angle) * Math.sqrt(random.next()) * 0.85;
      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      if (terrain.heightAt(x, z) > minHeight && clearOfSpots(x, z) && spaced(x, z, gap)) {
        put(asset, variants, x, z);
        n++;
      }
    }
  };
  inland('bush', 4, 18, 1.6, 0.8);
  inland('rock', 4, 14, 1.4, 0.3);
  inland('grass', 4, 60, 0.8, 0.9);

  return placed;
}
