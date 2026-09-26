import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chapter05Defaults, freePrice, runChapter05, type Way05 } from '../src/chapter-05.ts';

const run = (way: Way05, patch: Partial<typeof chapter05Defaults> = {}) => runChapter05({ ...chapter05Defaults, way, ...patch });

test('平时 1 个椰子换 1 条鱼（V1）', () => {
  assert.equal(freePrice(20, 20), 1);
});

test('台风后自由出价：10 个椰子、很多人想要，涨到 5 条鱼（V1）', () => {
  const r = run('free');
  assert.equal(r.price, 5);
  assert.equal(r.planters, 2, '果果和阿禾开始种椰子树');
});

test('两周后椰子堆成小山：1 条鱼能换 3 个椰子（V1）', () => {
  const r = run('free', { coconuts: 150 });
  assert.ok(Math.abs(r.price! - 1 / 3) < 1e-9);
  assert.equal(r.planters, 0, '椰子便宜了，没人再去种新树');
});

test('定规矩 1 换 1：很多人换不到，有人私下高价换（V1）', () => {
  const r = run('cap');
  assert.equal(r.price, 1);
  assert.equal(r.shortage, 40);
  assert.ok(r.blackMarket);
  assert.equal(r.planters, 0);
});

test('排队：价格没涨，但每个人付出了一上午（V1）', () => {
  const r = run('queue');
  assert.equal(r.price, 1);
  assert.equal(r.queueHours, 4);
});

test('没收分配：每人一个，没有价格', () => {
  const r = run('ration');
  assert.equal(r.price, null);
  assert.equal(r.got, 10);
});

test('如果发现椰子水能治拉肚子：想要的人变多，价格上涨（V1）', () => {
  assert.ok(run('free', { cure: true }).price! > run('free').price!);
});

test('如果果果垄断：就算椰子林成熟了也不降价（V1）', () => {
  assert.ok(run('free', { monopoly: true, coconuts: 150 }).price! >= 4);
});

test('如果对面运来一船椰子：价格下跌，果果的收入变少（V1）', () => {
  const before = run('free');
  const after = run('free', { imported: true });
  assert.ok(after.price! < before.price!);
  assert.ok(after.sellerIncome < before.sellerIncome);
});
