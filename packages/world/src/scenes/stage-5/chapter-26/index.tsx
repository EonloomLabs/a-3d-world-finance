'use client';

import type { CharacterId } from '@world-os/curriculum';
import { chapter26Defaults, runChapter26, type Cause26, type Chapter26Result, type Way26 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { nation, town } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { Columns } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter26Keys } from './keys.ts';

/** 第 26 章 · 通胀是什么：标准菜篮子一年贵了一成多，六个原因搅在一起 */

type Params = { steady: boolean; expectTwenty: boolean; deflation: boolean; indexation: boolean };

const defaults: Params = { steady: false, expectTwenty: false, deflation: false, indexation: false };
const ground = terrain.heightAt;
const center = town.center;
const aliases: Partial<Record<CharacterId, string>> = { shitou: '石头家', azhi: '阿织家', ajiang: '工坊主', acao: '工人' };

function simulate(choice: string | null, p: Params): Chapter26Result {
  return runChapter26({ ...chapter26Defaults, way: choice as Way26 | null, ...p });
}

const trendWords = { '-1': '回落', '0': '涨得慢了', '1': '还在涨', '2': '涨得更快' };
const causeNames: Record<Cause26, string> = {
  money: '手里的钱多了',
  oil: '灯油翻了一倍',
  shipping: '航线封了三个月',
  wages: '要求涨工资',
  demand: '想买的人突然变多',
  expectations: '都觉得明年还涨',
};

function tiles(r: Chapter26Result) {
  const list = [
    { label: '标准菜篮子', value: `${r.baskets.join(' → ')} 元` },
    { label: '今年贵了', value: `${Math.round(r.thisYear * 1000) / 10}%` },
    { label: '明年', value: r.nextBasket === null ? trendWords[String(r.trend) as keyof typeof trendWords] : `${Math.round(r.nextBasket * 10) / 10} 元（${trendWords[String(r.trend) as keyof typeof trendWords]}）` },
    { label: '对付了哪几个原因', value: r.addresses.length > 0 ? r.addresses.map((c) => causeNames[c]).join('、') : '一个也没有' },
  ];
  if (r.unemploymentUp) list.push({ label: '失业', value: '又增加了' });
  if (r.shortages) list.push({ label: '商店的货架', value: '空了' });
  if (r.hardToStop) list.push({ label: '工资跟着物价涨', value: '通胀更难停下来' });
  return list;
}

/** 镜头从南边看城中心：左边是菜篮子摊，右边是价格柱 */
const southAzimuth = 0.25;
const right = { x: Math.cos(southAzimuth), z: -Math.sin(southAzimuth) };
const toCamera = { x: Math.sin(southAzimuth), z: Math.cos(southAzimuth) };
const along = (d: number, ahead = 0): Point => ({ x: center.x + right.x * d + toCamera.x * ahead, z: center.z + right.z * d + toCamera.z * ahead });
const stall = along(-3.2, 1);

