import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  AGENT_BUDGET,
  AGENT_RUN,
  APPROVAL_LIMIT,
  chapter31Defaults,
  chapter32Defaults,
  chapter33Defaults,
  chapter34Defaults,
  chapter35Defaults,
  chapter36Defaults,
  DEPARTMENTS,
  EXTRA_GROWTH,
  FIRST_DAY_PEOPLE,
  MACHINE_SHARE,
  MARKET_SHARE,
  OLD_FEE,
  PRICE_GAP,
  RESERVE_PER_COIN,
  RIGHT_ORDER,
  runChapter31,
  runChapter32,
  runChapter33,
  runChapter34,
  runChapter35,
  runChapter36,
  SCREEN_HOURS,
  SHORT_WEEK,
  STAFF,
  WRONG_ORDER,
} from '../src/stage-6.ts';

test('第 31 章：佣金从 5% 提到 15%；搬到佣金 3% 的海集，销量只剩十分之一；投诉要调查两年（V1）', () => {
  assert.equal(OLD_FEE, 0.05);
  assert.equal(MARKET_SHARE, 0.8);
  const run = (way: 'stay' | 'leave' | 'ownShop' | 'complain', patch = {}) => runChapter31({ ...chapter31Defaults, way, ...patch });
  assert.equal(run('stay').commission, 0.15);
  assert.deepEqual([run('leave').commission, run('leave').sales], [0.03, 0.1]);
  assert.ok(run('ownShop').adSpend);
  assert.equal(run('complain').ruleYears, 2);
});

test('第 31 章的「如果」：能带走顾客锁定消失、能多栖锁定变弱、AI 帮买换代、佣金 1%、建数据中心平台变重（V1）', () => {
  const run = (patch = {}) => runChapter31({ ...chapter31Defaults, way: 'stay', ...patch });
  assert.equal(run({ portability: true }).lockIn, 0);
  assert.equal(run({ multihoming: true }).lockIn, 1);
  assert.equal(run({ aiShopping: true }).lockIn, 1);
  assert.equal(run({ lowFee: true }).commission, 0.01);
  assert.ok(run({ dataCenters: true }).heavy);
});

test('第 32 章：织星每天刷 5 小时，船票贵两成；能解释的算法让人发现错误；限时和禁止看人定价（V1）', () => {
  assert.deepEqual([SCREEN_HOURS, PRICE_GAP], [5, 0.2]);
  const run = (way: 'companies' | 'personal' | 'explain' | 'limits', patch = {}) => runChapter32({ ...chapter32Defaults, way, ...patch });
  assert.equal(run('companies').concentration, 2);
  assert.ok(run('personal').consentFatigue);
  assert.ok(run('explain').knowsWhy && run('explain').errorFixed);
  assert.deepEqual([run('limits').screenHours, run('limits').priceGap, run('limits').rulesLag], [null, 0, true]);
});

test('第 32 章的「如果」：只有一个推荐算法、看到全部理由会有人刷分（V1）', () => {
  const run = (patch = {}) => runChapter32({ ...chapter32Defaults, way: 'companies', ...patch });
  assert.ok(run({ oneAlgorithm: true }).narrativePower);
  assert.ok(run({ transparency: true }).gaming);
});

test('第 33 章：银行转账三天、能冻结；储备银行数字货币它看得到每一笔；公开账本几分钟到但追不回；稳定币一比一储备（V1）', () => {
  assert.equal(RESERVE_PER_COIN, 1);
  const run = (way: 'banks' | 'reserveCoin' | 'publicLedger' | 'stablecoin', patch = {}) => runChapter33({ ...chapter33Defaults, way, ...patch });
  assert.deepEqual([run('banks').transferTime, run('banks').freezable], ['days', true]);
  assert.equal(run('reserveCoin').whoSees, 'reserveBank');
  const ledger = run('publicLedger');
  assert.deepEqual([ledger.freezable, ledger.recoverable, ledger.volatile, ledger.programmable], [false, false, true, true]);
  assert.equal(run('stablecoin').trusts, 'issuer');
});

test('第 33 章的「如果」：储备不足就是数字挤兑；本币流失；代币要链下承认；Agent 能自己付钱（V1）', () => {
  const run = (patch = {}) => runChapter33({ ...chapter33Defaults, way: 'stablecoin', ...patch });
  assert.ok(run({ shortReserves: true }).run);
  assert.ok(run({ dollarization: true }).currencyOutflow);
  assert.ok(run({ tokenized: true }).needsLaw);
  assert.ok(run({ agentPays: true }).agentsCanPay);
  assert.equal(runChapter33({ ...chapter33Defaults, way: 'banks', agentPays: true }).agentsCanPay, false);
});

