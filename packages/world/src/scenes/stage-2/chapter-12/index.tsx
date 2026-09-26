'use client';

import { chapter12Defaults, POPULATION_STEPS, runChapter12, type Chapter12Result, type Way12 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import type { Structure } from '../../../island/settlements.ts';
import { Scatter } from '../../../island/Scatter.tsx';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain, type Placed } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { PlaceLabel, Pile, seaLevel } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter12Keys } from './keys.ts';
import {
  builtRoad,
  compound,
  court,
  courtAt,
  crowdSpots,
  newCabins,
  patrolAt,
  pirateSpots,
  roadSegments,
  scale,
  taxAt,
  taxHouse,
  traderSpots,
  viewAzimuth,
  west,
  westCabins,
} from './layout.ts';

/**
 * 第 12 章 · 村庄为什么最后变成国家：一百年后，岛上一万人。
 * 这一章讲的是一百年后的事，十位岛民不再出场，岛上全是他们的后代和外来的人（村民）。
 */

/** population 是四档人口的序号（0–3），不是人数 */
type Params = { population: number; noTax: boolean; arbitraryTax: boolean; writing: boolean; shrink: boolean };

const v1Population = POPULATION_STEPS.indexOf(chapter12Defaults.population);
const defaults: Params = { population: v1Population, noTax: false, arbitraryTax: false, writing: false, shrink: false };
const ground = terrain.heightAt;
const square = spots.camp;

const populationWords = ['10 人', '100 人', '1 万人', '100 万人'];

function simulate(choice: string | null, p: Params): Chapter12Result {
  return runChapter12({
    ...chapter12Defaults,
    way: choice as Way12 | null,
    population: POPULATION_STEPS[Math.round(p.population)],
    noTax: p.noTax,
    arbitraryTax: p.arbitraryTax,
    writing: p.writing,
    shrink: p.shrink,
  });
}

const orderWords: Record<Chapter12Result['order'], string> = {
  faceToFace: '大家当面商量',
  elders: '长辈和熟人的威望',
  notEnough: '原来的办法不够了',
  formal: '正式的组织',
};

function roadWords(road: number) {
  if (road >= 1) return '修通了';
  if (road >= 0.5) return '修了一半就停了';
  if (road > 0) return '断断续续';
  return '下雨就是泥潭';
}

function tiles(r: Chapter12Result, choice: string | null, p: Params) {
  const taxed = choice === 'state' || choice === 'dynasty';
  const list = [
    { label: '岛上的人', value: p.shrink ? '缩回 1000 人' : populationWords[Math.round(p.population)] },
    { label: '靠什么维持秩序', value: orderWords[r.order] },
    { label: '东村到西村的路', value: roadWords(r.road) },
    { label: '海盗', value: ['少了', '还有', '很多'][r.pirates] },
    { label: '各村的秤', value: r.standardScales ? '统一了' : '不一样重' },
    { label: '交上去的贝壳', value: !taxed || p.noTax ? '没有税' : r.publicShare >= 0.8 ? '大多用在大家身上' : '越来越多花在自己身上' },
  ];
  if (r.written) list.push({ label: '法律和账本', value: '写下来了' });
  if (r.overbuilt) list.push({ label: '官员和机构', value: '对这么点人太重了' });
  return list;
}

/** 同一组参数算出的额外建筑只算一次，免得每次重画都让整座岛的树重新让位 */
const extraCache = new Map<string, Structure[]>();
function extraFor(road: number, level: number, state: boolean, dynasty: boolean): Structure[] {
  const key = `${road}:${level}:${state}:${dynasty}`;
  let extra = extraCache.get(key);
  if (!extra) {
    extra = [
      ...builtRoad(road),
      ...(level >= 1 ? westCabins : []),
      ...newCabins.slice(0, scale.cabins[level]),
      ...(state || dynasty ? [court] : []),
      ...(state ? [taxHouse] : []),
      ...(dynasty ? compound : []),
    ];
    extraCache.set(key, extra);
  }
  return extra;
}

const crowdCache = new Map<number, Placed[]>();
function crowdFor(count: number): Placed[] {
  let placed = crowdCache.get(count);
  if (!placed) {
    placed = crowdSpots.slice(0, count).map((p, k) => ({
      asset: 'villager' as const,
      variant: k % 8,
      x: p.x,
      y: ground(p.x, p.z),
      z: p.z,
      rotation: (k * 2.4) % (Math.PI * 2),
      scale: 1,
    }));
    crowdCache.set(count, placed);
  }
  return placed;
}

/** 故事一段一段讲：第一段还是十个人，第二段起一万人 */
const storyLevel = [0, 2];

