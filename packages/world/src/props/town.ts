import { createRandom } from '@world-os/sim';
import { BoxGeometry, BufferGeometry, ConeGeometry, CylinderGeometry, DodecahedronGeometry, IcosahedronGeometry, SphereGeometry, TorusGeometry } from 'three';
import { cached, jitter, merge, part } from '../art/build.ts';
import { propColors } from '../art/palette.ts';
import { gable } from './village.ts';

/*
 * 第三阶段（农田、城市、工厂）起的道具：麦田、粮仓、作坊、码头、商船和战船、蒸汽机、工厂、布匹、
 * 铁轨、火车、银箱，以及远处的邻岛。
 */

const cache = new Map<string, BufferGeometry>();

const wheat = ['#8a6a44', '#7fae4a', '#e0bb4f', '#a89060'];

/**
 * 一块 1 米见方的麦田。大片的田由很多块拼起来，每块贴着地面放，坡上看起来像梯田。
 * variant 0：刚翻过的土；1：绿油油的麦苗；2：金黄的麦子；3：旱死的麦苗。
 * 土块往下多埋 0.85 米，坡上相邻两块高低不同时不会露缝。
 */
export function fieldGeometry(variant = 0): BufferGeometry {
  const v = variant % 4;
  return cached(cache, `field:${v}`, () => {
    const parts = [part(new BoxGeometry(1.02, 0.9, 1.02), '#7a5a3a', { position: [0, -0.41, 0] })];
    for (const z of [-0.25, 0.25]) {
      if (v === 0) {
        parts.push(part(new BoxGeometry(0.96, 0.08, 0.2), '#8f6b45', { position: [0, 0.08, z] }));
        continue;
      }
      const height = v === 1 ? 0.25 : v === 2 ? 0.55 : 0.18;
      parts.push(part(new BoxGeometry(0.96, height, 0.3), wheat[v], { position: [0, 0.04 + height / 2, z] }));
      if (v === 2) parts.push(part(new BoxGeometry(0.96, 0.1, 0.34), '#f0cf66', { position: [0, 0.09 + height, z] }));
    }
    return merge(parts);
  });
}

/** 粮仓：圆形的石墙、尖顶，门口一架梯子 */
export function granaryGeometry(): BufferGeometry {
  return cached(cache, 'granary', () =>
    merge([
      part(new CylinderGeometry(1.1, 1.2, 2.2, 10), '#cdbb98', { position: [0, 1.1, 0] }),
      part(new CylinderGeometry(1.22, 1.22, 0.12, 10), propColors.stone, { position: [0, 0.8, 0] }),
      part(new ConeGeometry(1.45, 1.3, 10), propColors.thatch, { position: [0, 2.85, 0] }),
      part(new BoxGeometry(0.6, 0.9, 0.08), propColors.woodDark, { position: [0, 0.45, 1.16] }),
    ]),
  );
}

const plaster = ['#e2d3b8', '#d6c3a0', '#e8dcc6', '#cbb48e'];
const tiles = ['#9a4e3a', '#7d5a45', '#a4633e', '#6c4a3a'];

/** 城里的作坊：两层的房子，一楼开着门面挂着布篷，屋顶一根小烟囱 */
export function workshopGeometry(variant = 0): BufferGeometry {
  return cached(cache, `workshop:${variant % 4}`, () => {
    const k = variant % 4;
    return merge([
      part(new BoxGeometry(2.8, 2.8, 2.4), plaster[k], { position: [0, 1.4, 0] }),
      part(gable(3.1, 2.7, 1.1), tiles[k], { position: [0, 2.8, 0] }),
      part(new BoxGeometry(0.35, 0.9, 0.35), propColors.stone, { position: [0.8, 3.5, -0.4] }),
      part(new BoxGeometry(1.2, 1.2, 0.06), propColors.woodDark, { position: [0, 0.6, 1.22] }),
      part(new BoxGeometry(2.6, 0.06, 0.8), ['#c24a3a', '#3a7ab0', '#d9a441', '#4f8f5a'][k], { position: [0, 1.5, 1.55], rotation: [0.35, 0, 0] }),
    ]);
  });
}

/** 码头：伸进海里的木栈桥，长 8 米，两排木桩 */
export function pierGeometry(): BufferGeometry {
  return cached(cache, 'pier', () => {
    const parts = [part(new BoxGeometry(2, 0.15, 8), propColors.wood, { position: [0, 0.9, 4] })];
    for (let i = 0; i < 5; i++) {
      for (const x of [-0.9, 0.9]) parts.push(part(new CylinderGeometry(0.1, 0.12, 1.8, 6), propColors.woodDark, { position: [x, 0, 0.3 + i * 1.9] }));
    }
    return merge(parts);
  });
}

