import { createRandom } from '@world-os/sim';
import { BufferAttribute, Color, PlaneGeometry, type BufferGeometry } from 'three';
import { createNoise2D, type Noise2D } from './noise.ts';
import { terrainColors } from '../art/palette.ts';
import type { IslandTerrain } from './terrain.ts';

export interface TerrainGeometryOptions {
  /** 网格边长（米），要大于岛的直径，外圈沉在海床上 */
  size: number;
  /** 每条边的格数。格子越少，低多边形的棱角越明显 */
  segments: number;
}

/**
 * 把地形函数变成一块低多边形网格：
 * 顶点在水平方向随机错开一点，避免整齐的方格；每个三角面单独着色，得到平面着色的效果。
 */
export function buildTerrainGeometry(terrain: IslandTerrain, { size, segments }: TerrainGeometryOptions): BufferGeometry {
  const grid = new PlaneGeometry(size, size, segments, segments);
  grid.rotateX(-Math.PI / 2);

  const random = createRandom(terrain.options.seed + 2);
  const cell = size / segments;
  const half = size / 2 - 1e-6;
  const position = grid.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    let x = position.getX(i);
    let z = position.getZ(i);
    if (Math.abs(x) < half && Math.abs(z) < half) {
      x += (random.next() - 0.5) * cell * 0.7;
      z += (random.next() - 0.5) * cell * 0.7;
    }
    position.setXYZ(i, x, terrain.heightAt(x, z), z);
  }

  const geometry = grid.toNonIndexed();
  grid.dispose();
  geometry.computeVertexNormals();
  geometry.setAttribute('color', faceColors(geometry, createNoise2D(terrain.options.seed + 3), random.next));
  return geometry;
}

const palette = Object.fromEntries(
  Object.entries(terrainColors).map(([name, hex]) => [name, new Color(hex)]),
) as Record<keyof typeof terrainColors, Color>;

/**
 * 按每个三角面的平均高度和坡度选颜色。草地的深浅按噪声成片分布，再给每个面一点明暗抖动。
 */
function faceColors(geometry: BufferGeometry, patches: Noise2D, next: () => number) {
  const position = geometry.getAttribute('position');
  const normal = geometry.getAttribute('normal');
  const colors = new Float32Array(position.count * 3);
  const color = new Color();

  for (let i = 0; i < position.count; i += 3) {
    const height = (position.getY(i) + position.getY(i + 1) + position.getY(i + 2)) / 3;
    const x = (position.getX(i) + position.getX(i + 1) + position.getX(i + 2)) / 3;
    const z = (position.getZ(i) + position.getZ(i + 1) + position.getZ(i + 2)) / 3;
    // 非索引网格里，同一个面的三个顶点法线相同
    const upness = normal.getY(i);
    const roll = next();

    if (height < -0.4) color.copy(palette.seabed);
    else if (height < 0.35) color.copy(palette.wetSand);
    else if (height < 0.75) color.copy(palette.sand);
    else if (upness < 0.72 || height > 5.2) color.copy(roll < 0.5 ? palette.rock : palette.rockDark);
    else color.copy(patches(x * 0.07, z * 0.07) + (roll - 0.5) * 0.3 > 0.3 ? palette.grassDark : palette.grass);

    color.multiplyScalar(0.96 + next() * 0.06);
    for (let v = 0; v < 3; v++) color.toArray(colors, (i + v) * 3);
  }
  return new BufferAttribute(colors, 3);
}
