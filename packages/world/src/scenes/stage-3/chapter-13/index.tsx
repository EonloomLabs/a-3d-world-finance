'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { chapter13Defaults, runChapter13, type Chapter13Result, type Way13 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { fieldPlots, fieldTiles, structureAt, town, type Structure } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { around, faceToFace, facingTo, ring, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile, seaLevel } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter13Keys } from './keys.ts';

/** 第 13 章 · 从猎人到农民：阿禾撒在山坡上的种子，长出了岛上第一片麦子 */

type Params = { betterPlow: boolean; drought: boolean; storage: boolean; encounter: boolean };

const defaults: Params = { betterPlow: false, drought: false, storage: false, encounter: false };
const ground = terrain.heightAt;
const ids = cast.map((c) => c.id);
const square = spots.camp;

function simulate(choice: string | null, p: Params): Chapter13Result {
  return runChapter13({ ...chapter13Defaults, way: choice as Way13 | null, ...p });
}

const levelWords = {
  workHours: ['几个小时', '长一些', '一年到头'],
  diet: ['只有麦饼', '有鱼有麦', '五花八门'],
  inequality: ['大家差不多', '开始有高低', '守粮仓的成了上等人'],
  famine: ['换个地方找吃的', '靠鱼撑过去', '大饥荒'],
};

function tiles(r: Chapter13Result) {
  const list = [
    { label: '一代人以后的人口', value: r.populationTimes === null ? '越来越多' : r.populationTimes === 1 ? '没变' : `原来的 ${r.populationTimes} 倍` },
    { label: '每天干活', value: levelWords.workHours[r.workHours] },
    { label: '吃的东西', value: levelWords.diet[r.diet] },
    { label: '贫富和地位', value: levelWords.inequality[r.inequality] },
    { label: '大旱之年', value: levelWords.famine[r.famine] },
    { label: '还能回到采集的日子吗', value: r.canGoBack ? '能' : '回不去了' },
  ];
  if (r.neighborTimes) list.push({ label: '隔壁种地的岛', value: `人口是这边的 ${r.neighborTimes} 倍` });
  if (r.losesLand) list.push({ label: '两座岛相遇以后', value: '采集的人失去了土地' });
  return list;
}

/** 阿禾撒过种子的山坡：第二片田（粮仓旁边）的一角 */
const firstPlot = fieldPlots[1];
const firstPatch: Point = { x: firstPlot.x - 1, z: firstPlot.z + 1 };
const firstTiles: Structure[] = fieldTiles({ x: firstPatch.x, z: firstPatch.z, w: 2, d: 2 }, 2);

/** 麦田长到哪一步：旱年是旱死的麦苗。种一部分时只开前三片 */
function fieldsFor(farmland: number, drought: boolean): Structure[] {
  const variant = drought ? 3 : 2;
  if (farmland === 0) return [];
  const plots = farmland === 1 ? fieldPlots.slice(0, 3) : fieldPlots;
  return plots.flatMap((plot) => fieldTiles(plot, variant));
}

/** 同一组田只算一次，免得每次重画都让树重新让位 */
const extraCache = new Map<string, Structure[]>();
function extraFor(farmland: number, drought: boolean, granary: boolean, first: boolean): Structure[] {
  const key = `${farmland}:${drought}:${granary}:${first}`;
  let extra = extraCache.get(key);
  if (!extra) {
    extra = [
      ...fieldsFor(farmland, drought),
      ...(first && farmland === 0 ? firstTiles : []),
      ...(granary ? [structureAt('granary', town.granary.x, town.granary.z, facingTo(town.granary, square), 0, 1.8)] : []),
    ];
    extraCache.set(key, extra);
  }
  return extra;
}

/** 在田里干活的人：一片田站一两个 */
function inFields(who: CharacterId[], plots: typeof fieldPlots): Standings {
  return Object.fromEntries(
    who.map((id, k) => {
      const plot = plots[k % plots.length];
      const p = { x: plot.x + ((k % 3) - 1) * 1.4, z: plot.z + (k % 2 ? 0.6 : -0.6) };
      return [id, { ...p, facing: facingTo(p, { x: 0, z: 30 }), pose: 'work' as const }];
    }),
  );
}

/** 采集的日子：各干各的，有的在海边捕鱼，有的在果树林 */
function foraging(): Standings {
  return {
    ...around(spots.fishing, ['ayu', 'shitou'], 2.2, square, 'work'),
    ...around(spots.grove, ['guoguo', 'acao', 'azhi'], 2.4, square, 'work'),
    ...ring(square, ['captain', 'xiaosuan', 'xiaoquan', 'ajiang'], 3.2),
  };
}

