'use client';

import type { CharacterId } from '@world-os/curriculum';
import { AYU_LOSS, chapter20Defaults, FIRE_SALE_RATIO, runChapter20, totalAssets, type BalanceSheet, type Chapter20Result, type Way20 } from '@world-os/sim';
import { orbitShot } from '../../../engine/shots.ts';
import { street, town } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { Tower, type TowerPart } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter20Keys } from './keys.ts';

/** 第 20 章 · 银行为什么会出现：小算银行门口排起了挤兑的长队，账本摆在旁边 */

type Params = { concentrated: boolean; thickCapital: boolean; depositInsurance: boolean; longBonds: boolean };

const defaults: Params = { concentrated: false, thickCapital: false, depositInsurance: false, longBonds: false };
const ground = terrain.heightAt;
const bank = street.bank;
const center = town.center;

/** 银行正门朝着城中心；镜头从门前看过去 */
const out = { x: Math.sin(facingTo(bank, center)), z: Math.cos(facingTo(bank, center)) };
const side = { x: out.z, z: -out.x };
const near = (ahead: number, across: number): Point => ({ x: bank.x + out.x * ahead + side.x * across, z: bank.z + out.z * ahead + side.z * across });
/** 账本的两座塔：左边资产，右边负债和自己的钱（1 米代表 40 元） */
const METRE = 40;
const assetsAt = near(4.5, -1.1);
const claimsAt = near(4.5, 1.1);
const aliases: Partial<Record<CharacterId, string>> = { ahe: '麦麦' };

function simulate(choice: string | null, p: Params): Chapter20Result {
  return runChapter20({ ...chapter20Defaults, way: choice as Way20 | null, ...p });
}

function tiles(r: Chapter20Result, choice: string | null) {
  const list = [
    { label: '资产', value: `${totalAssets(r.after)} 元` },
    { label: '欠大家的存款', value: `${r.after.deposits} 元` },
    { label: '金库里的现金', value: `${r.vault} 元` },
    { label: '门口的队伍', value: ['散了', '一部分人还在排', '传到了别的银行'][r.queue] },
  ];
  if (r.fireSaleCash !== null) list.push({ label: '贱卖贷款换来', value: `${r.fireSaleCash} 元现金` });
  if (choice === 'fireSale' || r.equityAfter !== r.after.equity) list.push({ label: '小算家自己的钱', value: r.equityAfter < 0 ? `变成 ${r.equityAfter} 元，资不抵债` : `${r.equityAfter} 元` });
  if (r.equityAfterAyuLoss !== null) list.push({ label: `阿渔亏 ${AYU_LOSS} 元以后`, value: `自己的钱还剩 ${r.equityAfterAyuLoss} 元` });
  if (r.concentrated) list.push({ label: '贷款都在阿渔身上', value: '他的船一沉，银行就完了' });
  if (r.bondLoss) list.push({ label: '30 年期的债券', value: '利率一涨，市价大跌' });
  if (r.moralHazard) list.push({ label: '有了存款保险', value: '银行更敢冒险了' });
  return list;
}

/** 账本的两边，拆成一截截的柱子 */
function towers(sheet: BalanceSheet, r: Chapter20Result, way: Way20 | null, p: Params): { assets: TowerPart[]; claims: TowerPart[] } {
  let assets: TowerPart[] = [
    { value: sheet.cash, variant: 0, label: `现金 ${sheet.cash}` },
    ...sheet.loans.map((l) => ({ value: l.amount, variant: p.longBonds ? 5 : 1, label: p.longBonds ? `30 年期债券 ${l.amount}` : `${l.name.replace('的贷款', '')} ${l.amount}` })),
  ];
  if (p.concentrated) assets = [assets[0], { value: sheet.loans.reduce((s, l) => s + l.amount, 0), variant: 1, label: '全都借给了阿渔' }];
  if (way === 'fireSale' && r.fireSaleCash !== null) {
    // 贷款贱卖成了现金，资产一下子矮了一截
    assets = [{ value: sheet.cash + r.fireSaleCash, variant: 0, label: `现金 ${sheet.cash + r.fireSaleCash}` }];
  }
  const equity = way === 'fireSale' ? r.equityAfter : sheet.equity;
  const claims: TowerPart[] = [
    { value: sheet.deposits, variant: 2, label: `存款 ${sheet.deposits}` },
    { value: Math.max(0, equity), variant: 3, label: equity < 0 ? `自己的钱：${equity}` : `自己的钱 ${equity}` },
  ];
  return { assets, claims };
}

/** 故事讲到第六段（今天麦麦来办贷款）以后，账本才多出那笔 80 元 */
const LOAN_PART = 5;

