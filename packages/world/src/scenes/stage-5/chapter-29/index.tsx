'use client';

import { chapter29Defaults, ISLANDS, pairsAmong, runChapter29, type Chapter29Result, type Way29 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { terrain } from '../../../island/stage-one.ts';
import { Beam } from '../../../kit/charts.tsx';
import { createScene } from '../../../kit/createScene.tsx';
import type { Point } from '../../../kit/formations.ts';
import { PlaceLabel, Pile, seaLevel } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter29Keys } from './keys.ts';

/**
 * 第 29 章 · 为什么全世界都用美元：群岛上十座岛，每座岛有自己的钱，生意都用启明贝结算。
 * 这一章没有人物出场，十座岛和岛之间的连线就是主角。
 */

type Params = { printing: boolean; freeze: boolean; instantFx: boolean; shrinking: boolean };

const defaults: Params = { printing: false, freeze: false, instantFx: false, shrinking: false };
const ground = terrain.heightAt;

function simulate(choice: string | null, p: Params): Chapter29Result {
  return runChapter29({ ...chapter29Defaults, way: choice as Way29 | null, ...p });
}

function tiles(r: Chapter29Result) {
  const list = [
    { label: `${ISLANDS} 座岛两两兑换`, value: `${r.pairs} 种比例` },
    { label: '都用启明贝结算', value: `只要 ${r.pairsWithHub} 种` },
    { label: '赤石岛做生意', value: ['做不成', '又贵又麻烦', '方便'][r.tradeEase] },
    { label: '启明贝的地位', value: ['被替代', '慢慢松动', '稳固'][r.hubStrength] },
  ];
  if (r.dependsOnQiming) list.push({ label: '赤石岛的命运', value: '一部分握在启明岛手里' });
  if (!r.scalable) list.push({ label: '黄金', value: '不会跟着贸易变多' });
  if (r.givesUpPolicy) list.push({ label: '共同货币', value: '要放弃自己的货币政策' });
  return list;
}

/** 启明岛在中间，九座岛围着它：赤石岛在东边（第 15 章隔着海峡的那座） */
const others: { name: string; variant: number; at: Point }[] = Array.from({ length: ISLANDS - 1 }, (_, k) => {
  const a = (k / (ISLANDS - 1)) * Math.PI * 2 + Math.PI / 2;
  const r = k % 2 ? 66 : 58;
  const names = ['赤石岛', '南岛', '香料岛', '西岛', '雾岛', '北岛', '东岛', '珊瑚岛', '风岛'];
  return { name: names[k], variant: k === 0 ? 0 : k % 3 === 2 ? 2 : 1, at: { x: Math.sin(a) * r, z: Math.cos(a) * r } };
});
const home: Point = { x: 0, z: 0 };
const red = others[0].at;
const allIslands = [home, ...others.map((o) => o.at)];
/** 两两之间的全部连线 */
const allPairs: [Point, Point][] = allIslands.flatMap((a, i) => allIslands.slice(i + 1).map((b) => [a, b] as [Point, Point]));
/** 连线从岛的边上出发，不压在岛上 */
const shorten = ([a, b]: [Point, Point], ra: number, rb: number): [Point, Point] => {
  const d = Math.hypot(b.x - a.x, b.z - a.z);
  const ux = (b.x - a.x) / d;
  const uz = (b.z - a.z) / d;
  return [
    { x: a.x + ux * ra, z: a.z + uz * ra },
    { x: b.x - ux * rb, z: b.z - uz * rb },
  ];
};
const radiusOf = (p: Point) => (p === home ? 26 : 9);