/** 远洋大船：长 7 米，两根桅杆。variant 0：商船（白帆）；1：战船（红帆，船舷一排炮口）；2：邻岛的战船（黑帆） */
export function shipGeometry(variant = 0): BufferGeometry {
  const v = variant % 3;
  return cached(cache, `ship:${v}`, () => {
    const sail = ['#f4f0e6', '#b8453a', '#3a3a3a'][v];
    const hull = v === 0 ? propColors.woodDark : '#5a3f2e';
    const parts = [
      part(new BoxGeometry(2, 1, 6), hull, { position: [0, 0.5, 0] }),
      part(new ConeGeometry(1, 1.6, 4), hull, { position: [0, 0.5, 3.7], rotation: [Math.PI / 2, Math.PI / 4, 0], scale: [1, 1, 0.5] }),
      part(new BoxGeometry(1.8, 0.6, 1.4), propColors.wood, { position: [0, 1.3, -2.2] }),
    ];
    for (const [z, h] of [[1.2, 4.2], [-0.8, 3.6]] as const) {
      parts.push(
        part(new CylinderGeometry(0.07, 0.09, h, 5), propColors.wood, { position: [0, 1 + h / 2, z] }),
        part(new BoxGeometry(2.2, h * 0.55, 0.05), sail, { position: [0, 1.3 + h * 0.45, z + 0.12] }),
      );
    }
    if (v > 0) {
      for (let i = 0; i < 4; i++) {
        for (const x of [-1.02, 1.02]) parts.push(part(new BoxGeometry(0.06, 0.2, 0.3), '#222222', { position: [x, 0.7, -1.8 + i * 1.1] }));
      }
    }
    return merge(parts);
  });
}

/** 蒸汽机：一口横放的锅炉、一根烟囱、一个大飞轮 */
export function engineGeometry(): BufferGeometry {
  return cached(cache, 'engine', () =>
    merge([
      part(new BoxGeometry(2.4, 0.3, 1.2), propColors.stone, { position: [0, 0.15, 0] }),
      part(new CylinderGeometry(0.5, 0.5, 1.8, 10), '#4a4f55', { position: [-0.2, 0.8, 0], rotation: [0, 0, Math.PI / 2] }),
      part(new CylinderGeometry(0.12, 0.14, 1.6, 6), '#3a3d42', { position: [-0.9, 1.9, 0] }),
      part(new TorusGeometry(0.6, 0.07, 5, 14), '#8a3a2e', { position: [1, 0.9, 0.45] }),
      part(new CylinderGeometry(0.08, 0.08, 0.5, 6), '#8a8f96', { position: [1, 0.9, 0.3], rotation: [Math.PI / 2, 0, 0] }),
    ]),
  );
}

/** 工厂：砖墙、锯齿形的屋顶、一根高烟囱冒着烟。variant 1 是关了门的作坊（没有烟） */
export function factoryGeometry(variant = 0): BufferGeometry {
  const v = variant % 2;
  return cached(cache, `factory:${v}`, () => {
    // 石头地基往下多埋一截：盖在坡上时低的一边不会悬空
    const parts = [part(new BoxGeometry(6.3, 1.4, 4.3), propColors.stone, { position: [0, -0.5, 0] }), part(new BoxGeometry(6, 2.6, 4), '#a8583e', { position: [0, 1.3, 0] })];
    for (let i = 0; i < 3; i++) parts.push(part(gable(2, 4, 0.9), '#6f6a66', { position: [-2 + i * 2, 2.6, 0] }));
    parts.push(part(new CylinderGeometry(0.3, 0.4, 5.5, 8), '#8f4a36', { position: [2.4, 2.75, -1.4] }));
    parts.push(part(new BoxGeometry(1.4, 1.6, 0.06), propColors.woodDark, { position: [-1.2, 0.8, 2.02] }));
    if (v === 0) {
      const random = createRandom(9100);
      for (let i = 0; i < 4; i++) {
        parts.push(part(jitter(new IcosahedronGeometry(0.4 + i * 0.12, 0), 0.08, random.next), '#d6d3cf', { position: [2.4 + i * 0.35, 6 + i * 0.55, -1.4 - i * 0.2] }));
      }
    }
    return merge(parts);
  });
}

/** 一匹布：卷起来的布卷。variant 换颜色 */
export function clothGeometry(variant = 0): BufferGeometry {
  const colors = ['#c24a3a', '#3a7ab0', '#e0bb4f', '#4f8f5a', '#e8e2d0'];
  return cached(cache, `cloth:${variant % colors.length}`, () =>
    merge([part(new CylinderGeometry(0.12, 0.12, 0.6, 8), colors[variant % colors.length], { position: [0, 0.12, 0], rotation: [0, 0, Math.PI / 2] })]),
  );
}

