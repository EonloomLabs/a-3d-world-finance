'use client';

import { useEffect, useMemo } from 'react';
import { terrainColors } from '../art/palette.ts';
import { buildTerrainGeometry } from './terrain-geometry.ts';
import { SEABED, type IslandTerrain } from './terrain.ts';

/** 岛的地面，以及岛外一整片海床。 */
export function Island({ terrain }: { terrain: IslandTerrain }) {
  const geometry = useMemo(
    () => buildTerrainGeometry(terrain, { size: terrain.options.radius * 2.8, segments: 72 }),
    [terrain],
  );
  useEffect(() => () => geometry.dispose(), [geometry]);

  return (
    <group>
      <mesh geometry={geometry} castShadow receiveShadow>
        <meshStandardMaterial vertexColors flatShading roughness={0.95} />
      </mesh>
      {/* 地形网格外圈停在海床高度；再往外用一张大圆盘接上，稍微低一点，避免深度冲突 */}
      <mesh rotation-x={-Math.PI / 2} position-y={SEABED - 0.3}>
        <circleGeometry args={[420, 48]} />
        <meshStandardMaterial color={terrainColors.seabed} roughness={1} />
      </mesh>
    </group>
  );
}
