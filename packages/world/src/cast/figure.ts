import type { CharacterId } from '@world-os/curriculum';
import {
  BoxGeometry,
  BufferGeometry,
  ConeGeometry,
  CylinderGeometry,
  IcosahedronGeometry,
  SphereGeometry,
  TorusGeometry,
} from 'three';
import { cached, merge, part } from '../art/build.ts';
import { castColors } from '../art/palette.ts';
import { figure } from '../art/proportions.ts';

/**
 * 岛民的造型：身体（躯干、头、头发、帽子）合成一个网格；两条胳膊、两条腿各自单独，
 * 转轴在肩膀和胯部，方便做走路和干活的动作。
 *
 * 十个人靠三样东西区分：衣服主色、帽子或头饰、体型。
 */

type Headwear = 'bamboo-hat' | 'straw-hat' | 'captain-hat' | 'headband' | 'bun' | 'cap' | 'scarf' | 'flower' | 'none';

interface Build {
  headwear: Headwear;
  /** 体型：横向缩放，石头最壮 */
  width: number;
  /** 身高缩放 */
  height: number;
  beard?: boolean;
}

const builds: Record<CharacterId, Build> = {
  ayu: { headwear: 'bamboo-hat', width: 1, height: 1 },
  guoguo: { headwear: 'bun', width: 0.95, height: 0.94 },
  ajiang: { headwear: 'headband', width: 1.02, height: 1 },
  xiaoquan: { headwear: 'cap', width: 0.95, height: 0.96 },
  shitou: { headwear: 'headband', width: 1.18, height: 1.06 },
  ahe: { headwear: 'straw-hat', width: 1, height: 0.98 },
  captain: { headwear: 'captain-hat', width: 1.05, height: 0.97, beard: true },
  xiaosuan: { headwear: 'none', width: 0.94, height: 0.95 },
  azhi: { headwear: 'scarf', width: 0.96, height: 0.97 },
  acao: { headwear: 'flower', width: 0.96, height: 0.96 },
};

export function figureBuild(id: CharacterId): Build {
  return builds[id];
}

const cache = new Map<string, BufferGeometry>();

const hipY = figure.legLength;
const shoulderY = hipY + figure.torsoHeight - 0.04;
const headY = hipY + figure.torsoHeight + figure.headRadius * 0.95;

/** 肩膀和胯部的位置（未缩放），动画以它们为转轴 */
export const joints = {
  shoulder: { x: figure.shoulderWidth / 2 + 0.03, y: shoulderY },
  hip: { x: 0.1, y: hipY },
};

function headwear(kind: Headwear, colors: (typeof castColors)[CharacterId]): BufferGeometry[] {
  const top = headY + figure.headRadius * 0.7;
  switch (kind) {
    case 'bamboo-hat':
      return [part(new ConeGeometry(0.42, 0.22, 8), colors.accent, { position: [0, top + 0.06, 0] })];
    case 'straw-hat':
      return [
        part(new CylinderGeometry(0.4, 0.4, 0.03, 10), '#e8cf7a', { position: [0, top - 0.02, 0] }),
        part(new CylinderGeometry(0.17, 0.2, 0.16, 8), '#e8cf7a', { position: [0, top + 0.06, 0] }),
        part(new CylinderGeometry(0.205, 0.205, 0.04, 8), colors.accent, { position: [0, top + 0.01, 0] }),
      ];
    case 'captain-hat':
      return [
        part(new CylinderGeometry(0.23, 0.2, 0.14, 8), colors.accent, { position: [0, top + 0.03, 0] }),
        part(new BoxGeometry(0.3, 0.02, 0.14), '#1a1a1a', { position: [0, top - 0.03, 0.17] }),
        part(new BoxGeometry(0.08, 0.05, 0.02), '#d8b14a', { position: [0, top + 0.04, 0.21] }),
      ];
    case 'headband':
      return [part(new TorusGeometry(0.2, 0.03, 4, 12), colors.accent, { position: [0, headY + 0.07, 0], rotation: [Math.PI / 2, 0, 0] })];
    case 'bun':
      return [
        part(new SphereGeometry(0.11, 6, 5), colors.hair, { position: [0, top + 0.08, -0.06] }),
        part(new TorusGeometry(0.08, 0.025, 4, 8), colors.accent, { position: [0, top + 0.02, -0.06], rotation: [Math.PI / 2, 0, 0] }),
      ];
    case 'cap':
      return [
        part(new SphereGeometry(0.215, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), colors.main, { position: [0, headY + 0.03, 0] }),
        part(new BoxGeometry(0.24, 0.02, 0.16), colors.main, { position: [0, headY + 0.05, 0.2] }),
      ];
    case 'scarf':
      return [part(new SphereGeometry(0.225, 8, 4, 0, Math.PI * 2, 0, Math.PI / 2), colors.accent, { position: [0, headY + 0.02, -0.01] })];
    case 'flower':
      return [
        part(new IcosahedronGeometry(0.06, 0), '#f6d44b', { position: [0.17, headY + 0.12, 0.05] }),
        part(new IcosahedronGeometry(0.07, 0), '#f3f0e2', { position: [0.17, headY + 0.12, 0.02] }),
      ];
    case 'none':
      return [];
  }
}

