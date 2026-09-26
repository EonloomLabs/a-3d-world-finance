import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chapter07Defaults, PICK_LIMIT, runChapter07, type Rule07 } from '../src/chapter-07.ts';

const run = (rule: Rule07, patch: Partial<typeof chapter07Defaults> = {}) => runChapter07({ ...chapter07Defaults, rule, ...patch });

test('谁先看到归谁：到处插着木棍、却没人照顾的树（V1）', () => {
  const r = run('firstSight');
  assert.ok(r.staked > 0);
  assert.ok(r.health < 4);
  assert.equal(r.owner, 'tie');
});

test('谁种的归谁：树归阿禾，山坡上多了一片新果园（V1）', () => {
  const r = run('planter');
  assert.equal(r.owner, 'ahe');
  assert.ok(r.newTrees > 0);
});

test('谁照顾归谁：树长得很好，但为功劳吵个不停（V1）', () => {
  const r = run('carer');
  assert.equal(r.health, 4);
  assert.equal(r.disputes, 2);
});

test('共有、谁都能摘：三年后树奄奄一息（V1）', () => {
  assert.equal(run('openAccess').health, 0);
});

test('共有、定好规矩：每人每季最多摘 5 个，树年年结果，但要开会监督（V1）', () => {
  const r = run('commons');
  assert.equal(PICK_LIMIT, 5);
  assert.equal(r.pickLimit, 5);
  assert.equal(r.health, 4);
  assert.ok(r.managed);
});

test('如果树长在地界上：边界不清，吵得更多（V1）', () => {
  assert.ok(run('commons', { onBoundary: true }).disputes > run('commons').disputes);
});

test('如果能卖：树流到最会照顾它的人手里（V1）', () => {
  const r = run('firstSight', { transferable: true });
  assert.equal(r.owner, 'buyer');
  assert.ok(r.health > run('firstSight').health);
});
