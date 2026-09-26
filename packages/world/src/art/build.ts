import {
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Euler,
  Matrix4,
  MeshStandardMaterial,
  Quaternion,
  Vector3,
} from 'three';
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

/**
 * 程序生成模型的工具：每个零件先上好顶点色，再合并成一个几何体。
 * 这样一棵树、一个人都只有一次绘制调用，而且所有模型共用同一个材质。
 */

export interface Placement {
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number | [number, number, number];
}

/** 一个零件：放到指定位置，整体涂成一种颜色。 */
export function part(geometry: BufferGeometry, color: string, placement: Placement = {}): BufferGeometry {
  const g = geometry.index ? geometry.toNonIndexed() : geometry;
  if (g !== geometry) geometry.dispose();

  const { position = [0, 0, 0], rotation = [0, 0, 0], scale = 1 } = placement;
  const s = typeof scale === 'number' ? [scale, scale, scale] : scale;
  g.applyMatrix4(
    new Matrix4().compose(
      new Vector3(...position),
      new Quaternion().setFromEuler(new Euler(...rotation)),
      new Vector3(s[0], s[1], s[2]),
    ),
  );

  const c = new Color(color);
  const count = g.getAttribute('position').count;
  const colors = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) c.toArray(colors, i * 3);
  g.setAttribute('color', new BufferAttribute(colors, 3));
  // 合并要求所有零件的属性一致：只保留位置和颜色，法线在合并之后统一计算
  for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'color') g.deleteAttribute(name);
  return g;
}

/** 合并零件，并重新计算法线。 */
export function merge(parts: BufferGeometry[]): BufferGeometry {
  const merged = mergeGeometries(parts);
  for (const p of parts) p.dispose();
  if (!merged) throw new Error('零件的属性不一致，无法合并');
  merged.computeVertexNormals();
  merged.computeBoundingSphere();
  return merged;
}

/** 让规整的几何体变得不规整：同一位置的顶点一起挪，面不会裂开。 */
export function jitter(geometry: BufferGeometry, amount: number, next: () => number): BufferGeometry {
  // 只按位置合并顶点：法线和 UV 不同的同位置顶点也要合成一个，挪动时才不会裂开
  const bare = new BufferGeometry().setAttribute('position', geometry.getAttribute('position'));
  if (geometry.index) bare.setIndex(geometry.index);
  const indexed = mergeVertices(bare);
  geometry.dispose();
  const position = indexed.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    position.setXYZ(
      i,
      position.getX(i) + (next() - 0.5) * amount,
      position.getY(i) + (next() - 0.5) * amount,
      position.getZ(i) + (next() - 0.5) * amount,
    );
  }
  return indexed;
}

/** 所有低多边形模型共用的材质：顶点色、平面着色、双面（叶片从下面看也要有颜色）。 */
export const lowPolyMaterial = new MeshStandardMaterial({
  vertexColors: true,
  flatShading: true,
  roughness: 0.9,
  side: DoubleSide,
});

/** 同一种模型、同一个变体只生成一次。 */
export function cached<T>(cache: Map<string, T>, key: string, create: () => T): T {
  let value = cache.get(key);
  if (!value) {
    value = create();
    cache.set(key, value);
  }
  return value;
}
