'use client';

import type { StageId } from '@world-os/curriculum';
import { stageTones } from '../art/palette.ts';
import { useQuality } from '../engine/quality.ts';

/** 天光加一轮斜射的太阳。阴影范围刚好罩住整座岛，贴图大小随画质档位变。 */
export function Lights({ stage = 1 }: { stage?: StageId }) {
  const tone = stageTones[stage];
  const { shadowMapSize } = useQuality();
  const extent = 36;
  return (
    <>
      <hemisphereLight args={[tone.skyTop, tone.ground, 1.1]} />
      <directionalLight
        position={[28, 40, 18]}
        intensity={2.4}
        color={tone.sun}
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-camera-left={-extent}
        shadow-camera-right={extent}
        shadow-camera-top={extent}
        shadow-camera-bottom={-extent}
        shadow-camera-far={120}
        shadow-bias={-0.0005}
        shadow-normalBias={0.04}
      />
    </>
  );
}
