'use client';

import type { CharacterId } from '@world-os/curriculum';
import { chapter28Defaults, DEBT, OUTPUT, PORT_COST, runChapter28, SPENDING, TAXES, type Chapter28Result, type Way28 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { nation, town } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { Tower } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile, seaLevel } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter28Keys } from './keys.ts';

/** 第 28 章 · 政府为什么会欠钱：议事会每年差 100 元，已经欠了 3000 元，还想借 1000 元修深水港 */

type Params = { rateUp: boolean; foreignCurrency: boolean; aging: boolean; halfWasted: boolean };

const defaults: Params = { rateUp: false, foreignCurrency: false, aging: false, halfWasted: false };
const ground = terrain.heightAt;
const hall = nation.councilHall;
const aliases: Partial<Record<CharacterId, string>> = { xiaosuan: '小算家', xiaoquan: '小泉家', shitou: '石头家' };

function simulate(choice: string | null, p: Params): Chapter28Result {
  return runChapter28({ ...chapter28Defaults, way: choice as Way28 | null, ...p });
}

const pct = (r: number) => `${Math.round(r * 100)}%`;

function tiles(r: Chapter28Result) {
  const list = [
    { label: '议事会欠的钱', value: `${r.debt} 元` },
    { label: '全岛一年的产出', value: r.output === null ? '说不准' : `${r.output} 元` },
    { label: '债务占产出', value: r.ratio === null ? '说不准' : pct(r.ratio) },
    { label: '每年付的利息', value: `${r.interest} 元（税收的 ${pct(r.interestShare)}）` },
  ];
  if (r.householdsSqueezed) list.push({ label: '多收 1000 元的税', value: '各家今年日子不好过' });
  if (r.defaultRisk > 0) list.push({ label: '违约的危险', value: ['小', '变大了', '可能直接违约'][r.defaultRisk] });
  if (r.deficitGrows) list.push({ label: '老人越来越多', value: '赤字每年自动变大' });
  return list;
}

