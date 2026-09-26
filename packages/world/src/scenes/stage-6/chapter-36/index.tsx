'use client';

import { cast, worldLayers, type CharacterId } from '@world-os/curriculum';
import { chapter36Defaults, FIRST_DAY_PEOPLE, runChapter36, type Chapter36Result, type Layer, type Way36 } from '@world-os/sim';
import { orbitShot } from '../../../engine/shots.ts';
import { nation, town } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { Tower } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import { ring, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter36Keys } from './keys.ts';

/** 第 36 章 · World OS：从上岛第一天的十个人，到今天的整个世界；一件大事同时落在哪几层 */

type Params = { aiOffice: boolean; seaRise: boolean; aging: boolean; globalCoin: boolean };

const defaults: Params = { aiOffice: false, seaRise: false, aging: false, globalCoin: false };
const ground = terrain.heightAt;
const center = town.center;
const ids = cast.map((c) => c.id);
/** 七层模型的层名来自课程数据（worldLayers），和 sim 里的 Layer 一一对应 */
const layerName = Object.fromEntries(worldLayers.map((l) => [l.id, l.name])) as Record<Layer, string>;

function simulate(choice: string | null, p: Params): Chapter36Result {
  return runChapter36({ ...chapter36Defaults, way: choice as Way36 | null, ...p });
}

const followUps: Record<NonNullable<Chapter36Result['followUp']>, string> = {
  'why-dared': '可银行为什么敢这样做？',
  'why-regulators': '可监管者为什么没拦住？',
  'where-money': '可钱是从哪里来的？',
  'why-global': '可一国的房贷，为什么拖累全世界？',
};

function tiles(r: Chapter36Result) {
  const list = [
    { label: '这个解释落在', value: r.layers.length > 0 ? r.layers.map((l) => layerName[l]).join('、') : '还没选' },
    { label: '还缺什么', value: r.followUp ? followUps[r.followUp] : '几层同时出现，而且互相放大' },
  ];
  if (r.shockStartsAt) list.push({ label: '这个冲击先落在', value: layerName[r.shockStartsAt] });
  return list;
}

/** 城中心的七层塔：最下面是物理世界，最上面是技术世界 */
const towerAt: Point = { x: center.x, z: center.z };
const landing = spots.landing;

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter36Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way36 | null;
  const whatif = step === 'whatif';
  const decided = way !== null && step !== 'decide';
  const lit = new Set<Layer>(decided ? result.layers : []);
  const shock = whatif ? result.shockStartsAt : null;
  const parts = [...worldLayers]
    .sort((a, b) => a.order - b.order)
    .map((l) => ({
      value: 1,
      // 这次冲击先落的那一层是红色，解释落在的层按各自的颜色亮起来，其余是灰色
      variant: l.id === shock ? 2 : lit.has(l.id as Layer) ? [0, 3, 1, 5, 3, 0, 1][l.order - 1] : 4,
      label: `${l.order}. ${l.name}`,
    }));

  // 故事的开头：上岛第一天，十个人站在登陆的海滩上
  const firstDay = step === 'story';
  const where: Standings = firstDay ? ring(landing, ids, 2.6) : {};
  const notes: Partial<Record<CharacterId, string>> = {};
  if (firstDay) notes.captain = `上岛第一天，${FIRST_DAY_PEOPLE} 个人`;

  return (
    <>
      {/* 日志的第一页：画的是第一阶段的岛，什么都还没有 */}
      <StageIsland stage={firstDay ? 1 : 6} animate={animate} sightline={sightline} />
      {!firstDay ? <Tower at={towerAt} ground={ground} metre={1} width={1.6} parts={parts} title="World OS 的七层" labelOffset={{ x: -1.8, z: 0.4 }} /> : null}
      {!firstDay ? <PlaceLabel id="museum" text="博物馆：老船长的航海日志" at={nation.councilHall} ground={ground} height={7.6} /> : null}
      {step === 'conflict' || step === 'decide' ? <PlaceLabel id="crisis" text="2008 年全球金融危机：根本原因是什么？" at={{ x: center.x + 3.5, z: center.z + 2 }} ground={ground} height={3} /> : null}
      {decided && way === 'all' ? <PlaceLabel id="amplify" text="几层同时出现，互相放大" at={{ x: center.x + 2.4, z: center.z }} ground={ground} height={5.2} /> : null}
      {shock ? <PlaceLabel id="shock" text={`冲击从「${layerName[shock]}」开始往外传`} at={{ x: center.x + 2.6, z: center.z + 1 }} ground={ground} height={1.4} /> : null}
      {whatif && params.seaRise ? <PlaceLabel id="sea" text="海平面上升：失去三分之一的土地" at={{ x: 20, z: 18 }} ground={ground} height={3} /> : null}
      {!firstDay ? <PlaceLabel id="today" text="今天：80 亿人" at={{ x: center.x - 6, z: center.z - 6 }} ground={ground} height={4} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={firstDay} notes={notes} />
    </>
  );
}

const towerTarget: [number, number, number] = [towerAt.x, ground(towerAt.x, towerAt.z) + 3.8, towerAt.z];
const landingTarget: [number, number, number] = [landing.x, ground(landing.x, landing.z) + 1, landing.z];

export default createScene<Params, Chapter36Result>({
  chapterId: 36,
  stage: 6,
  keys: chapter36Keys,
  defaults,
  params: [
    { key: 'aiOffice', whatIf: chapter36Keys.whatIfs.aiOffice, control: { kind: 'toggle', options: ['照旧', '一半办公室工作'] } },
    { key: 'seaRise', whatIf: chapter36Keys.whatIfs.seaRise, control: { kind: 'toggle', options: ['照旧', '海平面上升'] } },
    { key: 'aging', whatIf: chapter36Keys.whatIfs.aging, control: { kind: 'toggle', options: ['照旧', '老人越来越多'] } },
    { key: 'globalCoin', whatIf: chapter36Keys.whatIfs.globalCoin, control: { kind: 'toggle', options: ['照旧', '全世界的数字货币'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先选一个解释',
  shot: (step) => {
    switch (step) {
      case 'story':
        return orbitShot(landingTarget, 0.9, 0.35, 14);
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        return orbitShot(towerTarget, 0.3, 0.3, 20);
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
