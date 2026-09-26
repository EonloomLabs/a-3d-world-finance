'use client';

import type { CharacterId } from '@world-os/curriculum';
import { chapter27Defaults, runChapter27, type Chapter27Result, type Way27 } from '@world-os/sim';
import { orbitShot } from '../../../engine/shots.ts';
import { nation, street, structureAt, town, type Structure } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter27Keys } from './keys.ts';

/** 第 27 章 · 央行在做什么：卡片泡沫破了，挤兑从一家银行传到另一家，议事会成立了储备银行 */

type Params = { zeroLowerBound: boolean; tighterLending: boolean; printForCouncil: boolean; alwaysRescue: boolean; rateHike: boolean };

const defaults: Params = { zeroLowerBound: false, tighterLending: false, printForCouncil: false, alwaysRescue: false, rateHike: false };
const ground = terrain.heightAt;
const center = town.center;
const aliases: Partial<Record<CharacterId, string>> = { ahe: '麦麦', xiaosuan: '储备银行行长' };

function simulate(choice: string | null, p: Params): Chapter27Result {
  return runChapter27({ ...chapter27Defaults, way: choice as Way27 | null, ...p });
}

function tiles(r: Chapter27Result) {
  const list = [
    { label: '挤兑', value: r.runStops ? '停了' : '还在蔓延' },
    { label: '健康的银行', value: r.healthyBanksFail ? '也被挤垮了' : '撑住了' },
    { label: '资不抵债的银行', value: { closed: '有序关闭或合并', survive: '靠着救助活了下来', fail: '倒闭了' }[r.badBanks] },
    { label: '麦麦借得到钱吗', value: ['借不到', '比以前难', '借得到'][r.creditFlows] },
    { label: '物价', value: ['稳住', '可能要涨', '很可能大涨'][r.inflationRisk] },
    { label: '经济', value: ['长期萧条', '慢慢恢复', '恢复了'][r.economy] },
  ];
  if (r.moralHazard) list.push({ label: '下一次', value: '银行更敢冒险' });
  if (r.currencyUp) list.push({ label: '启明岛的货币', value: '升值，出口商难过' });
  return list;
}

