import assert from 'node:assert/strict';
import { test } from 'node:test';
import { sevenSteps } from '@world-os/curriculum';
import { isChapterScript, plainText, stepTitles } from '../src/script.ts';

test('剧本的七步标题与课程数据一致', () => {
  assert.deepEqual([...stepTitles], sevenSteps.map((s) => s.title));
});

test('isChapterScript 只接受完整的剧本', () => {
  const empty = Object.fromEntries(stepTitles.map((t) => [t, []]));
  const script = { chapterId: 1, steps: empty, choices: [], terms: [], cases: [], whatIfs: [], activity: [] };
  assert.ok(isChapterScript(script));
  assert.ok(!isChapterScript(undefined));
  assert.ok(!isChapterScript({ ...script, choices: undefined }));
  assert.ok(!isChapterScript({ ...script, steps: { 一个故事: [] } }));
});

test('plainText 把加粗和链接拼回原文', () => {
  assert.equal(
    plainText([{ text: '钱要到' }, { text: '第 6 章', href: '/docs/stage-1/chapter-06' }, { text: '才', strong: true }, { text: '出现。' }]),
    '钱要到第 6 章才出现。',
  );
});