/** 大厅前面的两座塔：左边全岛一年的产出，右边议事会欠的钱（1 米代表 1000 元） */
const METRE = 1000;
const outputAt: Point = { x: -8, z: 15.5 };
const debtAt: Point = { x: -6, z: 16.8 };
/** 深水港：在码头外面 */
const port: Point = { x: town.pier.x + 9, z: town.pier.z + 6 };

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter28Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way28 | null;
  const whatif = step === 'whatif';
  const decided = way !== null && step !== 'decide';
  const debt = decided ? result.debt : DEBT;
  const output = decided ? result.output : OUTPUT;
  const wasted = whatif && params.halfWasted && way === 'port';

  const where: Standings = {
    xiaosuan: { x: hall.x + 1.5, z: hall.z + 3.4, facing: facingTo({ x: hall.x + 1.5, z: hall.z + 3.4 }, hall), pose: 'idle' },
    xiaoquan: { x: hall.x - 0.5, z: hall.z + 3.8, facing: facingTo({ x: hall.x - 0.5, z: hall.z + 3.8 }, hall), pose: 'idle' },
    shitou: { x: hall.x + 3, z: hall.z + 2.6, facing: facingTo({ x: hall.x + 3, z: hall.z + 2.6 }, hall), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  if (!way) {
    notes.xiaosuan = step === 'story' ? `收 ${TAXES}，花 ${SPENDING}` : `已经欠了 ${DEBT}！`;
    notes.xiaoquan = step === 'conflict' ? '港口修好了，税也会变多' : `借 ${PORT_COST} 修深水港`;
    if (step === 'conflict') notes.shitou = '先给守卫涨工资';
  } else if (way === 'port') {
    notes.xiaoquan = wasted ? '一半被挪用了' : '大商船一艘接一艘';
  } else if (way === 'handout') {
    notes.xiaosuan = '节日过完，只剩一笔债';
  } else if (way === 'tax') {
    notes.xiaosuan = '谁来交这笔税？';
  } else {
    notes.xiaosuan = '学堂、道路、补贴都砍了';
  }
  if (whatif && way) {
    if (params.rateUp) notes.xiaosuan = `利息从 ${DEBT * 0.02} 涨到 ${DEBT * 0.08}`;
    if (params.foreignCurrency) notes.shitou = '借的是赤石币，印不出来';
  }

  const portBuilt = decided && way === 'port';
  const ratioText = output === null ? '产出：说不准' : `产出 ${output}`;

  return (
    <>
      <StageIsland stage={5} animate={animate} sightline={sightline} />
      {output !== null ? (
        <Tower at={outputAt} ground={ground} metre={METRE} parts={[{ value: output, variant: 3 }]} title={ratioText} />
      ) : (
        <PlaceLabel id="output-unknown" text={ratioText} at={outputAt} ground={ground} height={1.2} />
      )}
      <Tower at={debtAt} ground={ground} metre={METRE} parts={[{ value: debt, variant: 2 }]} title={`欠 ${debt}${result.ratio !== null && decided ? `（${pct(result.ratio)}）` : !decided ? `（${pct(DEBT / OUTPUT)}）` : ''}`} />
      {portBuilt ? (
        <>
          <Asset asset="pier" position={[port.x, 0, port.z]} rotation-y={Math.PI / 4} scale={1.4} />
          <Asset asset="freighter" position={[port.x + 7, 0, port.z + 2]} rotation-y={Math.PI / 4} />
          <Asset asset="freighter" position={[port.x + 2, 0, port.z + 10]} rotation-y={Math.PI / 4 + 0.3} />
          <PlaceLabel id="port" text={wasted ? '深水港：只修了一半' : '深水港'} at={port} ground={seaLevel} height={4} />
        </>
      ) : null}
      {decided && way === 'handout' ? <Pile asset="coin" count={24} at={{ x: town.center.x - 6, z: town.center.z }} ground={ground} perRow={6} gap={0.18} /> : null}
      {decided && way === 'austerity' ? <PlaceLabel id="cuts" text="学堂和道路停了，工坊裁员" at={{ x: town.center.x - 3, z: town.center.z - 5 }} ground={ground} height={3} /> : null}
      {whatif && params.aging ? <Pile asset="villager" count={14} at={{ x: hall.x + 5, z: hall.z + 5 }} ground={ground} perRow={7} gap={0.9} variant={7} /> : null}
      {whatif && params.aging ? <PlaceLabel id="aging" text="领养老金的人越来越多" at={{ x: hall.x + 5, z: hall.z + 5 }} ground={ground} height={2.2} /> : null}
      {wasted ? <Pile asset="debris" count={4} at={{ x: port.x - 2, z: port.z - 2 }} ground={seaLevel} perRow={4} gap={1} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const hallTarget: [number, number, number] = [hall.x - 1.5, ground(hall.x, hall.z) + 2.5, hall.z + 3];

export default createScene<Params, Chapter28Result>({
  chapterId: 28,
  stage: 5,
  keys: chapter28Keys,
  defaults,
  params: [
    { key: 'rateUp', whatIf: chapter28Keys.whatIfs.rateUp, control: { kind: 'toggle', options: ['利率 2%', '利率 8%'] } },
    { key: 'foreignCurrency', whatIf: chapter28Keys.whatIfs.foreignCurrency, control: { kind: 'toggle', options: ['借启明贝', '借赤石币'] } },
    { key: 'aging', whatIf: chapter28Keys.whatIfs.aging, control: { kind: 'toggle', options: ['照旧', '老人越来越多'] } },
    { key: 'halfWasted', whatIf: chapter28Keys.whatIfs.halfWasted, control: { kind: 'toggle', options: ['用在正事上', '一半被挪用'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先拿个主意',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
        return orbitShot(hallTarget, 0.2, 0.45, 20);
      case 'observe':
      case 'whatif':
        if (state.choice === 'port') return orbitShot([8, 2.5, 12], 0.25, 0.6, 42);
        return orbitShot(hallTarget, 0.2, 0.45, 20);
      case 'terms':
      case 'activity':
        return orbitShot([town.center.x, ground(town.center.x, town.center.z) + 1, town.center.z], 1.2, 0.35, 12);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
