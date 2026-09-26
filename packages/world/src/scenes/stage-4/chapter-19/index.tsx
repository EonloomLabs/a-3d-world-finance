'use client';

import type { CharacterId } from '@world-os/curriculum';
import {
  chapter19Defaults,
  HOME_PROFIT,
  INVESTOR_SHARE,
  LOAN,
  RELATIVES,
  runChapter19,
  SAVED,
  SHOP_COSTS,
  SHOP_PROFIT,
  SHOP_TOTAL,
  type Chapter19Result,
  type Way19,
} from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { street, town } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { Tower } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter19Keys } from './keys.ts';

/** 第 19 章 · 信用为什么会出现：麦麦开面包店要 100 元，手里只有 20 元 */

type Params = { highRate: boolean; spentOnParty: boolean; flood: boolean; noCollateral: boolean; everyoneBorrows: boolean };

const defaults: Params = { highRate: false, spentOnParty: false, flood: false, noCollateral: false, everyoneBorrows: false };
const ground = terrain.heightAt;
const bakery = street.bakery;
/** 城中心的空地：麦麦原来在这里的集市卖面包，开店要的钱也立在这里 */
const plaza = town.center;
const aliases: Partial<Record<CharacterId, string>> = { ahe: '麦麦' };

function simulate(choice: string | null, p: Params): Chapter19Result {
  return runChapter19({ ...chapter19Defaults, way: choice as Way19 | null, ...p });
}

function tiles(r: Chapter19Result, choice: string | null) {
  const list = [
    { label: '开店一共要', value: `${SHOP_TOTAL} 元（手里 ${SAVED} 元）` },
    { label: '什么时候开张', value: r.opensInMonths === null ? '开不了' : r.opensInMonths <= 1 ? '下个月' : `${r.opensInMonths} 个月后` },
    { label: '港口的店面', value: r.keepsShop ? '拿到了' : '租给了别人' },
  ];
  if (r.shortfall > 0) list.push({ label: '还差', value: `${r.shortfall} 元` });
  if (choice === 'bank' && r.access > 0) list.push({ label: '每个月还银行', value: r.monthlyPayment === null ? '大幅增加' : `${r.monthlyPayment} 元` });
  if (r.monthlyKept !== null) list.push({ label: '每个月到手', value: `${r.monthlyKept} 元（在家烤 ${HOME_PROFIT} 元）` });
  if (r.profitShared > 0) list.push({ label: '一直分出去的利润', value: `一半` });
  if (r.loseOven) list.push({ label: '大水以后', value: '烤炉被收走，银行也亏了' });
  if (r.access === 0) list.push({ label: '银行', value: '不敢借' });
  if (r.systemic) list.push({ label: '一百个人一起借', value: '一批人同时还不上' });
  return list;
}

/** 空地上的柱子：1 米代表 20 元 */
const METRE = 20;
/** 镜头从南边看过来时画面上的左右 */
const screenRight = { x: Math.cos(0.25), z: -Math.sin(0.25) };
const need: Point = { x: plaza.x - screenRight.x * 1.2, z: plaza.z - screenRight.z * 1.2 };
const have: Point = { x: plaza.x + screenRight.x * 2.6, z: plaza.z + screenRight.z * 2.6 };
const leftLabels: Point = { x: -screenRight.x * 1.8, z: -screenRight.z * 1.8 };
const rightLabels: Point = { x: screenRight.x * 1.8, z: screenRight.z * 1.8 };
/** 麦麦卖面包的小摊 */
const stall: Point = { x: plaza.x - 2, z: plaza.z + 2.6 };
/** 面包店门口 */
const shopFront: Point = { x: bakery.x - 2.8, z: bakery.z - 0.6 };

