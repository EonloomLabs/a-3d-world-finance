import type { CharacterId } from '@world-os/curriculum';
import type { SimModel } from './index.ts';

/**
 * 第 1 章 · 荒岛上的 10 个人
 *
 * 模型只用 V1 正文里写明的数字：
 * - 「冲突」：每人今天只剩 10 分钟；捕鱼、搭房子、找水、做工具，每件事都要 10 分钟。
 * - 「改一个变量」：时间变成 1 小时，四件事都能做完；有了渔网，捕鱼只要 3 分钟，省下 7 分钟做别的。
 *
 * 今晚每个人只得到自己做成的东西：捕到鱼才吃得饱，搭了房子才有地方睡，找到水才喝得上。
 * 这正是 V1「你来决定」四个选项的结果。东西做出来以后怎么分，是第 2 章的问题。
 */

export type Activity = 'fish' | 'build' | 'water' | 'tools';

/** V1「冲突」表格里的顺序，也是时间有富余时接着做的顺序 */
export const activities: readonly Activity[] = ['fish', 'build', 'water', 'tools'];

/** 做完一件事要几分钟 */
export const TASK_MINUTES = 10;
/** 有渔网时捕鱼要几分钟 */
export const NET_FISH_MINUTES = 3;
/** 今天每人剩下的时间 */
export const DEFAULT_MINUTES = 10;

export interface Chapter01Input {
  /** 岛上的人，以及每个人今天先做什么。只剩一个人时，这里就只有一个人 */
  choices: Partial<Record<CharacterId, Activity>>;
  /** 每人今天可用的分钟数 */
  minutes: number;
  /** 前一天是否已经做好了渔网 */
  hasNet: boolean;
}

export interface Task {
  activity: Activity;
  /** 花在这件事上的分钟数 */
  minutes: number;
  /** 时间不够时只做了一部分，不算做完 */
  done: boolean;
}

export interface PersonDay {
  tasks: Task[];
  /** 今晚吃饱了 */
  fed: boolean;
  /** 今晚有地方睡 */
  sheltered: boolean;
  /** 今晚喝上了水 */
  drank: boolean;
  /** 四件事都做完以后还剩的分钟数 */
  spareMinutes: number;
}

export interface Chapter01Result {
  /** 全岛今晚的鱼（条） */
  fish: number;
  /** 搭好的房子（间） */
  shelters: number;
  /** 有没有人找到水 */
  waterFound: boolean;
  /** 做好的工具（张渔网） */
  tools: number;
  people: Partial<Record<CharacterId, PersonDay>>;
  /** 吃饱、有地方睡、喝上水的人数 */
  fed: number;
  sheltered: number;
  drank: number;
}

export function taskMinutes(activity: Activity, hasNet: boolean): number {
  return activity === 'fish' && hasNet ? NET_FISH_MINUTES : TASK_MINUTES;
}

/** 一个人的一天：先做自己选的那件事，时间有富余，就按表格顺序接着做别的，直到时间用完。 */
export function planDay(first: Activity, minutes: number, hasNet: boolean): PersonDay {
  const tasks: Task[] = [];
  let left = minutes;
  for (const activity of [first, ...activities.filter((a) => a !== first)]) {
    if (left <= 0) break;
    const need = taskMinutes(activity, hasNet);
    const spent = Math.min(need, left);
    tasks.push({ activity, minutes: spent, done: spent === need });
    left -= spent;
  }
  const did = (activity: Activity) => tasks.some((t) => t.activity === activity && t.done);
  return { tasks, fed: did('fish'), sheltered: did('build'), drank: did('water'), spareMinutes: left };
}

export function runChapter01(input: Chapter01Input): Chapter01Result {
  const people: Partial<Record<CharacterId, PersonDay>> = {};
  for (const [id, first] of Object.entries(input.choices) as [CharacterId, Activity][]) {
    people[id] = planDay(first, input.minutes, input.hasNet);
  }
  const days = Object.values(people) as PersonDay[];
  const count = (activity: Activity) =>
    days.reduce((n, day) => n + day.tasks.filter((t) => t.activity === activity && t.done).length, 0);

  return {
    fish: count('fish'),
    shelters: count('build'),
    waterFound: count('water') > 0,
    tools: count('tools'),
    people,
    fed: days.filter((d) => d.fed).length,
    sheltered: days.filter((d) => d.sheltered).length,
    drank: days.filter((d) => d.drank).length,
  };
}

/**
 * 默认的十个人：阿渔由读者来选，默认先去捕鱼。其他人按各自的本事和 V1 故事里的交代来定：
 * 阿草要照顾伤员、先去找水，石头最会搭房子，阿匠宁可饿一顿也要先做工具（V1「观察结果」）。
 */
export const chapter01Defaults: Chapter01Input = {
  choices: {
    ayu: 'fish',
    guoguo: 'fish',
    ajiang: 'tools',
    xiaoquan: 'water',
    shitou: 'build',
    ahe: 'fish',
    captain: 'build',
    xiaosuan: 'water',
    azhi: 'build',
    acao: 'water',
  },
  minutes: DEFAULT_MINUTES,
  hasNet: false,
};

export const chapter01: SimModel<Chapter01Input, Chapter01Result> = {
  chapterId: 1,
  defaults: chapter01Defaults,
  run: runChapter01,
};
