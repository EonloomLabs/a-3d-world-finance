import assert from 'node:assert/strict';
import { test } from 'node:test';
import { settlement } from '../src/island/settlements.ts';
import { terrain } from '../src/island/stage-one.ts';
import { SEA_LEVEL } from '../src/island/terrain.ts';
import { railClearance, railFor, railRoute, railSegments } from '../src/scenes/stage-3/chapter-18/layout.ts';

test('第 18 章：环岛铁路首尾相接，一段段接得上', () => {
  assert.ok(railRoute.length > 8);
  assert.deepEqual(railRoute[0], railRoute[railRoute.length - 1], '铁路要绕回起点');
  for (let i = 1; i < railSegments.length; i++) {
    const [a, b] = [railSegments[i - 1], railSegments[i]];
    assert.ok(Math.hypot(a.x - b.x, a.z - b.z) < 3.2, `第 ${i} 段铁轨和上一段断开了`);
  }
});

test('第 18 章：铁轨都在陆地上，不压着房子、码头和麦田', () => {
  const three = settlement(3);
  for (const rail of railSegments) {
    assert.ok(terrain.heightAt(rail.x, rail.z) > SEA_LEVEL + 0.2, `铁轨 (${rail.x.toFixed(1)}, ${rail.z.toFixed(1)}) 在水里`);
    for (const s of three) {
      assert.ok(Math.hypot(s.x - rail.x, s.z - rail.z) > railClearance(s) - 0.3, `铁轨 (${rail.x.toFixed(1)}, ${rail.z.toFixed(1)}) 压着 ${s.asset}`);
    }
  }
});

test('第 18 章：修三分之一就画三分之一的铁轨（V1：3 万个贝壳修了三分之一）', () => {
  assert.equal(railFor(0).length, 0);
  assert.equal(railFor(3).length, railSegments.length);
  assert.equal(railFor(2).length, Math.round(railSegments.length / 3));
  assert.ok(railFor(1).length < railFor(2).length);
});
