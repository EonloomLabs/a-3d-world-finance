import type { SceneKeys } from '../../../catalog.ts';

/** 第 4 章场景引用 V1 的键：阿渔的四种办法，四个「如果」的关键词 */
export const chapter04Keys = {
  choices: {
    '算了，光脚走路': 'barefoot',
    '绕一圈：先拿鱼找阿匠换剪刀，再拿剪刀换鞋': 'detour',
    '先拿鞋，答应以后还阿织一个人情': 'credit',
    '趁阿织不注意，拿走一双鞋': 'steal',
  },
  whatIfs: { everyoneWantsFish: '都想要鱼', farAway: '山的另一边', coerced: '逼阿织', noTrust: '不相信' },
} satisfies SceneKeys;
