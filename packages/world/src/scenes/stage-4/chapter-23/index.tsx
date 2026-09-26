'use client';

import type { CharacterId } from '@world-os/curriculum';
import {
  BOND_COUPON,
  BOND_YEARS,
  chapter23Defaults,
  DOCK_COST,
  PUT_COST,
  PUT_STRIKE,
  runChapter23,
  WHEAT_HIGH,
  WHEAT_LOW,
  WHEAT_NOW,
  type Chapter23Result,
  type Way23,
} from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { street, town, village } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { Columns } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter23Keys } from './keys.ts';

/** 第 23 章 · 债券、保险和衍生品：麦子半年后才收，麦价可能跌到 6 元也可能涨到 14 元 */

type Params = { harvestPrice: number; rateUp: boolean; sameValley: boolean; careless: boolean; adverseSelection: boolean };

const defaults: Params = { harvestPrice: chapter23Defaults.harvestPrice, rateUp: false, sameValley: false, careless: false, adverseSelection: false };
const ground = terrain.heightAt;
const granary = town.granary;
const aliases: Partial<Record<CharacterId, string>> = { xiaoquan: '禾丰', ahe: '麦麦', shitou: '石头家', guoguo: '商人' };

const ways: { id: Way23; name: string }[] = [
  { id: 'nothing', name: '按市价卖' },
  { id: 'forward', name: '和麦麦签合同' },
  { id: 'option', name: '买保底权利' },
  { id: 'halfHedge', name: '一半签合同' },
];

function simulate(choice: string | null, p: Params): Chapter23Result {
  return runChapter23({ ...chapter23Defaults, way: choice as Way23 | null, ...p });
}

function tiles(r: Chapter23Result, _choice: string | null, p: Params) {
  const change = Math.round(r.vsToday * 100);
  const list = [
    { label: '半年后的麦价', value: `${p.harvestPrice} 元一石（今天 ${WHEAT_NOW} 元）` },
    { label: '禾丰每石到手', value: `${r.perUnit} 元` },
    { label: '和今天比', value: change === 0 ? '一样' : change > 0 ? `多了 ${change / 10} 成` : `少了 ${-change / 10} 成` },
    { label: '议事会的借据', value: `每 100 元每年付 ${r.coupon} 元，${BOND_YEARS} 年还本` },
  ];
  if (r.oldBond < 0) list.push({ label: '利率涨到 10% 以后，旧借据', value: '只能降价卖' });
  if (!r.insurerSurvives) list.push({ label: '房子都在同一条山谷', value: '保险公司赔不起' });
  if (r.moralHazard) list.push({ label: '买了保险以后', value: '做饭不再小心' });
  if (r.premiumSpiral) list.push({ label: '只有容易生病的人买', value: '保费越涨越高' });
  return list;
}

/** 镜头从东北边海上看粮仓：四根柱子在粮仓前面从左到右排开 */
const viewAzimuth = 2.4;
const toCamera = { x: Math.sin(viewAzimuth), z: Math.cos(viewAzimuth) };
const right = { x: Math.cos(viewAzimuth), z: -Math.sin(viewAzimuth) };
const near = (across: number, ahead: number): Point => ({ x: granary.x + right.x * across + toCamera.x * ahead, z: granary.z + right.z * across + toCamera.z * ahead });
/** 1 米代表 4 元 */
const METRE = 4;

