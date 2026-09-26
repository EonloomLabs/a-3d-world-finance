import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assetIds } from '../src/engine/asset-ids.ts';
import { resourceSpots, scatterStageOne, spots, terrain } from '../src/island/stage-one.ts';
import { SEA_LEVEL } from '../src/island/terrain.ts';

test('有名字的地点都在陆地上，彼此至少隔开 6 米', () => {
  const entries = Object.entries(spots);
  for (const [id, spot] of entries) {
    assert.ok(spot.y > SEA_LEVEL + 0.1, `${id} 在水里（高度 ${spot.y.toFixed(2)}）`);
    assert.equal(spot.y, terrain.heightAt(spot.x, spot.z));
  }
  for (let i = 0; i < entries.length; i++) {
    for (let j = i + 1; j < entries.length; j++) {
      const [a, p] = entries[i];
      const [b, q] = entries[j];
      assert.ok(Math.hypot(p.x - q.x, p.z - q.z) >= 6, `${a} 和 ${b} 挨得太近`);
    }
  }
});

test('四件事各有一个资源点', () => {
  assert.deepEqual(Object.keys(resourceSpots).sort(), ['build', 'fish', 'tools', 'water']);
  for (const id of Object.values(resourceSpots)) assert.ok(spots[id]);
});

test('撒下的道具：确定、在陆地上、不挡住资源点、都是登记过的道具', () => {
  const placed = scatterStageOne();
  assert.deepEqual(placed, scatterStageOne());
  assert.ok(placed.length > 100);
  for (const p of placed) {
    assert.ok((assetIds as readonly string[]).includes(p.asset));
    assert.ok(p.y > SEA_LEVEL, `${p.asset} 长在水里`);
    for (const id of Object.values(resourceSpots)) {
      const s = spots[id];
      assert.ok(Math.hypot(s.x - p.x, s.z - p.z) > 3, `${p.asset} 挡住了 ${id}`);
    }
  }
  const palms = placed.filter((p) => p.asset === 'palm').length;
  assert.ok(palms >= 20, `棕榈树只有 ${palms} 棵`);
});

test('营地和资源点脚下是平地：半径 1.5 米内高差不超过 0.15 米', () => {
  for (const id of ['camp', 'build', 'spring', 'workbench'] as const) {
    const s = spots[id];
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      const h = terrain.heightAt(s.x + Math.cos(a) * 1.5, s.z + Math.sin(a) * 1.5);
      assert.ok(Math.abs(h - s.y) < 0.15, `${id} 周围不平（差 ${Math.abs(h - s.y).toFixed(2)} 米）`);
    }
  }
});
