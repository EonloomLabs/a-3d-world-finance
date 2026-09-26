'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { MeshStandardMaterial } from 'three';
import type { StageId } from '@world-os/curriculum';
import { stageTones } from '../art/palette.ts';
import { useQuality } from '../engine/quality.ts';
import { SEA_LEVEL } from './terrain.ts';

/**
 * 低多边形的海面：在顶点着色器里叠几道正弦波，配合平面着色，得到一块块转动的小斜面。
 * animate 为 false 时海面静止（「减少动态效果」）。网格的细分程度随画质档位变。
 */
export function Ocean({ animate, stage = 1 }: { animate: boolean; stage?: StageId }) {
  const { oceanSegments } = useQuality();
  const color = stageTones[stage].water;
  // 着色器的时间参数放在 ref 里：每帧都要改它，而 useMemo 返回的值不应该被改
  const time = useRef({ value: 0 });
  const material = useMemo(() => {
    const material = new MeshStandardMaterial({
      color,
      transparent: true,
      opacity: 0.72,
      flatShading: true,
      roughness: 0.3,
      metalness: 0.05,
    });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = time.current;
      shader.vertexShader = `uniform float uTime;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        transformed.z += sin(position.x * 0.32 + uTime * 0.8) * 0.1
          + sin(position.y * 0.27 - uTime * 0.6) * 0.1
          + sin((position.x + position.y) * 0.18 + uTime * 1.1) * 0.06;`,
      );
    };
    return material;
  }, [color]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame((_, delta) => {
    if (animate) time.current.value += delta;
  });

  return (
    <mesh rotation-x={-Math.PI / 2} position-y={SEA_LEVEL} material={material} receiveShadow>
      <planeGeometry args={[360, 360, oceanSegments, oceanSegments]} />
    </mesh>
  );
}
