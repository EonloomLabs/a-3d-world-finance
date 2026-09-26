import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  analysisQuestions,
  cast,
  chapterPath,
  worldChapterPath,
  chapterSections,
  chapters,
  chaptersOfStage,
  coreQuestions,
  defaultReadingMode,
  findChapterBySlugs,
  getLearningPath,
  isReadingModeId,
  learningPathPath,
  learningPaths,
  pathStops,
  readingModes,
  sevenSteps,
  stageLabel,
  stages,
  teachingLayers,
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

test('三种阅读模式对应三层教学，收起的都是真实存在的小节', () => {
  assert.deepEqual(
    readingModes.map((m) => m.layer),
    teachingLayers.map((l) => l.id),
  );
  assert.ok(isReadingModeId(defaultReadingMode));
  for (const mode of readingModes) {
    mode.collapsed.forEach((title) => assert.ok(chapterSections.includes(title), `${mode.name} 收起了不存在的小节 ${title}`));
    // 故事、冲突、你来决定是每种模式都必须能看到的
    ['一个故事', '冲突', '你来决定'].forEach((title) => assert.ok(!mode.collapsed.includes(title)));
  }
});

test('学习路径引用的章节存在、不重复、按顺序排列', () => {
  assert.deepEqual(
    learningPaths.map((p) => p.id),
    ['family', 'complete', 'finance', 'observe'],
  );
  for (const path of learningPaths) {
    assert.ok(isReadingModeId(path.mode));
    assert.ok(path.chapters.length > 0);
    path.chapters.forEach((id, i) => {
      assert.ok(id >= 1 && id <= 36, `${path.title} 引用了不存在的第 ${id} 章`);
      if (i > 0) assert.ok(id > path.chapters[i - 1], `${path.title} 的章节顺序不对`);
    });
  }
  assert.equal(getLearningPath('complete').chapters.length, 36);
  assert.equal(learningPathPath('finance'), '/docs/paths/finance');
});

test('学习路径展开成站点：正课在前，增补册在后', () => {
  const stops = pathStops('observe');
  assert.equal(stops.length, 9);
  assert.deepEqual(
    stops.map((s) => s.label),
    ['第 21 章', '第 22 章', '第 26 章', '第 27 章', '第 28 章', 'D1', 'D2', 'D3', 'D4'],
  );
  assert.equal(stops[0].href, '/docs/stage-4/chapter-21');
  assert.equal(stops.at(-1)?.href, '/docs/dynamics/d4');
  assert.ok(stops.every((s) => s.question.endsWith('？')));

  // 没有增补册的路径，展开后只有正课章节
  const family = pathStops('family');
  assert.equal(family.length, 12);
  assert.ok(family.every((s) => s.kind === 'chapter'));
});

test('由文档站 slug 反查章节', () => {
  assert.equal(findChapterBySlugs(['stage-4', 'chapter-21'])?.id, 21);
  assert.equal(findChapterBySlugs(['stage-3', 'chapter-21']), undefined);
  assert.equal(findChapterBySlugs(['stage-4']), undefined);
  assert.equal(findChapterBySlugs(['toolkit']), undefined);
});

test('路由约定：/docs/stage-N/chapter-NN；阶段名用中文数字', () => {
  assert.equal(stageLabel(1), '第一阶段');
  assert.equal(stageLabel(6), '第六阶段');
  assert.equal(chapterPath(1), '/docs/stage-1/chapter-01');
  assert.equal(chapterPath(24), '/docs/stage-4/chapter-24');
  assert.equal(worldChapterPath(1), '/world/stage-1/chapter-01');
  assert.equal(worldChapterPath(36), '/world/stage-6/chapter-36');
  assert.equal(chapterPath(36), '/docs/stage-6/chapter-36');
});
