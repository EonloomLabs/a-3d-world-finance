import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clearAround, clearSightline, settlement, village } from '../src/island/settlements.ts';
import { scatterStageOne, terrain } from '../src/island/stage-one.ts';
import { SEA_LEVEL } from '../src/island/terrain.ts';

/** 船和吊车在水里、渔场在水边，路、水渠、立石、麦田、集装箱本来就一块挨一块，不参加这项检查 */
const skip = new Set(['boat', 'fishing-spot', 'road', 'channel', 'standing-stone', 'field', 'pier', 'ship', 'freighter', 'container', 'crane']);

test('每个阶段的建筑：都在陆地上，彼此不压在一起', () => {
  for (const stage of [1, 2, 3, 4, 5, 6] as const) {
    const list = settlement(stage).filter((s) => !skip.has(s.asset));
    for (const s of list) assert.ok(terrain.heightAt(s.x, s.z) > SEA_LEVEL + 0.2, `第 ${stage} 阶段的 ${s.asset} 在水里`);
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const [a, b] = [list[i], list[j]];
        const gap = Math.hypot(a.x - b.x, a.z - b.z);
        assert.ok(gap > Math.max(a.clear, b.clear), `第 ${stage} 阶段的 ${a.asset} 和 ${b.asset} 挨得太近（${gap.toFixed(1)} 米）`);
      }
    }
  }
});

test('第二阶段：议事石圈周围留出站人的地方，围成一圈的人不会走进木屋', () => {
  for (const s of settlement(2).filter((s) => s.asset === 'cabin' || s.asset === 'school')) {
    assert.ok(Math.hypot(s.x - village.meeting.x, s.z - village.meeting.z) > 5, `${s.asset} (${s.x}, ${s.z}) 离议事石圈太近`);
  }
});

test('第三阶段：麦田都在陆地上，不压着村子；作坊、粮仓、码头都有了', () => {
  const three = settlement(3);
  const others = three.filter((s) => s.asset !== 'field' && s.asset !== 'road' && s.asset !== 'channel');
  for (const tile of three.filter((s) => s.asset === 'field')) {
    assert.ok(terrain.heightAt(tile.x, tile.z) > SEA_LEVEL + 0.4, `麦田 (${tile.x}, ${tile.z}) 在水边`);
    for (const s of others) assert.ok(Math.hypot(s.x - tile.x, s.z - tile.z) > s.clear, `麦田 (${tile.x}, ${tile.z}) 压着 ${s.asset}`);
  }
  for (const asset of ['granary', 'workshop', 'pier', 'ship'] as const) assert.ok(three.some((s) => s.asset === asset), asset);
  // 第三阶段保留了第二阶段的全部建筑
  assert.equal(three.length - three.filter((s) => ['field', 'granary', 'workshop', 'pier', 'ship'].includes(s.asset)).length, settlement(2).length);
});

test('第四阶段：城里的三间作坊换成了银行、交易所和面包店，其余照旧', () => {
  const four = settlement(4);
  for (const asset of ['bank', 'exchange', 'bakery'] as const) assert.equal(four.filter((s) => s.asset === asset).length, 1, asset);
  assert.equal(four.length, settlement(3).length);
  assert.equal(four.filter((s) => s.asset === 'workshop').length, settlement(3).filter((s) => s.asset === 'workshop').length - 3);
});

test('第五阶段：议事石圈上盖起了议事会大厅，城里有了储备银行，码头成了集装箱港口', () => {
  const five = settlement(5);
  for (const asset of ['council-hall', 'reserve-bank', 'crane', 'freighter'] as const) assert.equal(five.filter((s) => s.asset === asset).length, 1, asset);
  assert.ok(five.filter((s) => s.asset === 'container').length >= 4);
  assert.equal(five.filter((s) => s.asset === 'standing-stone').length, 0);
  assert.equal(five.filter((s) => s.asset === 'ship').length, 0);
});

test('第六阶段：交易所的位置立起了平台大屏，东北边盖了数据中心，田里和海边有机器人', () => {
  const six = settlement(6);
  assert.equal(six.filter((s) => s.asset === 'screen').length, 1);
  assert.equal(six.filter((s) => s.asset === 'exchange').length, 0);
  assert.equal(six.filter((s) => s.asset === 'datacenter').length, 1);
  assert.ok(six.filter((s) => s.asset === 'robot').length >= 3);
});

test('第二阶段：村庄长出来了，搭房子的空地变成了木屋', () => {
  const two = settlement(2).map((s) => s.asset);
  for (const asset of ['cabin', 'school', 'standing-stone', 'flag', 'apple-tree', 'channel', 'road'] as const) assert.ok(two.includes(asset), asset);
  assert.ok(!two.includes('build-site'));
  assert.ok(settlement(1).some((s) => s.asset === 'build-site'));
});

test('旗杆插在山顶上', () => {
  const peak = terrain.heightAt(village.hilltop.x, village.hilltop.z);
  for (let a = 0; a < 6; a++) assert.ok(terrain.heightAt(village.hilltop.x + Math.cos(a) * 3, village.hilltop.z + Math.sin(a) * 3) < peak + 0.05);
});

test('树和石头让开建筑', () => {
  const structures = settlement(2);
  const kept = clearAround(scatterStageOne(), structures);
  assert.ok(kept.length < scatterStageOne().length);
  for (const p of kept) for (const s of structures) assert.ok(Math.hypot(p.x - s.x, p.z - s.z) > s.clear + 0.5);
});

test('镜头视线上的棕榈让开，视线外的不受影响', () => {
  const palm = (x: number, z: number) => ({ asset: 'palm' as const, variant: 0, x, y: 0, z, rotation: 0, scale: 1 });
  const kept = clearSightline([palm(5, 0.5), palm(5, 8), palm(20, 0)], [0, 5, 0], [10, 1, 0]);
  assert.deepEqual(kept.map((p) => [p.x, p.z]), [[5, 8], [20, 0]]);
});

test('近景：镜头前面张开的一片楔形里的树让开，画面边上不会杵着一棵棕榈', () => {
  const palm = (x: number, z: number) => ({ asset: 'palm' as const, variant: 0, x, y: 0, z, rotation: 0, scale: 1 });
  // 镜头在 x=0，看点在 x=10：离镜头近、偏开视线 7 米的棕榈也要让开；看点旁边偏开 7 米的留着
  const kept = clearSightline([palm(1, 7), palm(10, 7)], [0, 5, 0], [10, 1, 0]);
  assert.deepEqual(kept.map((p) => [p.x, p.z]), [[10, 7]]);
});

test('远景不清树', () => {
  const palm = { asset: 'palm' as const, variant: 0, x: 20, y: 0, z: 0.5, rotation: 0, scale: 1 };
  assert.equal(clearSightline([palm], [0, 30, 0], [40, 0, 0]).length, 1);
});
