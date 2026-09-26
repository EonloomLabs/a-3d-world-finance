'use client';

import type { CharacterId } from '@world-os/curriculum';
import { chapter32Defaults, PRICE_GAP, runChapter32, SCREEN_HOURS, type Chapter32Result, type Way32 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { digital, street, town } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { Beam } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter32Keys } from './keys.ts';

/** 第 32 章 · 数据和算法：每个人每天留下的痕迹，都流进了看不见的算法 */

type Params = { satisfaction: boolean; sellData: boolean; oneAlgorithm: boolean; transparency: boolean };

const defaults: Params = { satisfaction: false, sellData: false, oneAlgorithm: false, transparency: false };
const ground = terrain.heightAt;
const center = town.center;
const aliases: Partial<Record<CharacterId, string>> = { azhi: '织星', guoguo: '果商家的女儿', shitou: '石头家的后代' };

function simulate(choice: string | null, p: Params): Chapter32Result {
  return runChapter32({ ...chapter32Defaults, way: choice as Way32 | null, ...p });
}

function tiles(r: Chapter32Result) {
  const list = [
    { label: '织星每天刷', value: r.screenHours === null ? '到时间就提醒并限制' : `${r.screenHours} 个小时` },
    { label: '同一张船票', value: r.priceGap > 0 ? `贵了 ${Math.round(r.priceGap * 10)} 成` : '和朋友一样' },
    { label: '被拒贷的原因', value: r.knowsWhy ? (r.errorFixed ? '知道了，还更正了一条错数据' : '知道了') : '系统没说' },
    { label: '数据和算法', value: ['分散', '有人管着', '集中在少数几家'][r.concentration] },
  ];
  if (r.consentFatigue) list.push({ label: '同意书', value: '看都不看就点了同意' });
  if (r.rulesLag) list.push({ label: '规则', value: '总是追在技术后面' });
  if (r.gaming) list.push({ label: '理由全公开以后', value: '有人造假数据刷分' });
  if (r.narrativePower) list.push({ label: '只有一个推荐算法', value: '某些声音可能悄悄消失' });
  return list;
}

/** 城中心的三个人：刷视频的织星、买船票的果商家女儿、在银行门口被拒贷的石头家后代 */
const zhixing: Point = { x: center.x - 3, z: center.z + 1.5 };
const daughter: Point = { x: center.x + 0.5, z: center.z + 2.5 };
const borrower: Point = { x: street.bank.x - 3, z: street.bank.z + 2.8 };
const dc = digital.datacenter;
/** 数据线飘在屋顶上面 */
const DATA_Y = 6.5;

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter32Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way32 | null;
  const whatif = step === 'whatif';
  const decided = way !== null && step !== 'decide';
  const shown = decided ? result : runChapter32({ ...chapter32Defaults, way: null });

  const where: Standings = {
    azhi: { ...zhixing, facing: facingTo(zhixing, { x: zhixing.x, z: zhixing.z + 5 }), pose: 'idle' },
    guoguo: { ...daughter, facing: facingTo(daughter, { x: daughter.x, z: daughter.z + 5 }), pose: 'idle' },
    shitou: { ...borrower, facing: facingTo(borrower, street.bank), pose: 'idle' },
  };
  const notes: Partial<Record<CharacterId, string>> = {
    azhi: shown.screenHours === null ? '到时间就停了' : `每天刷 ${SCREEN_HOURS} 小时，停不下来`,
    guoguo: shown.priceGap > 0 ? `比朋友贵了 ${Math.round(PRICE_GAP * 10)} 成` : '和朋友一样的价',
    shitou: shown.knowsWhy ? '原来有一条数据错了' : '为什么不够？系统没说',
  };
  if (!way && step === 'conflict') notes.azhi = '谁拥有这些数据？';
  if (whatif && way && params.sellData) notes.guoguo = '卖数据，一年也没几个钱';

  const people = [zhixing, daughter, borrower];
  const oneAlgo = whatif && params.oneAlgorithm;
  const flowVariant = decided && way !== 'companies' ? 4 : 0;
  const beams = people.map((p) => ({ from: { x: p.x, z: p.z }, to: oneAlgo ? digital.screen : dc }));

  return (
    <>
      <StageIsland stage={6} animate={animate} sightline={sightline} />
      {beams.map((b, i) => (
        <Beam key={i} from={b.from} to={b.to} y={DATA_Y} width={decided && way === 'personal' ? 0.18 : 0.3} variant={flowVariant} />
      ))}
      <PlaceLabel id="dc" text={oneAlgo ? '全岛只有一个推荐算法' : '算法：看不见，也说不清'} at={oneAlgo ? digital.screen : dc} ground={ground} height={oneAlgo ? 7.6 : 4.2} />
      <Asset asset="phone" position={[zhixing.x + 0.4, ground(zhixing.x, zhixing.z) + 1.05, zhixing.z + 0.3]} scale={3} />
      {decided && way === 'personal' ? people.map((p, i) => <PlaceLabel key={i} id={`consent:${i}`} text="长长的同意书" at={p} ground={ground} height={3.2} />) : null}
      {decided && way === 'explain' ? <PlaceLabel id="explain" text="被拒的理由：一条一条列出来" at={street.bank} ground={ground} height={4.6} /> : null}
      {decided && way === 'limits' ? <PlaceLabel id="limits" text="限时、不许看人定价、能关掉推荐" at={{ x: center.x - 1, z: center.z - 2.5 }} ground={ground} height={2.6} /> : null}
      {whatif && params.sellData ? <Pile asset="coin" count={3} at={{ x: daughter.x + 1, z: daughter.z + 0.6 }} ground={ground} perRow={3} gap={0.18} /> : null}
      {whatif && params.transparency ? <PlaceLabel id="gaming" text="有人造假数据去刷分" at={{ x: borrower.x - 2, z: borrower.z + 2 }} ground={ground} height={2.2} /> : null}
      {whatif && params.satisfaction ? <PlaceLabel id="goal" text="算法的目标：看完更满意" at={dc} ground={ground} height={6} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} aliases={aliases} />
    </>
  );
}

const target: [number, number, number] = [center.x + 1, 4, center.z - 4];

export default createScene<Params, Chapter32Result>({
  chapterId: 32,
  stage: 6,
  keys: chapter32Keys,
  defaults,
  params: [
    { key: 'satisfaction', whatIf: chapter32Keys.whatIfs.satisfaction, control: { kind: 'toggle', options: ['停留更久', '看完更满意'] } },
    { key: 'sellData', whatIf: chapter32Keys.whatIfs.sellData, control: { kind: 'toggle', options: ['被拿走', '卖给平台'] } },
    { key: 'oneAlgorithm', whatIf: chapter32Keys.whatIfs.oneAlgorithm, control: { kind: 'toggle', options: ['很多个', '只有一个'] } },
    { key: 'transparency', whatIf: chapter32Keys.whatIfs.transparency, control: { kind: 'toggle', options: ['不说理由', '全部理由'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先起草一条规则',
  shot: (step) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
      case 'whatif':
        return orbitShot(target, 0.25, 0.55, 34);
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
