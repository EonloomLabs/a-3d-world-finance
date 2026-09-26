'use client';

import type { CharacterId } from '@world-os/curriculum';
import { chapter35Defaults, EXTRA_GROWTH, MACHINE_SHARE, runChapter35, SHORT_WEEK, type Chapter35Result, type Way35 } from '@world-os/sim';
import { orbitShot } from '../../../engine/shots.ts';
import { fieldPlots, nation, town } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { Tower } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter35Keys } from './keys.ts';

/** 第 35 章 · 机器人和收入分配：机器生产了八成的东西，收入该怎么分 */

type Params = { cheapRobots: boolean; threeOwners: boolean; coops: boolean; noNeedToWork: boolean; productivityBoost: boolean };

const defaults: Params = { cheapRobots: false, threeOwners: false, coops: false, noNeedToWork: false, productivityBoost: false };
const ground = terrain.heightAt;
const center = town.center;
const aliases: Partial<Record<CharacterId, string>> = { shitou: '石头家', ayu: '阿渔家' };

function simulate(choice: string | null, p: Params): Chapter35Result {
  return runChapter35({ ...chapter35Defaults, way: choice as Way35 | null, ...p });
}

const questionWords: Record<Chapter35Result['hardQuestion'], string> = {
  whoBuys: '大多数人没收入，谁来买这么多东西？',
  whatIsRobot: '什么算机器人？一个软件算不算？',
  whereMoney: '需要的钱从哪里来？',
  whoManages: '基金由谁管？亏了怎么办？',
  wageEnough: '每小时的工资够不够生活？',
  howToShare: '社会收入应该怎样分配？',
};
const incomeWords: Record<Chapter35Result['incomeTo'], string> = { owners: '拥有机器人的家族', everyone: '每一个岛民', workers: '工人', mixed: '拥有者，再抽一部分给失业的人' };

function tiles(r: Chapter35Result) {
  const list = [
    { label: '机器生产的商品', value: `${Math.round(r.machineShare * 100)}%` },
    { label: '贫富差距', value: ['缩小', '差不多', '急剧扩大'][r.inequality] },
    { label: '技术进步', value: ['变慢了', '照常', '最快'][r.techPace] },
    { label: '机器人的收入流向', value: incomeWords[r.incomeTo] },
    { label: '最难回答的问题', value: questionWords[r.hardQuestion] },
  ];
  if (r.weeklyHours !== null) list.push({ label: '每人每周工作', value: `${r.weeklyHours} 小时` });
  if (r.extraGrowth > 0) list.push({ label: '经济每年多长', value: `${Math.round(r.extraGrowth * 100)} 个百分点` });
  if (r.powerConcentrated) list.push({ label: '三家公司拥有全岛的机器人', value: '权力也跟着集中' });
  if (r.meaningQuestion) list.push({ label: '不用工作以后', value: '人从哪里获得意义？' });
  return list;
}

