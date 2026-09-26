'use client';

import type { CharacterId } from '@world-os/curriculum';
import { chapter14Defaults, FEEDS_PER_FARMER, runChapter14, type Chapter14Result, type Way14 } from '@world-os/sim';
import { orbitShot } from '../../../engine/shots.ts';
import { fieldPlots, fieldTiles, settlement, town, type Structure } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { around, facingTo, ring, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter14Keys } from './keys.ts';

/** 第 14 章 · 城市为什么会出现：一个农民能养活三个人，粮仓和港口旁边聚起了不种地的人 */

type Params = { feeds: number; locusts: boolean; roadCut: boolean; crowded: boolean; calendar: boolean };

const defaults: Params = { feeds: FEEDS_PER_FARMER, locusts: false, roadCut: false, crowded: false, calendar: false };
const ground = terrain.heightAt;
const center = town.center;
const square = spots.camp;

function simulate(choice: string | null, p: Params): Chapter14Result {
  return runChapter14({ ...chapter14Defaults, way: choice as Way14 | null, ...p });
}

const cityWords = ['空了', '慢慢萎缩', '稳住了', '越来越大'];
const harvestWords = { '-1': '下降了', '0': '差不多', '1': '提高了' };

function tiles(r: Chapter14Result, _choice: string | null, p: Params) {
  const list = [
    { label: '一个农民种的粮食能养活', value: `${p.locusts ? 1 : p.feeds} 个人` },
    { label: '城', value: cityWords[r.city] },
    { label: '第二年的收成', value: harvestWords[String(r.harvest) as keyof typeof harvestWords] },
    { label: '农民', value: ['安心种地', '有些不满', '逃跑、藏粮'][r.unrest] },
    { label: '城里的粮价', value: ['便宜', '平常', '很高'][r.foodPrice] },
  ];
  if (r.grainRots) list.push({ label: '乡下的余粮', value: '烂在仓里' });
  if (r.plague > 0) list.push({ label: '瘟疫', value: '传得很快' });
  return list;
}

/** 城里的作坊（第三阶段的岛上已经盖好的那几间），城萎缩时少画几间 */
const workshops = settlement(3).filter((s) => s.asset === 'workshop');

/** 田里的麦子：收成下降时一半是旱死的苗子，蝗灾时全光了 */
const extraCache = new Map<string, Structure[]>();
function extraFor(city: number, harvest: number, locusts: boolean): Structure[] {
  const key = `${city}:${harvest}:${locusts}`;
  let extra = extraCache.get(key);
  if (!extra) {
    const keep = [workshops.length, 3, workshops.length, workshops.length][city];
    extra = [
      ...workshops.slice(0, keep),
      ...fieldPlots.flatMap((plot, k) => fieldTiles(plot, locusts ? 3 : harvest < 0 && k % 2 === 0 ? 3 : 2)),
    ];
    extraCache.set(key, extra);
  }
  return extra;
}

/** 城里的几种职业：由几位岛民（的后代）来演 */
const trades: { id: CharacterId; note: string }[] = [
  { id: 'ajiang', note: '工匠：打铁犁' },
  { id: 'guoguo', note: '商人：运粮换盐' },
  { id: 'shitou', note: '士兵：看守粮仓' },
  { id: 'captain', note: '祭司：主持丰收节' },
  { id: 'xiaosuan', note: '官员：收税记账' },
  { id: 'acao', note: '学者：观察星星' },
];
/** 在乡下种地的人 */
const farmers: CharacterId[] = ['ahe', 'ayu', 'xiaoquan', 'azhi'];

function inFields(who: CharacterId[]): Standings {
  return Object.fromEntries(
    who.map((id, k) => {
      const plot = fieldPlots[k % fieldPlots.length];
      const p = { x: plot.x + 0.5, z: plot.z + 1.8 };
      return [id, { ...p, facing: facingTo(p, center), pose: 'work' as const }];
    }),
  );
}

