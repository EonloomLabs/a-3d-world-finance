import { createNoise2D, fbm } from './noise.ts';

/** 海平面高度。单位是米：岛民身高约 1.7 米。 */
export const SEA_LEVEL = 0;
/** 海床高度：海岸外迅速下沉，到这里为止。 */
export const SEABED = -4;

/** 一块平地：以 (x, z) 为中心、半径内压平到中心的高度，边缘平滑过渡。营地、资源点放在平地上 */
export interface Pad {
  x: number;
  z: number;
  radius: number;
}

export interface IslandOptions {
  seed: number;
  /** 海岸线的平均半径 */
  radius: number;
  /** 内陆平台比海滩高出多少 */
  plateau: number;
  /** 岛上唯一的山丘，泉眼在它脚下 */
  hill: { x: number; z: number; height: number; spread: number };
  pads?: Pad[];
}

export interface IslandTerrain {
  options: IslandOptions;
  /** 任意一点的地面高度。场景用它把人物和道具放在地面上。 */
  heightAt: (x: number, z: number) => number;
  /** 某个方向上，岛心到海岸线的距离 */
  coastRadius: (angle: number) => number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/** edge0 可以大于 edge1，此时曲线反向：x 从 edge0 走到 edge1，结果从 0 升到 1。 */
function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * 生成一座岛的地形。形状由几部分叠加：
 * 起伏的海岸线、一圈平缓的海滩、稍高的内陆平台、一座山丘，以及细小的地面起伏。
 */
export function createIslandTerrain(options: IslandOptions): IslandTerrain {
  const shoreNoise = createNoise2D(options.seed);
  const groundNoise = createNoise2D(options.seed + 1);

  const coastRadius = (angle: number) => {
    const cx = Math.cos(angle);
    const cz = Math.sin(angle);
    const wobble = 0.16 * shoreNoise(cx * 1.3 + 10, cz * 1.3 + 10) + 0.05 * shoreNoise(cx * 4, cz * 4);
    return options.radius * (1 + wobble);
  };

  const natural = (x: number, z: number) => {
    // d：0 在岛心，1 在海岸线
    const d = Math.hypot(x, z) / coastRadius(Math.atan2(z, x));
    // 海岸外先是一圈浅滩，透过海水能看到沙子；再往外迅速下沉到海床
    if (d >= 1) return Math.max(SEABED, 0.15 - (d - 1) * 6 - Math.max(0, d - 1.12) * 11);

    const beach = 0.15 + 0.5 * smoothstep(1, 0.8, d);
    const inland = options.plateau * smoothstep(0.82, 0.45, d);
    const { hill } = options;
    const hillHeight = hill.height * Math.exp(-((x - hill.x) ** 2 + (z - hill.z) ** 2) / (2 * hill.spread ** 2));
    const bumps = 0.6 * fbm(groundNoise, x * 0.08, z * 0.08, 3) * smoothstep(0.9, 0.5, d);
    return beach + inland + hillHeight * smoothstep(1, 0.7, d) + bumps;
  };

  const pads = (options.pads ?? []).map((pad) => ({ ...pad, height: natural(pad.x, pad.z) }));
  const heightAt = (x: number, z: number) => {
    let h = natural(x, z);
    for (const pad of pads) {
      const w = smoothstep(pad.radius * 2.8, pad.radius, Math.hypot(x - pad.x, z - pad.z));
      h += (pad.height - h) * w;
    }
    return h;
  };

  return { options, heightAt, coastRadius };
}

/** 第一阶段的荒岛：直径约 50 米，西北角有一座小山。 */
export const stageOneIsland: IslandOptions = {
  seed: 7,
  radius: 24,
  plateau: 1.4,
  hill: { x: -7, z: -6, height: 5, spread: 4.5 },
};
