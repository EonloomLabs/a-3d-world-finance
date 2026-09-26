'use client';

import type { CharacterId } from '@world-os/curriculum';
import {
  BAKERY_SHARES,
  chapter22Defaults,
  DIVIDEND,
  DOCK_BID,
  FOUNDER_KEEPS,
  HERD_PRICE,
  HOLDERS,
  ISSUE_PRICE,
  OTHER_RETURN,
  runChapter22,
  SICK_PRICE,
  type Chapter22Result,
  type Way22,
} from '@world-os/sim';
import { orbitShot } from '../../../engine/shots.ts';
import { town } from '../../../island/settlements.ts';
import { Scatter } from '../../../island/Scatter.tsx';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain, type Placed } from '../../../island/stage-one.ts';
import { Columns } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter22Keys } from './keys.ts';

/** 第 22 章 · 股票是什么：面包店拆成一百份，方阵画出每份归谁，柱子画出价格怎么随消息上下 */

type Params = { rateUp: boolean; techShock: boolean; dockCancelled: boolean; fire: boolean; soldControl: boolean };

const defaults: Params = { rateUp: false, techShock: false, dockCancelled: false, fire: false, soldControl: false };
const ground = terrain.heightAt;
const center = town.center;
const aliases: Partial<Record<CharacterId, string>> = { ahe: '麦麦', guoguo: '果商' };

function simulate(choice: string | null, p: Params): Chapter22Result {
  return runChapter22({ ...chapter22Defaults, way: choice as Way22 | null, ...p });
}

function tiles(r: Chapter22Result, choice: string | null) {
  const list = [
    { label: '每份每年分红', value: `${r.dividend} 元` },
    { label: `按岛上一般 ${OTHER_RETURN * 100}% 的回报算，每份值`, value: r.value === null ? (r.direction < 0 ? '下跌' : '说不准') : `${r.value} 元` },
    { label: `果商家的 ${HOLDERS.guoshang} 份`, value: choice === 'sell' && r.gainIfSold !== null ? `卖掉赚 ${r.gainIfSold} 元` : `每年分红 ${r.yearlyDividend} 元` },
    { label: '麦麦还说了算吗', value: r.founderControls ? '说了算' : '失去了控制权' },
  ];
  if (r.worthless) list.push({ label: '大火以后', value: '股份一文不值' });
  return list;
}

/** 镜头从南边看城中心的空地：左边是 100 份股份拼成的方阵，右边是价格柱 */
const southAzimuth = 0.25;
const right = { x: Math.cos(southAzimuth), z: -Math.sin(southAzimuth) };
const toCamera = { x: Math.sin(southAzimuth), z: Math.cos(southAzimuth) };
const along = (d: number, ahead = 0): Point => ({ x: center.x + right.x * d + toCamera.x * ahead, z: center.z + right.z * d + toCamera.z * ahead });

/** 100 份股份：每份一块小方块，按持有人上色 */
type Owner = 'maimai' | 'guoshang' | 'ayu' | 'teacher' | 'others';
const ownerColor: Record<Owner, number> = { maimai: 3, guoshang: 0, ayu: 1, teacher: 5, others: 4 };
const gridOrigin = along(-4.4, -0.6);

