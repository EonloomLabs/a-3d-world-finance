import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  AUSTERITY_DEBT,
  AUSTERITY_OUTPUT,
  BASKETS,
  chapter25Defaults,
  chapter26Defaults,
  chapter27Defaults,
  chapter28Defaults,
  chapter29Defaults,
  chapter30Defaults,
  DEBT,
  GLOBAL_PRICE,
  ISLANDS,
  OUTPUT,
  OUTPUT_WITH_PORT,
  pairsAmong,
  runChapter25,
  runChapter26,
  runChapter27,
  runChapter28,
  runChapter29,
  runChapter30,
  SPENDING,
  TAXES,
} from '../src/stage-5.ts';

test('第 25 章：什么都不做要好几年；修路修码头钱转好几圈；降息太悲观时推不动；发钱一部分被存起来（V1）', () => {
  const run = (way: 'wait' | 'publicWorks' | 'cutRates' | 'handouts', patch = {}) => runChapter25({ ...chapter25Defaults, way, ...patch });
  assert.equal(run('wait').recovery, 'years');
  assert.ok(run('publicWorks').circulates && run('publicWorks').leavesAsset && run('publicWorks').councilBorrows);
  assert.equal(run('cutRates').recovery, 'slowly');
  assert.equal(run('handouts').activity, 1);
});

test('第 25 章的「如果」：失业保险让循环慢一点、乐观过头会过热、外岛买布变成本岛收入、没用的路只留下债（V1）', () => {
  const run = (patch = {}) => runChapter25({ ...chapter25Defaults, way: 'wait', ...patch });
  assert.ok(run({ unemploymentInsurance: true }).unemployment < run().unemployment);
  assert.ok(run({ optimism: true }).overheating);
  assert.ok(run({ exportBoom: true }).activity > run().activity);
  const road = runChapter25({ ...chapter25Defaults, way: 'publicWorks', uselessRoad: true });
  assert.deepEqual([road.councilBorrows, road.leavesAsset], [true, false]);
});

test('第 26 章：菜篮子 100 → 103 → 115，一年涨了一成多；加息失业增加、冻结价格货架空了、补贴火上浇油（V1）', () => {
  assert.deepEqual(BASKETS, [100, 103, 115]);
  const run = (way: 'raiseRates' | 'priceFreeze' | 'subsidies' | 'fixSupply', patch = {}) => runChapter26({ ...chapter26Defaults, way, ...patch });
  const r = run('raiseRates');
  assert.ok(r.thisYear > 0.1 && r.thisYear < 0.2);
  assert.ok(r.unemploymentUp);
  assert.ok(!r.addresses.includes('oil'));
  assert.ok(run('priceFreeze').shortages);
  assert.equal(run('subsidies').trend, 2);
  assert.deepEqual(run('fixSupply').addresses, ['oil', 'shipping']);
});

test('第 26 章的「如果」：每年 2%、预期 20%、每年降 3% 算出明年的菜篮子；工资跟着物价涨，刹车更难（V1）', () => {
  const run = (patch = {}) => runChapter26({ ...chapter26Defaults, way: 'fixSupply', ...patch });
  assert.equal(run({ steady: true }).nextBasket, 115 * 1.02);
  assert.equal(run({ expectTwenty: true }).nextBasket, 138);
  assert.equal(run({ expectTwenty: true }).trend, 2);
  assert.equal(run({ deflation: true }).nextBasket, 115 * 0.97);
  assert.equal(run({ deflation: true }).trend, -1);
  assert.ok(run({ indexation: true }).hardToStop);
});

test('第 27 章：谁也不救健康的银行也倒；全救养出道德风险；有抵押、高利息地借给健康银行，恐慌停了纪律还在；印钱发给存款人物价要涨（V1）', () => {
  const run = (way: 'letFail' | 'rescueAll' | 'lendAgainstCollateral' | 'printForDepositors', patch = {}) => runChapter27({ ...chapter27Defaults, way, ...patch });
  assert.ok(run('letFail').healthyBanksFail);
  assert.ok(run('rescueAll').moralHazard);
  assert.equal(run('rescueAll').badBanks, 'survive');
  const bagehot = run('lendAgainstCollateral');
  assert.deepEqual([bagehot.runStops, bagehot.badBanks, bagehot.moralHazard], [true, 'closed', false]);
  assert.equal(run('printForDepositors').inflationRisk, 2);
});

