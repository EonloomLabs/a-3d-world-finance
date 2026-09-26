import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  BUYERS,
  chapter13Defaults,
  chapter14Defaults,
  chapter15Defaults,
  chapter16Defaults,
  chapter17Defaults,
  chapter18Defaults,
  ELECTRIC_PAYOFF_YEARS,
  FARM_POPULATION_TIMES,
  FEEDS_PER_FARMER,
  GUARDS_ARMS_RACE,
  GUARDS_AT_FIRST,
  GUARDS_THEN,
  HAND_BOLTS,
  INSURED_SHIPS,
  MACHINE_BOLTS,
  MACHINE_WORKERS,
  NEIGHBOR_TIMES,
  PARTNERS,
  PREMIUM,
  RAILWAY_COST,
  RICH_FAMILIES_RAISE,
  RICHEST_FAMILY,
  runChapter13,
  runChapter14,
  runChapter15,
  runChapter16,
  runChapter17,
  runChapter18,
  SHARE_PRICE,
  SHARES,
  TRADE_HALF,
  WEAVERS,
} from '../src/stage-3.ts';

test('第 13 章：全岛种地，一代人以后人口翻倍；不种地，隔壁种地的岛人口多五倍；试种以后回不去了（V1）', () => {
  const run = (way: 'allFarm' | 'forage' | 'mixed' | 'trial', patch = {}) => runChapter13({ ...chapter13Defaults, way, ...patch });
  assert.equal(run('allFarm').populationTimes, FARM_POPULATION_TIMES);
  assert.equal(FARM_POPULATION_TIMES, 2);
  assert.equal(run('forage').neighborTimes, NEIGHBOR_TIMES);
  assert.equal(NEIGHBOR_TIMES, 5);
  assert.equal(run('trial').canGoBack, false);
  assert.ok(run('allFarm').workHours > run('forage').workHours);
  assert.ok(run('forage').diet > run('allFarm').diet);
  // 「越来越多」没有具体数字
  assert.equal(run('mixed').populationTimes, null);
});

test('第 13 章的「如果」：犁让人口再翻一倍、大旱打击种地的人、存粮放大贫富、采集岛失去土地（V1）', () => {
  const run = (way: 'allFarm' | 'forage', patch = {}) => runChapter13({ ...chapter13Defaults, way, ...patch });
  assert.equal(run('allFarm', { betterPlow: true }).populationTimes, 4);
  assert.equal(run('allFarm', { betterPlow: true }).foodPerPersonLater, 0);
  assert.equal(run('allFarm', { drought: true }).famine, 2);
  assert.equal(run('forage', { drought: true }).famine, 0);
  assert.equal(run('allFarm', { storage: true }).inequality, 2);
  assert.ok(run('forage', { encounter: true }).losesLand);
  assert.equal(run('allFarm', { encounter: true }).losesLand, false);
});

test('第 14 章：一个农民养活三个人；回乡种地第二年减产，互相交换城乡一起变富，不管则余粮烂在仓里（V1）', () => {
  assert.equal(FEEDS_PER_FARMER, 3);
  const run = (way: 'backToFarm' | 'trade' | 'tax' | 'ignore', patch = {}) => runChapter14({ ...chapter14Defaults, way, ...patch });
  assert.equal(run('trade').nonFarmersPerFarmer, 2);
  assert.equal(run('backToFarm').harvest, -1);
  assert.equal(run('backToFarm').city, 0);
  assert.equal(run('trade').city, 3);
  assert.equal(run('trade').harvest, 1);
  assert.ok(run('tax').unrest > 0);
  assert.ok(run('ignore').grainRots);
  assert.equal(run('ignore').foodPrice, 2);
  // 只够养活自己一家时，没有城
  assert.equal(run('trade', { feeds: 1 }).city, 0);
});

test('第 14 章的「如果」：蝗灾城空了、路断两边受损、太挤闹瘟疫、新历法增产（V1）', () => {
  const run = (patch = {}) => runChapter14({ ...chapter14Defaults, way: 'trade', ...patch });
  assert.equal(run({ locusts: true }).city, 0);
  assert.equal(run({ roadCut: true }).harvest, -1);
  assert.ok(run({ roadCut: true }).city <= 1);
  assert.equal(run({ crowded: true }).plague, 2);
  assert.equal(runChapter14({ ...chapter14Defaults, way: 'tax', calendar: true }).harvest, 1);
});

test('第 15 章：卫队 200 → 500 → 1000；先下手得了铁矿却要不断扩张；换粮食风险最低；结盟会被卷进去（V1）', () => {
  assert.deepEqual([GUARDS_AT_FIRST, GUARDS_THEN, GUARDS_ARMS_RACE], [200, 500, 1000]);
  const run = (way: 'armsRace' | 'strikeFirst' | 'tradeDeal' | 'alliance', patch = {}) => runChapter15({ ...chapter15Defaults, way, ...patch });
  assert.equal(run('armsRace').guards, 1000);
  assert.equal(run('armsRace').prosperity, 0);
  assert.ok(run('strikeFirst').ownsMine && run('strikeFirst').mustExpand);
  assert.equal(run('tradeDeal').warRisk, 0);
  assert.ok(run('alliance').entangled);
});

