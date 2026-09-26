'use client';

import type { CharacterId } from '@world-os/curriculum';
import { chapter31Defaults, NEW_FEE, OLD_FEE, RIVAL_FEE, runChapter31, type Chapter31Result, type Way31 } from '@world-os/sim';
import { orbitShot } from '../../../engine/shots.ts';
import { digital, nation, structureAt, town, type Structure } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter31Keys } from './keys.ts';

/** 第 31 章 · 平台为什么会变得这么强：全岛的买家都在「岛市」上，阿织家的服装店想走也走不了 */

type Params = { portability: boolean; multihoming: boolean; aiShopping: boolean; lowFee: boolean; dataCenters: boolean };

const defaults: Params = { portability: false, multihoming: false, aiShopping: false, lowFee: false, dataCenters: false };
const ground = terrain.heightAt;
const center = town.center;
const aliases: Partial<Record<CharacterId, string>> = { azhi: '阿织家', xiaosuan: '岛市老板' };

function simulate(choice: string | null, p: Params): Chapter31Result {
  return runChapter31({ ...chapter31Defaults, way: choice as Way31 | null, ...p });
}

const pct = (r: number) => `${Math.round(r * 100)}%`;

function tiles(r: Chapter31Result) {
  const list = [
    { label: '阿织家交的佣金', value: pct(r.commission) },
    { label: '销量', value: r.sales === null ? '说不准' : r.sales === 1 ? '和原来一样' : `只剩原来的 1/${Math.round(1 / r.sales)}` },
    { label: '利润', value: ['几乎被吃光', '薄了很多', '还不错'][r.profit] },
    { label: '离不开岛市的程度', value: ['想走就走', '松动了一些', '走不了'][r.lockIn] },
  ];
  if (r.adSpend) list.push({ label: '没人知道这家网店', value: '要花大钱做广告' });
  if (r.ruleYears !== null) list.push({ label: '议事会的调查', value: `花了 ${r.ruleYears} 年` });
  if (r.heavy) list.push({ label: '平台比拼的', value: '还有算力、电力和土地' });
  return list;
}

