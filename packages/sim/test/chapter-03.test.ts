import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chapter03Defaults, plans, runChapter03, type Plan03 } from '../src/chapter-03.ts';

const run = (plan: Plan03, patch: Partial<typeof chapter03Defaults> = {}) => runChapter03({ ...chapter03Defaults, ...plans[plan], ...patch });

test('各干各的：阿匠 6 条鱼 6 件工具，阿渔 4 条鱼 1 件工具，全岛 10 条鱼 7 件工具（V1）', () => {
  const r = run('split');
  assert.deepEqual(r.made.ajiang, { fish: 6, tools: 6 });
  assert.deepEqual(r.made.ayu, { fish: 4, tools: 1 });
  assert.deepEqual([r.fish, r.tools], [10, 7]);
});

test('按比较优势分工：全岛 11 条鱼 9 件工具，交换后两人都更好（V1）', () => {
  const r = run('specialize');
  assert.deepEqual(r.made.ayu, { fish: 8, tools: 0 });
  assert.deepEqual(r.made.ajiang, { fish: 3, tools: 9 });
  assert.deepEqual([r.fish, r.tools], [11, 9]);
  assert.ok(r.traded);
  assert.deepEqual(r.after.ayu, { fish: 5, tools: 2 });
  assert.deepEqual(r.after.ajiang, { fish: 6, tools: 7 });
});

test('分错了工：12 条鱼、2 件工具，比不分还糟（V1）', () => {
  const r = run('reverse');
  assert.deepEqual([r.fish, r.tools], [12, 2]);
});

test('机会成本：阿匠做 1 件工具少捕 1 条鱼，阿渔少捕 4 条（V1）', () => {
  assert.deepEqual(run('specialize').toolCost, { ajiang: 1, ayu: 4 });
});

test('如果阿渔练到每小时 2 件工具：两人做工具的机会成本一样了（V1）', () => {
  const { toolCost } = run('specialize', { ayuTrained: true });
  assert.equal(toolCost.ayu, 1);
  assert.equal(toolCost.ajiang, toolCost.ayu);
});

test('如果阿匠生病：全岛的工具断了供应（V1）', () => {
  assert.equal(run('specialize', { ajiangSick: true }).tools, 0);
});

test('如果两人不交换：阿渔有鱼没工具，阿匠有工具鱼不多（V1）', () => {
  const r = run('specialize', { trade: false });
  assert.equal(r.traded, false);
  assert.deepEqual(r.after.ayu, { fish: 8, tools: 0 });
  assert.deepEqual(r.after.ajiang, { fish: 3, tools: 9 });
});
