import type { Character, TeachingLayer, WorldLayer } from './types.ts';

export const courseName = 'World OS';
export const courseTitle = '现代文明底层课程';
export const courseSubtitle = '从 10 个人的荒岛，到 AI、机器人与未来文明';

/** 课程最终要建立的九个底层问题。 */
export const coreQuestions: string[] = [
  '谁在行动？',
  '他们想得到什么？',
  '什么东西是稀缺的？',
  '谁拥有什么资源？',
  '谁制定规则？',
  '谁承担风险？',
  '谁获得收益？',
  '大家相信什么故事？',
  '技术改变了什么成本？',
];

/** 完成课程后分析任何问题时使用的十二问框架，每章"带走的问题"从这里取。 */
export const analysisQuestions: string[] = [
  '参与者是谁？',
  '每个人的目标是什么？',
  '什么资源稀缺？',
  '现在的规则是什么？',
  '激励是什么？',
  '谁掌握权力？',
  '谁承担风险？',
  '大家相信什么故事？',
  '有没有反馈循环？',
  '技术正在改变什么成本？',
  '如果把时间拉到 10 年以后，会发生什么？',
  '如果所有人都这样做，会发生什么？',
];

/** 每章固定的七步结构。页面的二级标题与这里一一对应，内容校验脚本依赖它。 */
export const sevenSteps: { title: string; purpose: string }[] = [
  { title: '一个故事', purpose: '一个故事' },
  { title: '冲突', purpose: '提出冲突' },
  { title: '你来决定', purpose: '让学生自己做决定' },
  { title: '观察结果', purpose: '观察结果' },
  { title: '它叫什么', purpose: '告诉学生这个现象叫什么' },
  { title: '真实世界', purpose: '连接真实世界案例' },
  { title: '改一个变量', purpose: '改变一个变量，再重新模拟' },
];

export const teachingLayers: TeachingLayer[] = [
  { id: 'story', name: '故事层', age: '6 岁+', goal: '六岁的孩子必须听懂' },
  { id: 'model', name: '模型层', age: '12 岁+', goal: '开始建立因果关系' },
  { id: 'reality', name: '现实层', age: '16 岁+', goal: '连接真实历史、商业和金融案例' },
];

export const worldLayers: WorldLayer[] = [
  {
    id: 'physical',
    order: 1,
    name: '物理世界',
    items: ['土地', '能源', '人口', '矿产', '机器', '芯片', '机器人'],
  },
  {
    id: 'economic',
    order: 2,
    name: '经济世界',
    items: ['生产', '分工', '交换', '公司', '市场', '贸易'],
  },
  {
    id: 'financial',
    order: 3,
    name: '金融世界',
    items: ['货币', '信用', '银行', '股票', '债券', '衍生品'],
  },
  {
    id: 'institutional',
    order: 4,
    name: '制度世界',
    items: ['法律', '国家', '产权', '税收', '央行', '国际体系'],
  },
  {
    id: 'social',
    order: 5,
    name: '社会世界',
    items: ['家庭', '阶层', '身份', '文化', '网络', '组织'],
  },
  {
    id: 'cognitive',
    order: 6,
    name: '认知世界',
    items: ['心理', '叙事', '意识形态', '预期', '从众', '信任'],
  },
  {
    id: 'technological',
    order: 7,
    name: '技术世界',
    items: ['能源', '工业', '互联网', 'Blockchain', 'AI', '机器人'],
  },
];

/** 毕业项目里所有制度都要在这六个目标之间权衡。 */
export const tradeoffs: string[] = ['效率', '公平', '自由', '安全', '稳定', '创新'];

/** 贯穿全课的十位岛民。故事从他们开始，3D 版里他们是可操控的角色。 */
export const cast: Character[] = [
  { id: 'ayu', name: '阿渔', skill: '捕鱼', role: '渔夫，后来经营船队' },
  { id: 'guoguo', name: '果果', skill: '摘水果', role: '果农，后来做贸易' },
  { id: 'ajiang', name: '阿匠', skill: '做工具', role: '工匠，后来开工厂' },
  { id: 'xiaoquan', name: '小泉', skill: '找水源', role: '水源守护人，后来管理公共工程' },
  { id: 'shitou', name: '石头', skill: '盖房子', role: '力气最大，后来当上守卫' },
  { id: 'ahe', name: '阿禾', skill: '种植', role: '岛上第一位农民' },
  { id: 'captain', name: '老船长', skill: '讲故事', role: '年纪最大，见过外面的世界' },
  { id: 'xiaosuan', name: '小算', skill: '数数和记账', role: '记账人，后来开了岛上第一家银行' },
  { id: 'azhi', name: '阿织', skill: '编织', role: '做衣服和鞋，后来开服装铺' },
  { id: 'acao', name: '阿草', skill: '认草药', role: '照顾病人，后来成为岛上的医生' },
];
