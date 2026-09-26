import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createRandom } from '../src/index.ts';

const sample = (seed: number, n: number) => {
  const random = createRandom(seed);
  return Array.from({ length: n }, () => random.next());
};

test('同一个种子得到同一串数字', () => {
  assert.deepEqual(sample(42, 20), sample(42, 20));
});

test('不同种子得到不同的数字', () => {
  assert.notDeepEqual(sample(1, 20), sample(2, 20));
});

test('next 落在 [0, 1)，并且大致均匀', () => {
  const values = sample(7, 10_000);
  assert.ok(values.every((v) => v >= 0 && v < 1));
  const buckets = Array.from({ length: 10 }, () => 0);
  for (const v of values) buckets[Math.floor(v * 10)] += 1;
  // 每个区间期望 1000 个，允许 ±15%
  assert.ok(buckets.every((count) => count > 850 && count < 1150), `分布不均匀：${buckets.join(', ')}`);
});

test('int 包含两端，并拒绝不合法的范围', () => {
  const random = createRandom(3);
  const seen = new Set<number>();
  for (let i = 0; i < 1000; i++) seen.add(random.int(1, 6));
  assert.deepEqual([...seen].sort(), [1, 2, 3, 4, 5, 6]);
  assert.throws(() => random.int(5, 1), RangeError);
  assert.throws(() => random.int(0.5, 2), RangeError);
});

test('pick 只取列表里的项，空列表报错', () => {
  const random = createRandom(9);
  const items = ['渔场', '泉眼', '工具台'] as const;
  for (let i = 0; i < 100; i++) assert.ok(items.includes(random.pick(items)));
  assert.throws(() => random.pick([]), RangeError);
});
