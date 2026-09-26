'use client';

import type { CharacterId } from '@world-os/curriculum';
import {
  chapter17Defaults,
  ELECTRIC_PAYOFF_YEARS,
  HAND_BOLTS,
  MACHINE_BOLTS,
  MACHINE_WORKERS,
  runChapter17,
  WEAVERS,
  type Chapter17Result,
  type Way17,
} from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { structureAt, village, type Structure } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { Scatter } from '../../../island/Scatter.tsx';
import { spots, terrain, type Placed } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter17Keys } from './keys.ts';

/** 第 17 章 · 机器为什么改变世界：100 个织工一周 100 匹布，一台蒸汽机让 10 个人一周织出 1000 匹 */

type Params = { monopoly: boolean; union: boolean; electricity: boolean; schooling: boolean };

const defaults: Params = { monopoly: false, union: false, electricity: false, schooling: false };
const ground = terrain.heightAt;
const square = spots.camp;

/** 画面里一个村民代表 5 个织工，一卷布代表 10 匹 */
const PEOPLE_PER_FIGURE = 5;
const BOLTS_PER_ROLL = 10;

/** 阿织后代的纺织作坊：盖在岛的东北，门面朝南（镜头从南边高处看过来，前面没有房子挡着） */
const mill: Point = { x: 11.5, z: -7 };
const millFacing = 0.15;
const front = { x: Math.sin(millFacing), z: Math.cos(millFacing) };
const right = { x: front.z, z: -front.x };
const near = (ahead: number, across: number): Point => ({ x: mill.x + front.x * ahead + right.x * across, z: mill.z + front.z * ahead + right.z * across });
/** 隔壁的作坊（不买机器时，它先用上了） */
const nextDoor: Point = { x: 18, z: -8.5 };

function simulate(choice: string | null, p: Params): Chapter17Result {
  return runChapter17({ ...chapter17Defaults, way: choice as Way17 | null, ...p });
}

function priceWords(price: number | null): string {
  if (price === null) return '降不了多少';
  if (price === 1) return '和原来一样';
  return `原来的 1/${Math.round(1 / price)}`;
}

function tiles(r: Chapter17Result) {
  const list = [
    { label: '作坊里干活的人', value: r.open ? `${r.workers} 个` : '作坊关门了' },
    { label: '一周织出的布', value: `${r.boltsPerWeek} 匹` },
    { label: '布价', value: priceWords(r.clothPrice) },
    { label: '失业的织工', value: `${r.jobless} 个` },
    { label: '岛上的新工作', value: ['还没有', '有一些', '越来越多'][r.newJobs] },
  ];
  if (r.workers > 0) list.splice(2, 0, { label: '每人每周', value: `${r.boltsPerWeek / r.workers} 匹` });
  if (r.conditions === 2) list.push({ label: '工时和工资', value: '工时更短、工资更高' });
  if (r.payoffYears) list.push({ label: '换成电以后', value: `过了 ${r.payoffYears} 多年才大幅提高` });
  if (r.kidsInSchool) list.push({ label: '孩子们', value: '离开工厂去上学' });
  return list;
}

/** 一排排的织工（或者失业的人）：每个村民代表 5 个人 */
function people(count: number, at: Point, facing: number, perRow = 5): Placed[] {
  const n = Math.round(count / PEOPLE_PER_FIGURE);
  const back = { x: -Math.sin(facing), z: -Math.cos(facing) };
  const side = { x: Math.cos(facing), z: -Math.sin(facing) };
  return Array.from({ length: n }, (_, k) => {
    const col = (k % perRow) - (perRow - 1) / 2;
    const rank = Math.floor(k / perRow);
    const x = at.x + side.x * col * 0.85 + back.x * rank * 0.9;
    const z = at.z + side.z * col * 0.85 + back.z * rank * 0.9;
    return { asset: 'villager', variant: k % 8, x, y: ground(x, z), z, rotation: facing, scale: 1 };
  });
}

const millBuildings = {
  hand: [structureAt('factory', mill.x, mill.z, millFacing, 1, 3.6)],
  machine: [structureAt('factory', mill.x, mill.z, millFacing, 0, 3.6)],
  /** 不买：自己的作坊关了门，隔壁的冒着烟 */
  refused: [structureAt('factory', mill.x, mill.z, millFacing, 1, 3.6), structureAt('factory', nextDoor.x, nextDoor.z, -0.3, 0, 3.6)],
} satisfies Record<string, Structure[]>;

