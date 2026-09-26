import { createRandom } from '@world-os/sim';
import {
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  DodecahedronGeometry,
  IcosahedronGeometry,
  TorusGeometry,
} from 'three';
import { cached, jitter, merge, part } from '../art/build.ts';
import { propColors } from '../art/palette.ts';

/*
 * 第一阶段营地里的道具：四个资源点（渔场、搭房子的空地、泉眼、工具台），
 * 篝火，以及「观察结果」里用来表示成果的小屋、晒鱼架和渔网。
 */

const cache = new Map<string, BufferGeometry>();

function stone(size: number, color: string, seed: number, position: [number, number, number]) {
  const random = createRandom(seed);
  return part(jitter(new DodecahedronGeometry(size, 0), size * 0.3, random.next), color, {
    position,
    scale: [1, 0.55, 1],
    rotation: [0, random.next() * Math.PI, 0],
  });
}

function log(length: number, radius: number, position: [number, number, number], rotation: [number, number, number]) {
  return part(new CylinderGeometry(radius, radius, length, 6), propColors.wood, { position, rotation });
}

/** 泉眼：一圈石头围着一汪清水，水面略低于石头。 */
export function springGeometry(): BufferGeometry {
  return cached(cache, 'spring', () => {
    const parts = [part(new CylinderGeometry(1.1, 1.2, 0.12, 9), propColors.spring, { position: [0, 0.06, 0] })];
    for (let i = 0; i < 9; i++) {
      const angle = (i / 9) * Math.PI * 2;
      parts.push(stone(0.32, i % 2 ? propColors.stone : propColors.stoneLight, 60 + i, [Math.cos(angle) * 1.3, 0.12, Math.sin(angle) * 1.3]));
    }
    return merge(parts);
  });
}

/** 工具台：两块石头架起一块石板，上面放着一把石刀和一卷绳子。 */
export function workbenchGeometry(): BufferGeometry {
  return cached(cache, 'workbench', () =>
    merge([
      stone(0.35, propColors.stone, 70, [-0.55, 0.25, 0]),
      stone(0.35, propColors.stone, 71, [0.55, 0.25, 0]),
      part(new BoxGeometry(1.7, 0.14, 0.8), propColors.stoneLight, { position: [0, 0.62, 0], rotation: [0, 0.05, 0] }),
      part(new ConeGeometry(0.06, 0.45, 4), '#5f5a55', { position: [-0.3, 0.74, 0.1], rotation: [0, 0, Math.PI / 2] }),
      part(new TorusGeometry(0.16, 0.05, 4, 8), propColors.rope, { position: [0.4, 0.72, -0.05], rotation: [Math.PI / 2, 0, 0] }),
    ]),
  );
}

/** 搭房子的空地：一堆木头、两根立起来的木杆和一捆棕榈叶。 */
export function buildSiteGeometry(): BufferGeometry {
  return cached(cache, 'build-site', () =>
    merge([
      log(2.4, 0.09, [0, 0.1, 0], [0, 0, Math.PI / 2]),
      log(2.2, 0.09, [0.1, 0.27, 0.05], [0.1, 0, Math.PI / 2]),
      log(2.3, 0.09, [-0.05, 0.1, 0.2], [-0.05, 0, Math.PI / 2]),
      log(2.2, 0.07, [-0.9, 1.05, -1.1], [0.15, 0, 0.35]),
      log(2.2, 0.07, [-0.2, 1.05, -1.1], [0.15, 0, -0.35]),
      part(new ConeGeometry(0.35, 1.4, 5), propColors.thatch, { position: [1.2, 0.3, -0.6], rotation: [0, 0, Math.PI / 2] }),
    ]),
  );
}