test('第 15 章的「如果」：大海、坚固的城墙、一半的收入都让风险下降；大旱让风险上升，除非伸出援手（V1）', () => {
  const run = (way: 'armsRace' | 'tradeDeal', patch = {}) => runChapter15({ ...chapter15Defaults, way, ...patch });
  assert.ok(run('armsRace', { wideSea: true }).warRisk < 2);
  assert.ok(run('armsRace', { strongWalls: true }).warRisk < 2);
  assert.equal(run('armsRace', { tradeHalf: true }).tradeAtStake, TRADE_HALF);
  assert.equal(TRADE_HALF, 0.5);
  assert.equal(runChapter15({ ...chapter15Defaults, way: 'alliance', longDrought: true }).warRisk, 2);
  assert.equal(run('tradeDeal', { longDrought: true }).warRisk, 0);
});

test('第 16 章：带银子出事全赔；汇票不怕抢；十个人合伙各损失十分之一；保费二十分之一（V1）', () => {
  const run = (way: 'carrySilver' | 'bill' | 'partners' | 'insurance', patch = {}) => runChapter16({ ...chapter16Defaults, way, ...patch });
  assert.equal(run('carrySilver').loss, 1);
  assert.equal(run('bill').loss, 0);
  assert.equal(run('bill').reliesOn, 'banks');
  assert.equal(run('partners').investors, PARTNERS);
  assert.equal(run('partners').loss, 1 / 10);
  assert.equal(run('insurance').loss, PREMIUM);
  assert.equal(PREMIUM, 1 / 20);
  assert.equal(INSURED_SHIPS, 100);
});

test('第 16 章的「如果」：没有法庭只和熟人做生意、保险商跑路血本无归、电报抹平价差、瘟疫沿商路传（V1）', () => {
  const run = (patch = {}) => runChapter16({ ...chapter16Defaults, way: 'insurance', ...patch });
  assert.equal(run({ noCourt: true }).reach, 0);
  assert.equal(run({ insurerFlees: true }).loss, 1);
  assert.equal(run({ telegraph: true }).priceGap, 0);
  assert.ok(run({ plague: true }).diseaseSpreads);
});

test('第 17 章：100 个织工一周 100 匹；机器 10 个人一周 1000 匹，90 人失业；不买的作坊关门，100 人失业（V1）', () => {
  assert.deepEqual([WEAVERS, HAND_BOLTS, MACHINE_WORKERS, MACHINE_BOLTS], [100, 100, 10, 1000]);
  const run = (way: 'adopt' | 'refuse' | 'gradual' | 'smash' | null, patch = {}) => runChapter17({ ...chapter17Defaults, way, ...patch });
  assert.equal(run(null).boltsPerWeek, 100);
  const adopt = run('adopt');
  assert.deepEqual([adopt.workers, adopt.boltsPerWeek, adopt.jobless, adopt.clothPrice], [10, 1000, 90, 0.1]);
  // 每人产量提高了 100 倍
  assert.equal(adopt.boltsPerWeek / adopt.workers / (HAND_BOLTS / WEAVERS), 100);
  const refuse = run('refuse');
  assert.deepEqual([refuse.open, refuse.jobless], [false, 100]);
  assert.equal(run('gradual').jobless, 0);
});

test('第 17 章的「如果」：一家独有布价降不了多少、工会改善待遇、电要二三十年才见效、孩子去上学（V1）', () => {
  const run = (patch = {}) => runChapter17({ ...chapter17Defaults, way: 'adopt', ...patch });
  assert.equal(run({ monopoly: true }).clothPrice, null);
  assert.equal(run({ union: true }).conditions, 2);
  assert.equal(run({ electricity: true }).payoffYears, ELECTRIC_PAYOFF_YEARS);
  assert.ok(run({ schooling: true }).kidsInSchool);
});

test('第 18 章：铁路要 10 万个贝壳；最富的家族 5000；富豪凑到 3 万修了三分之一；1000 份每份 100 个卖完（V1）', () => {
  assert.equal(RAILWAY_COST, 100_000);
  assert.equal(RICHEST_FAMILY, 5000);
  assert.equal(SHARES * SHARE_PRICE, RAILWAY_COST);
  assert.deepEqual(BUYERS, { ayu: 2, guoguo: 5, teacher: 1 });
  const run = (way: 'richFamilies' | 'bankLoan' | 'unlimited' | 'limited', patch = {}) => runChapter18({ ...chapter18Defaults, way, ...patch });
  assert.equal(run('richFamilies').raised, RICH_FAMILIES_RAISE);
  assert.equal(RICH_FAMILIES_RAISE / RAILWAY_COST, 0.3);
  assert.equal(run('richFamilies').railBuilt, 2);
  assert.equal(run('bankLoan').raised, 0);
  assert.equal(run('unlimited').investors, 1);
  const limited = run('limited');
  assert.deepEqual([limited.raised, limited.sharesSold, limited.railBuilt, limited.whoManages], [100_000, 1000, 3, true]);
});

test('第 18 章的「如果」：没有有限责任就没人敢投、不能转让投的人少、只看今年问题百出、五条铁路抢钱（V1）', () => {
  const run = (patch = {}) => runChapter18({ ...chapter18Defaults, way: 'limited', ...patch });
  assert.equal(run({ noLimited: true }).investors, 1);
  assert.equal(run({ noTransfer: true }).sharesSold, null);
  assert.ok(run({ shortTermBonus: true }).neglected);
  assert.equal(run({ rivals: true }).capitalCost, 1);
  assert.ok(run({ aiCoordination: true }).boundaryQuestion);
});
