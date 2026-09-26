import assert from 'node:assert/strict';
import { test } from 'node:test';
import { initialQuality, lowerQuality, qualityPresets } from '../src/engine/quality.ts';

test('开场档位：桌面高、手机中，偏弱的设备再降一档', () => {
  assert.equal(initialQuality({ cores: 10, memoryGB: 16, touch: false }), 'high');
  assert.equal(initialQuality({ cores: 8, touch: true }), 'medium');
  assert.equal(initialQuality({ cores: 4, touch: false }), 'medium');
  assert.equal(initialQuality({ cores: 8, memoryGB: 2, touch: true }), 'low');
  assert.equal(initialQuality({ touch: false }), 'high');
});

test('只往下降，降到最低就停住', () => {
  assert.equal(lowerQuality('high'), 'medium');
  assert.equal(lowerQuality('medium'), 'low');
  assert.equal(lowerQuality('low'), 'low');
});

test('像素比封顶 2，低画质不开阴影', () => {
  for (const preset of Object.values(qualityPresets)) assert.ok(preset.dpr[1] <= 2);
  assert.equal(qualityPresets.low.shadows, false);
});
