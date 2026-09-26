import assert from 'node:assert/strict';
import { test } from 'node:test';
import { around, crowd, faceToFace, facingTo, pileOffsets, ring, row } from '../src/kit/formations.ts';

const close = (a: number, b: number) => Math.abs(a - b) < 1e-9;

test('围成一圈：每个人离圆心一样远，面朝圆心', () => {
  const where = ring({ x: 2, z: 3 }, ['ayu', 'guoguo', 'ajiang', 'acao'], 2);
  for (const s of Object.values(where)) {
    assert.ok(close(Math.hypot(s!.x - 2, s!.z - 3), 2));
    assert.ok(close(Math.cos(s!.facing - facingTo(s!, { x: 2, z: 3 })), 1));
  }
});

test('站成一排：间隔相等、朝向一致', () => {
  const where = row({ x: 0, z: 0 }, ['ayu', 'guoguo', 'ajiang'], 1.5, Math.PI / 2);
  const [a, b, c] = [where.ayu!, where.guoguo!, where.ajiang!];
  assert.ok(close(Math.hypot(a.x - b.x, a.z - b.z), 1.5));
  assert.ok(close(Math.hypot(b.x - c.x, b.z - c.z), 1.5));
  assert.ok(close(b.x, 0) && close(b.z, 0));
  assert.ok([a, b, c].every((s) => s.facing === Math.PI / 2));
});

test('围在一侧：都在朝向目标的那半边', () => {
  const where = around({ x: 0, z: 0 }, ['ayu', 'guoguo', 'ajiang'], 2, { x: 0, z: 10 });
  for (const s of Object.values(where)) assert.ok(s!.z > 0);
});

test('面对面：两人相距 gap，互相看着', () => {
  const where = faceToFace({ x: 0, z: 0 }, 'ayu', 'azhi', 1.2, 0);
  assert.ok(close(Math.hypot(where.ayu!.x - where.azhi!.x, where.ayu!.z - where.azhi!.z), 1.2));
  assert.ok(close(Math.cos(where.ayu!.facing - facingTo(where.ayu!, where.azhi!)), 1));
});

test('一堆东西：数量对、居中、不重叠', () => {
  for (const n of [0, 1, 5, 7, 23]) {
    const offsets = pileOffsets(n, 5, 0.3);
    assert.equal(offsets.length, n);
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) assert.ok(Math.hypot(offsets[i].x - offsets[j].x, offsets[i].z - offsets[j].z) > 0.29);
  }
  const one = pileOffsets(1, 5, 0.3)[0];
  assert.ok(close(one.x, 0) && close(one.z, 0));
});

test('几排人：都面朝目标，彼此不挤在一起，前排离目标最近', () => {
  const ids = ['ayu', 'guoguo', 'ajiang', 'xiaoquan', 'shitou', 'ahe', 'captain', 'xiaosuan', 'azhi'] as const;
  const where = crowd({ x: 0, z: 0 }, [...ids], { x: 0, z: 10 }, 4, 1);
  const list = Object.values(where);
  assert.equal(list.length, 9);
  for (let i = 0; i < list.length; i++) {
    assert.ok(close(list[i]!.facing, facingTo({ x: 0, z: 0 }, { x: 0, z: 10 })));
    for (let j = i + 1; j < list.length; j++) assert.ok(Math.hypot(list[i]!.x - list[j]!.x, list[i]!.z - list[j]!.z) > 0.9);
  }
  assert.ok(where.ayu!.z > where.azhi!.z, '第一排比最后一排离目标近');
});
