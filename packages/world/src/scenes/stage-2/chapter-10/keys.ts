import type { SceneKeys } from '../../../catalog.ts';

/** 第 10 章场景引用 V1 的键：四种对待新来的人的办法，四个「如果」的关键词 */
export const chapter10Keys = {
  choices: {
    把他们赶走: 'expel',
    '各过各的，在岛中间划一条线': 'divide',
    邀请他们加入启明岛: 'invite',
    两边一起创造一个新故事: 'newStory',
  },
  whatIfs: { rivalNarratives: '讲法', disbelief: '不再相信', oneStoryteller: '只有一个人', superiority: '高贵' },
} satisfies SceneKeys;
