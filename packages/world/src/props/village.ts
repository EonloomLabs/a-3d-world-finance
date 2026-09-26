import { createRandom } from '@world-os/sim';
import {
  BoxGeometry,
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
 * 第二阶段（村庄）起的道具：木屋、学堂、立石、旗杆、苹果树、水渠、路、城墙、衙门、税务所、小船，
 * 以及人群里的「村民」——十位岛民以外的人，没有动作，用实例化成群摆放。
 */

const cache = new Map<string, BufferGeometry>();

/** 人字形屋顶：一个三棱柱 */
export function gable(width: number, depth: number, height: number): BufferGeometry {
  const w = width / 2;
  const d = depth / 2;
  // 两面坡 + 两个山墙三角
  const v = [
    [-w, 0, -d], [w, 0, -d], [0, height, -d],
    [-w, 0, d], [0, height, d], [w, 0, d],
    [-w, 0, -d], [0, height, -d], [0, height, d], [-w, 0, -d], [0, height, d], [-w, 0, d],
    [w, 0, -d], [w, 0, d], [0, height, d], [w, 0, -d], [0, height, d], [0, height, -d],
  ].flat();
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(v), 3));
  g.computeVertexNormals();
  return g;
}

const wallColors = ['#c89f6e', '#b98c5c', '#d2b07f', '#a97d52'];
const roofColors = ['#8a4b3a', '#6f5a3a', '#9c6b3f', '#7a4a2e'];

/** 木屋：四面墙、人字屋顶、一扇门。村庄的主要房子 */
export function cabinGeometry(variant = 0): BufferGeometry {
  return cached(cache, `cabin:${variant}`, () => {
    const random = createRandom(7000 + variant);
    const w = 2.2 + random.next() * 0.6;
    const d = 2 + random.next() * 0.4;
    const h = 1.5;
    return merge([
      part(new BoxGeometry(w, h, d), wallColors[variant % wallColors.length], { position: [0, h / 2, 0] }),
      part(gable(w + 0.4, d + 0.4, 1.1), roofColors[variant % roofColors.length], { position: [0, h, 0] }),
      part(new BoxGeometry(0.6, 1.0, 0.06), propColors.woodDark, { position: [0, 0.5, d / 2 + 0.02] }),
      part(new BoxGeometry(0.45, 0.4, 0.06), '#e8e2b8', { position: [w / 4 + 0.2, 0.9, d / 2 + 0.02] }),
    ]);
  });
}

/** 学堂：更长的木屋，门口挂一口钟 */
export function schoolGeometry(): BufferGeometry {
  return cached(cache, 'school', () =>
    merge([
      part(new BoxGeometry(4.2, 1.8, 2.6), '#d9b98a', { position: [0, 0.9, 0] }),
      part(gable(4.6, 3, 1.3), '#5d7a9a', { position: [0, 1.8, 0] }),
      part(new BoxGeometry(0.8, 1.2, 0.06), propColors.woodDark, { position: [0, 0.6, 1.32] }),
      part(new BoxGeometry(0.08, 1.4, 0.08), propColors.woodDark, { position: [2.4, 0.7, 1.4] }),
      part(new ConeGeometry(0.16, 0.22, 8, 1, true), '#c9a13a', { position: [2.4, 1.3, 1.4] }),
    ]),
  );
}

/** 立起来的石头：议事石圈用 */
export function standingStoneGeometry(variant = 0): BufferGeometry {
  return cached(cache, `standing-stone:${variant}`, () => {
    const random = createRandom(7100 + variant);
    return merge([
      part(jitter(new BoxGeometry(0.5, 1.4 + random.next() * 0.4, 0.35, 2, 3, 1), 0.08, random.next), propColors.stone, {
        position: [0, 0.75, 0],
        rotation: [0, random.next() * Math.PI, (random.next() - 0.5) * 0.12],
      }),
    ]);
  });
}

/**
 * 旗杆和旗（第 10 章）。variant 0：启明岛的旗，蓝色是大海，中间一枚紫贝壳；
 * 1：新来的人自己的旗（陶土色，一只罐子）；2：两边一起设计的新旗，两种颜色各占一半。
 */