/** 远处的另一座岛（种地的岛，或者采集岛遇上的农业岛） */
const neighbor = { x: 44, z: -14 };

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter13Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way13 | null;
  const whatif = step === 'whatif';
  const drought = whatif && params.drought;
  let where: Standings = foraging();
  const notes: Partial<Record<CharacterId, string>> = {};
  const patchFront: Point = { x: firstPatch.x + 2.4, z: firstPatch.z + 0.6 };

  if (!way) {
    where.ahe = { ...patchFront, facing: facingTo(patchFront, firstPatch), pose: step === 'story' ? 'work' : 'idle' };
    notes.ahe = step === 'story' ? '撒下的种子长成了麦子' : '我们都来种地吧';
    if (step === 'conflict') {
      where = { ...where, ...faceToFace({ x: patchFront.x + 1, z: patchFront.z + 2.5 }, 'ayu', 'ahe', 1.8, 0.5) };
      notes.ayu = '种地多累啊';
      notes.acao = '光吃麦子行吗';
    }
  } else if (way === 'forage') {
    notes.ayu = '干完活就晒太阳';
    notes.guoguo = '今天摘到了坚果';
  } else if (way === 'mixed') {
    where = {
      ...inFields(['ahe', 'guoguo', 'acao'], fieldPlots.slice(0, 3)),
      ...around(spots.fishing, ['shitou', 'ajiang'], 2.2, square, 'work'),
      ...ring(square, ['captain', 'xiaosuan', 'xiaoquan', 'azhi'], 3.4),
      ...faceToFace({ x: square.x + 2.2, z: square.z - 3.2 }, 'ayu', 'ahe', 1.6, 1.2),
    };
    notes.ayu = '鱼换麦子';
    notes.ahe = '麦子换鱼';
  } else {
    const farmers = ids.filter((id) => id !== 'shitou');
    where = { ...inFields(farmers, fieldPlots), shitou: { x: town.granary.x + 1.8, z: town.granary.z + 1.2, facing: facingTo(town.granary, square), pose: 'idle' } };
    notes.shitou = '我来看守粮仓';
    notes.ahe = way === 'trial' ? '先试一小块，又一块' : '一年到头在地里';
  }

  if (whatif && way) {
    if (params.betterPlow && result.farmland > 0) notes.ajiang = '更好的犁';
    if (drought) notes.ahe = result.farmland > 0 ? '麦苗全旱死了' : notes.ahe;
    if (drought && result.farmland === 0) notes.ayu = '换个地方找吃的';
    if (params.storage && result.farmland > 0) notes.xiaosuan = '存得多的借粮给别人';
  }

  const farming = way !== null && result.farmland > 0;
  const granary = farming;
  const extra = extraFor(way === null ? 0 : result.farmland, drought, granary, true);
  const moreFolk = way === null ? 0 : result.populationTimes === null ? 16 : Math.round((result.populationTimes - 1) * 12);
  const showNeighbor = (way === 'forage' && step !== 'decide') || (whatif && params.encounter);

  return (
    <>
      <StageIsland stage={3} animate={animate} hide={['field', 'granary', 'workshop', 'pier', 'ship']} extra={extra} sightline={sightline} />
      {moreFolk > 0 ? <Pile asset="villager" count={moreFolk} at={{ x: square.x + 1, z: square.z + 6 }} ground={ground} perRow={8} gap={1.1} variant={4} /> : null}
      {granary && whatif && params.storage ? <Pile asset="barrel" count={8} at={{ x: town.granary.x - 2.4, z: town.granary.z + 1.4 }} ground={ground} perRow={4} gap={0.7} /> : null}
      {showNeighbor ? (
        <>
          <Asset asset="islet" variant={1} position={[neighbor.x, 0, neighbor.z]} />
          <PlaceLabel id="neighbor" text={way === 'forage' ? '隔壁种地的岛' : '一座农业岛'} at={neighbor} ground={seaLevel} height={6} />
          {[0, 1, 2].map((k) => (
            <Asset key={k} asset="boat" variant={0} position={[neighbor.x - 12 - k * 3, 0, neighbor.z + 4 + k * 2.5]} rotation-y={-1.2} />
          ))}
        </>
      ) : null}
      {way === null && step === 'story' ? <PlaceLabel id="first" text="山坡上的第一片麦子" at={firstPatch} ground={ground} height={1.6} /> : null}
      {way === 'trial' || way === 'allFarm' ? <PlaceLabel id="fields" text={way === 'trial' ? '越种越多' : '全岛都是麦田'} at={fieldPlots[3]} ground={ground} height={2} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} />
    </>
  );
}

const patchTarget: [number, number, number] = [firstPatch.x, ground(firstPatch.x, firstPatch.z) + 1, firstPatch.z];
const fieldsTarget: [number, number, number] = [-3, 2, -13];
const squareTarget: [number, number, number] = [square.x, square.y + 0.8, square.z];

export default createScene<Params, Chapter13Result>({
  chapterId: 13,
  stage: 3,
  keys: chapter13Keys,
  defaults,
  params: [
    { key: 'betterPlow', whatIf: chapter13Keys.whatIfs.betterPlow, control: { kind: 'toggle', options: ['旧犁', '更好的犁'] } },
    { key: 'drought', whatIf: chapter13Keys.whatIfs.drought, control: { kind: 'toggle', options: ['风调雨顺', '三年大旱'] } },
    { key: 'storage', whatIf: chapter13Keys.whatIfs.storage, control: { kind: 'toggle', options: ['放不久', '存很多年'] } },
    { key: 'encounter', whatIf: chapter13Keys.whatIfs.encounter, control: { kind: 'toggle', options: ['只有这座岛', '两座岛相遇'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先决定要不要种地',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
        return orbitShot(patchTarget, 0.5, 0.4, 14);
      case 'decide':
      case 'observe':
      case 'whatif':
        if (!state.choice) return orbitShot(patchTarget, 0.5, 0.4, 14);
        if (state.choice === 'forage' || (step === 'whatif' && state.params.encounter)) return orbitShot([14, 2, -2], 0.9, 0.55, 46);
        return orbitShot(fieldsTarget, 0.35, 0.75, 40);
      case 'terms':
      case 'activity':
        return orbitShot(squareTarget, 1.2, 0.35, 12);
      case 'real':
        return orbitShot([0, 3, 0], -2.3, 0.42, 44);
      case 'end':
        return orbitShot([0, 1, 0], Math.PI / 4, 0.5, 72);
    }
  },
});
