import type { DynamicsChapter, Factor, IntermediatePrice, LabCase, Regime, Shock } from './types.ts';

/*
 * 增补册《世界现在怎么样》的数据。
 *
 * 正课 36 章解释世界为什么是今天这样；增补册回答世界现在处于什么状态、正在往哪个方向变。
 * D 章不占用 1–36 的章节编号，`chapters` 数组保持 36 条不变。
 */

/** 六个世界变量。顺序固定，D1 按这个顺序介绍。 */
export const factors: Factor[] = [
  {
    id: 'fiscal',
    order: 1,
    name: '财政',
    en: 'Fiscal',
    coreQuestion: '政府正在积累资源，还是在消耗未来的资源？',
    watch: ['财政赤字', '基本盈余', '债务占 GDP 的比例', '利息支出', '税收', '福利与军费', '国债发行', '债务期限结构'],
    chapters: [12, 28],
  },
  {
    id: 'monetary',
    order: 2,
    name: '货币与信用',
    en: 'Monetary',
    coreQuestion: '金融系统正在创造信用，还是在收缩信用？',
    watch: ['政策利率', '实际利率', '央行资产负债表', '银行信贷', '货币供应', '信用利差', '流动性', '金融条件'],
    chapters: [6, 19, 20, 21, 27],
  },
  {
    id: 'inflation',
    order: 3,
    name: '通胀与供给',
    en: 'Inflation / Supply',
    coreQuestion: '社会拥有的真实资源，能不能满足名义上的需求？',
    watch: ['物价', '工资', '能源', '粮食', '住房', '运费', '电力', '劳动力', '供应链'],
    chapters: [5, 26, 30],
  },
  {
    id: 'capital-supply',
    order: 4,
    name: '资本供给',
    en: 'Capital Supply',
    coreQuestion: '这个世界上，到底有多少钱愿意用于投资？',
    watch: ['居民储蓄', '企业利润', '养老金', '保险资金', '银行信用', '主权财富基金', '外汇储备', '跨境资本流动'],
    chapters: [16, 18, 20, 29],
  },
  {
    id: 'capital-demand',
    order: 5,
    name: '资本需求',
    en: 'Capital Demand',
    coreQuestion: '现在有多少政府、企业和产业在争夺这笔钱？',
    watch: ['财政赤字', '基础设施', 'AI 与数据中心', '芯片', '电力与电网', '制造业', '国防', '房地产', '机器人'],
    chapters: [18, 28, 31, 34],
  },
  {
    id: 'productivity',
    order: 6,
    name: '生产率',
    en: 'Productivity',
    coreQuestion: '今天投入的资源，未来能创造多少新增产出？',
    watch: ['人均产出', '全要素生产率', '资本回报率', '技术采用率', '自动化', '教育', '组织效率', '基础设施'],
    chapters: [3, 13, 17, 31, 34, 35],
  },
];

/** 六个变量先决定这三个价格，再由它们影响资产与实体经济。 */
export const intermediatePrices: IntermediatePrice[] = [
  {
    id: 'real-rate',
    name: '实际利率',
    en: 'Real Interest Rate',
    question: '扣掉物价上涨以后，资金的真实价格是多少？',
    drivenBy: ['capital-supply', 'capital-demand', 'monetary', 'inflation', 'productivity'],
  },
  {
    id: 'risk-premium',
    name: '风险溢价',
    en: 'Risk Premium',
    question: '承担不确定性，要求多少额外的补偿？',
    drivenBy: ['monetary', 'fiscal'],
  },
  {
    id: 'currency',
    name: '货币价值',
    en: 'Currency Value',
    question: '一国货币相对其他货币，值多少？',
    drivenBy: ['fiscal', 'monetary', 'productivity', 'capital-supply'],
  },
];

/** 外部冲击。它们不是第七、第八个变量，而是通过改变六个变量起作用。 */
export const shocks: Shock[] = [
  { id: 'politics', name: '政治', chapters: [9, 12] },
  { id: 'geopolitics', name: '地缘政治', chapters: [15, 30] },
  { id: 'war', name: '战争', chapters: [15, 26] },
  { id: 'technology', name: '技术', chapters: [17, 31, 34, 35] },
  { id: 'demographics', name: '人口', chapters: [13, 28] },
  { id: 'climate', name: '气候', chapters: [36] },
  { id: 'institutions', name: '制度变化', chapters: [7, 8, 9] },
  { id: 'pandemic', name: '疫情', chapters: [25, 36] },
  { id: 'disaster', name: '自然灾害', chapters: [30] },
];

