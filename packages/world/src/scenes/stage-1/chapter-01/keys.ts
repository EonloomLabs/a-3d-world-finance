import type { Activity } from '@world-os/sim';

/**
 * 第 1 章场景和 V1 正文的对应关系。场景只用这些「键」找到剧本里的内容，自己不写正文。
 * 内容校验脚本会检查每个键都能在第 1 章的 MDX 里找到，而且只对应一条。
 */
export const chapter01Keys = {
  /** 「你来决定」的四个选项标题 → 模拟模型里的四件事 */
  choices: { 去捕鱼: 'fish', 搭房子: 'build', 去找水: 'water', 做工具: 'tools' } satisfies Record<string, Activity>,
  /** 「改一个变量」的三个「如果」：在各自的 change 里找这个关键词 */
  whatIfs: { minutes: '1 小时', alone: '1 个人', net: '渔网' },
} as const;
