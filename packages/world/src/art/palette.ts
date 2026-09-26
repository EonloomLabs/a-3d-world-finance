import type { CharacterId, StageId } from '@world-os/curriculum';

/**
 * V2 的调色板规范。所有颜色都在这里，场景和道具不直接写色值。
 *
 * 低多边形靠平涂的颜色区分物体，所以两条规则：
 * 1. 十位岛民的主色彼此一眼能分开，也和沙滩、草地、海水分得开。
 * 2. 每个阶段一套环境色调，岛随阶段长大时，换色调而不是换画风。
 */

export interface CastColors {
  /** 衣服的主色：在远景里认人，就靠它 */
  main: string;
  /** 帽子、围巾、腰带等点缀色 */
  accent: string;
  skin: string;
  hair: string;
}

export const castColors: Record<CharacterId, CastColors> = {
  ayu: { main: '#2e5c9e', accent: '#e8e2d0', skin: '#c98e62', hair: '#241b14' },
  guoguo: { main: '#f0902a', accent: '#f6d44b', skin: '#f1c9a3', hair: '#5a3a22' },
  ajiang: { main: '#8b5e3c', accent: '#d8c3a0', skin: '#a8714a', hair: '#1f1a17' },
  xiaoquan: { main: '#3fb8c8', accent: '#ffffff', skin: '#e8b98f', hair: '#2b2118' },
  shitou: { main: '#c0463a', accent: '#3a2a22', skin: '#8d5a3b', hair: '#161312' },
  ahe: { main: '#e2b33c', accent: '#6e9d48', skin: '#d4a077', hair: '#3d2a1c' },
  captain: { main: '#f1efe8', accent: '#23395d', skin: '#e4b48c', hair: '#b8b2a8' },
  xiaosuan: { main: '#7a5bb5', accent: '#f1efe8', skin: '#f3d3b5', hair: '#1d1a18' },
  azhi: { main: '#d6619b', accent: '#fbe3ee', skin: '#b97d52', hair: '#2b1d17' },
  acao: { main: '#2f8f6f', accent: '#f3f0e2', skin: '#e0ae85', hair: '#4a2f1d' },
};

export interface StageTone {
  skyTop: string;
  skyHorizon: string;
  sun: string;
  /** 天光的地面反射色 */
  ground: string;
  water: string;
}

/** 六个阶段的环境色调。M1 只用到第一阶段，其余是后续阶段的起点。 */
export const stageTones: Record<StageId, StageTone> = {
  1: { skyTop: '#6fb7dd', skyHorizon: '#dcf0f2', sun: '#fff4dc', ground: '#b89f72', water: '#2c9db5' },
  2: { skyTop: '#7fb3d9', skyHorizon: '#f3e3c7', sun: '#ffe2b0', ground: '#b39468', water: '#2f98ad' },
  3: { skyTop: '#8aa6b8', skyHorizon: '#e6ddcf', sun: '#fff0d6', ground: '#9e8f7a', water: '#3a8a9c' },
  4: { skyTop: '#5d8fd0', skyHorizon: '#dde8f5', sun: '#ffffff', ground: '#9aa3ad', water: '#2d7fae' },
  5: { skyTop: '#4f9fe0', skyHorizon: '#e2f1fb', sun: '#fffaf0', ground: '#a8a08f', water: '#2a8cc2' },
  6: { skyTop: '#3a3f7a', skyHorizon: '#f0b28a', sun: '#ffc48a', ground: '#6b5a73', water: '#34507e' },
};

/** 地面和海床。按高度和坡度给地形的每个三角面上色。 */
export const terrainColors = {
  sand: '#ead6a4',
  wetSand: '#d9c08a',
  seabed: '#bfa577',
  grass: '#8cbc5c',
  grassDark: '#6e9d48',
  rock: '#a0968b',
  rockDark: '#857b71',
} as const;

/** 道具：植物、木头、石头、布。 */
export const propColors = {
  leaf: '#4f8f3a',
  leafLight: '#79b24a',
  trunk: '#8a6a4a',
  wood: '#a87c52',
  woodDark: '#7a5638',
  stone: '#9c948a',
  stoneLight: '#b9b1a5',
  thatch: '#d8b56a',
  rope: '#c9a86a',
  fruit: '#f0902a',
  fruitRed: '#d9493a',
  spring: '#7fd3e0',
  foam: '#f4fbfb',
} as const;