function World({ step, choice, params, animate, sightline }: KitWorldProps<Params, Chapter23Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way23 | null;
  const whatif = step === 'whatif';
  const price = step === 'story' || step === 'conflict' ? WHEAT_NOW : params.harvestPrice;
  // 四种办法每石到手多少：选中的那种是绿色，其余灰色
  const bars =
    step === 'story' || step === 'conflict'
      ? [
          { value: WHEAT_LOW, variant: 2, label: `可能跌到 ${WHEAT_LOW}` },
          { value: WHEAT_NOW, variant: 0, label: `今天 ${WHEAT_NOW}` },
          { value: WHEAT_HIGH, variant: 1, label: `可能涨到 ${WHEAT_HIGH}` },
        ]
      : ways.map((w) => {
          const r = runChapter23({ ...chapter23Defaults, way: w.id, harvestPrice: price });
          return { value: r.perUnit, variant: w.id === way ? 3 : 4, label: `${w.name} ${r.perUnit}` };
        });

  const where: Standings = {
    xiaoquan: { ...near(-3.4, 2.4), facing: facingTo(near(-3.4, 2.4), near(0, 0)), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  if (!way) {
    notes.xiaoquan = step === 'conflict' ? '现在能做什么？' : '怕大丰收，麦价暴跌';
  } else if (way === 'nothing') {
    notes.xiaoquan = `按 ${price} 元卖`;
  } else if (way === 'forward') {
    where.ahe = { ...near(-2, 3.4), facing: facingTo(near(-2, 3.4), near(-3.4, 2.4)), pose: 'idle' };
    notes.ahe = `我按 ${WHEAT_NOW} 元买`;
    notes.xiaoquan = `我按 ${WHEAT_NOW} 元卖`;
  } else if (way === 'option') {
    where.guoguo = { ...near(-2, 3.4), facing: facingTo(near(-2, 3.4), near(-3.4, 2.4)), pose: 'idle' };
    notes.guoguo = `收 ${PUT_COST} 元，到时可以按 ${PUT_STRIKE} 元卖给我`;
    notes.xiaoquan = price < PUT_STRIKE ? `用这个权利：${PUT_STRIKE} 元卖` : '放弃权利，按市价卖';
  } else {
    notes.xiaoquan = '一半锁定，一半赌一把';
  }
  if (whatif && way && params.careless) {
    where.shitou = { x: village.meeting.x + 4, z: village.meeting.z - 4, facing: 0, pose: 'idle' };
    notes.shitou = '反正烧了有人赔';
  }

  const barrels = 6;

  return (
    <>
      <StageIsland stage={4} animate={animate} sightline={sightline} />
      <Columns id="per-unit" from={near(-1, -1)} step={{ x: right.x * 1.3, z: right.z * 1.3 }} ground={ground} metre={METRE} values={bars} />
      <Pile asset="barrel" count={barrels} at={near(-3.6, 0.6)} ground={ground} perRow={3} gap={0.7} />
      <PlaceLabel id="price" text={`半年后：${price} 元一石`} at={near(1, 1.6)} ground={ground} height={0.4} />
      <PlaceLabel id="bond" text={`议事会借 ${DOCK_COST} 元修码头：每 100 元每年付 ${BOND_COUPON} 元`} at={street.exchange} ground={ground} height={4.2} />
      <Asset asset="banknote" position={[near(2, 3).x, ground(near(2, 3).x, near(2, 3).z) + 0.05, near(2, 3).z]} scale={3} />
      {whatif && params.rateUp ? <PlaceLabel id="old-bond" text="新借据付 10 元，旧借据只能降价" at={{ x: street.exchange.x - 2, z: street.exchange.z }} ground={ground} height={2.8} /> : null}
      {whatif && params.sameValley ? <PlaceLabel id="valley" text="一场山洪冲毁一百栋房子" at={{ x: -4, z: 4 }} ground={ground} height={4} /> : null}
      {whatif && params.sameValley ? <Pile asset="debris" count={6} at={{ x: -4, z: 4 }} ground={ground} perRow={3} gap={1.2} /> : null}
      {whatif && params.adverseSelection ? <PlaceLabel id="health" text="只有最容易生病的人来买：保费一涨再涨" at={{ x: street.bank.x - 2, z: street.bank.z }} ground={ground} height={4} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const granaryTarget: [number, number, number] = [near(0.5, 0).x, ground(granary.x, granary.z) + 2, near(0.5, 0).z];

export default createScene<Params, Chapter23Result>({
  chapterId: 23,
  stage: 4,
  keys: chapter23Keys,
  defaults,
  params: [
    { key: 'harvestPrice', label: '半年后的麦价', control: { kind: 'slider', min: WHEAT_LOW, max: WHEAT_HIGH, step: 4, format: (v) => `${v} 元一石` } },
    { key: 'rateUp', whatIf: chapter23Keys.whatIfs.rateUp, control: { kind: 'toggle', options: ['利率 5%', '利率 10%'] } },
    { key: 'sameValley', whatIf: chapter23Keys.whatIfs.sameValley, control: { kind: 'toggle', options: ['散在各处', '同一条山谷'] } },
    { key: 'careless', whatIf: chapter23Keys.whatIfs.careless, control: { kind: 'toggle', options: ['照样小心', '不再小心'] } },
    { key: 'adverseSelection', whatIf: chapter23Keys.whatIfs.adverseSelection, control: { kind: 'toggle', options: ['人人都买', '只有病人买'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先替禾丰拿主意',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
        return orbitShot(granaryTarget, viewAzimuth, 0.45, 18);
      case 'whatif':
        if (state.params.rateUp || state.params.adverseSelection) return orbitShot([street.exchange.x - 2, 3, street.exchange.z - 1], 0.6, 0.5, 20);
        if (state.params.sameValley || state.params.careless) return orbitShot([-2, 3, 5], 0.4, 0.6, 26);
        return orbitShot(granaryTarget, viewAzimuth, 0.45, 18);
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