export function flagGeometry(variant = 0): BufferGeometry {
  const v = variant % 3;
  return cached(cache, `flag:${v}`, () => {
    const pole = part(new CylinderGeometry(0.05, 0.07, 4.5, 6), propColors.woodDark, { position: [0, 2.25, 0] });
    const shell = part(new ConeGeometry(0.22, 0.12, 6), '#9b6fc4', { position: [0.82, 3.9, 0.03], rotation: [Math.PI / 2, 0, 0] });
    if (v === 1) {
      return merge([
        pole,
        part(new BoxGeometry(1.6, 1.0, 0.03), '#c7743f', { position: [0.82, 3.9, 0] }),
        part(new CylinderGeometry(0.12, 0.18, 0.34, 6), '#f0dcc0', { position: [0.82, 3.9, 0.04], rotation: [Math.PI / 2, 0, 0] }),
      ]);
    }
    if (v === 2) {
      return merge([
        pole,
        part(new BoxGeometry(0.8, 1.0, 0.03), '#3a6fb0', { position: [0.42, 3.9, 0] }),
        part(new BoxGeometry(0.8, 1.0, 0.03), '#c7743f', { position: [1.22, 3.9, 0] }),
        shell,
      ]);
    }
    return merge([pole, part(new BoxGeometry(1.6, 1.0, 0.03), '#3a6fb0', { position: [0.82, 3.9, 0] }), shell]);
  });
}

/** 苹果树：比果树更高更圆，挂着红苹果（第 7 章）。health 0–4：越小越枯黄、果子越少 */
export function appleTreeGeometry(health = 4): BufferGeometry {
  const h = Math.max(0, Math.min(4, Math.round(health)));
  return cached(cache, `apple-tree:${h}`, () => {
    const random = createRandom(7200);
    const leaf = ['#8a7a3a', '#7d8f3e', '#5f9a3e', '#4f8f3a', '#4a8a37'][h];
    const parts = [part(new CylinderGeometry(0.2, 0.3, 2, 6), propColors.trunk, { position: [0, 1, 0] })];
    for (let i = 0; i < 5; i++) {
      const angle = (i / 5) * Math.PI * 2;
      const r = i === 0 ? 0 : 0.8;
      parts.push(
        part(jitter(new IcosahedronGeometry(i === 0 ? 1.3 : 0.9, 0), 0.2, random.next), leaf, {
          position: [Math.cos(angle) * r, 2.8 + (i === 0 ? 0.4 : 0), Math.sin(angle) * r],
        }),
      );
    }
    for (let i = 0; i < h * 4; i++) {
      const angle = random.next() * Math.PI * 2;
      parts.push(
        part(new SphereGeometry(0.14, 5, 4), '#d9493a', { position: [Math.cos(angle) * 1.25, 2.4 + random.next() * 1.2, Math.sin(angle) * 1.25] }),
      );
    }
    return merge(parts);
  });
}

/** 插在地上宣布占有的木棍（第 7 章「谁先看到归谁」） */
export function stakeGeometry(): BufferGeometry {
  return cached(cache, 'stake', () =>
    merge([
      part(new CylinderGeometry(0.03, 0.04, 1.1, 5), propColors.wood, { position: [0, 0.55, 0], rotation: [0.1, 0, 0.08] }),
      part(new BoxGeometry(0.28, 0.16, 0.02), '#e8e2d0', { position: [0.12, 1.0, 0] }),
    ]),
  );
}

/** 一段路：扁平的土色长条，长 2 米 */
export function roadGeometry(): BufferGeometry {
  return cached(cache, 'road', () => merge([part(new BoxGeometry(1.6, 0.06, 2.05), '#c2a57a', { position: [0, 0.03, 0] })]));
}

/** 一段水渠：石头砌的边，中间一道水，长 2 米 */
export function channelGeometry(): BufferGeometry {
  return cached(cache, 'channel', () =>
    merge([
      part(new BoxGeometry(0.9, 0.12, 2.05), propColors.stone, { position: [0, 0.06, 0] }),
      part(new BoxGeometry(0.5, 0.13, 2.06), propColors.spring, { position: [0, 0.07, 0] }),
    ]),
  );
}

/** 一段城墙，长 3 米，带垛口 */
export function wallGeometry(): BufferGeometry {
  return cached(cache, 'wall', () => {
    const parts = [part(new BoxGeometry(3, 1.8, 0.7), '#b4a894', { position: [0, 0.9, 0] })];
    for (let i = 0; i < 4; i++) parts.push(part(new BoxGeometry(0.45, 0.35, 0.72), '#a89c88', { position: [-1.1 + i * 0.73, 1.97, 0] }));
    return merge(parts);
  });
}

/** 衙门（断案、管事的地方）：台阶、四根柱子、平屋顶 */
export function courtGeometry(): BufferGeometry {
  return cached(cache, 'court', () => {
    const parts = [
      part(new BoxGeometry(4, 0.3, 3), '#cfc5b3', { position: [0, 0.15, 0] }),
      part(new BoxGeometry(3.2, 2, 2), '#e6dccb', { position: [0, 1.3, -0.3] }),
      part(gable(4.2, 3.2, 0.9), '#6f5a4a', { position: [0, 2.3, 0] }),
    ];
    for (let i = 0; i < 4; i++) parts.push(part(new CylinderGeometry(0.12, 0.12, 2, 6), '#f0e8da', { position: [-1.4 + i * 0.93, 1.3, 1.2] }));
    return merge(parts);
  });
}

