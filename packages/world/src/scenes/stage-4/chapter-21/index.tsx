'use client';

import type { CharacterId } from '@world-os/curriculum';
import { chapter21Defaults, grow, INFLATION, OPTION_A, OPTION_B, runChapter21, YEARS, type Chapter21Result, type Way21 } from '@world-os/sim';
import { orbitShot } from '../../../engine/shots.ts';
import { street, town } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { Columns } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter21Keys } from './keys.ts';

/** 第 21 章 · 利率是什么：A 是现在拿一百，B 是等十年拿两百，一排柱子画出钱每年怎么长 */

/** rate 是年利率的百分数（0–10） */
type Params = { rate: number; zeroRate: boolean; inflation: boolean; rumor: boolean; saving: boolean };

const defaults: Params = { rate: chapter21Defaults.rate * 100, zeroRate: false, inflation: false, rumor: false, saving: false };
const ground = terrain.heightAt;
const center = town.center;
const aliases: Partial<Record<CharacterId, string>> = { captain: '年轻水手', xiaosuan: '老行长' };

const rateOf = (p: Params) => (p.zeroRate ? 0 : p.rate / 100);

function simulate(choice: string | null, p: Params): Chapter21Result {
  return runChapter21({ ...chapter21Defaults, way: choice as Way21 | null, rate: rateOf(p), inflation: p.inflation, rumor: p.rumor, saving: p.saving });
}

const pct = (r: number) => `${Math.round(r * 1000) / 10}%`;

function tiles(r: Chapter21Result, _choice: string | null, p: Params) {
  const list = [
    { label: `A：今天的 ${OPTION_A} 元存 ${YEARS} 年（${pct(rateOf(p))}）`, value: `${Math.round(r.aIn10Years)} 元` },
    { label: `B：${YEARS} 年后拿`, value: `${r.b} 元` },
    { label: 'B 相当于每年', value: pct(r.impliedRate) },
    { label: '哪个更划算', value: r.better === 'same' ? '差不多' : r.better },
  ];
  if (p.inflation) list.push({ label: '扣掉物价上涨的实际利率', value: pct(r.realRate) });
  if (r.demandsMore) list.push({ label: '传出可能倒闭', value: '存款人要更高的利率' });
  if (r.savingsAt65 !== null && r.deposited !== null) list.push({ label: '每年存 10 元，存到 65 岁', value: `存进 ${r.deposited}，账户里约 ${Math.round(r.savingsAt65)}` });
  return list;
}

/** 镜头从南边看城中心的空地：画面上从左到右 */
const southAzimuth = 0.25;
const right = { x: Math.cos(southAzimuth), z: -Math.sin(southAzimuth) };
const toCamera = { x: Math.sin(southAzimuth), z: Math.cos(southAzimuth) };
const along = (d: number, ahead = 0): Point => ({ x: center.x + right.x * d + toCamera.x * ahead, z: center.z + right.z * d + toCamera.z * ahead });
/** 1 米代表 40 元 */
const METRE = 40;
const growthFrom = along(-5.5);
const step: Point = { x: right.x * 0.95, z: right.z * 0.95 };

