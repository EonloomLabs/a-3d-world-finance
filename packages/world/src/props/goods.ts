import {
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  OctahedronGeometry,
  SphereGeometry,
  TorusGeometry,
} from 'three';
import { cached, merge, part } from '../art/build.ts';
import { propColors } from '../art/palette.ts';

/*
 * 小物件：岛上交换、计数用的东西。都很小（一个巴掌左右），常常成堆摆放，所以面数尽量少。
 * 第 6 章「钱的样子」的时间轴也在这里：贝壳、金银、纸币、银行卡、手机、稳定币。
 */

const cache = new Map<string, BufferGeometry>();

/** 一条鱼：纺锤形的身子加一个三角尾巴，头朝 +X */
export function fishGeometry(): BufferGeometry {
  return cached(cache, 'fish', () =>
    merge([
      part(new IcosahedronGeometry(0.12, 0), '#8fb3c4', { position: [0, 0.07, 0], scale: [1.7, 0.6, 0.45] }),
      part(new ConeGeometry(0.09, 0.14, 3), '#6f95a8', { position: [-0.24, 0.07, 0], rotation: [0, 0, Math.PI / 2] }),
    ]),
  );
}

/** 椰子 */
export function coconutGeometry(): BufferGeometry {
  return cached(cache, 'coconut', () => merge([part(new IcosahedronGeometry(0.13, 0), '#6b4e2e', { position: [0, 0.12, 0] })]));
}

/** 紫贝壳：扁扁的扇形 */
export function shellGeometry(): BufferGeometry {
  return cached(cache, 'shell', () =>
    merge([part(new ConeGeometry(0.1, 0.05, 6), '#9b6fc4', { position: [0, 0.03, 0], scale: [1, 1, 0.8] })]),
  );
}

/** 金银币 */
export function coinGeometry(): BufferGeometry {
  return cached(cache, 'coin', () =>
    merge([part(new CylinderGeometry(0.08, 0.08, 0.025, 10), '#e0b43c', { position: [0, 0.0125, 0] })]),
  );
}

/** 纸币：一叠薄薄的长方形 */
export function banknoteGeometry(): BufferGeometry {
  return cached(cache, 'banknote', () =>
    merge([
      part(new BoxGeometry(0.28, 0.012, 0.14), '#7fb58a', { position: [0, 0.006, 0] }),
      part(new BoxGeometry(0.08, 0.013, 0.08), '#5f9a6c', { position: [0, 0.007, 0] }),
    ]),
  );
}

/** 银行卡 */
export function cardGeometry(): BufferGeometry {
  return cached(cache, 'card', () =>
    merge([
      part(new BoxGeometry(0.22, 0.01, 0.14), '#3f6fb5', { position: [0, 0.005, 0] }),
      part(new BoxGeometry(0.04, 0.011, 0.03), '#e0b43c', { position: [-0.06, 0.006, 0.02] }),
    ]),
  );
}

/** 手机 */
export function phoneGeometry(): BufferGeometry {
  return cached(cache, 'phone', () =>
    merge([
      part(new BoxGeometry(0.1, 0.02, 0.2), '#2a2a2e', { position: [0, 0.01, 0] }),
      part(new BoxGeometry(0.085, 0.021, 0.17), '#6fc3e8', { position: [0, 0.011, 0] }),
    ]),
  );
}

/** 稳定币：一枚发着淡光的八面体代币 */
export function tokenGeometry(): BufferGeometry {
  return cached(cache, 'token', () => merge([part(new OctahedronGeometry(0.1, 0), '#57c7a0', { position: [0, 0.1, 0] })]));
}

/**
 * 一双鞋（第 11 章）。variant 0：普通草鞋；1：鞋面缝一圈紫贝壳的贝壳鞋；
 * 2：缝两圈的新款；3：白贝壳仿做的一双。
 */
export function sandalGeometry(variant = 0): BufferGeometry {
  const v = variant % 4;
  return cached(cache, `sandal:${v}`, () => {
    const parts = [
      part(new BoxGeometry(0.1, 0.03, 0.24), propColors.thatch, { position: [-0.07, 0.015, 0] }),
      part(new BoxGeometry(0.1, 0.03, 0.24), propColors.thatch, { position: [0.07, 0.015, 0] }),
    ];
    if (v === 0) return merge(parts);
    const color = v === 3 ? '#f4efe4' : '#9b6fc4';
    const rings = v === 2 ? 2 : 1;
    for (const x of [-0.07, 0.07]) {
      // 鞋面一条贝壳色的带子：远远看去，贝壳鞋和草鞋一眼分得出
      parts.push(part(new BoxGeometry(0.11, 0.03, 0.07), color, { position: [x, 0.04, -0.03] }));
      for (let r = 0; r < rings; r++) {
        for (let k = 0; k < 3; k++) {
          parts.push(part(new IcosahedronGeometry(0.018, 0), color, { position: [x - 0.03 + k * 0.03, 0.04 + r * 0.02, -0.04 + r * 0.06] }));
        }
      }
    }
    return merge(parts);
  });
}

