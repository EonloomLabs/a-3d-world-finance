import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fitShot, orbitShot } from '../src/engine/shots.ts';

test('横屏镜头不变；竖屏沿视线往后拉，最多 1.9 倍', () => {
  const shot = { position: [10, 5, 10] as [number, number, number], target: [0, 0, 0] as [number, number, number] };
  assert.deepEqual(fitShot(shot, 16 / 9), shot);

  const phone = fitShot(shot, 375 / 812);
  assert.deepEqual(phone.target, shot.target);
  const ratio = phone.position[0] / shot.position[0];
  assert.ok(ratio > 1.5 && ratio <= 1.9, `竖屏拉远了 ${ratio.toFixed(2)} 倍`);
  // 方向不变：三个分量按同一比例放大
  assert.ok(Math.abs(phone.position[1] / shot.position[1] - ratio) < 1e-9);

  assert.ok(fitShot(shot, 0.2).position[0] / shot.position[0] <= 1.9);
});

test('orbitShot：按方位角、俯仰角和距离算镜头位置', () => {
  const shot = orbitShot([1, 2, 3], 0, 0, 10);
  assert.deepEqual(shot.target, [1, 2, 3]);
  assert.deepEqual(shot.position.map((v) => Number(v.toFixed(6))), [1, 2, 13]);
  const above = orbitShot([0, 0, 0], 0, Math.PI / 2, 5);
  assert.ok(Math.abs(above.position[1] - 5) < 1e-9);
});