function World({ step, part, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter12Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way12 | null;
  const whatif = step === 'whatif';
  const level = step === 'story' ? (storyLevel[part] ?? v1Population) : Math.round(params.population);
  const shrunk = whatif && params.shrink;
  const effectiveWay = whatif && params.noTax && (way === 'state' || way === 'dynasty') ? 'voluntary' : way;
  const state = effectiveWay === 'state';
  const dynasty = effectiveWay === 'dynasty';
  const extra = extraFor(result.road, level, state, dynasty);
  const villagers = shrunk ? 40 : scale.villagers[level];
  const road = builtRoad(result.road);
  const pirates = [0, 1, 3][result.pirates];
  const halfway = roadSegments[Math.floor(roadSegments.length / 2)];
  const midRoad = roadSegments[Math.floor(roadSegments.length / 3)];

  return (
    <>
      <StageIsland stage={2} animate={animate} extra={extra} sightline={sightline} />
      <Scatter placed={crowdFor(villagers)} />
      {traderSpots.slice(0, scale.traders[level]).map((b, i) => (
        <Asset key={`trader:${i}`} asset="boat" variant={2} position={[b.x, 0, b.z]} rotation-y={b.rotation} />
      ))}
      {pirateSpots.slice(0, pirates).map((b, i) => (
        <Asset key={`pirate:${i}`} asset="boat" variant={1} position={[b.x, 0, b.z]} rotation-y={b.rotation} />
      ))}
      {pirates > 0 ? <PlaceLabel id="pirates" text="海盗" at={pirateSpots[0]} ground={seaLevel} height={3.6} /> : null}
      {state || dynasty ? <Asset asset="boat" variant={0} position={[patrolAt.x, 0, patrolAt.z]} rotation-y={1.5} /> : null}
      {state || dynasty ? <PlaceLabel id="patrol" text="巡海" at={patrolAt} ground={seaLevel} height={3.6} /> : null}
      {level >= 1 ? <PlaceLabel id="west" text="西村" at={west} ground={ground} height={3.4} /> : null}
      <PlaceLabel id="east" text="东村" at={square} ground={ground} height={3.4} />
      {way !== null && road.length === 0 ? <PlaceLabel id="mud" text="路一下雨就成了泥潭" at={midRoad} ground={ground} height={1.4} /> : null}
      {result.road === 0.5 ? <PlaceLabel id="halfway" text="修到这里停了" at={halfway} ground={ground} height={1.6} /> : null}
      {result.road > 0 && result.road < 0.5 ? <PlaceLabel id="patchy" text="各村只修自己那段" at={midRoad} ground={ground} height={1.6} /> : null}
      {state ? (
        <>
          <PlaceLabel id="court" text={whatif && params.writing ? '衙门：写下来的法律' : '衙门'} at={courtAt} ground={ground} height={3.8} />
          <PlaceLabel id="tax" text={whatif && params.arbitraryTax ? '想收多少收多少' : whatif && params.writing ? '账本和统一的秤' : '税务所和统一的秤'} at={taxAt} ground={ground} height={3} />
          <Pile asset="shell" count={whatif && params.arbitraryTax ? 30 : 12} at={{ x: taxAt.x + 1.6, z: taxAt.z + 1.6 }} ground={ground} perRow={6} gap={0.2} />
        </>
      ) : null}
      {dynasty ? (
        <>
          <PlaceLabel id="court" text="大家族的宅院" at={courtAt} ground={ground} height={3.8} />
          <Pile asset="shell" count={40} at={{ x: courtAt.x - 1.5, z: courtAt.z - 0.5 }} ground={ground} perRow={8} gap={0.2} />
          <Pile asset="villager" variant={7} count={4} at={{ x: courtAt.x + 1.2, z: courtAt.z + 3.4 }} ground={ground} perRow={4} gap={1.1} />
        </>
      ) : null}
      {shrunk && state ? <PlaceLabel id="overbuilt" text="机构太重了" at={{ x: courtAt.x - 2, z: courtAt.z + 2 }} ground={ground} height={2.4} /> : null}
    </>
  );
}

const overviewTarget: [number, number, number] = [-2, 1.5, -6.5];
const courtTarget: [number, number, number] = [courtAt.x + 1.5, ground(courtAt.x, courtAt.z) + 1.4, courtAt.z - 1];

export default createScene<Params, Chapter12Result>({
  chapterId: 12,
  stage: 2,
  keys: chapter12Keys,
  defaults,
  params: [
    {
      key: 'population',
      label: '岛上的人口',
      control: { kind: 'slider', min: 0, max: POPULATION_STEPS.length - 1, step: 1, format: (v) => populationWords[v] },
    },
    { key: 'noTax', whatIf: chapter12Keys.whatIfs.noTax, control: { kind: 'toggle', options: ['按规矩收税', '只靠捐款'] } },
    { key: 'arbitraryTax', whatIf: chapter12Keys.whatIfs.arbitraryTax, control: { kind: 'toggle', options: ['按规矩收', '随意收'] } },
    { key: 'writing', whatIf: chapter12Keys.whatIfs.writing, control: { kind: 'toggle', options: ['靠嘴说', '有了文字'] } },
    { key: 'shrink', whatIf: chapter12Keys.whatIfs.shrink, control: { kind: 'toggle', options: ['100 万人', '缩回 1000'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先定一个管法',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
        return orbitShot(overviewTarget, viewAzimuth, 1, 68);
      case 'observe':
      case 'whatif':
        if (step === 'whatif' && (state.params.arbitraryTax || state.params.writing) && (state.choice === 'state' || state.choice === 'dynasty')) {
          return orbitShot(courtTarget, viewAzimuth, 0.45, 17);
        }
        return orbitShot(overviewTarget, viewAzimuth, 1, 68);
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
