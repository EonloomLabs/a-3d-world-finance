import type { Point } from '../kit/formations.ts';
import { spots } from './stage-one.ts';

/**
 * 集市的布局（第 4 章起）：摊位围成半圈，开口朝着镜头，摊主站在摊位后面。
 * 纯数据，第 4、5、6 章共用。
 */

export const marketCenter = spots.market;

/** 镜头从这个方位看集市（和岛上其他镜头一样从东南来） */
export const marketAzimuth = 0.55;

/** 第 k 个摊位（共 n 个）的位置：排在集市背对镜头的那一侧 */
export function stallAt(k: number, n: number, radius = 3.8): Point {
  const angle = marketAzimuth + Math.PI + (n === 1 ? 0 : (k / (n - 1) - 0.5) * 2.2);
  return { x: marketCenter.x + Math.sin(angle) * radius, z: marketCenter.z + Math.cos(angle) * radius };
}

/** 摊主站在摊位后面 */
export function behindStall(stall: Point): Point {
  return { x: stall.x + (stall.x - marketCenter.x) * 0.3, z: stall.z + (stall.z - marketCenter.z) * 0.3 };
}

/** 看点放在集市中心往摊位那边挪一点：摊位都在背对镜头的一侧 */
export const marketTarget: [number, number, number] = [
  marketCenter.x - Math.sin(marketAzimuth) * 2.2,
  marketCenter.y + 0.8,
  marketCenter.z - Math.cos(marketAzimuth) * 2.2,
];