function shareGrid(counts: Partial<Record<Owner, number>>, burnt: boolean): Placed[] {
  const owners: Owner[] = [];
  for (const owner of ['maimai', 'guoshang', 'ayu', 'teacher'] as Owner[]) for (let i = 0; i < (counts[owner] ?? 0); i++) owners.push(owner);
  while (owners.length < BAKERY_SHARES) owners.push('others');
  return owners.map((owner, k) => {
    const col = k % 10;
    const row = Math.floor(k / 10);
    const x = gridOrigin.x + right.x * col * 0.34 - toCamera.x * row * 0.34;
    const z = gridOrigin.z + right.z * col * 0.34 - toCamera.z * row * 0.34;
    return { asset: burnt ? 'debris' : 'bar', variant: burnt ? 0 : ownerColor[owner], x, y: ground(x, z), z, rotation: southAzimuth, scale: burnt ? 0.25 : 0.3 };
  });
}

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter22Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way22 | null;
  const whatif = step === 'whatif';
  const founder = whatif && params.soldControl ? BAKERY_SHARES - 90 : FOUNDER_KEEPS;
  let guoshang = HOLDERS.guoshang;
  if (way === 'sell' && step !== 'decide') guoshang = 0;
  if (way === 'herd' && step !== 'decide') guoshang = HOLDERS.guoshang * 2;
  const grid = shareGrid({ maimai: founder, guoshang, ayu: HOLDERS.ayu, teacher: HOLDERS.teacher }, result.worthless);

  // 价格柱：卖出时的 20 元，修码头的消息 30 元，生病的消息 15 元……
  const prices: { value: number; variant: number; label: string }[] = [{ value: ISSUE_PRICE, variant: 4, label: `卖出时 ${ISSUE_PRICE}` }];
  if (step !== 'story') prices.push({ value: DOCK_BID, variant: 0, label: `新码头 ${DOCK_BID}` }, { value: SICK_PRICE, variant: 2, label: `麦麦生病 ${SICK_PRICE}` });
  if (way === 'herd' && step !== 'decide') prices.push({ value: HERD_PRICE, variant: 2, label: `大家都买 ${HERD_PRICE}` });
  const valueBar =
    way === 'value' || (whatif && way !== null)
      ? [{ value: result.value ?? 0.3, variant: 3, label: result.value === null ? (result.direction < 0 ? '算出来：往下跌' : '算出来：说不准') : `算出来值 ${result.value}` }]
      : [];

  const where: Standings = {
    ahe: { ...along(3.4, 3.2), facing: facingTo(along(3.4, 3.2), along(0, 0)), pose: 'idle' },
    guoguo: { ...along(-1.2, 3), facing: facingTo(along(-1.2, 3), along(0, 0)), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  if (!way) {
    notes.ahe = step === 'story' ? `${FOUNDER_KEEPS} 份自己留，${BAKERY_SHARES - FOUNDER_KEEPS} 份每份 ${ISSUE_PRICE} 元` : '面包一个也没多';
    notes.guoguo = `买了 ${HOLDERS.guoshang} 份`;
  } else if (way === 'sell') {
    notes.guoguo = `每份赚 ${DOCK_BID - ISSUE_PRICE}，一共 ${(DOCK_BID - ISSUE_PRICE) * HOLDERS.guoshang}`;
  } else if (way === 'hold') {
    notes.guoguo = `每年分到 ${DIVIDEND * HOLDERS.guoshang} 元`;
  } else if (way === 'value') {
    notes.guoguo = `3 元一年，要赚 ${OTHER_RETURN * 100}%`;
  } else {
    notes.guoguo = `又在 ${HERD_PRICE} 元买了 ${HOLDERS.guoshang} 份`;
  }
  if (whatif && way) {
    if (params.soldControl) notes.ahe = '股东投票换了店长';
    if (params.fire) notes.ahe = '一场大火，还完债一分不剩';
    if (params.dockCancelled) notes.guoguo = '码头不修了';
  }

  return (
    <>
      <StageIsland stage={4} animate={animate} sightline={sightline} />
      <Scatter placed={grid} />
      <PlaceLabel id="grid" text={result.worthless ? '100 份：一文不值' : `面包店的 ${BAKERY_SHARES} 份：绿色是麦麦的`} at={{ x: gridOrigin.x + right.x * 1.5, z: gridOrigin.z + right.z * 1.5 }} ground={ground} height={1.3} />
      <Columns id="prices" from={along(0.8)} step={{ x: right.x * 1.2, z: right.z * 1.2 }} ground={ground} metre={10} values={prices} />
      {valueBar.length > 0 ? <Columns id="value" from={along(0.8 + prices.length * 1.2 + 0.6)} step={right} ground={ground} metre={10} values={valueBar} /> : null}
      {way === 'hold' ? <Pile asset="coin" count={DIVIDEND * HOLDERS.guoshang} at={along(-1.2, 4.2)} ground={ground} perRow={5} gap={0.18} /> : null}
      {way === 'sell' ? <Pile asset="coin" count={DOCK_BID * HOLDERS.guoshang / 10} at={along(-1.2, 4.2)} ground={ground} perRow={6} gap={0.18} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const chartTarget: [number, number, number] = [along(0).x, ground(center.x, center.z) + 2.4, along(0).z];

export default createScene<Params, Chapter22Result>({
  chapterId: 22,
  stage: 4,
  keys: chapter22Keys,
  defaults,
  params: [
    { key: 'rateUp', whatIf: chapter22Keys.whatIfs.rateUp, control: { kind: 'toggle', options: ['利率 5%', '利率 10%'] } },
    { key: 'techShock', whatIf: chapter22Keys.whatIfs.techShock, control: { kind: 'toggle', options: ['照旧', '新技术'] } },
    { key: 'dockCancelled', whatIf: chapter22Keys.whatIfs.dockCancelled, control: { kind: 'toggle', options: ['要修码头', '码头取消'] } },
    { key: 'fire', whatIf: chapter22Keys.whatIfs.fire, control: { kind: 'toggle', options: ['好好的', '一场大火'] } },
    { key: 'soldControl', whatIf: chapter22Keys.whatIfs.soldControl, control: { kind: 'toggle', options: ['留 50 份', '只留 10 份'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先替果商家拿主意',
  shot: (step) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        return orbitShot(chartTarget, southAzimuth, 0.62, 21);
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
