import type { SceneKeys } from '../../../catalog.ts';

/** 第 15 章场景引用 V1 的键：议事会的四种办法，四个「如果」的关键词 */
export const chapter15Keys = {
  choices: {
    '继续扩军，比他们更强': 'armsRace',
    '先下手为强，趁他们闹旱灾打过去': 'strikeFirst',
    '派使者谈判，用粮食换铁': 'tradeDeal',
    和北边的第三座岛结盟: 'alliance',
  },
  whatIfs: { wideSea: '宽阔的大海', strongWalls: '新城墙', tradeHalf: '一半的收入', longDrought: '连续三年大旱' },
} satisfies SceneKeys;
