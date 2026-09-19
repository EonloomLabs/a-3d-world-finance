import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  analysisQuestions,
  cast,
  chapterPath,
  chapters,
  chaptersOfStage,
  coreQuestions,
  sevenSteps,
  stageLabel,
  stages,
  worldLayers,
} from '../src/index.ts';

test('36 章按 1..36 连续编号，slug 唯一', () => {
  assert.equal(chapters.length, 36);
  chapters.forEach((chapter, i) => assert.equal(chapter.id, i + 1));
  assert.equal(new Set(chapters.map((c) => c.slug)).size, 36);
});

test('六个阶段各 6 章，且章节顺序不跨阶段回跳', () => {
  assert.equal(stages.length, 6);
  for (const stage of stages) {
    const ids = chaptersOfStage(stage.id).map((c) => c.id);
    const first = (stage.id - 1) * 6 + 1;
    assert.deepEqual(ids, [first, first + 1, first + 2, first + 3, first + 4, first + 5]);
  }
});

test('每章引用的人物和 World OS 层都存在', () => {
  const castIds = new Set(cast.map((c) => c.id));
  const layerIds = new Set(worldLayers.map((l) => l.id));
  for (const chapter of chapters) {
    assert.ok(chapter.cast.length > 0, `第 ${chapter.id} 章没有出场人物`);
    assert.ok(chapter.layers.length > 0, `第 ${chapter.id} 章没有标 World OS 层`);
    assert.ok(chapter.concepts.length > 0, `第 ${chapter.id} 章没有核心概念`);
    chapter.cast.forEach((id) => assert.ok(castIds.has(id), `第 ${chapter.id} 章引用了未知人物 ${id}`));
    chapter.layers.forEach((id) => assert.ok(layerIds.has(id), `第 ${chapter.id} 章引用了未知层 ${id}`));
  }
});

test('框架常量与 PRD 数量一致', () => {
  assert.equal(coreQuestions.length, 9);
  assert.equal(analysisQuestions.length, 12);
  assert.equal(sevenSteps.length, 7);
  assert.equal(worldLayers.length, 7);
  assert.equal(cast.length, 10);
});

test('路由约定：/docs/stage-N/chapter-NN；阶段名用中文数字', () => {
  assert.equal(stageLabel(1), '第一阶段');
  assert.equal(stageLabel(6), '第六阶段');
  assert.equal(chapterPath(1), '/docs/stage-1/chapter-01');
  assert.equal(chapterPath(24), '/docs/stage-4/chapter-24');
  assert.equal(chapterPath(36), '/docs/stage-6/chapter-36');
});
