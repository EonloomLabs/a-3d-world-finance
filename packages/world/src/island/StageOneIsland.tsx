'use client';

import { StageIsland } from './StageIsland.tsx';

/** 第一阶段的荒岛：地形、海、天空，四个资源点、篝火，以及撒满全岛的树、石头和草。 */
export function StageOneIsland({ animate }: { animate: boolean }) {
  return <StageIsland stage={1} animate={animate} />;
}
