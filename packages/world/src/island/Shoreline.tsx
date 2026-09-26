'use client';

import { useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import { BufferAttribute, BufferGeometry, MeshBasicMaterial, type Mesh } from 'three';
import { propColors } from '../art/palette.ts';
import type { IslandTerrain } from './terrain.ts';

/**
 * 沿海岸线的一圈白色浪花，把沙滩和海水的交界画清楚。
 * animate 为 true 时浪花的透明度缓缓起伏。
 */
export function Shoreline({ terrain, animate }: { terrain: IslandTerrain; animate: boolean }) {
  const geometry = useMemo(() => {
    const segments = 160;
    const positions: number[] = [];
    const ring = (angle: number, d: number) => {
      const r = terrain.coastRadius(angle) * d;
      return [Math.cos(angle) * r, 0.1, Math.sin(angle) * r];
    };
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      // 水线大约在 1.025 倍海岸半径处（见 terrain.ts），浪花盖住它的两侧
      const [p0, p1, q0, q1] = [ring(a0, 1.012), ring(a1, 1.012), ring(a0, 1.07), ring(a1, 1.07)];
      positions.push(...p0, ...q0, ...p1, ...p1, ...q0, ...q1);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
    return g;
  }, [terrain]);

  const material = useMemo(
    () => new MeshBasicMaterial({ color: propColors.foam, transparent: true, opacity: 0.6, depthWrite: false }),
    [],
  );
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );

  // 每帧改透明度要经过 ref 拿到的网格，不直接改 useMemo 返回的材质
  const time = useRef(0);
  const mesh = useRef<Mesh<BufferGeometry, MeshBasicMaterial>>(null);
  useFrame((_, delta) => {
    if (!animate || !mesh.current) return;
    time.current += delta;
    mesh.current.material.opacity = 0.55 + Math.sin(time.current * 1.3) * 0.15;
  });

  return <mesh ref={mesh} geometry={geometry} material={material} renderOrder={1} />;
}
