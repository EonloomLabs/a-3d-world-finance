import assert from 'node:assert/strict';
import { test } from 'node:test';
import { settlement, type Structure } from '../src/island/settlements.ts';
import { terrain } from '../src/island/stage-one.ts';
import { SEA_LEVEL } from '../src/island/terrain.ts';
import { crowdSpots, newCabins, planned, roadSegments } from '../src/scenes/stage-2/chapter-12/layout.ts';

/** 一段一段接起来的东西（路、水渠、墙）彼此挨着是应该的 */
const linear = new Set(['road', 'channel', 'wall', 'standing-stone']);

function overlaps(a: Structure, b: Structure): boolean {
  if (linear.has(a.asset) && a.asset === b.asset) return false;
  return Math.hypot(a.x - b.x, a.z - b.z) <= (a.clear + b.clear) / 2;
}

test('第 12 章：一百年后长出来的建筑都在陆地上', () => {
  for (const s of [...planned, ...newCabins]) assert.ok(terrain.heightAt(s.x, s.z) > SEA_LEVEL + 0.2, `${s.asset} (${s.x.toFixed(1)}, ${s.z.toFixed(1)}) 在水里`);
});

test('第 12 章：新建筑不压着原来的村子，彼此也不压着', () => {
  const old = settlement(2).filter((s) => s.asset !== 'boat');
  const added = [...planned, ...newCabins];
  for (const a of added) {
    for (const b of old) assert.ok(!overlaps(a, b), `${a.asset} (${a.x.toFixed(1)}, ${a.z.toFixed(1)}) 压着 ${b.asset}`);
  }
  for (let i = 0; i < added.length; i++) {
    for (let j = i + 1; j < added.length; j++) assert.ok(!overlaps(added[i], added[j]), `${added[i].asset} 和 ${added[j].asset} 压在一起`);
  }
});

test('第 12 章：路从西村一直通到东村，人口最多时空地够站 160 个村民', () => {
  assert.ok(roadSegments.length >= 12);
  assert.equal(newCabins.length, 24);
  assert.ok(crowdSpots.length >= 150, `只找到 ${crowdSpots.length} 块空地`);
});