/** 陶罐：新来的人会烧的罐子（第 10 章） */
export function potGeometry(variant = 0): BufferGeometry {
  const v = variant % 2;
  return cached(cache, `pot:${v}`, () =>
    merge([
      part(new CylinderGeometry(0.16, 0.12, 0.08, 7), '#b5653a', { position: [0, 0.04, 0] }),
      part(new SphereGeometry(0.2, 7, 5), v === 0 ? '#c7743f' : '#a8552f', { position: [0, 0.24, 0], scale: [1, 1.1, 1] }),
      part(new CylinderGeometry(0.1, 0.13, 0.12, 7), '#b5653a', { position: [0, 0.48, 0] }),
    ]),
  );
}

/** 剪刀（阿织想要的那把） */
export function scissorsGeometry(): BufferGeometry {
  return cached(cache, 'scissors', () =>
    merge([
      part(new BoxGeometry(0.03, 0.02, 0.26), '#8a8f96', { position: [0.02, 0.01, 0.05], rotation: [0, 0.2, 0] }),
      part(new BoxGeometry(0.03, 0.02, 0.26), '#8a8f96', { position: [-0.02, 0.01, 0.05], rotation: [0, -0.2, 0] }),
      part(new TorusGeometry(0.04, 0.012, 4, 8), '#c0463a', { position: [0.05, 0.012, -0.1], rotation: [Math.PI / 2, 0, 0] }),
      part(new TorusGeometry(0.04, 0.012, 4, 8), '#c0463a', { position: [-0.05, 0.012, -0.1], rotation: [Math.PI / 2, 0, 0] }),
    ]),
  );
}

/** 集市的摊位：一张木台子，头顶一块布篷 */
export function stallGeometry(variant = 0): BufferGeometry {
  const colors = ['#d6619b', '#e2b33c', '#3fb8c8', '#8cbc5c'];
  return cached(cache, `stall:${variant}`, () =>
    merge([
      part(new BoxGeometry(1.6, 0.08, 0.8), propColors.wood, { position: [0, 0.75, 0] }),
      part(new BoxGeometry(0.08, 0.75, 0.08), propColors.woodDark, { position: [-0.7, 0.375, -0.32] }),
      part(new BoxGeometry(0.08, 0.75, 0.08), propColors.woodDark, { position: [0.7, 0.375, -0.32] }),
      part(new BoxGeometry(0.08, 0.75, 0.08), propColors.woodDark, { position: [-0.7, 0.375, 0.32] }),
      part(new BoxGeometry(0.08, 0.75, 0.08), propColors.woodDark, { position: [0.7, 0.375, 0.32] }),
      part(new BoxGeometry(0.06, 1.1, 0.06), propColors.woodDark, { position: [-0.75, 1.3, -0.4] }),
      part(new BoxGeometry(0.06, 1.1, 0.06), propColors.woodDark, { position: [0.75, 1.3, -0.4] }),
      part(new BoxGeometry(1.8, 0.05, 1.0), colors[variant % colors.length], { position: [0, 1.85, 0], rotation: [0.18, 0, 0] }),
    ]),
  );
}

/** 小树苗：种下去的椰子树或果树 */
export function saplingGeometry(): BufferGeometry {
  return cached(cache, 'sapling', () =>
    merge([
      part(new CylinderGeometry(0.03, 0.05, 0.5, 5), propColors.trunk, { position: [0, 0.25, 0] }),
      part(new ConeGeometry(0.28, 0.35, 5), propColors.leafLight, { position: [0, 0.6, 0] }),
      part(new SphereGeometry(0.16, 5, 4), '#6b4e2e', { position: [0, 0.05, 0], scale: [1.4, 0.4, 1.4] }),
    ]),
  );
}

/** 一件工具：木柄的石斧（第 3 章里阿匠做的「工具」） */
export function toolGeometry(): BufferGeometry {
  return cached(cache, 'tool', () =>
    merge([
      part(new CylinderGeometry(0.025, 0.03, 0.5, 5), propColors.wood, { position: [0, 0.03, 0], rotation: [Math.PI / 2, 0, 0] }),
      part(new BoxGeometry(0.16, 0.05, 0.1), '#8a8f96', { position: [0, 0.04, 0.22] }),
    ]),
  );
}

/** 一卷绳子（第 4 章阿禾摊位上的） */
export function ropeGeometry(): BufferGeometry {
  return cached(cache, 'rope', () =>
    merge([
      part(new TorusGeometry(0.1, 0.035, 5, 10), propColors.rope, { position: [0, 0.035, 0], rotation: [Math.PI / 2, 0, 0] }),
      part(new TorusGeometry(0.08, 0.03, 5, 10), propColors.rope, { position: [0, 0.09, 0], rotation: [Math.PI / 2, 0, 0] }),
    ]),
  );
}
