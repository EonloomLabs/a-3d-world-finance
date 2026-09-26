'use client';

import type { CharacterId } from '@world-os/curriculum';
import {
  BUYERS,
  chapter18Defaults,
  RAILWAY_COST,
  RICH_FAMILIES_RAISE,
  RICHEST_FAMILY,
  runChapter18,
  SHARE_PRICE,
  SHARES,
  type Chapter18Result,
  type Way18,
} from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { town } from '../../../island/settlements.ts';
import { Scatter } from '../../../island/Scatter.tsx';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, row, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter18Keys } from './keys.ts';
import { railFor, railSegments } from './layout.ts';

/** 第 18 章 · 公司为什么会出现：环岛铁路要 10 万个贝壳，岛上最富的家族也只有 5000 个 */

type Params = { noLimited: boolean; noTransfer: boolean; shortTermBonus: boolean; aiCoordination: boolean; rivals: boolean };

const defaults: Params = { noLimited: false, noTransfer: false, shortTermBonus: false, aiCoordination: false, rivals: false };
const ground = terrain.heightAt;
const square = spots.camp;

/** 卖铁路股份的桌子：摆在城中心 */
const office: Point = { x: town.center.x - 0.5, z: town.center.z - 1 };
const officeFacing = 0.75;
const toCamera = { x: Math.sin(officeFacing), z: Math.cos(officeFacing) };
const aside = { x: toCamera.z, z: -toCamera.x };
const near = (ahead: number, across: number): Point => ({ x: office.x + toCamera.x * ahead + aside.x * across, z: office.z + toCamera.z * ahead + aside.z * across });

function simulate(choice: string | null, p: Params): Chapter18Result {
  return runChapter18({ ...chapter18Defaults, way: choice as Way18 | null, ...p });
}

const railWords = ['没动工', '只修了一小段', '修了三分之一，钱用完了', '修通了'];

function tiles(r: Chapter18Result) {
  const list = [
    { label: '修环岛铁路要', value: `${RAILWAY_COST.toLocaleString('zh-CN')} 个贝壳` },
    { label: '筹到', value: r.raised === null ? '一小部分' : `${r.raised.toLocaleString('zh-CN')} 个贝壳` },
    { label: '铁路', value: railWords[r.railBuilt] },
    { label: '愿意出钱的人', value: ['几乎没有', '少数胆大的富人', '成百上千的普通人'][r.investors] },
  ];
  if (r.sharesSold !== null) list.push({ label: '卖出的股份', value: `${r.sharesSold} 份（每份 ${SHARE_PRICE} 个贝壳）` });
  if (r.interestBurden) list.push({ label: '就算借到了', value: '通车前就要付利息' });
  if (r.whoManages) list.push({ label: `${SHARES} 个股东`, value: '谁来管？' });
  if (r.neglected) list.push({ label: '几年后', value: '铁路问题百出' });
  if (r.capitalCost) list.push({ label: '借钱、卖股份', value: '代价更高了' });
  if (r.boundaryQuestion) list.push({ label: '公司的边界', value: '会不会变？' });
  return list;
}

/** 排队买股份的人：成百上千的普通人，画 20 个；少数富人，画 4 个 */
function queue(investors: number) {
  const count = [0, 4, 20][investors];
  const start = near(3.2, 0);
  const facing = facingTo(start, office);
  return Array.from({ length: count }, (_, k) => {
    const p = { x: start.x + toCamera.x * Math.floor(k / 2) * 0.9 + aside.x * ((k % 2) - 0.5) * 0.9, z: start.z + toCamera.z * Math.floor(k / 2) * 0.9 + aside.z * ((k % 2) - 0.5) * 0.9 };
    return { ...p, facing };
  });
}

