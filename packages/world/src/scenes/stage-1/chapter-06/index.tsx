'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { chapter06Defaults, HOUSE_FISH, HOUSE_SHELLS, runChapter06, type Chapter06Result, type Way06 } from '@world-os/sim';
import type { AssetId } from '../../../engine/asset-ids.ts';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { marketAzimuth, marketCenter, stallAt } from '../../../island/market.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { around, crowd, faceToFace, facingTo, ring, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter06Keys } from './keys.ts';

/** 第 6 章 · 钱为什么会出现：石头盖好了新房子，阿渔递过来 30 个紫贝壳 */

type Params = { shellBeach: boolean; distrust: boolean; ledgerBurned: boolean; issueRate: number; era: number };

const defaults: Params = { shellBeach: false, distrust: false, ledgerBurned: false, issueRate: 0, era: 0 };
const ground = terrain.heightAt;
const ids = cast.map((c) => c.id);

/** 钱的样子：从贝壳一路到稳定币（第 6 章的时间轴） */
const eras: { name: string; asset: AssetId }[] = [
  { name: '贝壳', asset: 'shell' },
  { name: '金银', asset: 'coin' },
  { name: '纸币', asset: 'banknote' },
  { name: '银行卡', asset: 'card' },
  { name: '手机支付', asset: 'phone' },
  { name: 'Stablecoin', asset: 'token' },
];

function simulate(choice: string | null, p: Params): Chapter06Result {
  return runChapter06({ ...chapter06Defaults, way: choice as Way06 | null, shellBeach: p.shellBeach, distrust: p.distrust, ledgerBurned: p.ledgerBurned, issueRate: p.issueRate });
}

function tiles(r: Chapter06Result, choice: string | null) {
  const list = [
    { label: '三天后，石头收下的还值', value: `${r.worthAfter3Days} 个贝壳` },
    { label: '一双鞋要', value: `${r.sandalPrice} 个贝壳` },
    { label: '能随时拿去换东西吗', value: r.spendable ? '能' : '不能' },
  ];
  if (choice === 'fish' || choice === 'half') list.push({ label: '三天后还能吃的鱼', value: `${r.fishLeft} 条` });
  return list;
}

