import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chapter04Defaults, findRoute, market, runChapter04, type Way04 } from '../src/chapter-04.ts';

const run = (way: Way04, patch: Partial<typeof chapter04Defaults> = {}) => runChapter04({ ...chapter04Defaults, way, ...patch });

test('阿渔想要阿织的鞋，阿织却不想要鱼：两人之间没有双重需求巧合（V1）', () => {
  assert.equal(market.ayu!.wants, market.azhi!.has);
  assert.notEqual(market.azhi!.wants, market.ayu!.has);
});

test('绕一圈：先拿鱼找阿匠换剪刀，再拿剪刀换鞋，花掉一个下午（V1）', () => {
  const r = run('detour');
  assert.deepEqual(r.route, ['ajiang', 'azhi']);
  assert.equal(r.trades, 2);
  assert.ok(r.gotSandal);
  assert.equal(r.hours, 4);
});

test('先拿鞋、以后还人情：一笔就成，欠下一个人情；阿织不信任时走不通（V1）', () => {
  const r = run('credit');
  assert.deepEqual([r.gotSandal, r.trades, r.owes], [true, 1, 1]);
  assert.equal(run('credit', { noTrust: true }).gotSandal, false);
});

test('抢来的鞋：以后没人愿意和阿渔交换（V1）', () => {
  const r = run('steal');
  assert.equal(r.gotSandal, true);
  assert.equal(r.willingPartners, 0);
  assert.ok(run('detour').willingPartners > 0);
});

test('光脚：省下了鱼，但没有鞋（V1）', () => {
  assert.equal(run('barefoot').gotSandal, false);
});

test('如果所有人都想要鱼：鱼像钱一样，一笔就能换到鞋（V1）', () => {
  const r = run('detour', { everyoneWantsFish: true });
  assert.equal(r.trades, 1);
  assert.deepEqual(r.route, ['azhi']);
});

test('如果阿织住在山那边：换一双鞋要多搭进去一整天（V1）', () => {
  assert.ok(run('detour', { farAway: true }).hours >= run('detour').hours + 12);
});

test('找不到路线时返回 null', () => {
  assert.equal(findRoute({ ayu: { has: 'fish', wants: 'sandal' } }, 'ayu', 'sandal'), null);
});

test('集市上本来就有一对正好对上的：果果和阿禾', () => {
  assert.equal(run('detour').directMatches, 1);
});
