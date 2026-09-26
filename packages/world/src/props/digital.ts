import { BoxGeometry, BufferGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { cached, merge, part } from '../art/build.ts';
import { propColors } from '../art/palette.ts';

/*
 * 第六阶段（数字岛）起的道具：平台的大屏、数据中心、机器人、区块链账本上的一个个方块。
 */

const cache = new Map<string, BufferGeometry>();

/** 平台的大屏：一根高柱子托着一块亮着的屏幕，屏幕上几块彩色的「商品格子」 */
export function screenGeometry(): BufferGeometry {
  return cached(cache, 'screen', () => {
    const parts = [
      part(new BoxGeometry(2.4, 0.4, 2.4), propColors.stone, { position: [0, 0.2, 0] }),
      part(new CylinderGeometry(0.25, 0.3, 4, 8), '#5d6168', { position: [0, 2.2, 0] }),
      part(new BoxGeometry(4.4, 2.6, 0.3), '#2d3a40', { position: [0, 5.2, 0] }),
      part(new BoxGeometry(4.1, 2.3, 0.05), '#3fb8c8', { position: [0, 5.2, 0.17] }),
    ];
    const tiles = ['#f4efe4', '#e0b43c', '#d6619b', '#57c7a0', '#f4efe4', '#8c6bb0'];
    tiles.forEach((color, i) => parts.push(part(new BoxGeometry(1.1, 0.8, 0.04), color, { position: [-1.35 + (i % 3) * 1.35, 5.65 - Math.floor(i / 3) * 0.95, 0.2] })));
    return merge(parts);
  });
}

/** 数据中心：长长的矮房子，屋顶一排散热风扇，墙上一排亮着的指示灯 */
export function datacenterGeometry(): BufferGeometry {
  return cached(cache, 'datacenter', () => {
    const parts = [
      part(new BoxGeometry(7, 1.4, 4.3), propColors.stone, { position: [0, -0.4, 0] }),
      part(new BoxGeometry(6.6, 2.4, 3.8), '#d9dde0', { position: [0, 1.2, 0] }),
    ];
    for (let i = 0; i < 4; i++) {
      parts.push(
        part(new CylinderGeometry(0.55, 0.55, 0.35, 10), '#8a8f96', { position: [-2.4 + i * 1.6, 2.6, 0] }),
        part(new CylinderGeometry(0.4, 0.4, 0.37, 10), '#3a3d42', { position: [-2.4 + i * 1.6, 2.62, 0] }),
      );
    }
    for (let i = 0; i < 10; i++) parts.push(part(new BoxGeometry(0.2, 0.2, 0.04), i % 3 ? '#57c7a0' : '#3fb8c8', { position: [-2.8 + i * 0.62, 1.6, 1.92] }));
    return merge(parts);
  });
}

const robotColors = ['#e8e8ea', '#e0b43c', '#4f7ab8', '#9a9a9a'];

/** 机器人：方方正正的身子，一只圆眼睛，两条机械臂。和岛民一样高 */
export function robotGeometry(variant = 0): BufferGeometry {
  const color = robotColors[variant % robotColors.length];
  return cached(cache, `robot:${variant % robotColors.length}`, () =>
    merge([
      part(new BoxGeometry(0.16, 0.6, 0.16), '#4a4f55', { position: [-0.12, 0.3, 0] }),
      part(new BoxGeometry(0.16, 0.6, 0.16), '#4a4f55', { position: [0.12, 0.3, 0] }),
      part(new BoxGeometry(0.5, 0.6, 0.34), color, { position: [0, 0.9, 0] }),
      part(new BoxGeometry(0.1, 0.5, 0.1), '#5d6168', { position: [-0.32, 0.9, 0.05] }),
      part(new BoxGeometry(0.1, 0.5, 0.1), '#5d6168', { position: [0.32, 0.9, 0.05] }),
      part(new BoxGeometry(0.34, 0.3, 0.3), color, { position: [0, 1.4, 0] }),
      part(new SphereGeometry(0.07, 8, 6), '#3fb8c8', { position: [0, 1.42, 0.16] }),
    ]),
  );
}

const blockColors = ['#3a6fb0', '#57a06a', '#e0b43c', '#c8453a'];

/** 账本上的一个方块：一块记满交易的「块」，前面一条亮条是它的编号；variant 换颜色 */
export function blockGeometry(variant = 0): BufferGeometry {
  const color = blockColors[variant % blockColors.length];
  return cached(cache, `block:${variant % blockColors.length}`, () =>
    merge([
      part(new BoxGeometry(1, 1, 1), color, { position: [0, 0.5, 0] }),
      part(new BoxGeometry(0.8, 0.12, 0.02), '#f4efe4', { position: [0, 0.75, 0.51] }),
      part(new BoxGeometry(0.8, 0.06, 0.02), '#f4efe4', { position: [0, 0.5, 0.51] }),
      part(new BoxGeometry(0.8, 0.06, 0.02), '#f4efe4', { position: [0, 0.32, 0.51] }),
    ]),
  );
}
