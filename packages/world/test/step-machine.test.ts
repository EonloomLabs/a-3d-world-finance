import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  changeMode,
  createStepState,
  currentStep,
  goToStep,
  isFirst,
  isLast,
  nextStep,
  partCount,
  previousStep,
  stepsForMode,
  type StepState,
} from '../src/engine/step-machine.ts';

test('三种阅读模式的步骤序列', () => {
  assert.deepEqual(stepsForMode('story'), ['story', 'conflict', 'decide', 'activity', 'end']);
  const all = ['story', 'conflict', 'decide', 'observe', 'terms', 'real', 'whatif', 'end'];
  assert.deepEqual(stepsForMode('standard'), all);
  assert.deepEqual(stepsForMode('deep'), all);
});

test('前进和后退：每一步都能回到上一步，两端停住', () => {
  let state: StepState = createStepState('standard');
  assert.equal(currentStep(state), 'story');
  assert.ok(isFirst(state));
  assert.equal(previousStep(state), state);

  const visited = [currentStep(state)];
  while (!isLast(state)) {
    state = nextStep(state);
    visited.push(currentStep(state));
  }
  assert.deepEqual(visited, stepsForMode('standard'));
  assert.equal(nextStep(state), state);

  for (let i = visited.length - 2; i >= 0; i--) {
    state = previousStep(state);
    assert.equal(currentStep(state), visited[i]);
  }
});

test('跳到某一站：该模式没有的站不跳', () => {
  const state = createStepState('story');
  assert.equal(currentStep(goToStep(state, 'decide')), 'decide');
  assert.equal(goToStep(state, 'terms'), state);
});

test('中途换模式：能留在原站就留下，否则落到后面最近的一站', () => {
  const atDecide = goToStep(createStepState('standard'), 'decide');
  assert.equal(currentStep(changeMode(atDecide, 'story')), 'decide');

  const atTerms = goToStep(createStepState('standard'), 'terms');
  assert.equal(currentStep(changeMode(atTerms, 'story')), 'activity');

  const atActivity = goToStep(createStepState('story'), 'activity');
  assert.equal(currentStep(changeMode(atActivity, 'deep')), 'observe');

  const atEnd = goToStep(createStepState('story'), 'end');
  assert.equal(currentStep(changeMode(atEnd, 'standard')), 'end');
});

test('每站分几段：故事逐段、术语逐张、档案馆深入模式全部展开', () => {
  const paragraph = { type: 'paragraph' as const, content: [{ text: '…' }] };
  const body = [paragraph];
  const script = {
    chapterId: 1,
    steps: { 一个故事: [paragraph, paragraph, paragraph], 冲突: [paragraph], 你来决定: [], 观察结果: [], 它叫什么: [], 真实世界: [], 改一个变量: [] },
    choices: [],
    terms: [{ name: '需求', body }, { name: '资源', body }],
    cases: [{ title: '甲', body }, { title: '乙', body }, { title: '丙', body }],
    whatIfs: [],
    activity: [],
  };
  assert.equal(partCount('story', script, false), 3);
  assert.equal(partCount('conflict', script, false), 1);
  assert.equal(partCount('terms', script, false), 2);
  assert.equal(partCount('real', script, false), 3);
  assert.equal(partCount('real', script, true), 1);
  assert.equal(partCount('decide', script, false), 1);
  assert.equal(partCount('story', { ...script, steps: { ...script.steps, 一个故事: [] } }, false), 1);
});
