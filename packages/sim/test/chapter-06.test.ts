import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chapter06Defaults, HOUSE_FISH, HOUSE_SHELLS, runChapter06, type Way06 } from '../src/chapter-06.ts';

const run = (way: Way06, patch: Partial<typeof chapter06Defaults> = {}) => runChapter06({ ...chapter06Defaults, way, ...patch });

test('房子值 30 个贝壳，或者 60 条鱼（V1）', () => {
  assert.equal(HOUSE_SHELLS, 30);
  assert.equal(HOUSE_FISH, 60);
});

test('收贝壳：三天后还值 30 个贝壳，随时能拿去换（V1）', () => {
  const r = run('shells');
  assert.equal(r.worthAfter3Days, 30);
  assert.ok(r.spendable);
});

test('只要鱼：三天后一大半臭了，财富一天天变少（V1）', () => {
  const r = run('fish');
  assert.ok(r.fishLeft < HOUSE_FISH / 2);
  assert.ok(r.worthAfter3Days < run('shells').worthAfter3Days);
});

test('一半一半：介于两者之间', () => {
  const half = run('half').worthAfter3Days;
  assert.ok(half > run('fish').worthAfter3Days && half < run('shells').worthAfter3Days);
});

test('记账：大家都信小算的账本时和贝壳一样，账本烧了就说不清了（V1）', () => {
  assert.equal(run('ledger').worthAfter3Days, 30);
  assert.equal(run('ledger', { ledgerBurned: true }).worthAfter3Days, 0);
});

test('平时一双鞋 3 个贝壳；多出一万个贝壳后，涨到 30 个左右（V1）', () => {
  assert.equal(run('shells').sandalPrice, 3);
  assert.equal(run('shells', { shellBeach: true }).sandalPrice, 30);
});

test('如果大家不再相信贝壳：存了贝壳的人损失最大（V1）', () => {
  const r = run('shells', { distrust: true });
  assert.equal(r.worthAfter3Days, 0);
  assert.equal(r.spendable, false);
});

test('专人发行贝壳：发得越多，鞋越贵（V1）', () => {
  assert.ok(run('shells', { issueRate: 0.5 }).sandalPrice > run('shells').sandalPrice);
});