/** 岛市：原来交易所位置上的大屏；海集：城中心西边新立的一块屏 */
const daoshi = digital.screen;
const haiji: Point = { x: 7.8, z: 10.8 };
const haijiScreen: Structure[] = [structureAt('screen', haiji.x, haiji.z, facingTo(haiji, { x: haiji.x, z: haiji.z + 10 }), 0, 2)];
/** 阿织家自己的网店：城里的一间作坊 */
const ownShop: Point = { x: 11, z: 15.5 };
const front = (screen: Point, toward: Point, d = 4): Point => {
  const len = Math.hypot(toward.x - screen.x, toward.z - screen.z) || 1;
  return { x: screen.x + ((toward.x - screen.x) / len) * d, z: screen.z + ((toward.z - screen.z) / len) * d };
};

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter31Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way31 | null;
  const whatif = step === 'whatif';
  const decided = way !== null && step !== 'decide';
  const split = whatif && (params.portability || params.multihoming);
  const daoshiCrowd = split ? 14 : 26;
  const haijiCrowd = split ? 12 : 2;

  const azhiAt = decided && way === 'leave' ? front(haiji, { x: haiji.x, z: haiji.z + 10 }, 2.4) : decided && way === 'ownShop' ? front(ownShop, center, 2.6) : decided && way === 'complain' ? { x: nation.councilHall.x + 1, z: nation.councilHall.z + 3.4 } : front(daoshi, center, 2.4);
  const where: Standings = {
    azhi: { ...azhiAt, facing: facingTo(azhiAt, way === 'complain' && decided ? nation.councilHall : daoshi), pose: 'idle' },
    xiaosuan: { ...front(daoshi, { x: daoshi.x, z: daoshi.z - 10 }, 2), facing: facingTo(front(daoshi, { x: daoshi.x, z: daoshi.z - 10 }, 2), daoshi), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  if (!way) {
    notes.xiaosuan = step === 'conflict' ? `佣金 ${pct(OLD_FEE)} 提到 ${pct(NEW_FEE)}` : '多一个人用，成本几乎不变';
    notes.azhi = step === 'conflict' ? '利润几乎被吃光' : '新款全放上岛市';
  } else if (way === 'stay') {
    notes.azhi = `交 ${pct(result.commission)}，稍微涨点价`;
  } else if (way === 'leave') {
    notes.azhi = `佣金 ${pct(RIVAL_FEE)}，可买家不在这里`;
  } else if (way === 'ownShop') {
    notes.azhi = '没人知道我的网店';
  } else {
    notes.azhi = '几百家卖家联名投诉';
  }
  if (whatif && way) {
    if (params.lowFee) notes.xiaosuan = '佣金降到 1%';
    if (params.multihoming) notes.azhi = '两边同时卖';
  }

  return (
    <>
      <StageIsland stage={6} animate={animate} extra={haijiScreen} sightline={sightline} />
      <PlaceLabel id="daoshi" text="岛市" at={daoshi} ground={ground} height={7.2} />
      <PlaceLabel id="haiji" text="海集：界面更漂亮" at={haiji} ground={ground} height={7.2} />
      <Pile asset="villager" count={daoshiCrowd} at={front(daoshi, center, 4.2)} ground={ground} perRow={6} gap={0.8} variant={2} />
      <Pile asset="villager" count={haijiCrowd} at={front(haiji, { x: haiji.x, z: haiji.z + 10 }, 3)} ground={ground} perRow={4} gap={0.8} variant={5} />
      <PlaceLabel id="buyers" text={split ? '买家分到了两边' : '全岛的买家都在这里'} at={front(daoshi, center, 4.2)} ground={ground} height={2.2} />
      {decided && way === 'ownShop' ? <PlaceLabel id="own" text="阿织家的网店" at={ownShop} ground={ground} height={4.4} /> : null}
      {decided && way === 'complain' ? <Pile asset="villager" count={12} at={{ x: nation.councilHall.x + 2, z: nation.councilHall.z + 5 }} ground={ground} perRow={4} gap={0.8} variant={3} /> : null}
      {decided && way === 'complain' ? <PlaceLabel id="probe" text="调查花了两年" at={nation.councilHall} ground={ground} height={7.6} /> : null}
      {whatif && params.aiShopping ? <Pile asset="robot" count={6} at={{ x: center.x + 3, z: center.z + 4 }} ground={ground} perRow={3} gap={0.8} variant={0} /> : null}
      {whatif && params.aiShopping ? <PlaceLabel id="ai" text="直接对 AI 说「帮我买」" at={{ x: center.x + 3, z: center.z + 4 }} ground={ground} height={2.4} /> : null}
      {whatif && params.dataCenters ? <PlaceLabel id="dc" text="每年几千亿建数据中心" at={digital.datacenter} ground={ground} height={4} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const cityTarget: [number, number, number] = [(daoshi.x + haiji.x) / 2, ground(center.x, center.z) + 2.5, (daoshi.z + haiji.z) / 2 + 1];

export default createScene<Params, Chapter31Result>({
  chapterId: 31,
  stage: 6,
  keys: chapter31Keys,
  defaults,
  params: [
    { key: 'portability', whatIf: chapter31Keys.whatIfs.portability, control: { kind: 'toggle', options: ['带不走', '一键带走'] } },
    { key: 'multihoming', whatIf: chapter31Keys.whatIfs.multihoming, control: { kind: 'toggle', options: ['只能选一家', '两边同时卖'] } },
    { key: 'aiShopping', whatIf: chapter31Keys.whatIfs.aiShopping, control: { kind: 'toggle', options: ['用岛机买', '对 AI 说'] } },
    { key: 'lowFee', whatIf: chapter31Keys.whatIfs.lowFee, control: { kind: 'toggle', options: ['佣金 15%', '佣金 1%'] } },
    { key: 'dataCenters', whatIf: chapter31Keys.whatIfs.dataCenters, control: { kind: 'toggle', options: ['轻公司', '建数据中心'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先替阿织家拿主意',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        if (state.choice === 'complain' && step !== 'decide') return orbitShot([3, 2.5, 11], 0.25, 0.7, 36);
        if (step === 'whatif' && state.params.dataCenters) return orbitShot([12, 2.5, 2], 0.3, 0.8, 40);
        return orbitShot(cityTarget, 0.3, 0.6, 26);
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