test('第 34 章：原来 30 个人；Agent 40 分钟做完 37 种零件、64 家供应商的活；裁掉采购和市场还剩 10 人，下错 10000 个（V1）', () => {
  assert.equal(STAFF, 30);
  assert.deepEqual(AGENT_RUN, { parts: 37, suppliers: 64, asked: 12, chosen: 5, minutes: 40 });
  assert.deepEqual([AGENT_BUDGET, APPROVAL_LIMIT, WRONG_ORDER, RIGHT_ORDER], [5000, 500, 10_000, 1000]);
  const run = (way: 'automate' | 'approve' | 'noAgent' | 'shrink', patch = {}) => runChapter34({ ...chapter34Defaults, way, ...patch });
  const automate = run('automate');
  assert.deepEqual([automate.staff, automate.bigMistake, automate.whoIsLiable], [STAFF - DEPARTMENTS.purchasing - DEPARTMENTS.marketing, true, true]);
  assert.equal(automate.staff, 10);
  assert.ok(run('approve').rubberStamp);
  assert.deepEqual([run('noAgent').rivalCheaper, run('noAgent').rivalFaster], [0.2, 2]);
  assert.ok(run('shrink').dependsOnVendors);
});

test('第 34 章的「如果」：Agent 签合同谁负责、机器速度的闪崩、同一个模型一起出错、每人配几个 Agent（V1）', () => {
  const run = (patch = {}) => runChapter34({ ...chapter34Defaults, way: 'approve', ...patch });
  assert.ok(run({ agentsSign: true }).whoIsLiable);
  assert.ok(run({ machineSpeed: true }).flashRisk);
  assert.ok(run({ oneModel: true }).sharedFailure);
  assert.equal(runChapter34({ ...chapter34Defaults, way: 'automate', augmented: true }).staff, 30);
});

test('第 35 章：80% 的商品由机器生产；不干预差距急剧扩大；机器人税放慢技术；缩短工时每周 20 小时（V1）', () => {
  assert.equal(MACHINE_SHARE, 0.8);
  const run = (way: 'market' | 'robotTax' | 'basicIncome' | 'publicEquity' | 'shorterWeek', patch = {}) => runChapter35({ ...chapter35Defaults, way, ...patch });
  assert.equal(run('market').inequality, 2);
  assert.equal(run('robotTax').techPace, 0);
  assert.equal(run('basicIncome').incomeTo, 'everyone');
  assert.equal(run('publicEquity').hardQuestion, 'whoManages');
  assert.equal(run('shorterWeek').weeklyHours, SHORT_WEEK);
  assert.equal(SHORT_WEEK, 20);
});

test('第 35 章的「如果」：人人买得起、三家公司、合作社、不用工作、多涨 2 个百分点（V1）', () => {
  const run = (patch = {}) => runChapter35({ ...chapter35Defaults, way: 'market', ...patch });
  assert.equal(run({ cheapRobots: true }).inequality, 1);
  assert.ok(run({ threeOwners: true }).powerConcentrated);
  assert.equal(run({ coops: true }).incomeTo, 'workers');
  assert.ok(run({ noNeedToWork: true }).meaningQuestion);
  assert.equal(run({ productivityBoost: true }).extraGrowth, EXTRA_GROWTH);
  assert.equal(EXTRA_GROWTH, 0.02);
});

test('第 36 章：第一天 10 个人；每个解释落在一层，「以上全部」同时落在几层；每个「如果」从一层开始传（V1）', () => {
  assert.equal(FIRST_DAY_PEOPLE, 10);
  const run = (way: 'greed' | 'belief' | 'rules' | 'globalMoney' | 'all', patch = {}) => runChapter36({ ...chapter36Defaults, way, ...patch });
  assert.deepEqual(run('greed').layers, ['financial']);
  assert.deepEqual(run('belief').layers, ['cognitive']);
  assert.deepEqual(run('rules').layers, ['institutional']);
  assert.ok(run('all').layers.length >= 4);
  assert.equal(run('all').followUp, null);
  assert.equal(run('all', { seaRise: true }).shockStartsAt, 'physical');
  assert.equal(run('all', { aiOffice: true }).shockStartsAt, 'technological');
  assert.equal(run('all', { aging: true }).shockStartsAt, 'social');
  assert.equal(run('all', { globalCoin: true }).shockStartsAt, 'financial');
});
