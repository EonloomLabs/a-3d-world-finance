import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  cast,
  chapterSections,
  chapters,
  dynamicsChapterPath,
  dynamicsChapters,
  factors,
  getDynamicsChapter,
  getFactor,
  getLabCase,
  getReadingMode,
  intermediatePrices,
  isDynamicsChapterId,
  labCasePath,
  labCases,
  regimes,
  shocks,
} from '../src/index.ts';

const chapterIds = new Set(chapters.map((c) => c.id));
const factorIds = new Set(factors.map((f) => f.id));

test('六个世界变量：编号连续、引用的章节存在', () => {
  assert.equal(factors.length, 6);
  factors.forEach((factor, i) => {
    assert.equal(factor.order, i + 1, `${factor.name} 的顺序不对`);
    assert.ok(factor.watch.length > 0, `${factor.name} 没有写观察什么`);
    assert.ok(factor.coreQuestion.endsWith('？'), `${factor.name} 的核心问题要是一个问句`);
    factor.chapters.forEach((id) => assert.ok(chapterIds.has(id), `${factor.name} 引用了不存在的第 ${id} 章`));
  });
  assert.equal(new Set(factors.map((f) => f.id)).size, 6);
  assert.equal(getFactor('productivity').name, '生产率');
});

test('三个中间价格：由存在的变量驱动', () => {
  assert.equal(intermediatePrices.length, 3);
  for (const price of intermediatePrices) {
    assert.ok(price.drivenBy.length > 0, `${price.name} 没有写受哪些变量影响`);
    price.drivenBy.forEach((id) => assert.ok(factorIds.has(id), `${price.name} 引用了未知变量 ${id}`));
  }
});

test('外部冲击与格局：引用有效，数量符合设计', () => {
  assert.ok(shocks.length >= 6);
  for (const shock of shocks) {
    shock.chapters.forEach((id) => assert.ok(chapterIds.has(id), `${shock.name} 引用了不存在的第 ${id} 章`));
  }
  assert.equal(regimes.length, 4);
  assert.deepEqual(
    regimes.map((r) => r.id),
    ['a', 'b', 'c', 'd'],
  );
});

test('增补册四章：编号、路由与引用', () => {
  assert.equal(dynamicsChapters.length, 4);
  assert.deepEqual(
    dynamicsChapters.map((c) => c.id),
    ['D1', 'D2', 'D3', 'D4'],
  );

  const castIds = new Set(cast.map((c) => c.id));
  for (const chapter of dynamicsChapters) {
    assert.equal(chapter.slug, chapter.id.toLowerCase());
    assert.ok(chapter.concepts.length > 0, `${chapter.id} 没有核心概念`);
    assert.ok(chapter.scene.length > 0, `${chapter.id} 没有 3D 场景设想`);
    chapter.cast.forEach((id) => assert.ok(castIds.has(id), `${chapter.id} 引用了未知人物 ${id}`));
    chapter.factors.forEach((id) => assert.ok(factorIds.has(id), `${chapter.id} 引用了未知变量 ${id}`));
  }

  // D1 要把六个变量全部正式命名
  assert.equal(getDynamicsChapter('D1').factors.length, 6);
  assert.equal(dynamicsChapterPath('D1'), '/docs/dynamics/d1');
  assert.equal(dynamicsChapterPath('D4'), '/docs/dynamics/d4');
  assert.ok(isDynamicsChapterId('D2'));
  assert.ok(!isDynamicsChapterId('D5'));
  assert.ok(!isDynamicsChapterId(21));
});

test('增补册不占用正课的 36 章编号', () => {
  assert.equal(chapters.length, 36);
  assert.equal(chapters.at(-1)?.id, 36);
});

test('Lab 十五个案例：编号连续、路由与引用有效', () => {
  assert.equal(labCases.length, 15);
  labCases.forEach((labCase, i) => {
    assert.equal(labCase.id, i + 1);
    assert.equal(labCase.slug, `case-${String(labCase.id).padStart(2, '0')}`);
    assert.ok(labCase.question.endsWith('？'), `${labCase.title} 的问题要是一个问句`);
    assert.ok(labCase.factors.length > 0, `${labCase.title} 没有标变量`);
    labCase.factors.forEach((id) => assert.ok(factorIds.has(id), `${labCase.title} 引用了未知变量 ${id}`));
    labCase.chapters.forEach((id) => assert.ok(chapterIds.has(id), `${labCase.title} 引用了不存在的第 ${id} 章`));
  });
  assert.equal(labCasePath(1), '/docs/lab/case-01');
  assert.equal(labCasePath(15), '/docs/lab/case-15');
  assert.equal(getLabCase(4).factors.includes('productivity'), true);
});

test('「往后看」小节：在章节小节表里，并且在故事模式下收起', () => {
  assert.ok(chapterSections.includes('往后看'));
  // 位置在「改一个变量」之后、「三种讲法」之前
  assert.equal(chapterSections.indexOf('往后看'), chapterSections.indexOf('改一个变量') + 1);
  assert.equal(chapterSections.indexOf('三种讲法'), chapterSections.indexOf('往后看') + 1);

  assert.ok(getReadingMode('story').collapsed.includes('往后看'));
  assert.ok(!getReadingMode('standard').collapsed.includes('往后看'));
  assert.ok(!getReadingMode('deep').collapsed.includes('往后看'));
});
