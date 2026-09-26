import type { CameraShot } from './scene-types.ts';

/**
 * 把竖屏的镜头往后拉：视野角按竖直方向算，竖屏时水平方向太窄，景物会被裁掉。
 * 横屏不变；越窄拉得越远，最多拉到 1.9 倍。
 */
export function fitShot(shot: CameraShot, aspect: number): CameraShot {
  if (aspect >= 1) return shot;
  const factor = Math.min(1.9, (1 / aspect) ** 0.7);
  const [tx, ty, tz] = shot.target;
  const [px, py, pz] = shot.position;
  return { target: shot.target, position: [tx + (px - tx) * factor, ty + (py - ty) * factor, tz + (pz - tz) * factor] };
}

/** 从一个看点出发，按方位角、俯仰角和距离算出镜头。场景用它写镜头，比直接写坐标好读。 */
export function orbitShot(target: [number, number, number], azimuth: number, elevation: number, distance: number): CameraShot {
  const [tx, ty, tz] = target;
  const horizontal = Math.cos(elevation) * distance;
  return {
    target,
    position: [tx + Math.sin(azimuth) * horizontal, ty + Math.sin(elevation) * distance, tz + Math.cos(azimuth) * horizontal],
  };
}