test('第 27 章的「如果」：零利率还是没人借、银行收紧放贷借钱更难、替议事会印钱物价涨、大幅加息货币升值（V1）', () => {
  const run = (patch = {}) => runChapter27({ ...chapter27Defaults, way: 'lendAgainstCollateral', ...patch });
  assert.equal(run({ zeroLowerBound: true }).creditFlows, 0);
  assert.ok(run({ tighterLending: true }).creditFlows < run().creditFlows);
  assert.equal(run({ printForCouncil: true }).inflationRisk, 2);
  assert.ok(run({ alwaysRescue: true }).moralHazard);
  assert.ok(run({ rateHike: true }).currencyUp);
});

test('第 28 章：收 1000 花 1100，欠 3000，产出 5000 是 60%；修港口 4000 / 6500 约 62%；削减开支 2900 / 4500 约 64%（V1）', () => {
  assert.equal(SPENDING - TAXES, 100);
  assert.equal(DEBT / OUTPUT, 0.6);
  const run = (way: 'port' | 'handout' | 'tax' | 'austerity', patch = {}) => runChapter28({ ...chapter28Defaults, way, ...patch });
  const port = run('port');
  assert.deepEqual([port.debt, port.output], [4000, OUTPUT_WITH_PORT]);
  assert.equal(Math.round(port.ratio! * 100), 62);
  const austerity = run('austerity');
  assert.deepEqual([austerity.debt, austerity.output], [AUSTERITY_DEBT, AUSTERITY_OUTPUT]);
  assert.equal(Math.round(austerity.ratio! * 100), 64);
  assert.equal(run('handout').debt, 4000);
  assert.ok(run('tax').householdsSqueezed);
});

test('第 28 章的「如果」：利率 2% 涨到 8%，利息 60 变 240，快占税收四分之一；借外币可能违约；老龄化赤字自动变大（V1）', () => {
  const run = (patch = {}) => runChapter28({ ...chapter28Defaults, way: 'port', ...patch });
  assert.equal(run().interest, 60);
  assert.equal(run({ rateUp: true }).interest, 240);
  assert.equal(run({ rateUp: true }).interestShare, 0.24);
  assert.equal(run({ foreignCurrency: true }).defaultRisk, 2);
  assert.ok(run({ aging: true }).deficitGrows);
  assert.equal(run({ halfWasted: true }).ratio, null);
});

test('第 29 章：十座岛两两之间 45 种兑换比例；只用赤石币做不成生意；黄金不会跟着变多；共同货币要放弃自己的政策（V1）', () => {
  assert.equal(pairsAmong(ISLANDS), 45);
  const run = (way: 'keepUsing' | 'ownCurrency' | 'gold' | 'commonCurrency', patch = {}) => runChapter29({ ...chapter29Defaults, way, ...patch });
  assert.equal(run('keepUsing').pairsWithHub, 9);
  assert.ok(run('keepUsing').dependsOnQiming);
  assert.equal(run('ownCurrency').tradeEase, 0);
  assert.equal(run('gold').scalable, false);
  assert.ok(run('commonCurrency').givesUpPolicy);
});

test('第 29 章的「如果」：大量印钱、冻结、免费兑换都削弱启明贝；比重降到四分之一时惯性还在（V1）', () => {
  const run = (patch = {}) => runChapter29({ ...chapter29Defaults, way: 'keepUsing', ...patch });
  assert.ok(run({ printing: true }).hubStrength < 2);
  assert.ok(run({ freeze: true }).hubStrength < 2);
  assert.ok(run({ instantFx: true }).hubStrength < 2);
  assert.equal(run({ shrinking: true }).hubStrength, 1);
});

test('第 30 章：全球分工岛机只要三分之一的价钱，航线一断就停产；关税招来报复；多找几个来源不会全面停产（V1）', () => {
  assert.equal(GLOBAL_PRICE, 1 / 3);
  const run = (way: 'keepOpen' | 'buildFab' | 'tariffs' | 'diversify', patch = {}) => runChapter30({ ...chapter30Defaults, way, ...patch });
  assert.ok(run('keepOpen').stopsWhenBlocked && run('keepOpen').backlash);
  assert.equal(run('buildFab').stopsWhenBlocked, false);
  assert.ok(run('tariffs').retaliation);
  assert.equal(run('diversify').stopsWhenBlocked, false);
});

test('第 30 章的「如果」：运费涨十倍工厂搬近、只有一家芯片厂全停摆、小镇有了新产业、机器人让工厂搬回来但人很少（V1）', () => {
  const run = (patch = {}) => runChapter30({ ...chapter30Defaults, way: 'diversify', ...patch });
  assert.ok(run({ shippingTenfold: true }).reshoring);
  assert.ok(run({ singleFab: true }).stopsWhenBlocked);
  assert.equal(run({ newIndustry: true }).textileTown, 2);
  const robots = run({ robots: true });
  assert.ok(robots.reshoring && robots.fewJobs);
});