/** 渔场：伸进浅水的几块平石头，一只竹篓。 */
export function fishingSpotGeometry(): BufferGeometry {
  return cached(cache, 'fishing-spot', () =>
    merge([
      stone(0.55, propColors.stone, 80, [0, 0.05, 0]),
      stone(0.5, propColors.stoneLight, 81, [0.9, 0, 0.5]),
      stone(0.45, propColors.stone, 82, [1.7, -0.05, 1.1]),
      part(new CylinderGeometry(0.28, 0.2, 0.45, 7, 1, true), propColors.thatch, { position: [-0.7, 0.25, -0.3] }),
    ]),
  );
}

/** 篝火：一圈石头，中间几根交叉的木柴。火焰由场景单独画（它会动）。 */
export function campfireGeometry(): BufferGeometry {
  return cached(cache, 'campfire', () => {
    const parts: BufferGeometry[] = [];
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2;
      parts.push(stone(0.18, propColors.stone, 90 + i, [Math.cos(angle) * 0.55, 0.08, Math.sin(angle) * 0.55]));
    }
    for (let i = 0; i < 3; i++) {
      const angle = (i / 3) * Math.PI;
      parts.push(log(0.9, 0.06, [0, 0.12, 0], [0, angle, Math.PI / 2 - 0.25]));
    }
    return merge(parts);
  });
}

/** 小屋：四面坡的棕榈叶屋顶，顶上扎一个木尖。表示「今晚有地方睡」。 */
export function hutGeometry(variant = 0): BufferGeometry {
  return cached(cache, `hut:${variant}`, () => {
    const random = createRandom(6000 + variant);
    const lean = (random.next() - 0.5) * 0.1;
    return merge([
      part(new ConeGeometry(1.35, 2.2, 4, 1, true), propColors.thatch, { position: [0, 1.1, 0], rotation: [0, Math.PI / 4 + lean, 0] }),
      part(new ConeGeometry(0.12, 0.35, 4), propColors.woodDark, { position: [0, 2.3, 0] }),
      part(new BoxGeometry(0.7, 1.1, 0.05), propColors.woodDark, { position: [0, 0.55, 0.93], rotation: [0.2, 0, 0] }),
    ]);
  });
}

/** 晒鱼架：两根木杆，一根横杆上挂着 count 条鱼（最多 6 条）。表示「今晚有鱼吃」。 */
export function fishRackGeometry(count: number): BufferGeometry {
  const n = Math.max(0, Math.min(6, Math.round(count)));
  return cached(cache, `fish-rack:${n}`, () => {
    const parts = [
      log(1.4, 0.05, [-0.8, 0.7, 0], [0, 0, 0]),
      log(1.4, 0.05, [0.8, 0.7, 0], [0, 0, 0]),
      log(1.8, 0.04, [0, 1.35, 0], [0, 0, Math.PI / 2]),
    ];
    for (let i = 0; i < n; i++) {
      const x = -0.6 + (i * 1.2) / Math.max(1, 5);
      parts.push(
        part(new IcosahedronGeometry(0.12, 0), '#8fb3c4', { position: [x, 1.05, 0], scale: [0.6, 1.6, 0.35] }),
        part(new ConeGeometry(0.1, 0.16, 3), '#6f95a8', { position: [x, 0.8, 0], rotation: [Math.PI, 0, 0] }),
      );
    }
    return merge(parts);
  });
}

/** 渔网：挂在两根杆子上的一张网。表示「做成了工具」。 */
export function netGeometry(): BufferGeometry {
  return cached(cache, 'net', () => {
    const parts = [log(1.8, 0.05, [-0.7, 0.9, 0], [0, 0, 0]), log(1.8, 0.05, [0.7, 0.9, 0], [0, 0, 0])];
    for (let i = 0; i < 4; i++) {
      parts.push(part(new BoxGeometry(1.4, 0.025, 0.025), propColors.rope, { position: [0, 0.6 + i * 0.3, 0] }));
    }
    for (let i = 0; i < 5; i++) {
      parts.push(part(new BoxGeometry(0.025, 0.95, 0.025), propColors.rope, { position: [-0.56 + i * 0.28, 1.05, 0] }));
    }
    return merge(parts);
  });
}
