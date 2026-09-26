'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { chapter05Defaults, runChapter05, type Chapter05Result, type Way05 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { behindStall, marketAzimuth, marketCenter, marketTarget, stallAt } from '../../../island/market.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { around, crowd, facingTo, ring, row, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { ExtraProps, KitWorldProps } from '../../../kit/types.ts';
import { chapter05Keys } from './keys.ts';

/** 第 5 章 · 价格是怎么出现的：台风以后，岛上只剩 10 个椰子，全在果果手里 */

type Params = { coconuts: number; wanting: number; capped: boolean; cure: boolean; monopoly: boolean; imported: boolean };

const defaults: Params = {
  coconuts: chapter05Defaults.coconuts,
  wanting: chapter05Defaults.wanting,
  capped: false,
  cure: false,
  monopoly: false,
  imported: false,
};
const ground = terrain.heightAt;
const ids = cast.map((c) => c.id);

function simulate(choice: string | null, p: Params): Chapter05Result {
  return runChapter05({ ...chapter05Defaults, ...p, way: choice as Way05 | null });
}

/** 价格怎么说：4 条鱼；1 条鱼换 3 个；没收分配时没有价格 */
export function priceText(price: number | null): string {
  if (price === null) return '不换，直接分';
  if (!Number.isFinite(price)) return '有价无市';
  if (price >= 1) return `${Math.round(price * 10) / 10} 条鱼`;
  return `1 条鱼换 ${Math.round(1 / price)} 个`;
}

function tiles(r: Chapter05Result) {
  return [
    { label: '1 个椰子换', value: priceText(r.price) },
    { label: '拿到椰子的人', value: `${r.got} 个` },
    { label: '想要却换不到', value: `${r.shortage} 个` },
    { label: '去种椰子的人', value: `${r.planters} 个` },
  ];
}

/** 价格以外的代价：排队的时间、私下的高价 */
function Costs({ result }: ExtraProps<Params, Chapter05Result>) {
  const notes = [
    result.queueHours > 0 ? `每个排队的人付出了 ${result.queueHours} 小时。` : null,
    result.blackMarket ? '有人偷偷私下高价换。' : null,
    result.sellerIncome > 0 ? `果果卖椰子一共换到 ${result.sellerIncome} 条鱼。` : null,
  ].filter(Boolean);
  return notes.length > 0 ? <p className="text-xs text-fd-muted-foreground">{notes.join(' ')}</p> : null;
}

/** 果果的椰子摊在集市正中那一格 */
const stall = stallAt(2, 5);
const seller = behindStall(stall);
/** 种椰子树的地方：果树林旁边 */
const orchard = { x: spots.grove.x - 4.5, z: spots.grove.z + 3.5 };
/** 对面小岛的船卸货的海滩 */
const dock = { x: spots.landing.x - 1.5, z: spots.landing.z - 1.5 };

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter05Result>) {
  const inMarket = step !== 'terms' && step !== 'real' && step !== 'end';
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? (params.capped ? 'cap' : choice) : null) as Way05 | null;
  const buyers = ids.filter((id) => id !== 'guoguo' && id !== 'ahe');

  let where: Standings = ring(spots.camp, ids, 2.8);
  const notes: Partial<Record<CharacterId, string>> = {};

  if (inMarket) {
    where = { guoguo: { ...seller, facing: facingTo(seller, marketCenter), pose: 'idle' } };
    notes.guoguo = result.price === null ? '椰子被没收了' : `1 个椰子换${priceText(result.price)}`;
    if (way === 'queue') {
      // 排成一长队，从摊位往外排
      Object.assign(where, row({ x: marketCenter.x + 1.5, z: marketCenter.z + 2.5 }, buyers, 0.9, facingTo(marketCenter, stall)));
      notes[buyers[0]] = `排了 ${result.queueHours} 小时`;
    } else {
      // 想买的人挤在摊位前，面朝果果
      Object.assign(where, crowd({ x: (stall.x + marketCenter.x) / 2, z: (stall.z + marketCenter.z) / 2 }, [...buyers, 'ahe'], stall, 4, 1.05));
    }
    if (way === 'cap') {
      notes.shitou = '一口气换走 5 个';
      notes.acao = '没换到';
    } else if (way === 'free') {
      // 不太着急的人改喝泉水
      Object.assign(where, around(spots.spring, ['captain', 'xiaosuan'], 2.3, spots.camp, 'work'));
      notes.captain = '改喝泉水';
    }
    if (result.planters > 0) {
      Object.assign(where, around(orchard, ['guoguo', 'ahe'], 1.6, spots.camp, 'work'));
      notes.guoguo = '去种椰子树';
      notes.ahe = '去种椰子树';
    }
    if (step === 'whatif' && params.monopoly) notes.guoguo = '只有我卖椰子';
  }

  const pileCount = Math.min(result.price === null ? 0 : params.coconuts, 60);

  return (
    <>
      <StageIsland stage={1} animate={animate} sightline={sightline} />
      <Asset asset="stall" variant={1} position={[stall.x, ground(stall.x, stall.z), stall.z]} rotation-y={facingTo(stall, marketCenter)} />
      <Pile asset="coconut" count={pileCount} at={stall} ground={ground} lift={0.8} perRow={6} gap={0.26} />
      {/* 没收分配：每人脚前一个 */}
      {way === 'ration'
        ? buyers.map((id) => (where[id] ? <Pile key={id} asset="coconut" count={1} at={{ x: where[id]!.x + 0.4, z: where[id]!.z + 0.4 }} ground={ground} /> : null))
        : null}
      {result.planters > 0 ? <Pile asset="sapling" count={result.planters * 3} at={orchard} ground={ground} perRow={3} gap={1.1} /> : null}
      {step === 'whatif' && params.imported ? (
        <>
          <Pile asset="coconut" count={60} at={dock} ground={ground} perRow={10} gap={0.26} />
          <PlaceLabel id="dock" text="对面运来的一船椰子" at={dock} ground={ground} height={1.6} />
        </>
      ) : null}
      <Cast where={where} ground={ground} animate={animate} names={inMarket} notes={notes} />
    </>
  );
}

export default createScene<Params, Chapter05Result>({
  chapterId: 5,
  stage: 1,
  keys: chapter05Keys,
  defaults,
  params: [
    { key: 'coconuts', label: '岛上的椰子', control: { kind: 'slider', min: 5, max: 150, step: 5, format: (v) => `${v} 个` } },
    { key: 'wanting', label: '想要椰子的人', control: { kind: 'slider', min: 10, max: 80, step: 5, format: (v) => `${v} 人次` } },
    { key: 'capped', whatIf: chapter05Keys.whatIfs.capped, control: { kind: 'toggle', options: ['随行就市', '1 换 1'] } },
    { key: 'cure', whatIf: chapter05Keys.whatIfs.cure, control: { kind: 'toggle', options: ['平时', '发现以后'] } },
    { key: 'monopoly', whatIf: chapter05Keys.whatIfs.monopoly, control: { kind: 'toggle', options: ['大家都能卖', '只有果果卖'] } },
    { key: 'imported', whatIf: chapter05Keys.whatIfs.imported, control: { kind: 'toggle', options: ['没有', '运来一船'] } },
  ],
  simulate,
  tiles,
  Extra: Costs,
  World,
  blockedHint: '先定个换法',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
      case 'observe':
        return orbitShot(marketTarget, marketAzimuth, 0.8, 19);
      case 'whatif':
        return state.params.imported ? orbitShot([14, 1.5, 12], marketAzimuth, 0.85, 26) : orbitShot(marketTarget, marketAzimuth, 0.8, 20);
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