/** 城中心：左边是拥有机器人的几家，右边是其他岛民 */
const owners: Point = { x: center.x - 3.2, z: center.z + 1.5 };
const people: Point = { x: center.x + 2.4, z: center.z + 3 };
/** 机器人在干活的地方：麦田、渔船、服装厂、工地 */
const robotSites: Point[] = [
  { x: fieldPlots[0].x, z: fieldPlots[0].z + 2.5 },
  { x: fieldPlots[3].x, z: fieldPlots[3].z + 2 },
  { x: spots.fishing.x - 2, z: spots.fishing.z - 1 },
  { x: 11, z: 18 },
  { x: -6, z: 7.5 },
];

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter35Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way35 | null;
  const whatif = step === 'whatif';
  const decided = way !== null && step !== 'decide';
  const inequality = decided ? result.inequality : 2;
  const ownerCoins = [16, 28, 44][inequality];
  const peopleCoins = [24, 12, 4][inequality];
  const ownerCount = whatif && params.threeOwners ? 3 : 5;

  const where: Standings = {
    shitou: { x: people.x - 1.4, z: people.z + 1.8, facing: facingTo({ x: people.x - 1.4, z: people.z + 1.8 }, center), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  notes.shitou = !way ? '工作不见了，工资多年没涨' : way === 'shorterWeek' ? `每周干 ${SHORT_WEEK} 小时` : way === 'basicIncome' ? '每月无条件领一笔' : way === 'publicEquity' ? '我也持有一份机器人基金' : way === 'robotTax' ? '拿机器人税帮我们转型' : '差距越来越大';
  if (whatif && way && params.coops) notes.shitou = '机器人归我们合作社';
  if (whatif && way && params.noNeedToWork) notes.shitou = '不用工作了，然后呢？';

  const fund = decided && way === 'publicEquity';
  const taxed = decided && way === 'robotTax';
  const cheap = whatif && params.cheapRobots;

  return (
    <>
      <StageIsland stage={6} animate={animate} sightline={sightline} />
      {robotSites.map((p, i) => (
        <Pile key={i} asset="robot" count={i < 2 ? 4 : 3} at={p} ground={ground} perRow={4} gap={1} variant={i % 4} />
      ))}
      <PlaceLabel id="share" text={`全岛 ${Math.round(MACHINE_SHARE * 100)}% 的商品由机器生产`} at={robotSites[0]} ground={ground} height={3} />
      <Pile asset="villager" count={ownerCount} at={owners} ground={ground} perRow={3} gap={0.8} variant={4} />
      <Pile asset="coin" count={whatif && params.threeOwners ? 60 : ownerCoins} at={{ x: owners.x, z: owners.z - 1.8 }} ground={ground} perRow={8} gap={0.18} />
      <PlaceLabel id="owners" text={whatif && params.threeOwners ? '三家公司' : '拥有机器人的家族'} at={owners} ground={ground} height={2.4} />
      <Pile asset="villager" count={18} at={people} ground={ground} perRow={6} gap={0.8} variant={2} />
      <Pile asset="coin" count={peopleCoins} at={{ x: people.x, z: people.z - 1.6 }} ground={ground} perRow={8} gap={0.18} />
      <PlaceLabel id="people" text="其他岛民" at={people} ground={ground} height={2.4} />
      {whatif && params.coops ? <Pile asset="robot" count={6} at={{ x: people.x + 4, z: people.z }} ground={ground} perRow={3} gap={0.9} variant={1} /> : null}
      {fund ? <Tower at={{ x: center.x - 0.2, z: center.z - 2.2 }} ground={ground} metre={1} parts={[{ value: 3, variant: 5 }]} title="全岛共有的机器人基金" /> : null}
      {taxed ? <Pile asset="coin" count={24} at={{ x: nation.councilHall.x + 2, z: nation.councilHall.z + 3 }} ground={ground} perRow={6} gap={0.18} /> : null}
      {taxed ? <PlaceLabel id="tax" text="收上来的机器人税" at={nation.councilHall} ground={ground} height={7.6} /> : null}
      {cheap ? <Pile asset="robot" count={8} at={{ x: 0, z: 9 }} ground={ground} perRow={4} gap={2} variant={0} /> : null}
      {cheap ? <PlaceLabel id="cheap" text="家家都有一台机器人" at={{ x: 0, z: 9 }} ground={ground} height={2.4} /> : null}
      {whatif && params.productivityBoost ? <PlaceLabel id="growth" text={`生产率每年多涨 ${Math.round(EXTRA_GROWTH * 100)} 个百分点`} at={{ x: center.x, z: center.z - 4 }} ground={ground} height={3} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const plazaTarget: [number, number, number] = [center.x - 1, ground(center.x, center.z) + 1.4, center.z + 1.5];
const islandTarget: [number, number, number] = [0, 2, 0];

export default createScene<Params, Chapter35Result>({
  chapterId: 35,
  stage: 6,
  keys: chapter35Keys,
  defaults,
  params: [
    { key: 'cheapRobots', whatIf: chapter35Keys.whatIfs.cheapRobots, control: { kind: 'toggle', options: ['很贵', '家家买得起'] } },
    { key: 'threeOwners', whatIf: chapter35Keys.whatIfs.threeOwners, control: { kind: 'toggle', options: ['很多家', '只有三家'] } },
    { key: 'coops', whatIf: chapter35Keys.whatIfs.coops, control: { kind: 'toggle', options: ['归老板', '归合作社'] } },
    { key: 'noNeedToWork', whatIf: chapter35Keys.whatIfs.noNeedToWork, control: { kind: 'toggle', options: ['还要工作', '不用工作'] } },
    { key: 'productivityBoost', whatIf: chapter35Keys.whatIfs.productivityBoost, control: { kind: 'toggle', options: ['照旧', '多涨 2 个点'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先给出你自己的判断',
  shot: (step) => {
    switch (step) {
      case 'story':
        return orbitShot(islandTarget, 0.5, 0.85, 62);
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        return orbitShot(plazaTarget, 0.25, 0.62, 21);
      case 'terms':
      case 'activity':
        return orbitShot([center.x, ground(center.x, center.z) + 1, center.z], 1.2, 0.35, 12);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