/** 石头的新房子在集市东北边，离营地远一些 */
const house: Point = { x: marketCenter.x + 4.5, z: marketCenter.z - 4 };
/** 买卖就在房子门口、朝集市的那一边谈 */
const deal: Point = { x: house.x - 1.8, z: house.z + 2.2 };
/** 北边的礁石：紫贝壳退潮时露出来的地方 */
const reef: Point = { x: 4, z: -19 };

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter06Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way06 | null;
  const money = eras[step === 'whatif' ? params.era : 0];
  let where: Standings = ring(spots.camp, ids, 2.8);
  const notes: Partial<Record<CharacterId, string>> = {};

  const atMarket = step === 'story' || step === 'conflict' || step === 'decide' || step === 'observe' || step === 'whatif';
  if (atMarket) {
    where = {
      ...faceToFace(deal, 'ayu', 'shitou', 1.6, facingTo(deal, house) + Math.PI / 2),
      // 其他人在集市上围观这笔买卖
      ...crowd(marketCenter, ids.filter((id) => id !== 'ayu' && id !== 'shitou'), deal, 4, 1.05),
    };
    notes.ayu = `递过来 ${HOUSE_SHELLS} 个${money.name}`;
    if (way === 'shells') notes.shitou = `收下了，三天后还值 ${result.worthAfter3Days} 个`;
    if (way === 'fish') notes.shitou = `收了 ${HOUSE_FISH} 条鱼，三天后能吃的剩 ${result.fishLeft} 条`;
    if (way === 'half') notes.shitou = '一半贝壳一半鱼';
    if (way === 'ledger') {
      where.xiaosuan = { ...around(deal, ['xiaosuan'], 1.4, marketCenter).xiaosuan! };
      notes.xiaosuan = params.ledgerBurned && step === 'whatif' ? '账本烧了' : '在账本上记一笔';
      notes.shitou = '让小算记账';
    }
    if (step === 'whatif' && params.distrust) for (const id of ['guoguo', 'azhi', 'ajiang'] as CharacterId[]) notes[id] = '不收贝壳了';
    if (step === 'whatif' && params.shellBeach) {
      where.ayu = { ...around(reef, ['ayu'], 1.5, spots.camp, 'work').ayu! };
      notes.ayu = '一夜捡了一万个贝壳';
    }
  }

  // 石头手里的东西：贝壳（或者别的「钱」）、鱼
  const shells = way === 'shells' ? HOUSE_SHELLS : way === 'half' ? HOUSE_SHELLS / 2 : 0;
  const fish = way === 'fish' || way === 'half' ? (step === 'decide' ? (way === 'fish' ? HOUSE_FISH : HOUSE_FISH / 2) : result.fishLeft) : 0;
  const shitou = where.shitou;
  const pay: Point = shitou ? { x: shitou.x + Math.sin(shitou.facing) * 0.8, z: shitou.z + Math.cos(shitou.facing) * 0.8 } : deal;

  return (
    <>
      <StageIsland stage={1} animate={animate} sightline={sightline} />
      <Asset asset="hut" variant={1} position={[house.x, ground(house.x, house.z), house.z]} rotation-y={facingTo(house, deal)} />
      <PlaceLabel id="house" text="石头的新房子" at={house} ground={ground} height={3} />
      {[0, 1, 2, 3].map((k) => {
        const at = stallAt(k, 4, 4.2);
        return <Asset key={k} asset="stall" variant={k} position={[at.x, ground(at.x, at.z), at.z]} rotation-y={facingTo(at, marketCenter)} />;
      })}
      {atMarket && way === null ? <Pile asset={money.asset} count={HOUSE_SHELLS} at={deal} ground={ground} perRow={6} gap={0.22} /> : null}
      <Pile asset={money.asset} count={shells} at={pay} ground={ground} perRow={6} gap={0.22} />
      <Pile asset="fish" count={fish} at={{ x: pay.x + 1.4, z: pay.z }} ground={ground} perRow={8} gap={0.28} />
      {step === 'whatif' && params.shellBeach ? (
        <>
          <Pile asset="shell" count={120} at={reef} ground={ground} perRow={15} gap={0.2} />
          <PlaceLabel id="reef" text="铺满紫贝壳的秘密海滩" at={reef} ground={ground} height={1.8} />
        </>
      ) : null}
      {step === 'whatif' && params.era > 0 ? <PlaceLabel id="era" text={`钱的样子：${money.name}`} at={marketCenter} ground={ground} height={3.4} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={atMarket} notes={notes} />
    </>
  );
}

const dealTarget: [number, number, number] = [deal.x, ground(deal.x, deal.z) + 0.8, deal.z];

export default createScene<Params, Chapter06Result>({
  chapterId: 6,
  stage: 1,
  keys: chapter06Keys,
  defaults,
  params: [
    { key: 'shellBeach', whatIf: chapter06Keys.whatIfs.shellBeach, control: { kind: 'toggle', options: ['平时', '捡到一万个'] } },
    { key: 'distrust', whatIf: chapter06Keys.whatIfs.distrust, control: { kind: 'toggle', options: ['相信', '不信了'] } },
    { key: 'ledgerBurned', whatIf: chapter06Keys.whatIfs.ledgerBurned, control: { kind: 'toggle', options: ['账本还在', '烧掉了'] } },
    {
      key: 'issueRate',
      whatIf: chapter06Keys.whatIfs.issueRate,
      control: { kind: 'slider', min: 0, max: 1, step: 0.1, format: (v) => `每年多发 ${Math.round(v * 100)}%` },
    },
    { key: 'era', label: '钱的样子', control: { kind: 'slider', min: 0, max: eras.length - 1, step: 1, format: (v) => eras[v].name } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先决定收不收',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
        return orbitShot(dealTarget, marketAzimuth, 0.6, 13);
      case 'whatif':
        return state.params.shellBeach ? orbitShot([6, 2, -4], 0.3, 0.85, 50) : orbitShot(dealTarget, marketAzimuth, 0.6, 14);
      case 'terms':
      case 'activity':
        return orbitShot([spots.camp.x, spots.camp.y + 0.8, spots.camp.z], 1.2, 0.35, 10);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