/** 六个原因在岛上的位置 */
const causeSpots: Record<Cause26, Point> = {
  money: nation.reserveBank,
  oil: { x: nation.containers.x + 0.5, z: nation.containers.z },
  shipping: { x: 26, z: 20 },
  wages: along(-5.5, -3),
  demand: along(-3.2, 3.2),
  expectations: along(3, 3.6),
};

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter26Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way26 | null;
  const whatif = step === 'whatif';
  const showCauses = step !== 'decide';
  const remaining = (Object.keys(causeNames) as Cause26[]).filter((c) => !way || step === 'decide' || !result.addresses.includes(c));
  const next =
    way && step !== 'decide'
      ? [
          {
            // V1 没给明年的涨幅时不编数字：灰色柱子和今年一样高，只写方向
            value: result.nextBasket ?? result.baskets[2],
            variant: result.nextBasket === null ? 4 : result.trend >= 1 ? 2 : 3,
            label: result.nextBasket === null ? `明年：${trendWords[String(result.trend) as keyof typeof trendWords]}` : `明年 ${Math.round(result.nextBasket * 10) / 10}`,
          },
        ]
      : [];
  const baskets = [
    { value: result.baskets[0], variant: 4, label: `前年 ${result.baskets[0]}` },
    { value: result.baskets[1], variant: 4, label: `去年 ${result.baskets[1]}` },
    { value: result.baskets[2], variant: 2, label: `今年 ${result.baskets[2]}` },
    ...next,
  ];

  const where: Standings = {
    xiaosuan: { ...along(-1.6, 2.4), facing: facingTo(along(-1.6, 2.4), stall), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  if (step === 'conflict' || (step === 'story' && !way)) {
    const council = along(-4, 4.5);
    Object.assign(where, {
      shitou: { x: council.x, z: council.z, facing: facingTo(council, center), pose: 'idle' },
      azhi: { x: council.x + 1.2, z: council.z + 0.2, facing: facingTo(council, center), pose: 'idle' },
      ajiang: { x: council.x + 2.4, z: council.z + 0.1, facing: facingTo(council, center), pose: 'idle' },
      acao: { x: council.x + 3.6, z: council.z - 0.1, facing: facingTo(council, center), pose: 'idle' },
    });
    if (step === 'conflict') {
      notes.shitou = '都是印钱印的！';
      notes.azhi = '明明是灯油和布';
      notes.ajiang = '是工人涨工资';
      notes.acao = '是老板趁机涨价';
    }
  }
  notes.xiaosuan = !way ? '一年涨了一成多' : way === 'priceFreeze' ? '价格停住了，货没了' : way === 'raiseRates' ? '借钱变贵了' : way === 'subsidies' ? '手里的钱更多了' : '供应慢慢恢复';
  if (whatif && way && params.indexation) notes.acao = '物价涨多少，工资涨多少';

  const empty = result.shortages && step !== 'decide';

  return (
    <>
      <StageIsland stage={5} animate={animate} sightline={sightline} />
      <Asset asset="stall" variant={2} position={[stall.x, ground(stall.x, stall.z), stall.z]} rotation-y={southAzimuth} />
      {!empty ? (
        <>
          <Pile asset="bread" count={4} at={{ x: stall.x - 0.4, z: stall.z }} ground={ground} perRow={2} gap={0.3} lift={0.8} />
          <Pile asset="fish" count={3} at={{ x: stall.x + 0.3, z: stall.z }} ground={ground} perRow={3} gap={0.2} lift={0.8} />
          <Pile asset="cloth" count={2} at={{ x: stall.x - 1.2, z: stall.z + 0.6 }} ground={ground} perRow={2} gap={0.3} />
          <Pile asset="barrel" count={1} at={{ x: stall.x + 1.2, z: stall.z + 0.6 }} ground={ground} />
          <Pile asset="coconut" count={3} at={{ x: stall.x + 0.8, z: stall.z - 0.1 }} ground={ground} perRow={3} gap={0.22} lift={0.8} />
        </>
      ) : null}
      <PlaceLabel id="basket" text={empty ? '货架空了' : '标准菜篮子'} at={stall} ground={ground} height={2} />
      <Columns id="baskets" from={along(0.2, -0.5)} step={{ x: right.x * 1.2, z: right.z * 1.2 }} ground={ground} metre={30} values={baskets} />
      {showCauses
        ? remaining.map((c) => <PlaceLabel key={c} id={`cause:${c}`} text={causeNames[c]} at={causeSpots[c]} ground={ground} height={c === 'money' ? 5.6 : c === 'shipping' ? 4 : 2.6} />)
        : null}
      {showCauses && remaining.includes('money') ? <Pile asset="coin" count={24} at={{ x: nation.reserveBank.x + 2.6, z: nation.reserveBank.z + 2 }} ground={ground} perRow={6} gap={0.18} /> : null}
      {showCauses && remaining.includes('demand') ? <Pile asset="villager" count={8} at={causeSpots.demand} ground={ground} perRow={4} gap={0.8} variant={2} /> : null}
      {whatif && params.expectTwenty ? <PlaceLabel id="expect" text="所有人都相信明年涨 20%" at={along(1.5, -3)} ground={ground} height={4} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const plazaTarget: [number, number, number] = [along(-0.5).x, ground(center.x, center.z) + 2.2, along(-0.5).z];

export default createScene<Params, Chapter26Result>({
  chapterId: 26,
  stage: 5,
  keys: chapter26Keys,
  defaults,
  params: [
    { key: 'steady', whatIf: chapter26Keys.whatIfs.steady, control: { kind: 'toggle', options: ['照旧', '每年 2%'] } },
    { key: 'expectTwenty', whatIf: chapter26Keys.whatIfs.expectTwenty, control: { kind: 'toggle', options: ['照旧', '都信会涨 20%'] } },
    { key: 'deflation', whatIf: chapter26Keys.whatIfs.deflation, control: { kind: 'toggle', options: ['照旧', '每年降 3%'] } },
    { key: 'indexation', whatIf: chapter26Keys.whatIfs.indexation, control: { kind: 'toggle', options: ['工资另谈', '工资跟着物价'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先提一个办法',
  shot: (step) => {
    switch (step) {
      case 'story':
      case 'conflict':
        return orbitShot([2, 2, 4], 0.4, 0.85, 48);
      case 'decide':
      case 'observe':
      case 'whatif':
        return orbitShot(plazaTarget, 0.25, 0.55, 20);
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
