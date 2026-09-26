'use client';

import type { CharacterId } from '@world-os/curriculum';
import { BLOCKADE_MONTHS, chapter30Defaults, runChapter30, type Chapter30Result, type Way30 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { structureAt, type Structure } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { Beam } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import type { Point, Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, seaLevel } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter30Keys } from './keys.ts';

/** 第 30 章 · 全球化是什么：一台「岛机」，芯片来自北岛、屏幕来自东岛、在南岛组装 */

type Params = { shippingTenfold: boolean; singleFab: boolean; newIndustry: boolean; robots: boolean };

const defaults: Params = { shippingTenfold: false, singleFab: false, newIndustry: false, robots: false };
const ground = terrain.heightAt;
const aliases: Partial<Record<CharacterId, string>> = { azhi: '阿织家' };

function simulate(choice: string | null, p: Params): Chapter30Result {
  return runChapter30({ ...chapter30Defaults, way: choice as Way30 | null, ...p });
}

function tiles(r: Chapter30Result) {
  const list = [
    { label: '一台岛机', value: r.phonePrice === null ? '变贵了' : `只要全在本岛造的 1/${Math.round(1 / r.phonePrice)}` },
    { label: `海峡封锁 ${BLOCKADE_MONTHS} 个月`, value: r.stopsWhenBlocked ? '岛机全部停产' : '还能接着造' },
    { label: '西边的纺织小镇', value: ['工厂关了门', '一部分重新开工', '热闹起来了'][r.textileTown] },
  ];
  if (r.retaliation) list.push({ label: '南岛报复', value: '造船厂没了订单' });
  if (r.backlash) list.push({ label: '选举里', value: '被抛下的人投票「关起门来」' });
  if (r.reshoring) list.push({ label: '工厂', value: r.fewJobs ? '搬回来了，里面主要是机器人' : '搬得离市场更近' });
  return list;
}

/** 三座造零件的岛：北岛做芯片，东岛做屏幕，南岛组装 */
const north: Point = { x: 6, z: -62 };
const east: Point = { x: 64, z: 4 };
const south: Point = { x: 8, z: 64 };
const home: Point = { x: 0, z: 0 };
/** 多找的几个芯片来源 */
const extraChips: Point[] = [
  { x: -58, z: -34 },
  { x: -52, z: 40 },
];
/** 北岛和南岛之间的海峡：冲突时战船封锁的地方 */
const strait: Point = { x: 44, z: -34 };
/** 连线从岛的边上出发 */
const edge = (a: Point, b: Point, ra: number, rb: number): [Point, Point] => {
  const d = Math.hypot(b.x - a.x, b.z - a.z);
  const ux = (b.x - a.x) / d;
  const uz = (b.z - a.z) / d;
  return [
    { x: a.x + ux * ra, z: a.z + uz * ra },
    { x: b.x - ux * rb, z: b.z - uz * rb },
  ];
};

