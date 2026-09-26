'use client';

import { useEffect, useMemo } from 'react';
import type { StageId } from '@world-os/curriculum';
import { BackSide, Color, ShaderMaterial } from 'three';
import { stageTones } from '../art/palette.ts';

/** 渐变天空：一个从里面看的大球。远处的海面由同色的雾接到地平线上。 */
export function Sky({ stage = 1 }: { stage?: StageId }) {
  const tone = stageTones[stage];
  const material = useMemo(
    () =>
      new ShaderMaterial({
        side: BackSide,
        depthWrite: false,
        toneMapped: false,
        uniforms: {
          top: { value: new Color(tone.skyTop) },
          horizon: { value: new Color(tone.skyHorizon) },
        },
        vertexShader: /* glsl */ `
          varying vec3 vDirection;
          void main() {
            vDirection = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 top;
          uniform vec3 horizon;
          varying vec3 vDirection;
          void main() {
            float h = clamp(vDirection.y, 0.0, 1.0);
            gl_FragColor = vec4(mix(horizon, top, pow(h, 0.55)), 1.0);
            #include <colorspace_fragment>
          }
        `,
      }),
    [tone],
  );
  useEffect(() => () => material.dispose(), [material]);

  return (
    <>
      <color attach="background" args={[tone.skyHorizon]} />
      <fog attach="fog" args={[tone.skyHorizon, 90, 300]} />
      <mesh material={material} renderOrder={-1}>
        <sphereGeometry args={[500, 32, 16]} />
      </mesh>
    </>
  );
}
