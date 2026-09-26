import assert from 'node:assert/strict';
import { test } from 'node:test';
import { assetGeometry } from '../src/engine/asset-geometry.ts';
import { assetIds } from '../src/engine/asset-ids.ts';
import { palmGeometry } from '../src/props/nature.ts';

/**
 * 允许陷进地面多深：石头本来就该半埋在土里，渔场的石头一半泡在浅水里；码头的木桩扎进海底，
 * 邻岛整座泡在海里、货轮的船头吃水，麦田的土块和工厂、数据中心的地基往下埋一截；其他道具要站在地面上
 */
const maxDepth: Partial<Record<string, number>> = { rock: 0.8, 'fishing-spot': 0.6, pier: 1, islet: 5, field: 0.9, factory: 1.3, freighter: 1, datacenter: 1.2 };

test('登记表里的每个道具、每个变体都能生成：有位置、法线、顶点色，站在地面上', () => {
  assert.deepEqual(Object.keys(assetGeometry).sort(), [...assetIds].sort(), '登记表和道具名单要一一对应');
  for (const id of assetIds) {
    for (let variant = 0; variant < 4; variant++) {
      const geometry = assetGeometry[id](variant);
      const position = geometry.getAttribute('position');
      assert.ok(position.count > 0 && position.count % 3 === 0, `${id}#${variant} 顶点数不对`);
      assert.ok(geometry.getAttribute('normal'), `${id}#${variant} 没有法线`);
      assert.equal(geometry.getAttribute('color').count, position.count, `${id}#${variant} 顶点色不全`);
      geometry.computeBoundingBox();
      assert.ok(geometry.boundingBox!.min.y > -(maxDepth[id] ?? 0.3), `${id}#${variant} 陷进地面太深`);
      assert.ok(geometry.boundingBox!.max.y > 0.004, `${id}#${variant} 没有露出地面`);
    }
  }
});

test('同一个变体只生成一次，不同变体长得不一样', () => {
  assert.equal(palmGeometry(1), palmGeometry(1));
  assert.notEqual(palmGeometry(1).boundingSphere!.radius, palmGeometry(2).boundingSphere!.radius);
});