/** 西边的纺织小镇：两间纺织厂；本岛的芯片厂盖在东北 */
const textileSpots: Point[] = [
  { x: -15, z: 3 },
  { x: -17, z: 8 },
];
const fabSpot: Point = { x: 11.5, z: -7 };
const buildings = (textile: 0 | 1 | 2, fab: boolean): Structure[] => [
  ...textileSpots.map((p, k) => structureAt('factory', p.x, p.z, 1.2, textile === 2 || (textile === 1 && k === 0) ? 0 : 1, 3.6)),
  ...(fab ? [structureAt('factory', fabSpot.x, fabSpot.z, 0.15, 0, 3.6)] : []),
];
const buildingCache = new Map<string, Structure[]>();
const buildingsFor = (textile: 0 | 1 | 2, fab: boolean) => {
  const key = `${textile}:${fab}`;
  let b = buildingCache.get(key);
  if (!b) {
    b = buildings(textile, fab);
    buildingCache.set(key, b);
  }
  return b;
};

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter30Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way30 | null;
  const whatif = step === 'whatif';
  const decided = way !== null && step !== 'decide';
  const blockade = step === 'story' || step === 'conflict' || (decided && result.stopsWhenBlocked);
  const textile = decided ? result.textileTown : 0;
  const fab = decided && way === 'buildFab';
  const expensive = whatif && params.shippingTenfold;
  const routeVariant = expensive ? 4 : 0;

  const routes: [Point, Point][] = [edge(north, south, 9, 9), edge(east, south, 9, 9), edge(south, home, 9, 26)];
  if (decided && way === 'diversify') routes.push(...extraChips.map((c) => edge(c, south, 9, 9)));

  const where: Standings = {
    azhi: { x: textileSpots[0].x + 3, z: textileSpots[0].z + 3.5, facing: 1.2, pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  notes.azhi = textile === 0 ? '开了三代的织布厂关了' : textile === 1 ? '重新开工了一部分' : '小镇热闹起来了';

  return (
    <>
      <StageIsland stage={5} animate={animate} extra={buildingsFor(textile as 0 | 1 | 2, fab)} sightline={sightline} />
      <Asset asset="islet" variant={1} position={[north.x, 0, north.z]} />
      <Asset asset="islet" variant={2} position={[east.x, 0, east.z]} />
      <Asset asset="islet" variant={1} position={[south.x, 0, south.z]} rotation-y={2} />
      <PlaceLabel id="north" text={whatif && params.singleFab ? '北岛：全群岛唯一的芯片厂' : '北岛：芯片'} at={north} ground={seaLevel} height={6} />
      <PlaceLabel id="east" text="东岛：存储零件和屏幕" at={east} ground={seaLevel} height={6} />
      <PlaceLabel id="south" text="南岛：几百个零件在这里组装" at={south} ground={seaLevel} height={6} />
      {decided && way === 'diversify'
        ? extraChips.map((c, i) => (
            <group key={i}>
              <Asset asset="islet" variant={2} position={[c.x, 0, c.z]} />
              <PlaceLabel id={`chips:${i}`} text="另一个芯片来源" at={c} ground={seaLevel} height={6} />
            </group>
          ))
        : null}
      {routes.map(([a, b], i) => (
        <Beam key={i} from={a} to={b} y={0.5} width={0.7} variant={blockade && i === 0 && !(decided && way === 'diversify') ? 2 : routeVariant} />
      ))}
      {expensive ? <PlaceLabel id="freight" text="海运费涨了十倍" at={{ x: 30, z: 30 }} ground={seaLevel} height={4} /> : null}
      {blockade ? (
        <>
          <Asset asset="ship" variant={2} position={[strait.x, 0, strait.z]} rotation-y={0.4} />
          <Asset asset="ship" variant={1} position={[strait.x + 5, 0, strait.z + 4]} rotation-y={-2.6} />
          <PlaceLabel id="blockade" text={`海峡冲突：航线封锁 ${BLOCKADE_MONTHS} 个月`} at={strait} ground={seaLevel} height={6} />
        </>
      ) : null}
      <PlaceLabel id="textile" text={textile === 0 ? '西边的纺织小镇：工厂关门了' : '西边的纺织小镇'} at={{ x: -16, z: 5.5 }} ground={ground} height={5} />
      {fab ? <PlaceLabel id="fab" text="本岛的芯片厂" at={fabSpot} ground={ground} height={7} /> : null}
      {decided && way === 'tariffs' ? <PlaceLabel id="tariff" text="高关税：南岛也报复" at={{ x: south.x - 6, z: south.z - 18 }} ground={seaLevel} height={4} /> : null}
      {whatif && params.robots ? <PlaceLabel id="robots" text="搬回来的工厂里，主要是机器人" at={fabSpot} ground={ground} height={5} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

export default createScene<Params, Chapter30Result>({
  chapterId: 30,
  stage: 5,
  keys: chapter30Keys,
  defaults,
  params: [
    { key: 'shippingTenfold', whatIf: chapter30Keys.whatIfs.shippingTenfold, control: { kind: 'toggle', options: ['运费便宜', '涨了十倍'] } },
    { key: 'singleFab', whatIf: chapter30Keys.whatIfs.singleFab, control: { kind: 'toggle', options: ['好几家', '只有一家'] } },
    { key: 'newIndustry', whatIf: chapter30Keys.whatIfs.newIndustry, control: { kind: 'toggle', options: ['空荡荡', '来了新产业'] } },
    { key: 'robots', whatIf: chapter30Keys.whatIfs.robots, control: { kind: 'toggle', options: ['工人便宜', '机器人更便宜'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先拿个主意',
  shot: (step) => {
    switch (step) {
      case 'terms':
      case 'activity':
        return orbitShot([0, 1, 0], 1.2, 0.5, 40);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
      default:
        return orbitShot([10, 0, 0], 0.3, 1.0, 150);
    }
  },
});