/** 一段铁轨，长 2 米：枕木加两条钢轨 */
export function railGeometry(): BufferGeometry {
  return cached(cache, 'rail', () => {
    const parts = [part(new BoxGeometry(1.6, 0.05, 2.05), '#8d8577', { position: [0, 0.025, 0] })];
    for (let i = 0; i < 4; i++) parts.push(part(new BoxGeometry(1.4, 0.08, 0.2), propColors.woodDark, { position: [0, 0.09, -0.75 + i * 0.5] }));
    for (const x of [-0.45, 0.45]) parts.push(part(new BoxGeometry(0.08, 0.08, 2.05), '#5d6168', { position: [x, 0.17, 0] }));
    return merge(parts);
  });
}

/** 火车头：锅炉、驾驶室、烟囱，车头朝 +Z */
export function trainGeometry(): BufferGeometry {
  return cached(cache, 'train', () =>
    merge([
      part(new BoxGeometry(1.3, 0.3, 4), '#2e2e30', { position: [0, 0.45, 0] }),
      part(new CylinderGeometry(0.55, 0.55, 2.4, 10), '#2f5a44', { position: [0, 1.1, 0.6], rotation: [Math.PI / 2, 0, 0] }),
      part(new BoxGeometry(1.3, 1.5, 1.2), '#7a2e2a', { position: [0, 1.35, -1.3] }),
      part(new BoxGeometry(1.5, 0.12, 1.4), '#2e2e30', { position: [0, 2.15, -1.3] }),
      part(new CylinderGeometry(0.16, 0.22, 0.8, 8), '#2e2e30', { position: [0, 1.95, 1.4] }),
      ...[-1.3, 0, 1.3].flatMap((z) => [-0.62, 0.62].map((x) => part(new CylinderGeometry(0.3, 0.3, 0.12, 10), '#a33a2e', { position: [x, 0.35, z], rotation: [0, 0, Math.PI / 2] }))),
    ]),
  );
}

/** 一口装银子的箱子（第 16 章） */
export function chestGeometry(): BufferGeometry {
  return cached(cache, 'chest', () =>
    merge([
      part(new BoxGeometry(0.8, 0.5, 0.5), propColors.woodDark, { position: [0, 0.25, 0] }),
      part(new CylinderGeometry(0.25, 0.25, 0.8, 8, 1, false, 0, Math.PI), propColors.wood, { position: [0, 0.5, 0], rotation: [0, 0, Math.PI / 2] }),
      part(new BoxGeometry(0.12, 0.16, 0.04), '#d9c36a', { position: [0, 0.45, 0.26] }),
    ]),
  );
}

/**
 * 远处的邻岛：一座小岛，沙滩、山和树。直径约 16 米，放在海里当背景。
 * variant 0：赤石岛（红色的山，一座矿井）；1：北边的岛（绿色）；2：香料岛（深绿，长满香料树）。
 */
export function isletGeometry(variant = 0): BufferGeometry {
  const v = variant % 3;
  return cached(cache, `islet:${v}`, () => {
    const random = createRandom(9300 + v);
    const hill = ['#a4553e', '#6e9d48', '#3f7a3a'][v];
    const parts = [
      part(new CylinderGeometry(8, 9, 1.2, 14), '#ead6a4', { position: [0, -0.2, 0] }),
      part(jitter(new DodecahedronGeometry(6, 1), 0.6, random.next), hill, { position: [0, -1, 0], scale: [1, 0.55, 0.9] }),
    ];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + 0.3;
      parts.push(
        part(new CylinderGeometry(0.12, 0.18, 1.6, 5), propColors.trunk, { position: [Math.cos(a) * 6.2, 1, Math.sin(a) * 6.2] }),
        part(new SphereGeometry(0.8, 6, 4), v === 0 ? '#5f8f3a' : '#3f7a34', { position: [Math.cos(a) * 6.2, 2, Math.sin(a) * 6.2] }),
      );
    }
    if (v === 0) {
      // 矿井：山腰一个黑洞口和木架
      parts.push(
        part(new BoxGeometry(1.4, 1.2, 0.3), '#2a2320', { position: [0, 2.1, 3.9], rotation: [-0.4, 0, 0] }),
        part(new BoxGeometry(1.8, 0.15, 0.15), propColors.woodDark, { position: [0, 2.8, 4.1] }),
      );
    }
    return merge(parts);
  });
}
