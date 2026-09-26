import { BoxGeometry, BufferGeometry, CylinderGeometry, SphereGeometry, TorusGeometry } from 'three';
import { cached, merge, part } from '../art/build.ts';
import { propColors } from '../art/palette.ts';
import { gable } from './village.ts';

/*
 * 第四阶段（金融街）起的道具：面包店、银行、交易所、保险行，
 * 以及把抽象的数字搬到岛上的东西：一截截的柱子（账本双塔、价格柱）、面包、收藏卡片。
 */

const cache = new Map<string, BufferGeometry>();

/** 麦麦的面包店：门口一个条纹布篷，屋顶竖着一个大面包招牌 */
export function bakeryGeometry(): BufferGeometry {
  return cached(cache, 'bakery', () => {
    const parts = [
      part(new BoxGeometry(3, 2.4, 2.6), '#f0dfc0', { position: [0, 1.2, 0] }),
      part(gable(3.3, 2.9, 1), '#b0563a', { position: [0, 2.4, 0] }),
      part(new BoxGeometry(1.4, 1.1, 0.06), '#e8b86a', { position: [-0.5, 0.95, 1.32] }),
      part(new BoxGeometry(0.8, 1.6, 0.06), propColors.woodDark, { position: [0.8, 0.8, 1.32] }),
      part(new CylinderGeometry(0.22, 0.26, 0.9, 8), '#d9a45a', { position: [0, 3.9, 0.2], rotation: [0, 0, Math.PI / 2] }),
    ];
    for (let i = 0; i < 6; i++) {
      parts.push(part(new BoxGeometry(0.5, 0.06, 0.9), i % 2 ? '#f4efe4' : '#c8453a', { position: [-1.25 + i * 0.5, 1.9, 1.7], rotation: [0.35, 0, 0] }));
    }
    return merge(parts);
  });
}

/** 银行：石头台阶、四根柱子、三角山墙，门口一扇圆形的金库门 */
export function bankGeometry(): BufferGeometry {
  return cached(cache, 'bank', () => {
    const parts = [
      part(new BoxGeometry(4.4, 0.4, 3.6), '#cfc8bb', { position: [0, 0.2, 0] }),
      part(new BoxGeometry(3.8, 2.8, 2.6), '#e8e2d6', { position: [0, 1.8, -0.4] }),
      part(gable(4.4, 3.4, 0.9), '#bdb5a7', { position: [0, 3.2, 0] }),
      part(new BoxGeometry(4.4, 0.25, 3.4), '#d6cfc2', { position: [0, 3.2, 0] }),
      part(new CylinderGeometry(0.45, 0.45, 0.08, 16), '#b89a4a', { position: [0, 1.4, 0.92], rotation: [Math.PI / 2, 0, 0] }),
      part(new TorusGeometry(0.3, 0.04, 6, 16), '#8a7236', { position: [0, 1.4, 0.97] }),
    ];
    for (let i = 0; i < 4; i++) parts.push(part(new CylinderGeometry(0.16, 0.18, 2.8, 8), '#f4f0e8', { position: [-1.6 + i * 1.07, 1.8, 1.35] }));
    return merge(parts);
  });
}

/** 交易所：一座长长的大厅，正面挂着一块报价牌 */
export function exchangeGeometry(): BufferGeometry {
  return cached(cache, 'exchange', () => {
    const parts = [
      part(new BoxGeometry(4.6, 2.6, 2.8), '#d8cdb8', { position: [0, 1.3, 0] }),
      part(gable(4.9, 3.1, 0.8), '#5f6f7a', { position: [0, 2.6, 0] }),
      part(new BoxGeometry(3.2, 1, 0.08), '#2d3a40', { position: [0, 2, 1.44] }),
      part(new BoxGeometry(1, 1.4, 0.06), propColors.woodDark, { position: [0, 0.7, 1.42] }),
    ];
    // 报价牌上高高低低的几根亮条
    const heights = [0.5, 0.7, 0.35, 0.8, 0.6];
    heights.forEach((h, i) => parts.push(part(new BoxGeometry(0.3, h, 0.04), i % 2 ? '#e0b43c' : '#57c7a0', { position: [-1.2 + i * 0.6, 1.55 + h / 2, 1.5] })));
    return merge(parts);
  });
}

const barColors = ['#e0b43c', '#4f7ab8', '#c8453a', '#57a06a', '#9a9a9a', '#8c6bb0'];

/**
 * 一截 1 米高、0.8 米见方的柱子，用来把数字搬到岛上：账本的双塔、价格柱。
 * variant 换颜色：0 金色（现金）、1 蓝（贷款）、2 红（存款）、3 绿（自己的钱）、4 灰、5 紫。
 * 场景用 scale 把它拉高：高度就是数值。
 */
export function barGeometry(variant = 0): BufferGeometry {
  const color = barColors[variant % barColors.length];
  return cached(cache, `bar:${variant % barColors.length}`, () => merge([part(new BoxGeometry(0.8, 1, 0.8), color, { position: [0, 0.5, 0] })]));
}

/** 一个面包 */
export function breadGeometry(): BufferGeometry {
  return cached(cache, 'bread', () =>
    merge([part(new SphereGeometry(0.14, 7, 5), '#d9a45a', { position: [0, 0.08, 0], scale: [1.5, 0.7, 1] })]),
  );
}

/** 一张收藏卡片（第 24 章），立在小底座上，印着老船长 */
export function collectibleGeometry(): BufferGeometry {
  return cached(cache, 'collectible', () =>
    merge([
      part(new BoxGeometry(0.3, 0.06, 0.2), propColors.woodDark, { position: [0, 0.03, 0] }),
      part(new BoxGeometry(0.34, 0.48, 0.02), '#f4efe4', { position: [0, 0.3, 0], rotation: [-0.2, 0, 0] }),
      part(new BoxGeometry(0.26, 0.26, 0.022), '#3a6fb0', { position: [0, 0.34, 0.01], rotation: [-0.2, 0, 0] }),
      part(new SphereGeometry(0.06, 6, 4), '#e0b48c', { position: [0, 0.37, 0.03] }),
    ]),
  );
}
