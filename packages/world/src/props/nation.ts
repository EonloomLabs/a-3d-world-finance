import { BoxGeometry, BufferGeometry, ConeGeometry, CylinderGeometry, SphereGeometry } from 'three';
import { cached, merge, part } from '../art/build.ts';
import { propColors } from '../art/palette.ts';
import { gable } from './village.ts';

/*
 * 第五阶段（岛国与世界）起的道具：储备银行、议事会大厅、集装箱港口的吊车、集装箱、货轮。
 */

const cache = new Map<string, BufferGeometry>();

/** 储备银行：比普通银行更大的石头建筑，顶上一个圆顶 */
export function reserveBankGeometry(): BufferGeometry {
  return cached(cache, 'reserve-bank', () => {
    const parts = [
      part(new BoxGeometry(5.2, 0.5, 4.2), '#cbc3b4', { position: [0, 0.25, 0] }),
      part(new BoxGeometry(4.6, 3.2, 3.2), '#ece6da', { position: [0, 2.1, -0.3] }),
      part(new BoxGeometry(5, 0.3, 3.8), '#d6cfc2', { position: [0, 3.8, 0] }),
      part(new CylinderGeometry(1.2, 1.3, 0.6, 12), '#d6cfc2', { position: [0, 4.2, -0.3] }),
      part(new SphereGeometry(1.2, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2), '#6f8f9a', { position: [0, 4.5, -0.3] }),
      part(new BoxGeometry(1.2, 1.8, 0.08), '#8a7236', { position: [0, 1.4, 1.32] }),
    ];
    for (let i = 0; i < 6; i++) parts.push(part(new CylinderGeometry(0.17, 0.19, 3.2, 8), '#f4f0e8', { position: [-2 + i * 0.8, 2.1, 1.6] }));
    return merge(parts);
  });
}

/** 议事会大厅：长长的大厅，正中一座钟楼，楼顶插着启明岛的旗 */
export function councilHallGeometry(): BufferGeometry {
  return cached(cache, 'council-hall', () =>
    merge([
      part(new BoxGeometry(5.6, 0.4, 3.6), propColors.stone, { position: [0, 0.2, 0] }),
      part(new BoxGeometry(5.2, 2.6, 3), '#e2d6c0', { position: [0, 1.7, 0] }),
      part(gable(5.6, 3.4, 1), '#5f6f86', { position: [0, 3, 0] }),
      part(new BoxGeometry(1.4, 2.6, 1.4), '#e8dcc6', { position: [0, 4, 0] }),
      part(new ConeGeometry(1.1, 1.2, 4), '#5f6f86', { position: [0, 5.9, 0], rotation: [0, Math.PI / 4, 0] }),
      part(new CylinderGeometry(0.42, 0.42, 0.06, 16), '#f4f0e8', { position: [0, 4.4, 0.72], rotation: [Math.PI / 2, 0, 0] }),
      part(new CylinderGeometry(0.03, 0.03, 1.6, 5), propColors.woodDark, { position: [0, 7.3, 0] }),
      part(new BoxGeometry(0.8, 0.5, 0.02), '#3a6fb0', { position: [0.41, 7.8, 0] }),
      part(new BoxGeometry(1.2, 1.6, 0.06), propColors.woodDark, { position: [0, 1.2, 1.52] }),
    ]),
  );
}

/** 集装箱港口的吊车：两条腿、一根横臂，伸向海里（+Z） */
export function craneGeometry(): BufferGeometry {
  return cached(cache, 'crane', () =>
    merge([
      part(new BoxGeometry(0.3, 6, 0.3), '#d9a441', { position: [-1.4, 3, 0] }),
      part(new BoxGeometry(0.3, 6, 0.3), '#d9a441', { position: [1.4, 3, 0] }),
      part(new BoxGeometry(3.2, 0.4, 0.4), '#d9a441', { position: [0, 6, 0] }),
      part(new BoxGeometry(0.5, 0.5, 9), '#c8453a', { position: [0, 6.4, 2.5] }),
      part(new BoxGeometry(1, 0.8, 1), '#4a4f55', { position: [0, 6.2, -1.5] }),
      part(new CylinderGeometry(0.03, 0.03, 3, 4), '#2e2e30', { position: [0, 4.9, 5.5] }),
    ]),
  );
}

const containerColors = ['#c8453a', '#3a6fb0', '#d9a441', '#4f8f5a', '#8c6bb0', '#e8e2d0'];

/** 一个集装箱，2.4 × 1 × 1 米；variant 换颜色 */
export function containerGeometry(variant = 0): BufferGeometry {
  const color = containerColors[variant % containerColors.length];
  return cached(cache, `container:${variant % containerColors.length}`, () =>
    merge([
      part(new BoxGeometry(1, 1, 2.4), color, { position: [0, 0.5, 0] }),
      part(new BoxGeometry(1.02, 0.08, 2.42), '#2e2e30', { position: [0, 0.96, 0] }),
    ]),
  );
}

/** 货轮：长 12 米，甲板上码着一排排集装箱，船尾一座驾驶楼（船头朝 +Z） */
export function freighterGeometry(): BufferGeometry {
  return cached(cache, 'freighter', () => {
    const parts = [
      part(new BoxGeometry(3, 1.4, 11), '#3a4550', { position: [0, 0.7, 0] }),
      part(new ConeGeometry(1.5, 2, 4), '#3a4550', { position: [0, 0.7, 6.4], rotation: [Math.PI / 2, Math.PI / 4, 0], scale: [1, 1, 0.47] }),
      part(new BoxGeometry(2.4, 2.2, 1.8), '#e8e2d0', { position: [0, 2.5, -4.4] }),
    ];
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 2; col++) {
        parts.push(part(new BoxGeometry(1.1, 0.9, 2.2), containerColors[(row * 2 + col) % containerColors.length], { position: [-0.6 + col * 1.2, 1.85, -1.8 + row * 2.4] }));
      }
    }
    return merge(parts);
  });
}