function World({ step, part, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter19Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way19 | null;
  const whatif = step === 'whatif';
  const opened = way !== null && result.opensInMonths !== null && result.opensInMonths <= 1 && result.keepsShop;
  const flooded = whatif && params.flood && way === 'bank';
  const where: Standings = {
    ahe: opened ? { ...shopFront, facing: facingTo(shopFront, plaza), pose: 'work' } : { x: stall.x, z: stall.z + 1, facing: facingTo({ x: stall.x, z: stall.z + 1 }, stall), pose: 'work' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  const raisedBars: { value: number; variant: number; label: string }[] = [{ value: SAVED, variant: 3, label: `攒的 ${SAVED}` }];

  if (!way) {
    notes.ahe = step === 'story' && part < 3 ? `一天 50 个，一月 ${HOME_PROFIT} 元` : '还差 80 元';
  } else if (way === 'save') {
    notes.ahe = '每月存 5 元，还要 16 个月';
  } else if (way === 'relatives') {
    raisedBars.push({ value: RELATIVES.uncle, variant: 1, label: `舅舅 ${RELATIVES.uncle}` }, { value: RELATIVES.cousin, variant: 5, label: `表姐 ${RELATIVES.cousin}` });
    notes.ahe = `还差 ${result.shortfall} 元`;
  } else if (way === 'bank') {
    where.xiaosuan = { x: street.bank.x - 2.6, z: street.bank.z + 1.4, facing: facingTo(street.bank, plaza), pose: 'idle' };
    notes.xiaosuan = result.access === 0 ? '没有抵押，不敢借' : whatif && params.highRate ? '年利率 40%' : `年利率 ${LOAN.rate * 100}%，每月还 ${LOAN.monthly}`;
    if (result.access > 0) raisedBars.push({ value: LOAN.amount, variant: 1, label: `银行贷款 ${LOAN.amount}` });
    notes.ahe = result.monthlyKept === null ? '多赚的都给了利息' : `赚 ${SHOP_PROFIT}，还 ${LOAN.monthly}，剩 ${result.monthlyKept}`;
    if (whatif && params.spentOnParty) notes.ahe = '借来的钱办了生日宴';
    if (flooded) notes.ahe = '停业三个月，还不上了';
  } else {
    raisedBars.push({ value: result.raised, variant: 5, label: `投资人 ${result.raised}` });
    notes.ahe = `利润的 ${INVESTOR_SHARE === 0.5 ? '一半' : INVESTOR_SHARE} 分给投资人`;
  }

  const showTower = !(step === 'story' && part < 3);
  const customers = opened && !flooded ? 8 : 0;
  const party = whatif && params.spentOnParty && way === 'bank';

  return (
    <>
      <StageIsland stage={4} animate={animate} sightline={sightline} />
      <Asset asset="stall" variant={1} position={[stall.x, ground(stall.x, stall.z), stall.z]} rotation-y={0.6} />
      {!opened ? <Pile asset="bread" count={10} at={stall} ground={ground} perRow={5} gap={0.3} lift={0.8} /> : null}
      <PlaceLabel id="shop" text={opened ? '麦麦的面包店' : !result.keepsShop ? '店面租给了别人' : '港口边的店面'} at={bakery} ground={ground} height={4.6} />
      {opened && !flooded ? <Pile asset="bread" count={24} at={{ x: shopFront.x - 0.6, z: shopFront.z + 1.2 }} ground={ground} perRow={6} gap={0.3} /> : null}
      {customers > 0 ? <Pile asset="villager" count={customers} at={{ x: shopFront.x + 0.4, z: shopFront.z + 2.8 }} ground={ground} perRow={4} gap={0.9} variant={2} /> : null}
      {flooded ? <Pile asset="debris" count={4} at={shopFront} ground={ground} perRow={4} gap={0.8} /> : null}
      {flooded ? <PlaceLabel id="flood" text="港口发了大水" at={{ x: shopFront.x, z: shopFront.z + 1.5 }} ground={ground} height={2.2} /> : null}
      {showTower ? (
        <>
          <Tower
            at={need}
            ground={ground}
            metre={METRE}
            parts={[
              { value: SHOP_COSTS.oven, variant: 1, label: `大烤炉 ${SHOP_COSTS.oven}` },
              { value: SHOP_COSTS.shop, variant: 4, label: `店面 ${SHOP_COSTS.shop}` },
              { value: SHOP_COSTS.supplies, variant: 0, label: `面粉黄油糖 ${SHOP_COSTS.supplies}` },
            ]}
            title={`开店要 ${SHOP_TOTAL} 元`}
            labelOffset={leftLabels}
          />
          <Tower at={have} ground={ground} metre={METRE} parts={raisedBars} title="凑到的钱" labelOffset={rightLabels} />
        </>
      ) : null}
      {way === 'save' && step !== 'decide' ? <PlaceLabel id="rival" text="岛那头的面包店开了半年" at={{ x: -12, z: 12 }} ground={ground} height={3} /> : null}
      {party ? <Pile asset="villager" count={12} at={{ x: spots.camp.x, z: spots.camp.z + 1 }} ground={ground} perRow={6} gap={1} variant={5} /> : null}
      {party ? <PlaceLabel id="party" text="一场盛大的生日宴" at={spots.camp} ground={ground} height={2.6} /> : null}
      {whatif && params.everyoneBorrows ? <PlaceLabel id="glut" text="一百家面包店：面包多得卖不掉" at={{ x: plaza.x - 3, z: plaza.z - 3 }} ground={ground} height={3} /> : null}
      {whatif && params.everyoneBorrows ? <Pile asset="bread" count={60} at={{ x: plaza.x - 3, z: plaza.z - 2 }} ground={ground} perRow={10} gap={0.3} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const harbourTarget: [number, number, number] = [(plaza.x + bakery.x) / 2 + 0.5, 4, (plaza.z + bakery.z) / 2 - 1];
/** 镜头从南边海上看过来：左边是城中心的空地，右边是港口边的面包店 */
const southAzimuth = 0.25;

export default createScene<Params, Chapter19Result>({
  chapterId: 19,
  stage: 4,
  keys: chapter19Keys,
  defaults,
  params: [
    { key: 'highRate', whatIf: chapter19Keys.whatIfs.highRate, control: { kind: 'toggle', options: ['年利率 10%', '年利率 40%'] } },
    { key: 'spentOnParty', whatIf: chapter19Keys.whatIfs.spentOnParty, control: { kind: 'toggle', options: ['开店', '办生日宴'] } },
    { key: 'flood', whatIf: chapter19Keys.whatIfs.flood, control: { kind: 'toggle', options: ['风平浪静', '发了大水'] } },
    { key: 'noCollateral', whatIf: chapter19Keys.whatIfs.noCollateral, control: { kind: 'toggle', options: ['有烤炉抵押', '没有抵押'] } },
    { key: 'everyoneBorrows', whatIf: chapter19Keys.whatIfs.everyoneBorrows, control: { kind: 'toggle', options: ['只有麦麦', '一百个人'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先替麦麦拿主意',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        if (step === 'whatif' && state.params.spentOnParty) return orbitShot([10, 2, 8], southAzimuth, 0.6, 30);
        return orbitShot(harbourTarget, southAzimuth, 0.55, 30);
      case 'terms':
      case 'activity':
        return orbitShot([plaza.x, ground(plaza.x, plaza.z) + 1, plaza.z], 1.2, 0.35, 12);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