/** 四种格局。用来理解时代，不用来预测市场。 */
export const regimes: Regime[] = [
  {
    id: 'a',
    name: '低通胀、资本充裕',
    features: ['通胀低', '资本供给多', '资本需求弱'],
    era: '2010 年代',
    feel: '利率长期很低，钱找不到去处',
  },
  {
    id: 'b',
    name: '高通胀、资本紧张',
    features: ['通胀高', '资本需求强', '资本供给收缩'],
    era: '2020 年代前半段',
    feel: '借钱变贵，长期才能回本的资产被重新定价',
  },
  {
    id: 'c',
    name: '生产率繁荣',
    features: ['生产率快', '资本需求强', '通胀温和'],
    era: '一种可能的未来',
    feel: '增长与利率同时偏高，生活在改善',
  },
  {
    id: 'd',
    name: '财政主导',
    features: ['财政赤字高', '生产率慢', '通胀高'],
    era: '一种风险情形',
    feel: '债务与通胀互相推动，政策空间收窄',
  },
];

/** 增补册四章。沿用正课的七步结构与三层讲法。 */
export const dynamicsChapters: DynamicsChapter[] = [
  {
    id: 'D1',
    slug: 'd1',
    title: '世界的六个读数',
    coreQuestion: '一个国家，怎么做一次体检？',
    keyIdea: '世界的状态是六个读数的组合，而每个读数都要读两个数：当前水平和变化方向。',
    concepts: ['财政', '货币与信用', '通胀与供给', '资本供给', '资本需求', '生产率', '当前水平与变化方向'],
    factors: ['fiscal', 'monetary', 'inflation', 'capital-supply', 'capital-demand', 'productivity'],
    cast: ['captain', 'xiaosuan', 'ahe', 'ajiang', 'guoguo', 'acao'],
    scene: '议事厅里挂起六块牌子，每块牌子上有两根指针：当前水平和变化方向。拨动任意一根，全岛的场景随之变化。',
  },
  {
    id: 'D2',
    slug: 'd2',
    title: '一件事怎样传遍世界',
    coreQuestion: '一条新闻，是怎么变成你家房贷利率的？',
    keyIdea: '冲击不会直接变成涨跌。它先改变某个读数，再经过三个价格，最后才到达每个人的生活。',
    concepts: ['外部冲击', '传导', '三个中间价格', '一阶、二阶、三阶效应', '时滞'],
    factors: ['inflation', 'fiscal', 'capital-demand'],
    cast: ['captain', 'ajiang', 'guoguo', 'xiaosuan', 'xiaoquan'],
    scene: '海峡封锁的消息传到议事厅。四条传导链同时亮起，末端连到每一户人家的账单。',
  },
  {
    id: 'D3',
    slug: 'd3',
    title: '现实与预期',
    coreQuestion: '通胀 3.5%，到底是利好还是利空？',
    keyIdea: '推动价格的不是消息的好坏，而是它和大家原本预期之间的差距。',
    concepts: ['预期', '预期差', '计入价格', '一致预期'],
    factors: ['inflation', 'monetary'],
    cast: ['captain', 'xiaosuan', 'ahe', 'ajiang'],
    scene: '交易所的报价牌旁边多了一块「大家原本以为」的牌子，两块牌子之间的差额被高亮。',
  },
  {
    id: 'D4',
    slug: 'd4',
    title: '格局与循环',
    coreQuestion: '我们现在处在什么时代？',
    keyIdea: '一个时代是六个读数的一种组合。判断它变没变，最可靠的信号是人们的行为规则有没有变。',
    concepts: ['格局', '非线性与阈值', '路径依赖', '正反馈与负反馈', '存量与流量'],
    factors: ['fiscal', 'monetary', 'inflation', 'capital-supply', 'capital-demand', 'productivity'],
    cast: ['captain'],
    scene: '十年的六项读数排成一张长表，前五年和后五年被染成两种颜色，中间是格局转换的那一年。',
  },
];