function World({ step, choice, params, animate, sightline }: KitWorldProps<Params, Chapter29Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way29 | null;
  const whatif = step === 'whatif';
  const decided = way !== null && step !== 'decide';
  // 故事一开始：每两座岛之间都要换一次钱；后来大家都通过启明贝
  const meshAll = step === 'story' || (whatif && params.instantFx);
  const frozen = whatif && params.freeze;
  const hubLines = others
    .filter((o) => !(frozen && o.at === red))
    .filter((o) => !(decided && way === 'ownCurrency' && o.at === red))
    .map((o) => shorten([home, o.at], 26, 9));
  const commonGroup = decided && way === 'commonCurrency' ? [others[0], others[1], others[8]] : [];
  const hubVariant = whatif && (params.printing || params.shrinking) ? 4 : 0;

  return (
    <>
      <StageIsland stage={5} animate={animate} sightline={sightline} />
      <PlaceLabel id="home" text={step === 'story' ? '启明岛：启明贝' : '启明岛：大家都用启明贝结算'} at={{ x: 0, z: 8 }} ground={ground} height={8} />
      {others.map((o) => (
        <group key={o.name}>
          <Asset asset="islet" variant={o.variant} position={[o.at.x, 0, o.at.z]} rotation-y={o.at.x * 0.1} />
          <PlaceLabel id={`isle:${o.name}`} text={o.name === '赤石岛' ? '赤石岛：赤石币' : o.name === '南岛' ? '南岛：南岛银' : o.name} at={o.at} ground={seaLevel} height={6} />
        </group>
      ))}
      {meshAll
        ? allPairs.map((pair, i) => {
            const [a, b] = shorten(pair, radiusOf(pair[0]), radiusOf(pair[1]));
            return <Beam key={i} from={a} to={b} y={0.4} width={0.35} variant={whatif && params.instantFx ? 1 : 4} />;
          })
        : hubLines.map(([a, b], i) => <Beam key={i} from={a} to={b} y={0.5} width={frozen || hubVariant ? 0.5 : 0.8} variant={hubVariant} />)}
      {commonGroup.length > 0
        ? commonGroup.flatMap((a, i) => commonGroup.slice(i + 1).map((b) => shorten([a.at, b.at], 9, 9))).map(([a, b], i) => <Beam key={`c${i}`} from={a} to={b} y={0.6} width={0.8} variant={5} />)
        : null}
      {commonGroup.length > 0 ? <PlaceLabel id="common" text="几座岛的共同货币" at={{ x: (red.x + others[8].at.x) / 2, z: (red.z + others[8].at.z) / 2 }} ground={seaLevel} height={4} /> : null}
      {decided && way === 'gold' ? <Pile asset="coin" count={36} at={{ x: red.x - 4, z: red.z + 4 }} ground={seaLevel} perRow={6} gap={0.5} lift={1} /> : null}
      {decided && way === 'gold' ? <PlaceLabel id="gold" text="黄金：谁也冻结不了，可不会变多" at={{ x: red.x - 4, z: red.z + 4 }} ground={seaLevel} height={4} /> : null}
      {decided && way === 'ownCurrency' ? <PlaceLabel id="own" text="南岛的商人不收赤石币" at={{ x: red.x * 0.5, z: red.z * 0.5 + 10 }} ground={seaLevel} height={3} /> : null}
      {frozen ? <PlaceLabel id="freeze" text="赤石岛的启明贝被冻结了" at={{ x: red.x * 0.55, z: red.z * 0.55 }} ground={seaLevel} height={3} /> : null}
      {whatif && params.printing ? <PlaceLabel id="print" text="启明贝不断贬值，各岛悄悄多存黄金" at={{ x: 0, z: -30 }} ground={seaLevel} height={4} /> : null}
      {whatif && params.shrinking ? <PlaceLabel id="shrink" text="启明岛的比重：从一半到四分之一" at={{ x: -30, z: 10 }} ground={seaLevel} height={4} /> : null}
      {step === 'story' ? <PlaceLabel id="pairs" text={`两两之间 ${pairsAmong(ISLANDS)} 种兑换比例`} at={{ x: 0, z: -34 }} ground={seaLevel} height={3} /> : null}
    </>
  );
}

export default createScene<Params, Chapter29Result>({
  chapterId: 29,
  stage: 5,
  keys: chapter29Keys,
  defaults,
  params: [
    { key: 'printing', whatIf: chapter29Keys.whatIfs.printing, control: { kind: 'toggle', options: ['稳稳的', '大量印钱'] } },
    { key: 'freeze', whatIf: chapter29Keys.whatIfs.freeze, control: { kind: 'toggle', options: ['照常', '冻结赤石岛'] } },
    { key: 'instantFx', whatIf: chapter29Keys.whatIfs.instantFx, control: { kind: 'toggle', options: ['换钱费事', '瞬间免费兑换'] } },
    { key: 'shrinking', whatIf: chapter29Keys.whatIfs.shrinking, control: { kind: 'toggle', options: ['占一半', '只占四分之一'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先替赤石岛的财政官拿主意',
  shot: (step) => {
    switch (step) {
      case 'terms':
      case 'activity':
        return orbitShot([0, 1, 0], 1.2, 0.5, 40);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
      default:
        return orbitShot([0, 0, -6], 0.3, 1.05, 150);
    }
  },
});