function World({ step, part, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter20Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way20 | null;
  const whatif = step === 'whatif';
  const sheet = step === 'story' && part < LOAN_PART ? result.before : result.after;
  const { assets, claims } = towers(sheet, result, way, whatif ? params : defaults);
  const running = step !== 'story';
  const queue = running ? [0, 10, 22][way ? result.queue : 2] : 0;

  const where: Standings = {
    xiaosuan: { ...near(2.2, 0), facing: facingTo(near(2.2, 0), near(8, 0)), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  if (!way) {
    notes.xiaosuan = step === 'story' ? (part < 3 ? '很少有人同时来取' : '敲几下键盘，多了 80 元存款') : `金库只有 ${result.vault} 元`;
    if (step === 'story' && part >= LOAN_PART) {
      where.ahe = { ...near(3.2, -2.4), facing: facingTo(near(3.2, -2.4), bank), pose: 'idle' };
      notes.ahe = '贷款 80 元';
    }
  } else if (way === 'close') {
    notes.xiaosuan = '暂停取款';
  } else if (way === 'fireSale') {
    notes.xiaosuan = `160 元的贷款只换来 ${result.fireSaleCash} 元`;
  } else if (way === 'openBooks') {
    notes.xiaosuan = `资产 ${totalAssets(result.after)}，只欠 ${result.after.deposits}`;
  } else {
    where.captain = { ...near(3, 3.2), facing: facingTo(near(3, 3.2), near(2.2, 0)), pose: 'idle' };
    notes.captain = '用贷款作抵押，借你现金';
    notes.xiaosuan = '钱真的都在';
  }
  if (whatif && way && params.depositInsurance) notes.xiaosuan = '存款都有保险';

  const queueStart = near(3.5, 4);
  const exchange = street.exchange;

  return (
    <>
      <StageIsland stage={4} animate={animate} sightline={sightline} />
      <Tower at={assetsAt} ground={ground} metre={METRE} parts={assets} title="资产" labelOffset={{ x: -side.x * 1.6, z: -side.z * 1.6 }} />
      <Tower at={claimsAt} ground={ground} metre={METRE} parts={claims} title="欠大家的 + 自己的钱" labelOffset={{ x: side.x * 1.6, z: side.z * 1.6 }} />
      {queue > 0 ? <Pile asset="villager" count={queue} at={queueStart} ground={ground} perRow={2} gap={0.9} variant={3} /> : null}
      {queue > 0 ? <PlaceLabel id="queue" text={`门口的人想取走 ${result.wantOut} 元`} at={queueStart} ground={ground} height={2.4} /> : null}
      {way === 'close' && step !== 'decide' ? (
        <>
          <Pile asset="villager" count={12} at={{ x: exchange.x - 3, z: exchange.z + 1 }} ground={ground} perRow={3} gap={0.9} variant={5} />
          <PlaceLabel id="contagion" text="别的银行门口也排起了长队" at={{ x: exchange.x - 3, z: exchange.z + 1 }} ground={ground} height={2.6} />
        </>
      ) : null}
      {way === 'fireSale' ? <PlaceLabel id="merchant" text={`富商只肯出 ${FIRE_SALE_RATIO * 10} 成`} at={near(6.5, -3)} ground={ground} height={2.2} /> : null}
      {way === 'fireSale' ? <Pile asset="villager" count={1} at={near(6.5, -3)} ground={ground} variant={4} /> : null}
      {way === 'lender' ? <Pile asset="coin" count={40} at={near(1.6, 2.2)} ground={ground} perRow={8} gap={0.18} /> : null}
      {way === 'openBooks' ? <PlaceLabel id="books" text="账本贴在门口" at={near(1.2, -1.8)} ground={ground} height={2.8} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const bankTarget: [number, number, number] = [near(4, 1).x, ground(bank.x, bank.z) + 2.8, near(4, 1).z];
const bankAzimuth = facingTo(bank, center) + 0.25;

export default createScene<Params, Chapter20Result>({
  chapterId: 20,
  stage: 4,
  keys: chapter20Keys,
  defaults,
  params: [
    { key: 'concentrated', whatIf: chapter20Keys.whatIfs.concentrated, control: { kind: 'toggle', options: ['分给好几个人', '全借给阿渔'] } },
    { key: 'thickCapital', whatIf: chapter20Keys.whatIfs.thickCapital, control: { kind: 'toggle', options: ['自己的钱 10 元', '自己的钱 40 元'] } },
    { key: 'depositInsurance', whatIf: chapter20Keys.whatIfs.depositInsurance, control: { kind: 'toggle', options: ['没有', '存款保险'] } },
    { key: 'longBonds', whatIf: chapter20Keys.whatIfs.longBonds, control: { kind: 'toggle', options: ['放贷款', '买长期债券'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先替小算拿主意',
  shot: (step) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        return orbitShot(bankTarget, bankAzimuth, 0.5, 20);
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