/** World OS Lab：十个反直觉的问题。 */
export const labCases: LabCase[] = [
  {
    id: 1,
    slug: 'case-01',
    title: '为什么长期利率会上升',
    question: '央行没有加息，长期利率为什么还会往上走？',
    factors: ['fiscal', 'capital-supply', 'capital-demand', 'inflation'],
    chapters: [21, 28],
  },
  {
    id: 2,
    slug: 'case-02',
    title: '为什么央行降息后，市场仍然可能下跌',
    question: '降息是利好，为什么资产价格反而跌？',
    factors: ['monetary'],
    chapters: [22, 24, 27],
  },
  {
    id: 3,
    slug: 'case-03',
    title: '为什么战争可能同时推高通胀与政府债务',
    question: '一场冲突，为什么会同时让物价和国债一起上升？',
    factors: ['inflation', 'fiscal', 'capital-demand'],
    chapters: [15, 26, 28, 30],
  },
  {
    id: 4,
    slug: 'case-04',
    title: 'AI 为什么可能同时提高利率与 GDP',
    question: 'AI 提高效率，为什么却可能让借钱变贵？',
    factors: ['capital-demand', 'productivity'],
    chapters: [17, 24, 34, 35],
  },
  {
    id: 5,
    slug: 'case-05',
    title: '为什么房地产危机会影响银行',
    question: '房价下跌，为什么会波及从不买房的人？',
    factors: ['monetary', 'fiscal'],
    chapters: [20, 24, 28],
  },
  {
    id: 6,
    slug: 'case-06',
    title: '为什么美元可能在美国危机期间反而上涨',
    question: '出问题的是美国，为什么美元反而更贵了？',
    factors: ['monetary', 'capital-supply'],
    chapters: [20, 29],
  },
  {
    id: 7,
    slug: 'case-07',
    title: '为什么黄金上涨不一定意味着美元马上崩溃',
    question: '金价创新高，是不是说明纸币要完了？',
    factors: ['monetary', 'capital-supply'],
    chapters: [21, 23, 29],
  },
  {
    id: 8,
    slug: 'case-08',
    title: '为什么股市上涨并不一定意味着经济很好',
    question: '股市一路走高，为什么身边的人没觉得日子变好？',
    factors: ['monetary', 'productivity'],
    chapters: [22, 25, 35],
  },
  {
    id: 9,
    slug: 'case-09',
    title: '为什么 GDP 增长，普通人却可能感觉越来越穷',
    question: '数字在涨，体感在跌，谁错了？',
    factors: ['productivity', 'inflation'],
    chapters: [11, 25, 35],
  },
  {
    id: 10,
    slug: 'case-10',
    title: '为什么一个国家不能无限借债',
    question: '有印钞机的国家，为什么也会被债务拖垮？',
    factors: ['fiscal', 'productivity', 'monetary'],
    chapters: [26, 27, 28],
  },
  {
    id: 11,
    slug: 'case-11',
    title: '为什么老龄化可能同时带来低增长与高通胀',
    question: '人口变老不是一定会通缩吗，为什么物价和赤字反而可能承压？',
    factors: ['fiscal', 'inflation', 'productivity'],
    chapters: [13, 26, 28, 35],
  },
  {
    id: 12,
    slug: 'case-12',
    title: '为什么能源转型前期反而推高电价与利率',
    question: '新能源越来越便宜，为什么转型前期资金和电力反而更紧张？',
    factors: ['capital-demand', 'inflation', 'productivity'],
    chapters: [17, 26, 30, 34],
  },
  {
    id: 13,
    slug: 'case-13',
    title: '为什么美元加息时，新兴市场往往最先出事',
    question: '加息的是美国，为什么大洋彼岸的汇率和银行先顶不住？',
    factors: ['monetary', 'capital-supply', 'fiscal'],
    chapters: [20, 27, 28, 29],
  },
  {
    id: 14,
    slug: 'case-14',
    title: '为什么免费平台越来越多，社会的真实成本却未必变低',
    question: 'App 不收一分钱，到底是谁在为这套系统买单？',
    factors: ['productivity', 'capital-demand'],
    chapters: [1, 11, 31, 32],
  },
  {
    id: 15,
    slug: 'case-15',
    title: '为什么高收入家庭也可能陷入流动性危机',
    question: '赚得不少，为什么一次波动就能压垮一个家庭的账本？',
    factors: ['monetary', 'inflation', 'fiscal'],
    chapters: [19, 20, 21, 24, 28],
  },
];
