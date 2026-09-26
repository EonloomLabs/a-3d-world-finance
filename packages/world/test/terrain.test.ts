import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createNoise2D } from '../src/island/noise.ts';
import { createIslandTerrain, SEA_LEVEL, SEABED, stageOneIsland } from '../src/island/terrain.ts';

const terrain = createIslandTerrain(stageOneIsland);

test('噪声：同一个种子结果相同，取值大约在 [-1, 1]', () => {
  const a = createNoise2D(1);
  const b = createNoise2D(1);
  const c = createNoise2D(2);
  let differs = false;
  for (let i = 0; i < 2000; i++) {
    const x = i * 0.137;
    const y = i * 0.091;
    assert.equal(a(x, y), b(x, y));
    assert.ok(Math.abs(a(x, y)) <= 1.05);
    if (a(x, y) !== c(x, y)) differs = true;
  }
  assert.ok(differs, '不同种子应该得到不同的噪声');
});

test('岛心和山丘在海面以上，山丘是最高处', () => {
  const { hill } = stageOneIsland;
  assert.ok(terrain.heightAt(0, 0) > 1);
  const peak = terrain.heightAt(hill.x, hill.z);
  assert.ok(peak > 4, `山顶只有 ${peak.toFixed(2)} 米`);
  for (let x = -20; x <= 20; x += 2) {
    for (let z = -20; z <= 20; z += 2) assert.ok(terrain.heightAt(x, z) <= peak + 0.8);
  }
});

test('每个方向上：海岸线以内是陆地，往外沉到海床', () => {
  for (let k = 0; k < 36; k++) {
    const angle = (k / 36) * Math.PI * 2;
    const r = terrain.coastRadius(angle);
    assert.ok(r > stageOneIsland.radius * 0.7 && r < stageOneIsland.radius * 1.3, `海岸线半径 ${r.toFixed(1)} 不合理`);
    const at = (d: number) => terrain.heightAt(Math.cos(angle) * r * d, Math.sin(angle) * r * d);
    assert.ok(at(0.95) > SEA_LEVEL, '海岸线内侧应该露出水面');
    assert.ok(at(1.05) < SEA_LEVEL, '海岸线外侧应该在水下');
    assert.equal(at(1.6), SEABED);
  }
});

test('地形是连续的：相邻两点的高差不会突变', () => {
  for (let x = -30; x < 30; x += 0.5) {
    for (let z = -30; z < 30; z += 0.5) {
      const dh = Math.abs(terrain.heightAt(x, z) - terrain.heightAt(x + 0.1, z));
      assert.ok(dh < 1, `(${x}, ${z}) 附近高差 ${dh.toFixed(2)} 米`);
    }
  }
});