/** 押过卡片的那家银行：盖在城中心的空地上 */
const cardBank: Point = { x: center.x - 0.5, z: center.z + 0.5 };
const cardBankBuilding: Structure[] = [structureAt('bank', cardBank.x, cardBank.z, facingTo(cardBank, { x: cardBank.x, z: cardBank.z + 10 }), 0, 2.6)];
const healthyBank = street.bank;
const reserve = nation.reserveBank;
/** 门口排队的地方 */
const queueAt = (bank: Point, toward: Point): Point => {
  const d = Math.hypot(toward.x - bank.x, toward.z - bank.z) || 1;
  return { x: bank.x + ((toward.x - bank.x) / d) * 4, z: bank.z + ((toward.z - bank.z) / d) * 4 };
};
const cardQueue = queueAt(cardBank, { x: cardBank.x, z: cardBank.z + 10 });
const healthyQueue = queueAt(healthyBank, center);

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter27Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way27 | null;
  const whatif = step === 'whatif';
  const decided = way !== null && step !== 'decide';
  const runStops = decided && result.runStops;
  const cardQueueSize = runStops ? 0 : 12;
  const healthyQueueSize = runStops ? 0 : step === 'story' ? 4 : 10;
  const badClosed = decided && (result.badBanks === 'closed' || result.badBanks === 'fail');
  const founded = step !== 'story';

  const where: Standings = {
    ahe: { ...queueAt(healthyBank, { x: healthyBank.x - 4, z: healthyBank.z + 6 }), facing: facingTo(queueAt(healthyBank, { x: healthyBank.x - 4, z: healthyBank.z + 6 }), healthyBank), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  notes.ahe = result.creditFlows >= 2 && decided ? '冬天的贷款批下来了' : '没有一家银行肯借';
  if (founded) {
    where.xiaosuan = { x: reserve.x + 3, z: reserve.z + 1.8, facing: facingTo({ x: reserve.x + 3, z: reserve.z + 1.8 }, center), pose: 'idle' };
    notes.xiaosuan = !way
      ? '银行的银行'
      : way === 'letFail'
        ? '谁冒险谁承担'
        : way === 'rescueAll'
          ? '要多少借多少'
          : way === 'lendAgainstCollateral'
            ? '拿好抵押来，利息高一些'
            : '直接印钱发给存款人';
  }
  if (whatif && way) {
    if (params.zeroLowerBound) notes.xiaosuan = '利率已经是零了';
    if (params.tighterLending) notes.ahe = '要更多抵押，额度还少了';
    if (params.printForCouncil) notes.xiaosuan = '议事会要我印钱';
    if (params.rateHike) notes.xiaosuan = '大幅加息';
  }

  const cashToHealthy = decided && (way === 'rescueAll' || way === 'lendAgainstCollateral');
  const cashToBad = decided && way === 'rescueAll';
  const printed = decided && way === 'printForDepositors';

  return (
    <>
      <StageIsland stage={5} animate={animate} extra={cardBankBuilding} sightline={sightline} />
      <PlaceLabel id="card-bank" text={badClosed ? '押了卡片的银行：关门了' : cashToBad ? '押了卡片的银行：靠救助活着' : '押了卡片的银行'} at={cardBank} ground={ground} height={4.4} />
      <PlaceLabel id="healthy" text={decided && result.healthyBanksFail ? '健康的银行：也被挤垮了' : '健康的银行'} at={healthyBank} ground={ground} height={4.4} />
      {founded ? <PlaceLabel id="reserve" text="启明岛储备银行" at={reserve} ground={ground} height={5.8} /> : null}
      {cardQueueSize > 0 ? <Pile asset="villager" count={cardQueueSize} at={cardQueue} ground={ground} perRow={3} gap={0.85} variant={3} /> : null}
      {healthyQueueSize > 0 ? <Pile asset="villager" count={healthyQueueSize} at={healthyQueue} ground={ground} perRow={3} gap={0.85} variant={5} /> : null}
      {badClosed ? <Pile asset="debris" count={3} at={cardQueue} ground={ground} perRow={3} gap={0.9} /> : null}
      {cashToHealthy ? <Pile asset="coin" count={30} at={{ x: healthyQueue.x - 1, z: healthyQueue.z + 1 }} ground={ground} perRow={6} gap={0.18} /> : null}
      {cashToBad ? <Pile asset="coin" count={30} at={{ x: cardQueue.x + 1, z: cardQueue.z }} ground={ground} perRow={6} gap={0.18} /> : null}
      {printed ? <Pile asset="banknote" count={40} at={{ x: center.x - 4, z: center.z + 4 }} ground={ground} perRow={8} gap={0.3} /> : null}
      {printed ? <PlaceLabel id="printed" text="每个人都拿到了钱，坏账还在" at={{ x: center.x - 4, z: center.z + 4 }} ground={ground} height={1.6} /> : null}
      {whatif && params.alwaysRescue ? <PlaceLabel id="hazard" text="赚了归自己，亏了有人兜底" at={{ x: healthyBank.x - 2, z: healthyBank.z + 2 }} ground={ground} height={2.4} /> : null}
      {whatif && params.rateHike ? <PlaceLabel id="fx" text="外面的钱涌进来，启明岛货币升值" at={{ x: 22, z: 19 }} ground={ground} height={4} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const overviewTarget: [number, number, number] = [3, 2.5, 8];

export default createScene<Params, Chapter27Result>({
  chapterId: 27,
  stage: 5,
  keys: chapter27Keys,
  defaults,
  params: [
    { key: 'zeroLowerBound', whatIf: chapter27Keys.whatIfs.zeroLowerBound, control: { kind: 'toggle', options: ['还能降', '已经是零'] } },
    { key: 'tighterLending', whatIf: chapter27Keys.whatIfs.tighterLending, control: { kind: 'toggle', options: ['照常放贷', '收紧标准'] } },
    { key: 'printForCouncil', whatIf: chapter27Keys.whatIfs.printForCouncil, control: { kind: 'toggle', options: ['独立', '替议事会印钱'] } },
    { key: 'alwaysRescue', whatIf: chapter27Keys.whatIfs.alwaysRescue, control: { kind: 'toggle', options: ['看情况', '每次都救'] } },
    { key: 'rateHike', whatIf: chapter27Keys.whatIfs.rateHike, control: { kind: 'toggle', options: ['利率不动', '大幅加息'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先替行长拿主意',
  shot: (step) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        return orbitShot(overviewTarget, 0.15, 0.72, 40);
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