/** 火车停在修通的铁路上的某一段 */
const trainAt = railSegments[Math.floor(railSegments.length * 0.62)];

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter18Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way18 | null;
  const whatif = step === 'whatif';
  const unlimited = way === 'unlimited' || (whatif && params.noLimited && way === 'limited');
  const where: Standings = {
    ajiang: { ...near(1.2, -1.6), facing: facingTo(near(1.2, -1.6), near(4, 0)), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {};
  let label: string | null = null;

  if (!way) {
    notes.ajiang = step === 'conflict' ? '怎么把大家的钱汇在一起？' : `一共要 ${RAILWAY_COST.toLocaleString('zh-CN')} 个贝壳`;
    if (step === 'conflict') label = `最富的家族也只有 ${RICHEST_FAMILY} 个`;
  } else if (way === 'richFamilies') {
    notes.ajiang = `凑到 ${RICH_FAMILIES_RAISE.toLocaleString('zh-CN')} 个，修了三分之一`;
  } else if (way === 'bankLoan') {
    where.xiaosuan = { ...near(0.3, 1.6), facing: facingTo(near(0.3, 1.6), near(1.2, -1.6)), pose: 'idle' };
    notes.xiaosuan = '十几年才回本，不敢借';
  } else if (unlimited) {
    notes.ajiang = '只有几个胆大的富人买';
    label = '亏了要拿全部家当来还';
  } else {
    Object.assign(where, row(near(2.4, 3.2), ['ayu', 'guoguo'], 1, facingTo(near(2.4, 3.2), office)));
    notes.ayu = `买了 ${BUYERS.ayu} 份`;
    notes.guoguo = `买了 ${BUYERS.guoguo} 份`;
    notes.ajiang = whatif && params.noTransfer ? '股份不能转手，买的人少了' : `${SHARES} 份很快卖完了`;
    if (result.whoManages) {
      where.captain = { ...near(-1.6, 3.5), facing: facingTo(near(-1.6, 3.5), near(2, 0)), pose: 'idle' };
      notes.captain = `${SHARES} 个股东，谁来管？`;
    }
  }

  const people = queue(result.investors).map((p, k) => ({ asset: 'villager' as const, variant: (k + 2) % 8, x: p.x, y: ground(p.x, p.z), z: p.z, rotation: p.facing, scale: 1 }));
  const teacher = way === 'limited' && !unlimited && people.length > 0 ? people[people.length - 1] : null;
  const rails = railFor(result.railBuilt);
  const shells = result.raised === null ? 4 : Math.round(result.raised / 5000);

  return (
    <>
      <StageIsland stage={3} animate={animate} extra={rails} sightline={sightline} />
      <Asset asset="stall" variant={0} position={[office.x, ground(office.x, office.z), office.z]} rotation-y={officeFacing} />
      <PlaceLabel id="office" text={way === 'bankLoan' ? '小算的银行' : '铁路公司'} at={office} ground={ground} height={2.6} />
      {people.length > 0 ? <Scatter placed={people} /> : null}
      {teacher ? <PlaceLabel id="teacher" text={`学堂的老师：${BUYERS.teacher} 份`} at={teacher} ground={ground} height={2.1} /> : null}
      {shells > 0 ? <Pile asset="shell" count={shells} at={near(0.2, -3.4)} ground={ground} perRow={5} gap={0.22} /> : null}
      {label ? <PlaceLabel id="note" text={label} at={near(2, -3)} ground={ground} height={2.4} /> : null}
      {result.railBuilt === 3 && trainAt ? <Asset asset="train" position={[trainAt.x, trainAt.y + 0.17, trainAt.z]} rotation-y={trainAt.rotation} /> : null}
      {result.railBuilt > 0 && result.railBuilt < 3 && rails.length > 0 ? (
        <PlaceLabel id="railhead" text={railWords[result.railBuilt]} at={rails[rails.length - 1]} ground={ground} height={2} />
      ) : null}
      {whatif && params.shortTermBonus ? (
        <>
          <Pile asset="debris" count={3} at={railSegments[20]} ground={ground} perRow={3} gap={0.9} />
          <PlaceLabel id="neglect" text="只看今年：少修铁轨，问题百出" at={railSegments[20]} ground={ground} height={2.2} />
        </>
      ) : null}
      {whatif && params.aiCoordination ? <PlaceLabel id="ai" text="软件和 AI 来协调：公司的边界会变吗？" at={near(-2, -2)} ground={ground} height={3.4} /> : null}
      {whatif && params.rivals ? <PlaceLabel id="rivals" text="同一年还有五条铁路在抢钱" at={{ x: square.x, z: square.z }} ground={ground} height={3.4} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} />
    </>
  );
}

const officeTarget: [number, number, number] = [near(1.5, 0).x, ground(office.x, office.z) + 1.2, near(1.5, 0).z];
const islandTarget: [number, number, number] = [0, 1.5, -2];

export default createScene<Params, Chapter18Result>({
  chapterId: 18,
  stage: 3,
  keys: chapter18Keys,
  defaults,
  params: [
    { key: 'noLimited', whatIf: chapter18Keys.whatIfs.noLimited, control: { kind: 'toggle', options: ['有限责任', '赔到底'] } },
    { key: 'noTransfer', whatIf: chapter18Keys.whatIfs.noTransfer, control: { kind: 'toggle', options: ['随时能卖', '不能卖'] } },
    { key: 'shortTermBonus', whatIf: chapter18Keys.whatIfs.shortTermBonus, control: { kind: 'toggle', options: ['看长远', '只看今年'] } },
    { key: 'aiCoordination', whatIf: chapter18Keys.whatIfs.aiCoordination, control: { kind: 'toggle', options: ['人来协调', 'AI 来协调'] } },
    { key: 'rivals', whatIf: chapter18Keys.whatIfs.rivals, control: { kind: 'toggle', options: ['只有这一条', '六条一起修'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先想办法筹钱',
  shot: (step) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
        return orbitShot(officeTarget, officeFacing, 0.6, 16);
      case 'observe':
      case 'whatif':
        return orbitShot(islandTarget, 0.55, 0.95, 66);
      case 'terms':
      case 'activity':
        return orbitShot([square.x, square.y + 0.8, square.z], 1.2, 0.35, 12);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
