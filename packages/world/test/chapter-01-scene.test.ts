import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cast } from '@world-os/curriculum';
import { runChapter01 } from '@world-os/sim';
import { sceneSteps } from '../src/engine/step-machine.ts';
import { terrain } from '../src/island/stage-one.ts';
import { SEA_LEVEL } from '../src/island/terrain.ts';
import {
  initialState,
  observeInput,
  resultProps,
  sandboxInput,
  shot,
  standings,
  type Chapter01State,
} from '../src/scenes/stage-1/chapter-01/layout.ts';

const chosen: Chapter01State = { ...initialState, choice: 'tools' };

test('每一站十个人都有站位，站在陆地上，彼此不重叠', () => {
  for (const { id: step } of sceneSteps) {
    const where = standings(step, chosen);
    assert.equal(Object.keys(where).length, 10, `${step} 少了人`);
    const list = Object.values(where);
    for (const s of list) assert.ok(terrain.heightAt(s!.x, s!.z) > SEA_LEVEL, `${step} 有人站在水里`);
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        assert.ok(Math.hypot(list[i]!.x - list[j]!.x, list[i]!.z - list[j]!.z) > 0.8, `${step} 有两个人挤在一起`);
      }
    }
  }
});

test('「你来决定」：没选时阿渔在营地，选了就去对应的资源点干活', () => {
  assert.equal(standings('decide', initialState).ayu!.pose, 'idle');
  const after = standings('decide', chosen);
  assert.equal(after.ayu!.pose, 'work');
  assert.equal(after.guoguo!.pose, 'idle');
});

test('「改一个变量」：只剩一个人时岛上只有阿渔', () => {
  const alone = standings('whatif', { ...chosen, alone: true });
  assert.deepEqual(Object.keys(alone), ['ayu']);
  assert.deepEqual(Object.keys(sandboxInput({ ...chosen, alone: true }).choices), ['ayu']);
});

test('观察结果用 V1 的设定：阿渔做读者选的事，其他人按默认', () => {
  const input = observeInput(chosen);
  assert.equal(input.minutes, 10);
  assert.equal(input.hasNet, false);
  assert.equal(input.choices.ayu, 'tools');
  assert.equal(Object.keys(input.choices).length, cast.length);
});

test('成果道具的数量和模拟结果一致，都摆在陆地上', () => {
  for (const state of [chosen, { ...chosen, minutes: 60 }, { ...chosen, hasNet: true }]) {
    const result = runChapter01(sandboxInput(state));
    const props = resultProps(result);
    assert.equal(props.filter((p) => p.asset === 'hut').length, Math.min(10, result.shelters));
    assert.equal(props.filter((p) => p.asset === 'net').length, Math.min(10, result.tools));
    const fish = props.filter((p) => p.asset === 'fish-rack').reduce((n, p) => n + p.variant, 0);
    assert.equal(fish, result.fish);
    for (const p of props) assert.ok(p.y > SEA_LEVEL, `${p.asset} 摆在水里`);
  }
});

test('每一站的镜头都在地面以上，并且看着岛', () => {
  for (const { id: step } of sceneSteps) {
    for (const state of [initialState, chosen]) {
      const { position, target } = shot(step, 0, state);
      assert.ok(position[1] > terrain.heightAt(position[0], position[2]) + 2, `${step} 的镜头钻到地下了`);
      assert.ok(Math.hypot(target[0], target[2]) < 30, `${step} 的镜头没看着岛`);
    }
  }
});