function World({ step: stationId, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter21Result>) {
  const way = (stationId === 'decide' || stationId === 'observe' || stationId === 'whatif' ? choice : null) as Way21 | null;
  const whatif = stationId === 'whatif';
  const rate = rateOf(params);
  // 物价也涨 5% 时，账户里的数字在长，能买到的东西不变：画的是能买到多少
  const real = whatif && params.inflation;
  const growth = Array.from({ length: YEARS + 1 }, (_, t) => {
    const value = real ? grow(OPTION_A, rate - INFLATION, t) : grow(OPTION_A, rate, t);
    return { value, variant: real ? 5 : 0, label: t === 0 ? `今天 ${OPTION_A}` : t === YEARS ? `${YEARS} 年后 ${Math.round(value)}` : undefined };
  });
  const bDoubt = way === 'dependsTrust' || (whatif && params.rumor);
  const bColumn = [{ value: OPTION_B, variant: bDoubt ? 4 : 2, label: bDoubt ? `${OPTION_B}？银行还在吗` : `B：${YEARS} 年后 ${OPTION_B}` }];

  const counter = { x: street.bank.x - 3, z: street.bank.z + 2.5 };
  const where: Standings = {
    captain: { ...along(-1, 3.2), facing: facingTo(along(-1, 3.2), along(0, 0)), pose: 'idle' },
    xiaosuan: { ...along(1.5, 3.4), facing: facingTo(along(1.5, 3.4), along(-1, 3.2)), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  if (!way) {
    notes.xiaosuan = stationId === 'conflict' ? '到底差多少？' : 'A 今天 100，B 十年后 200';
    notes.captain = stationId === 'conflict' ? '150 呢？120 呢？' : '当然选 B';
  } else if (way === 'takeA') {
    where.captain = { ...counter, facing: facingTo(counter, street.bank), pose: 'idle' };
    notes.captain = `存进银行，年利率 ${pct(rate)}`;
  } else if (way === 'takeB') {
    notes.captain = '等 10 年拿 200';
  } else if (way === 'dependsRate') {
    notes.captain = '要看每年能长多快';
  } else {
    notes.captain = '10 年后真能拿到吗？';
  }
  if (whatif && way) {
    if (params.zeroRate) notes.xiaosuan = '利率为零，时间没有价格';
    if (params.inflation) notes.xiaosuan = '数字在长，能买的东西没变';
    if (params.rumor) notes.xiaosuan = '不给高利率就没人存了';
  }

  const showSaving = whatif && params.saving && result.savingsAt65 !== null && result.deposited !== null;

  return (
    <>
      <StageIsland stage={4} animate={animate} sightline={sightline} />
      <Columns id="growth" from={growthFrom} step={step} ground={ground} metre={METRE} values={growth} />
      <Columns id="option-b" from={{ x: growthFrom.x + step.x * (YEARS + 1.6), z: growthFrom.z + step.z * (YEARS + 1.6) }} step={step} ground={ground} metre={METRE} values={bColumn} />
      <PlaceLabel id="rate" text={real ? `名义利率 ${pct(rate)}，物价也涨 ${pct(INFLATION)}` : `每年 ${pct(rate)}，利息也生利息`} at={along(-1, -1.5)} ground={ground} height={0.6} />
      {showSaving ? (
        <Columns
          id="saving"
          from={along(-9, 1)}
          step={{ x: right.x * 1.2, z: right.z * 1.2 }}
          ground={ground}
          metre={400}
          values={[
            { value: result.deposited!, variant: 4, label: `存进 ${result.deposited}` },
            { value: result.savingsAt65!, variant: 3, label: `65 岁时 ${Math.round(result.savingsAt65!)}` },
          ]}
        />
      ) : null}
      <Cast where={where} ground={ground} animate={animate} names={stationId !== 'real' && stationId !== 'end' && stationId !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const chartTarget: [number, number, number] = [along(0.5).x, ground(center.x, center.z) + 3.2, along(0.5).z];

export default createScene<Params, Chapter21Result>({
  chapterId: 21,
  stage: 4,
  keys: chapter21Keys,
  defaults,
  params: [
    { key: 'rate', label: '银行的年利率', control: { kind: 'slider', min: 0, max: 10, step: 1, format: (v) => `${v}%` } },
    { key: 'zeroRate', whatIf: chapter21Keys.whatIfs.zeroRate, control: { kind: 'toggle', options: ['照常', '利率为 0'] } },
    { key: 'inflation', whatIf: chapter21Keys.whatIfs.inflation, control: { kind: 'toggle', options: ['物价不变', '每年涨 5%'] } },
    { key: 'rumor', whatIf: chapter21Keys.whatIfs.rumor, control: { kind: 'toggle', options: ['银行稳当', '传出要倒闭'] } },
    { key: 'saving', whatIf: chapter21Keys.whatIfs.saving, control: { kind: 'toggle', options: ['只存一次', '每年存 10 元'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先替年轻水手选一个',
  shot: (station, _part, state) => {
    switch (station) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        if (station === 'whatif' && state.params.saving) return orbitShot([along(-4).x, 3.5, along(-4).z], southAzimuth, 0.35, 24);
        return orbitShot(chartTarget, southAzimuth, 0.5, 23);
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
