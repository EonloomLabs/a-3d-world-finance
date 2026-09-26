import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chapters } from '@world-os/curriculum';
import { chaptersWithScenes, hasScene } from '../src/catalog.ts';
import { sceneLoaders } from '../src/scenes/index.ts';

test('登记过键的章节和能加载的场景一一对应', () => {
  assert.deepEqual(Object.keys(sceneLoaders).map(Number).sort(), [...chaptersWithScenes].sort());
  for (const id of chaptersWithScenes) assert.ok(chapters.some((c) => c.id === id));
  assert.ok(hasScene(1));
  assert.ok(!hasScene(0) && !hasScene(37));
});

test('36 章都做好了 3D 场景', () => {
  assert.deepEqual([...chaptersWithScenes].sort((a, b) => a - b), chapters.map((c) => c.id).sort((a, b) => a - b));
});