/** 税务所：小木屋门口一张桌子和一杆秤 */
export function taxHouseGeometry(): BufferGeometry {
  return cached(cache, 'tax-house', () =>
    merge([
      part(new BoxGeometry(2.4, 1.6, 2), '#c9a878', { position: [0, 0.8, 0] }),
      part(gable(2.8, 2.4, 0.9), '#4f6a54', { position: [0, 1.6, 0] }),
      part(new BoxGeometry(1.2, 0.08, 0.6), propColors.wood, { position: [0, 0.75, 1.5] }),
      part(new CylinderGeometry(0.03, 0.03, 0.8, 5), propColors.woodDark, { position: [0.4, 1.15, 1.5] }),
      part(new BoxGeometry(0.5, 0.03, 0.03), propColors.woodDark, { position: [0.4, 1.55, 1.5] }),
    ]),
  );
}

/** 小船：船身加一根桅杆和一面帆 */
export function boatGeometry(variant = 0): BufferGeometry {
  const sails = ['#f4f0e6', '#3a3a3a', '#d6619b'];
  return cached(cache, `boat:${variant}`, () =>
    merge([
      part(new BoxGeometry(1.2, 0.5, 3.4), propColors.woodDark, { position: [0, 0.25, 0] }),
      part(new ConeGeometry(0.6, 1.1, 4), propColors.woodDark, { position: [0, 0.25, 2.1], rotation: [Math.PI / 2, Math.PI / 4, 0], scale: [1, 1, 0.5] }),
      part(new CylinderGeometry(0.05, 0.06, 3, 5), propColors.wood, { position: [0, 1.9, 0] }),
      part(new BoxGeometry(0.04, 1.8, 1.6), sails[variant % sails.length], { position: [0.05, 2.1, 0.2] }),
    ]),
  );
}

const villagerColors = ['#b2643c', '#4f7ab8', '#8c6bb0', '#5f9a6c', '#c9a13a', '#a8504a', '#3f8f9a', '#7a7a7a'];
const skins = ['#e0b48c', '#c98e62', '#a8714a', '#f1c9a3'];

/** 村民：十位岛民以外的人，没有动作，成群摆放。身高和岛民一样 */
export function villagerGeometry(variant = 0): BufferGeometry {
  return cached(cache, `villager:${variant}`, () =>
    merge([
      part(new CylinderGeometry(0.065, 0.06, 0.58, 5), '#4a4038', { position: [-0.09, 0.29, 0] }),
      part(new CylinderGeometry(0.065, 0.06, 0.58, 5), '#4a4038', { position: [0.09, 0.29, 0] }),
      part(new CylinderGeometry(0.21, 0.18, 0.62, 6), villagerColors[variant % villagerColors.length], { position: [0, 0.9, 0] }),
      part(new CylinderGeometry(0.05, 0.05, 0.5, 5), villagerColors[variant % villagerColors.length], { position: [-0.27, 0.95, 0], rotation: [0, 0, 0.12] }),
      part(new CylinderGeometry(0.05, 0.05, 0.5, 5), villagerColors[variant % villagerColors.length], { position: [0.27, 0.95, 0], rotation: [0, 0, -0.12] }),
      part(new IcosahedronGeometry(0.19, 1), skins[variant % skins.length], { position: [0, 1.4, 0] }),
      part(new SphereGeometry(0.2, 6, 4, 0, Math.PI * 2, 0, Math.PI * 0.5), '#2b2118', { position: [0, 1.42, -0.02], rotation: [-0.35, 0, 0] }),
    ]),
  );
}

/** 木桶：装水、装粮都能用 */
export function barrelGeometry(): BufferGeometry {
  return cached(cache, 'barrel', () =>
    merge([
      part(new CylinderGeometry(0.3, 0.3, 0.8, 8), propColors.wood, { position: [0, 0.4, 0] }),
      part(new CylinderGeometry(0.31, 0.31, 0.06, 8), propColors.woodDark, { position: [0, 0.2, 0] }),
      part(new CylinderGeometry(0.31, 0.31, 0.06, 8), propColors.woodDark, { position: [0, 0.6, 0] }),
    ]),
  );
}

/** 落叶和碎枝：没人照料的树下落了一地（第 7 章） */
export function debrisGeometry(variant = 0): BufferGeometry {
  return cached(cache, `debris:${variant}`, () => {
    const random = createRandom(7300 + variant);
    const parts: BufferGeometry[] = [];
    for (let i = 0; i < 6; i++) {
      parts.push(part(new DodecahedronGeometry(0.08, 0), '#8a7a3a', { position: [(random.next() - 0.5) * 1.2, 0.03, (random.next() - 0.5) * 1.2] }));
    }
    return merge(parts);
  });
}
