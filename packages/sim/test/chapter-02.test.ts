import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chapter02Defaults, runChapter02, type FishRule } from '../src/chapter-02.ts';

const run = (rule: FishRule, patch: Partial<typeof chapter02Defaults> = {}) => runChapter02({ ...chapter02Defaults, rule, ...patch });
const total = (shares: Record<string, number>) => Object.values(shares).reduce((a, b) => a + b, 0);

test('每种分法都不多不少，正好分完 5 条鱼', () => {
  for (const rule of ['equal', 'first', 'catcher', 'lottery', 'trade', 'auction', 'need'] as FishRule[]) {
    assert.ok(Math.abs(total(run(rule).shares) - 5) < 1e-9, rule);
  }
});

test('平均分配：每人半条，谁都吃不饱（V1）', () => {
  const r = run('equal');
  assert.ok(Object.values(r.shares).every((s) => s === 0.5));
  assert.equal(r.full, 0);
  assert.equal(r.ate, 10);
});

test('先到先得：石头和果果拿走全部，阿草一条也没有（V1）', () => {
  const { shares } = run('first');
  assert.equal(shares.shitou + shares.guoguo, 5);
  assert.equal(shares.acao, 0);
});

test('谁捕的归谁：阿渔拿到全部 5 条（V1）', () => {
  assert.equal(run('catcher').shares.ayu, 5);
});

test('抽签：5 个幸运的人各一条（V1），同一个种子结果相同', () => {
  const r = run('lottery');
  assert.equal(Object.values(r.shares).filter((s) => s === 1).length, 5);
  assert.deepEqual(r, run('lottery'));
});

test('交换：果果和阿织各换到一条，阿渔留下 3 条（V1）', () => {
  const { shares } = run('trade');
  assert.deepEqual([shares.guoguo, shares.azhi, shares.ayu], [1, 1, 3]);
});

test('拍卖和按需要：都是 5 个人各一条', () => {
  for (const rule of ['auction', 'need'] as FishRule[]) {
    assert.equal(Object.values(run(rule).shares).filter((s) => s === 1).length, 5, rule);
  }
});

test('激励：平均分配时阿渔多捕一条，自己只多得十分之一（V1）', () => {
  assert.equal(run('equal').catcherKeeps, 0.1);
  assert.equal(run('catcher').catcherKeeps, 1);
});

test('如果有 50 条鱼：不管怎么分，每个人都能吃饱（V1）', () => {
  for (const rule of ['equal', 'first', 'catcher', 'lottery', 'trade', 'auction', 'need'] as FishRule[]) {
    assert.equal(run(rule, { fish: 50 }).full, 10, rule);
  }
});

test('如果有人生病：谁捕的归谁时病人挨饿，按需要分配时病人能吃上（V1）', () => {
  assert.equal(run('catcher', { sick: 'xiaoquan' }).shares.xiaoquan, 0);
  assert.ok(run('need', { sick: 'guoguo' }).shares.guoguo >= 1);
});

test('还没选分法时谁也没分到', () => {
  assert.equal(runChapter02(chapter02Defaults).ate, 0);
});