function World({ step, part, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter17Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way17 | null;
  const whatif = step === 'whatif';
  // 故事的第三段：阿匠的后代把机器搬进作坊试了一个月
  const trial = !way && ((step === 'story' && part >= 2) || step === 'conflict');
  const machine = trial || (way !== null && way !== 'refuse');
  const smashed = way === 'smash' && step === 'decide';
  const workers = trial ? MACHINE_WORKERS : result.workers;
  const bolts = trial ? MACHINE_BOLTS : result.boltsPerWeek;
  const jobless = trial ? 0 : result.jobless;

  const inside = people(workers, near(2.6, 0), millFacing + Math.PI);
  const outside = people(jobless, near(4.5, -5.5), facingTo(near(4.5, -5.5), mill), 6);
  const where: Standings = {
    azhi: { ...near(3, 2.5), facing: facingTo(near(3, 2.5), near(5, 0)), pose: 'idle' },
    ajiang: { ...near(2.2, 3.8), facing: facingTo(near(2.2, 3.8), mill), pose: machine ? 'work' : 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};

  if (!way) {
    notes.azhi = trial ? `${MACHINE_WORKERS} 个人，一周 ${MACHINE_BOLTS} 匹` : `${WEAVERS} 个织工，一周 ${HAND_BOLTS} 匹`;
    notes.ajiang = step === 'story' && part < 2 ? '盯着水壶发呆' : '烧煤推动的机器';
    if (step === 'conflict') notes.azhi = '买，还是不买？';
  } else if (way === 'adopt') {
    notes.azhi = '全岛都穿得起新衣服了';
  } else if (way === 'refuse') {
    notes.azhi = '布一匹也卖不出去';
  } else if (way === 'gradual') {
    notes.azhi = '利润少一些，大家都有活干';
    notes.ajiang = '来学修机器';
  } else {
    notes.azhi = '机器被砸了';
    notes.shitou = '领头的被抓了';
    where.shitou = { ...near(5, -3), facing: facingTo(near(5, -3), mill), pose: 'idle' };
  }
  if (whatif && way) {
    if (params.monopoly) notes.azhi = '只有我家有机器';
    if (params.union) notes.ayu = '织工组织起来谈判';
    if (params.union) where.ayu = { ...near(5.5, -2.5), facing: facingTo(near(5.5, -2.5), near(3, 2.5)), pose: 'idle' };
    if (params.electricity) notes.ajiang = `换成电：过了 ${ELECTRIC_PAYOFF_YEARS} 多年才见效`;
  }

  // 学着修机器的织工，围在机器旁边
  const learners = way === 'gradual' ? people(WEAVERS - MACHINE_WORKERS, near(1, 6.5), facingTo(near(1, 6.5), near(1, 4)), 6) : [];
  const figures = [...inside, ...outside, ...learners];
  const buildings = way === 'refuse' ? millBuildings.refused : machine ? millBuildings.machine : millBuildings.hand;
  const clothAt = near(3.5, 5.5);
  const engineAt = near(2.4, 4.8);

  return (
    <>
      <StageIsland stage={3} animate={animate} extra={buildings} sightline={sightline} />
      {figures.length > 0 ? <Scatter placed={figures} /> : null}
      {machine && !smashed ? <Asset asset="engine" position={[engineAt.x, ground(engineAt.x, engineAt.z), engineAt.z]} rotation-y={millFacing} /> : null}
      {smashed ? <Pile asset="debris" count={3} at={engineAt} ground={ground} perRow={3} gap={0.8} /> : null}
      {bolts > 0 ? <Pile asset="cloth" count={bolts / BOLTS_PER_ROLL} at={clothAt} ground={ground} perRow={10} gap={0.26} variant={way === null ? 4 : 0} /> : null}
      {bolts > 0 ? <PlaceLabel id="cloth" text={`一周 ${bolts} 匹布`} at={clothAt} ground={ground} height={1.6} /> : null}
      {jobless > 0 ? <PlaceLabel id="jobless" text={`失业的 ${jobless} 个织工`} at={near(4.5, -5.5)} ground={ground} height={2.4} /> : null}
      {way === 'refuse' ? <PlaceLabel id="next" text="隔壁用上了机器，布便宜十倍" at={nextDoor} ground={ground} height={5} /> : null}
      {way === 'refuse' ? <Pile asset="cloth" count={MACHINE_BOLTS / BOLTS_PER_ROLL} at={{ x: nextDoor.x + 2, z: nextDoor.z + 4 }} ground={ground} perRow={10} gap={0.26} /> : null}
      {result.newJobs === 2 && step !== 'decide' ? <PlaceLabel id="jobs" text="造机器、挖煤、修铁路、开布店" at={{ x: village.school.x + 1, z: village.school.z + 6 }} ground={ground} height={2.6} /> : null}
      {whatif && params.schooling ? <PlaceLabel id="school" text="孩子们都去上学" at={village.school} ground={ground} height={4} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} />
    </>
  );
}

const millTarget: [number, number, number] = [near(3, 0).x, ground(mill.x, mill.z) + 1.4, near(3, 0).z];

export default createScene<Params, Chapter17Result>({
  chapterId: 17,
  stage: 3,
  keys: chapter17Keys,
  defaults,
  params: [
    { key: 'monopoly', whatIf: chapter17Keys.whatIfs.monopoly, control: { kind: 'toggle', options: ['谁都能买', '只有一家有'] } },
    { key: 'union', whatIf: chapter17Keys.whatIfs.union, control: { kind: 'toggle', options: ['各自干活', '组织起来'] } },
    { key: 'electricity', whatIf: chapter17Keys.whatIfs.electricity, control: { kind: 'toggle', options: ['烧煤', '用电'] } },
    { key: 'schooling', whatIf: chapter17Keys.whatIfs.schooling, control: { kind: 'toggle', options: ['孩子进工厂', '上学到 12 岁'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先替作坊主人拿主意',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        return state.choice === 'refuse' && step !== 'decide' ? orbitShot([14.5, 2, -5], millFacing, 0.7, 30) : orbitShot(millTarget, millFacing, 0.7, 22);
      case 'terms':
      case 'activity':
        return orbitShot([square.x, square.y + 0.8, square.z], 1.2, 0.35, 12);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
