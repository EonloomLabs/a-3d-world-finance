import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cast } from '@world-os/curriculum';
import {
  chapter01,
  NET_FISH_MINUTES,
  planDay,
  runChapter01,
  TASK_MINUTES,
  type Activity,
  type Chapter01Input,
} from '../src/chapter-01.ts';

const withAyu = (activity: Activity, patch: Partial<Chapter01Input> = {}): Chapter01Input => ({
  ...chapter01.defaults,
  choices: { ...chapter01.defaults.choices, ayu: activity },
  ...patch,
});

test('默认设定：十个人，每人 10 分钟，没有渔网（V1「冲突」）', () => {
  const { choices, minutes, hasNet } = chapter01.defaults;
  assert.deepEqual(Object.keys(choices).sort(), cast.map((c) => c.id).sort());
  assert.equal(minutes, 10);
  assert.equal(TASK_MINUTES, 10);
  assert.equal(hasNet, false);
});

test('阿渔的四个选项，结果与 V1「你来决定」一致', () => {
  const ayu = (activity: Activity) => runChapter01(withAyu(activity)).people.ayu!;

  // 去捕鱼：今晚能吃饱，可没有屋顶，半夜渴醒
  assert.deepEqual([ayu('fish').fed, ayu('fish').sheltered, ayu('fish').drank], [true, false, false]);
  // 搭房子：有挡雨的小窝，但饿着肚子睡
  assert.deepEqual([ayu('build').fed, ayu('build').sheltered], [false, true]);
  // 去找水：喝了个够，但没有鱼吃，也没有地方睡
  assert.deepEqual([ayu('water').drank, ayu('water').fed, ayu('water').sheltered], [true, false, false]);
  // 做工具：今晚什么都没得到，又饿又冷
  const tools = ayu('tools');
  assert.deepEqual([tools.fed, tools.sheltered, tools.drank], [false, false, false]);
  assert.ok(runChapter01(withAyu('tools')).tools >= 1);
});

test('10 分钟只够做一件事：每个人的机会成本是另外三件', () => {
  const result = runChapter01(chapter01.defaults);
  for (const day of Object.values(result.people)) {
    assert.equal(day!.tasks.length, 1);
    assert.ok(day!.tasks[0].done);
    assert.equal(day!.spareMinutes, 0);
  }
});

test('全岛的汇总：十个人的选择加在一起', () => {
  const result = runChapter01(chapter01.defaults);
  // 每人做成一件事：鱼、房子、工具，加上去找水的人，正好十件
  assert.equal(result.fish + result.shelters + result.tools + result.drank, 10);
  assert.equal(result.fish, 3);
  assert.equal(result.shelters, 3);
  assert.equal(result.tools, 1);
  assert.equal(result.waterFound, true);
  assert.deepEqual([result.fed, result.sheltered, result.drank], [3, 3, 3]);
});

test('如果每个人有 1 小时：四件事都能做完（V1「改一个变量」）', () => {
  const result = runChapter01({ ...chapter01.defaults, minutes: 60 });
  for (const day of Object.values(result.people)) {
    assert.ok(day!.fed && day!.sheltered && day!.drank);
    assert.equal(day!.tasks.filter((t) => t.done).length, 4);
    assert.equal(day!.spareMinutes, 20);
  }
});

test('如果岛上只剩 1 个人：只能做成一件事', () => {
  const result = runChapter01({ ...chapter01.defaults, choices: { ayu: 'fish' } });
  assert.equal(Object.keys(result.people).length, 1);
  assert.deepEqual([result.fish, result.shelters, result.tools, result.waterFound], [1, 0, 0, false]);
});

test('如果有渔网：捕鱼只要 3 分钟，省下的 7 分钟可以去做别的（V1「改一个变量」）', () => {
  assert.equal(NET_FISH_MINUTES, 3);
  const day = planDay('fish', 10, true);
  assert.deepEqual(day.tasks[0], { activity: 'fish', minutes: 3, done: true });
  // 省下的 7 分钟接着搭房子，但搭房子要 10 分钟，今天还搭不完
  assert.deepEqual(day.tasks[1], { activity: 'build', minutes: 7, done: false });
  assert.ok(day.fed && !day.sheltered);

  // 有渔网又有 1 小时：做完四件事还剩 27 分钟
  assert.equal(planDay('fish', 60, true).spareMinutes, 60 - 3 - 10 * 3);
});

test('同样的输入，同样的结果', () => {
  assert.deepEqual(runChapter01(chapter01.defaults), runChapter01(chapter01.defaults));
});
