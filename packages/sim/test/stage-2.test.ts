import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CANAL_DAYS,
  chapter08Defaults,
  chapter09Defaults,
  chapter10Defaults,
  chapter11Defaults,
  chapter12Defaults,
  COMPENSATION,
  FIRST_THEFT,
  GUARDS,
  LIMITED_PRICE,
  NEWCOMERS,
  NEXT_MODEL_PRICE,
  orderFor,
  PLAIN_SANDAL_PRICE,
  POPULATION_STEPS,
  runChapter08,
  runChapter09,
  runChapter10,
  runChapter11,
  runChapter12,
  SHELL_SHOE_PRICE,
  THEFT_IF_IGNORED,
  VOTES,
} from '../src/stage-2.ts';

test('第 8 章：先丢了 10 条；当作没发生，下个月丢 20 条；公开审议后赔 20 条；两人守夜（V1）', () => {
  assert.equal(FIRST_THEFT, 10);
  assert.equal(runChapter08({ ...chapter08Defaults, way: 'ignore' }).stolenNextMonth, THEFT_IF_IGNORED);
  assert.equal(THEFT_IF_IGNORED, 20);
  const trial = runChapter08({ ...chapter08Defaults, way: 'trial' });
  assert.equal(trial.compensation, COMPENSATION);
  assert.equal(COMPENSATION, 20);
  assert.ok(trial.hangsFish);
  assert.equal(runChapter08({ ...chapter08Defaults, way: 'watch' }).guardsPerNight, GUARDS);
  assert.ok(runChapter08({ ...chapter08Defaults, way: 'revenge' }).feud);
});

test('第 8 章的「如果」：守夜人偷鱼、人口 1 万时丢脸不管用、重罚会冤枉好人、高信任不用防（V1）', () => {
  assert.ok(runChapter08({ ...chapter08Defaults, way: 'watch', guardSteals: true }).stolenNextMonth > 0);
  assert.ok(runChapter08({ ...chapter08Defaults, way: 'shame', crowded: true }).stolenNextMonth > 0);
  assert.equal(runChapter08({ ...chapter08Defaults, way: 'shame' }).stolenNextMonth, 0);
  assert.equal(runChapter08({ ...chapter08Defaults, way: 'trial', harsh: true }).wrongful, 2);
  assert.equal(runChapter08({ ...chapter08Defaults, way: 'ignore', highTrust: true }).stolenNextMonth, 0);
});

test('第 9 章：水渠要干满 10 天；多数投票 6 比 4 修了；全体同意时阿渔一人挡住（V1）', () => {
  assert.equal(CANAL_DAYS, 10);
  const majority = runChapter09({ ...chapter09Defaults, way: 'majority' });
  assert.deepEqual([majority.votesFor, majority.votesAgainst, majority.canalBuilt], [VOTES.for, VOTES.against, true]);
  assert.deepEqual(VOTES, { for: 6, against: 4 });
  const unanimous = runChapter09({ ...chapter09Defaults, way: 'unanimous' });
  assert.equal(unanimous.canalBuilt, false);
  assert.equal(unanimous.wait, 2);
  assert.equal(runChapter09({ ...chapter09Defaults, way: 'strongest' }).accepted, 0);
});

test('第 9 章的「如果」：只有石头有武器、人口 1 万要选代表、多数人没收阿渔的船、定期重选（V1）', () => {
  assert.equal(runChapter09({ ...chapter09Defaults, way: 'majority', onlyWeapon: true }).decider, 'shitou');
  assert.equal(runChapter09({ ...chapter09Defaults, way: 'majority', crowded: true }).decider, 'council');
  assert.equal(runChapter09({ ...chapter09Defaults, way: 'majority', confiscate: true }).minoritySafe, false);
  assert.ok(runChapter09({ ...chapter09Defaults, way: 'representatives', reelection: true }).minoritySafe);
});

test('第 10 章：20 个新来的人；赶走失去陶罐果酒，邀请加入一代人以后都是启明岛人（V1）', () => {
  assert.equal(NEWCOMERS, 20);
  const expel = runChapter10({ ...chapter10Defaults, way: 'expel' });
  assert.equal(expel.pottery, 0);
  assert.equal(expel.conflict, 2);
  assert.equal(runChapter10({ ...chapter10Defaults, way: 'invite' }).sharedIdentity, 2);
  assert.equal(runChapter10({ ...chapter10Defaults, way: 'divide' }).sharedIdentity, 1);
});

test('第 10 章的「如果」：不再相信就合作不起来，只有一个人讲故事就握着权力（V1）', () => {
  assert.equal(runChapter10({ ...chapter10Defaults, way: 'invite', disbelief: true }).cooperation, false);
  assert.ok(runChapter10({ ...chapter10Defaults, way: 'invite', oneStoryteller: true }).narrativePower);
  assert.ok(runChapter10({ ...chapter10Defaults, way: 'invite', superiority: true }).conflict > 0);
});

test('第 11 章：一双 10 个贝壳，是草鞋的五倍；第 1、2、3 周分别 1、3、只剩 3 个没穿（V1）', () => {
  assert.equal(SHELL_SHOE_PRICE, PLAIN_SANDAL_PRICE * 5);
  const r = runChapter11(chapter11Defaults);
  assert.deepEqual(r.weeks, [1, 3, 9]);
  assert.equal(NEXT_MODEL_PRICE, 20);
  assert.equal(runChapter11({ ...chapter11Defaults, way: 'buy' }).spent, 10);
  assert.equal(runChapter11({ ...chapter11Defaults, way: 'pact' }).raceGoesOn, false);
  assert.ok(runChapter11({ ...chapter11Defaults, way: 'imitate' }).fakeSpotted);
});

test('第 11 章的「如果」：只有 3 双时涨到 50 个；互相看不到就不跟风（V1）', () => {
  assert.equal(runChapter11({ ...chapter11Defaults, limited: true }).price, LIMITED_PRICE);
  assert.equal(LIMITED_PRICE, 50);
  assert.equal(runChapter11({ ...chapter11Defaults, apart: true }).weeks[2], 1);
});

test('第 12 章：四档人口；自愿捐款路修一半，收税修通，各村各修断断续续（V1）', () => {
  assert.deepEqual(POPULATION_STEPS, [10, 100, 10_000, 1_000_000]);
  assert.deepEqual(POPULATION_STEPS.map(orderFor), ['faceToFace', 'elders', 'notEnough', 'formal']);
  const run = (way: 'villages' | 'voluntary' | 'state' | 'dynasty', patch = {}) => runChapter12({ ...chapter12Defaults, way, ...patch });
  assert.equal(run('voluntary').road, 0.5);
  assert.equal(run('state').road, 1);
  assert.ok(run('villages').road < 0.5);
  assert.equal(run('state').pirates, 0);
  assert.ok(run('dynasty').publicShare < run('state').publicShare);
});

test('第 12 章的「如果」：取消税只靠捐款、官员随意定税、有了文字和账本、缩回 1000 人时国家机器太重（V1）', () => {
  const run = (patch = {}) => runChapter12({ ...chapter12Defaults, way: 'state', ...patch });
  assert.equal(run({ noTax: true }).road, 0.5);
  assert.ok(run({ arbitraryTax: true }).publicShare < run().publicShare);
  assert.ok(run({ shrink: true }).overbuilt);
  assert.ok(run({ writing: true }).written);
  assert.equal(run().written, false);
});
