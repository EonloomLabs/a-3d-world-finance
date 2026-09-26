import type { SceneKeys } from '../../../catalog.ts';

/** 第 14 章场景引用 V1 的键：城里人和乡下人的四种关系，四个「如果」的关键词 */
export const chapter14Keys = {
  choices: {
    让城里人都回去种地: 'backToFarm',
    城里人用东西和本事来换粮食: 'trade',
    官府强制每家交一部分粮食: 'tax',
    '城里人自己想办法，饿不饿不关我事': 'ignore',
  },
  whatIfs: { locusts: '蝗灾', roadCut: '路断了', crowded: '越来越挤', calendar: '新历法' },
} satisfies SceneKeys;