/** 身体：躯干、脖子、头、眼睛、头发、帽子，以及老船长的胡子。 */
export function bodyGeometry(id: CharacterId): BufferGeometry {
  return cached(cache, `body:${id}`, () => {
    const colors = castColors[id];
    const build = builds[id];
    const r = figure.headRadius;
    const parts = [
      // 躯干：上宽下窄一点的六棱柱，腰带用点缀色
      part(new CylinderGeometry(0.22, 0.19, figure.torsoHeight, 6), colors.main, { position: [0, hipY + figure.torsoHeight / 2, 0] }),
      part(new CylinderGeometry(0.195, 0.195, 0.06, 6), colors.accent, { position: [0, hipY + 0.06, 0] }),
      part(new CylinderGeometry(0.07, 0.08, 0.1, 6), colors.skin, { position: [0, hipY + figure.torsoHeight + 0.03, 0] }),
      part(new IcosahedronGeometry(r, 1), colors.skin, { position: [0, headY, 0] }),
      // 眼睛朝 +Z，一眼就能看出人朝哪边
      part(new BoxGeometry(0.04, 0.05, 0.02), '#1d1a18', { position: [-0.075, headY + 0.02, r * 0.93] }),
      part(new BoxGeometry(0.04, 0.05, 0.02), '#1d1a18', { position: [0.075, headY + 0.02, r * 0.93] }),
      // 头发盖住后脑和头顶
      part(new SphereGeometry(r * 1.06, 8, 5, 0, Math.PI * 2, 0, Math.PI * 0.55), colors.hair, {
        position: [0, headY + 0.01, -0.02],
        rotation: [-0.35, 0, 0],
      }),
      ...headwear(build.headwear, colors),
    ];
    if (build.beard) {
      parts.push(part(new ConeGeometry(0.14, 0.2, 6), colors.hair, { position: [0, headY - r * 0.75, r * 0.45], rotation: [Math.PI, 0, 0] }));
    }
    return merge(parts);
  });
}

/** 一条胳膊：转轴在肩膀（原点），往下垂。袖子用主色，手用肤色。 */
export function armGeometry(id: CharacterId): BufferGeometry {
  return cached(cache, `arm:${id}`, () => {
    const colors = castColors[id];
    const length = figure.armLength;
    return merge([
      part(new CylinderGeometry(0.06, 0.055, length * 0.8, 5), colors.main, { position: [0, -length * 0.4, 0] }),
      part(new IcosahedronGeometry(0.06, 0), colors.skin, { position: [0, -length * 0.88, 0] }),
    ]);
  });
}

/** 一条腿：转轴在胯部（原点），往下到脚底。裤子统一用深色，脚是一小块。 */
export function legGeometry(id: CharacterId): BufferGeometry {
  return cached(cache, `leg:${id}`, () => {
    const colors = castColors[id];
    const length = figure.legLength;
    return merge([
      part(new CylinderGeometry(0.075, 0.065, length - 0.05, 5), '#4a4038', { position: [0, -(length - 0.05) / 2, 0] }),
      part(new BoxGeometry(0.11, 0.06, 0.2), colors.skin, { position: [0, -length + 0.03, 0.04] }),
    ]);
  });
}