/** 城和乡之间的路：从村里的广场到城中心 */
const roadMiddle: Point = { x: (square.x + center.x) / 2 + 0.6, z: (square.z + center.z) / 2 + 0.4 };

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter14Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way14 | null;
  const whatif = step === 'whatif';
  const cityFolk = trades.map((t) => t.id);
  let where: Standings = { ...ring(center, cityFolk, 3.4), ...inFields(farmers) };
  const notes: Partial<Record<CharacterId, string>> = {};

  if (step === 'story' || !way) {
    for (const t of trades) notes[t.id] = t.note;
    if (step === 'conflict') {
      notes.ahe = '凭什么让我们养活他们？';
      notes.ajiang = '没有铁犁你收几石粮？';
      where.ahe = { x: center.x - 4.8, z: center.z - 2.5, facing: facingTo({ x: center.x - 4.8, z: center.z - 2.5 }, center), pose: 'idle' };
    }
  } else if (result.city === 0) {
    // 城空了：所有人都回乡种地
    where = inFields([...farmers, ...cityFolk]);
    notes.ajiang = '旧犁坏了只能用木棍';
    notes.xiaosuan = '谁交了多少说不清';
  } else if (way === 'trade') {
    notes.ajiang = '铁犁换粮食';
    notes.guoguo = '盐换粮食';
    notes.acao = '历法卖给村子';
    where.ahe = { x: center.x - 4.2, z: center.z - 1, facing: facingTo({ x: center.x - 4.2, z: center.z - 1 }, center), pose: 'idle' };
    notes.ahe = '工具更好，收得更多';
  } else if (way === 'tax') {
    where = { ...where, ...around(town.granary, ['xiaosuan', 'shitou'], 2, center) };
    notes.xiaosuan = '每家交一部分粮';
    notes.ahe = '收太多就藏粮';
  } else {
    notes.guoguo = '去更远的地方买粮';
    notes.ahe = '余粮卖不出去';
    where.guoguo = { x: town.pier.x - 1.5, z: town.pier.z - 1.5, facing: facingTo(town.pier, { x: 30, z: 30 }), pose: 'walk' };
  }

  if (whatif && way) {
    if (params.roadCut) notes.ahe = '工具换不到了';
    if (params.crowded && result.plague > 0) notes.acao = '病菌也传得更快';
    if (params.calendar) notes.acao = '新历法：播种更准';
    if (params.locusts) notes.ahe = '蝗虫吃光了麦子';
  }

  const extra = extraFor(result.city, result.harvest, whatif && params.locusts);
  const surplusBarrels = result.city === 0 ? 2 : result.harvest > 0 ? 12 : result.harvest < 0 ? 3 : 8;
  const crowd = whatif && params.crowded ? 40 : [0, 4, 12, 22][result.city];

  return (
    <>
      <StageIsland stage={3} animate={animate} hide={['field', 'workshop']} extra={extra} sightline={sightline} />
      <Pile asset="barrel" count={surplusBarrels} at={{ x: town.granary.x - 2.6, z: town.granary.z + 1.6 }} ground={ground} perRow={4} gap={0.7} />
      {result.grainRots ? <Pile asset="debris" count={3} at={{ x: town.granary.x - 2.6, z: town.granary.z + 3.6 }} ground={ground} perRow={3} gap={1} /> : null}
      {result.grainRots ? <PlaceLabel id="rot" text="余粮烂在仓里" at={town.granary} ground={ground} height={4} /> : null}
      {crowd > 0 ? <Pile asset="villager" count={crowd} at={{ x: center.x + 1, z: center.z + 3.5 }} ground={ground} perRow={8} gap={0.9} variant={3} /> : null}
      {way === 'trade' ? <Pile asset="tool" count={6} at={{ x: center.x - 3, z: center.z - 2 }} ground={ground} perRow={3} gap={0.4} /> : null}
      {result.city === 0 && way ? <PlaceLabel id="empty" text="城空了" at={center} ground={ground} height={4} /> : null}
      {whatif && params.roadCut ? (
        <>
          <Pile asset="debris" count={3} at={roadMiddle} ground={ground} perRow={3} gap={0.9} />
          <PlaceLabel id="road" text="城和乡之间的路断了" at={roadMiddle} ground={ground} height={2} />
        </>
      ) : null}
      {whatif && params.crowded && result.plague > 0 ? <PlaceLabel id="plague" text="挤在一起，一场瘟疫" at={{ x: center.x + 1, z: center.z + 4 }} ground={ground} height={2.6} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} />
    </>
  );
}

const cityTarget: [number, number, number] = [center.x, ground(center.x, center.z) + 1.2, center.z];
const bothTarget: [number, number, number] = [11.5, 2, 8.5];

export default createScene<Params, Chapter14Result>({
  chapterId: 14,
  stage: 3,
  keys: chapter14Keys,
  defaults,
  params: [
    { key: 'feeds', label: '一个农民能养活几个人', control: { kind: 'slider', min: 1, max: 3, step: 1, format: (v) => `${v} 个人` } },
    { key: 'locusts', whatIf: chapter14Keys.whatIfs.locusts, control: { kind: 'toggle', options: ['正常年景', '蝗灾'] } },
    { key: 'roadCut', whatIf: chapter14Keys.whatIfs.roadCut, control: { kind: 'toggle', options: ['路通着', '路断了'] } },
    { key: 'crowded', whatIf: chapter14Keys.whatIfs.crowded, control: { kind: 'toggle', options: ['宽敞', '越来越挤'] } },
    { key: 'calendar', whatIf: chapter14Keys.whatIfs.calendar, control: { kind: 'toggle', options: ['旧历法', '新历法'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先说说城和乡是什么关系',
  shot: (step) => {
    switch (step) {
      case 'story':
      case 'conflict':
        return orbitShot(cityTarget, 0.75, 0.85, 21);
      case 'decide':
      case 'observe':
      case 'whatif':
        return orbitShot(bothTarget, 0.75, 0.95, 38);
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
