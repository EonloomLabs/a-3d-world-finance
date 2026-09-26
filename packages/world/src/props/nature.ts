import { createRandom } from '@world-os/sim';
import {
  BufferAttribute,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  IcosahedronGeometry,
  SphereGeometry,
} from 'three';
import { cached, jitter, merge, part } from '../art/build.ts';
import { propColors } from '../art/palette.ts';

/*
 * 岛上的自然物：棕榈树、果树、灌木、石头。
 * 每个函数按 variant 生成一个确定的变体（同一个 variant 永远长一个样），结果缓存复用。
 */

const cache = new Map<string, BufferGeometry>();

/**
 * 一片下垂的棕榈叶：沿叶脉取几个点，两侧向外展开，中间略微隆起成 V 形。
 * 叶尖指向 +Z，叶柄在原点。
 */
function leafGeometry(length: number, width: number, droop: number): BufferGeometry {
  const steps = 5;
  const positions: number[] = [];
  const point = (t: number) => [0, 0.35 * t * length - droop * t * t * length, t * length];
  const halfWidth = (t: number) => width * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.7;

  for (let i = 0; i < steps; i++) {
    const t0 = i / steps;
    const t1 = (i + 1) / steps;
    const [x0, y0, z0] = point(t0);
    const [x1, y1, z1] = point(t1);
    const w0 = halfWidth(t0);
    const w1 = halfWidth(t1);
    const fold = 0.25;
    for (const side of [-1, 1]) {
      const a = [x0, y0 + w0 * fold, z0];
      const b = [x0 + side * w0, y0 - w0 * fold, z0];
      const c = [x1, y1 + w1 * fold, z1];
      const d = [x1 + side * w1, y1 - w1 * fold, z1];
      positions.push(...a, ...b, ...c, ...b, ...d, ...c);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
  geometry.computeVertexNormals();
  return geometry;
}

/** 棕榈树：几节略微倾斜的树干，顶上一圈下垂的叶子。高 5–7 米。 */
export function palmGeometry(variant = 0): BufferGeometry {
  return cached(cache, `palm:${variant}`, () => {
    const random = createRandom(1000 + variant);
    const height = 5 + random.next() * 2;
    const lean = (random.next() - 0.5) * 0.5;
    const segments = 6;
    const parts: BufferGeometry[] = [];

    let x = 0;
    let y = 0;
    for (let i = 0; i < segments; i++) {
      const length = height / segments;
      const tilt = lean * (i / segments) * 1.4;
      const radius = 0.24 - i * 0.02;
      parts.push(
        part(new CylinderGeometry(radius - 0.02, radius, length * 1.02, 6), i % 2 ? propColors.trunk : '#7b5c3f', {
          position: [x + Math.sin(tilt) * length * 0.5, y + length * 0.5, 0],
          rotation: [0, 0, -tilt],
        }),
      );
      x += Math.sin(tilt) * length;
      y += Math.cos(tilt) * length;
    }

    const leaves = 7 + random.int(0, 2);
    for (let i = 0; i < leaves; i++) {
      const angle = (i / leaves) * Math.PI * 2 + random.next() * 0.3;
      const length = 2.4 + random.next() * 0.8;
      parts.push(
        part(leafGeometry(length, 0.42, 0.9 + random.next() * 0.4), i % 3 ? propColors.leaf : propColors.leafLight, {
          position: [x, y, 0],
          rotation: [0, angle, 0],
        }),
      );
    }
    // 树冠下挂几个椰子
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI * 2 + variant;
      parts.push(
        part(new IcosahedronGeometry(0.16, 0), '#6b4e2e', {
          position: [x + Math.cos(angle) * 0.22, y - 0.18, Math.sin(angle) * 0.22],
        }),
      );
    }
    return merge(parts);
  });
}

/** 果树：粗短的树干，一团圆圆的树冠，挂着橙色和红色的果子。高约 3.5 米。 */
export function fruitTreeGeometry(variant = 0): BufferGeometry {
  return cached(cache, `fruit-tree:${variant}`, () => {
    const random = createRandom(2000 + variant);
    const trunkHeight = 1.4 + random.next() * 0.4;
    const parts: BufferGeometry[] = [
      part(new CylinderGeometry(0.16, 0.24, trunkHeight, 6), propColors.trunk, { position: [0, trunkHeight / 2, 0] }),
    ];
    const crown = trunkHeight + 0.9;
    for (let i = 0; i < 4; i++) {
      const angle = (i / 4) * Math.PI * 2 + random.next();
      const r = i === 0 ? 0 : 0.55;
      parts.push(
        part(jitter(new IcosahedronGeometry(i === 0 ? 1.1 : 0.8, 0), 0.25, random.next), i % 2 ? propColors.leaf : propColors.leafLight, {
          position: [Math.cos(angle) * r, crown + (i === 0 ? 0.2 : random.next() * 0.3), Math.sin(angle) * r],
        }),
      );
    }
    for (let i = 0; i < 7; i++) {
      const angle = random.next() * Math.PI * 2;
      const up = random.next() * 0.9 - 0.2;
      parts.push(
        part(new SphereGeometry(0.13, 5, 4), i % 3 ? propColors.fruit : propColors.fruitRed, {
          position: [Math.cos(angle) * 1.05, crown + up, Math.sin(angle) * 1.05],
        }),
      );
    }
    return merge(parts);
  });
}

/** 灌木：两三团贴地的绿色。 */
export function bushGeometry(variant = 0): BufferGeometry {
  return cached(cache, `bush:${variant}`, () => {
    const random = createRandom(3000 + variant);
    const parts: BufferGeometry[] = [];
    const clumps = 2 + random.int(0, 1);
    for (let i = 0; i < clumps; i++) {
      const size = 0.45 + random.next() * 0.3;
      parts.push(
        part(jitter(new IcosahedronGeometry(size, 0), 0.15, random.next), i % 2 ? propColors.leaf : propColors.leafLight, {
          position: [(random.next() - 0.5) * 0.9, size * 0.6, (random.next() - 0.5) * 0.9],
          scale: [1, 0.75, 1],
        }),
      );
    }
    return merge(parts);
  });
}

/** 石头：压扁、扭曲过的十二面体。 */
export function rockGeometry(variant = 0): BufferGeometry {
  return cached(cache, `rock:${variant}`, () => {
    const random = createRandom(4000 + variant);
    const size = 0.5 + random.next() * 0.6;
    return merge([
      part(jitter(new DodecahedronGeometry(size, 0), size * 0.35, random.next), random.next() < 0.5 ? propColors.stone : propColors.stoneLight, {
        position: [0, size * 0.3, 0],
        rotation: [0, random.next() * Math.PI, 0],
        scale: [1, 0.6, 1],
      }),
    ]);
  });
}

/** 草丛：几片立起来的细叶。 */
export function grassTuftGeometry(variant = 0): BufferGeometry {
  return cached(cache, `grass:${variant}`, () => {
    const random = createRandom(5000 + variant);
    const parts: BufferGeometry[] = [];
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2 + random.next();
      parts.push(
        part(new ConeGeometry(0.06, 0.5 + random.next() * 0.3, 3), propColors.leafLight, {
          position: [Math.cos(angle) * 0.12, 0.3, Math.sin(angle) * 0.12],
          rotation: [(random.next() - 0.5) * 0.5, 0, (random.next() - 0.5) * 0.5],
        }),
      );
    }
    return merge(parts);
  });
}
