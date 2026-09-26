'use client';

import type { CharacterId } from '@world-os/curriculum';
import { chapter15Defaults, GUARDS_AT_FIRST, GUARDS_THEN, runChapter15, type Chapter15Result, type Way15 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { along, type Structure } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, row, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile, seaLevel } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter15Keys } from './keys.ts';

/** 第 15 章 · 帝国为什么会出现：海峡对面的赤石岛，两边都说只是为了安全 */

type Params = { wideSea: boolean; strongWalls: boolean; tradeHalf: boolean; longDrought: boolean };

const defaults: Params = { wideSea: false, strongWalls: false, tradeHalf: false, longDrought: false };
const ground = terrain.heightAt;
const square = spots.camp;

function simulate(choice: string | null, p: Params): Chapter15Result {
  return runChapter15({ ...chapter15Defaults, way: choice as Way15 | null, ...p });
}

function tiles(r: Chapter15Result) {
  const list = [
    { label: '启明岛的卫队', value: r.guards === null ? '还要更多的兵' : `${r.guards} 人` },
    { label: '打起来的危险', value: ['很小', '暂时太平', '一件小事就能点燃'][r.warRisk] },
    { label: '老百姓的日子', value: ['越来越穷', '过得去', '都得到了好处'][r.prosperity] },
  ];
  if (r.ownsMine) list.push({ label: '赤石岛的铁矿', value: '归了启明岛' });
  if (r.mustExpand) list.push({ label: '为了守住新土地', value: '要继续扩张' });
  if (r.entangled) list.push({ label: '北边的岛打起来时', value: '你也要出兵' });
  if (r.tradeAtStake > 0) list.push({ label: '打仗会失去', value: `${Math.round(r.tradeAtStake * 100)}% 的收入` });
  return list;
}

/** 赤石岛：隔着一道窄窄的海峡，在启明岛东边 */
const redStone: Point = { x: 40, z: 3 };
const farRedStone: Point = { x: 72, z: 3 };
/** 北边的第三座岛（结盟时出现） */
const northIsle: Point = { x: 6, z: -46 };
/** 赤石岛再往东的另一座岛（先下手为强以后） */
const beyond: Point = { x: 68, z: -10 };

/** 启明岛东北海边的石墙 */
const wallLine: Point[] = [
  { x: 11.7, z: -16.3 },
  { x: 14.6, z: -15 },
  { x: 15.3, z: -11.6 },
  { x: 15.8, z: -8.6 },
  { x: 17.6, z: -6.4 },
  { x: 20.3, z: -4.1 },
  { x: 22, z: -1.1 },
];
const walls: Structure[] = wallLine.slice(1).flatMap((b, i) => along('wall', wallLine[i], b, 3));
/** 防守更容易的新城墙：再往里加一道 */
const innerLine: Point[] = wallLine.map((p) => ({ x: p.x * 0.9, z: p.z * 0.9 }));
const innerWalls: Structure[] = innerLine.slice(1).flatMap((b, i) => along('wall', innerLine[i], b, 3));
/** 三种墙的组合各算一次，重画时不让整座岛的树重新让位 */
const noWalls: Structure[] = [];
const doubleWalls: Structure[] = [...walls, ...innerWalls];

/** 卫队操练的空地，在墙后面 */
const yard: Point = { x: 13.5, z: -6 };

/** 卫队：每个村民代表 50 个人；V1 只说「还要更多的兵」时画满一片 */
function guardsPlaced(guards: number | null) {
  return guards === null ? 24 : Math.round(guards / 50);
}

/** 故事一段一段讲：第四段修了墙、练了两百人，第七段扩到五百人，第六段起赤石岛造战船 */
function storyState(part: number) {
  return { walls: part >= 3, guards: part >= 6 ? GUARDS_THEN : part >= 3 ? GUARDS_AT_FIRST : 0, redShips: part >= 5 ? 2 : 0 };
}

/** 海上的船：一排排开 */
function Fleet({ asset, variant, count, at, rotation }: { asset: 'ship' | 'boat'; variant: number; count: number; at: Point; rotation: number }) {
  return (
    <>
      {Array.from({ length: count }, (_, k) => (
        <Asset key={k} asset={asset} variant={variant} position={[at.x + (k % 3) * 3.2, 0, at.z + Math.floor(k / 3) * 5 + (k % 2) * 1.5]} rotation-y={rotation} />
      ))}
    </>
  );
}

function World({ step, part, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter15Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way15 | null;
  const whatif = step === 'whatif';
  const story = step === 'story' ? storyState(part) : { walls: true, guards: GUARDS_THEN, redShips: 2 };
  const guards = way ? result.guards : story.guards;
  const red = whatif && params.wideSea ? farRedStone : redStone;
  const lookout: Point = { x: 21.5, z: 1.5 };
  const council: CharacterId[] = ['captain', 'xiaosuan', 'shitou', 'guoguo'];
  const where: Standings = row(lookout, council, 1.1, facingTo(lookout, redStone));
  const notes: Partial<Record<CharacterId, string>> = {};

  if (!way) {
    notes.captain = step === 'conflict' ? '谁都不想打仗' : '他们是要打我们？';
    notes.shitou = `卫队 ${story.guards || GUARDS_AT_FIRST} 人`;
  } else if (way === 'armsRace') {
    notes.shitou = `扩到 ${guards} 人`;
    notes.guoguo = '粮食都花在武器上';
  } else if (way === 'strikeFirst') {
    notes.shitou = '管一座岛比打下它难';
  } else if (way === 'tradeDeal') {
    notes.guoguo = '粮食换铁器';
    notes.captain = '他们还在造战船吗？';
  } else {
    notes.captain = '和北边的岛结盟';
    notes.xiaosuan = '他们打仗我们也得去';
  }
  if (whatif && way) {
    if (params.longDrought) notes.captain = way === 'tradeDeal' ? '伸出援手' : '他们会铤而走险吗？';
    if (params.tradeHalf) notes.guoguo = '打仗就少一半收入';
    if (params.strongWalls) notes.shitou = '守比攻容易';
  }

  const extra = !story.walls ? noWalls : whatif && params.strongWalls ? doubleWalls : walls;
  const redShips = way ? [1, 2, 4][result.warRisk] : story.redShips;
  const ourShips = guards === null || guards >= 1000 ? 3 : guards >= GUARDS_THEN ? 1 : 0;
  const traders = way === 'tradeDeal' ? (whatif && params.tradeHalf ? 4 : 2) : whatif && params.tradeHalf ? 3 : 0;
  const conquered = way === 'strikeFirst';

  return (
    <>
      <StageIsland stage={3} animate={animate} extra={extra} sightline={sightline} />
      <Asset asset="islet" variant={0} position={[red.x, 0, red.z]} rotation-y={Math.PI} />
      <PlaceLabel id="red" text={whatif && params.wideSea ? '赤石岛（隔着宽阔的大海）' : conquered ? '赤石岛：铁矿归了启明岛' : '赤石岛'} at={red} ground={seaLevel} height={7} />
      {conquered ? <Asset asset="flag" position={[red.x - 3, 1.2, red.z + 2]} /> : null}
      {guards !== 0 ? <Pile asset="villager" variant={7} count={guardsPlaced(guards)} at={yard} ground={ground} perRow={5} gap={0.9} /> : null}
      {guards !== 0 ? <PlaceLabel id="guards" text={guards === null ? '卫队：还要更多' : `卫队 ${guards} 人`} at={yard} ground={ground} height={2.6} /> : null}
      <Fleet asset="ship" variant={2} count={redShips} at={{ x: red.x - 10, z: red.z - 6 }} rotation={-Math.PI / 2} />
      {!conquered ? <Fleet asset="ship" variant={1} count={ourShips} at={{ x: 27, z: -10 }} rotation={Math.PI / 2} /> : <Fleet asset="ship" variant={1} count={3} at={{ x: red.x - 6, z: red.z + 8 }} rotation={Math.PI / 2} />}
      <Fleet asset="ship" variant={0} count={traders} at={{ x: 29, z: 9 }} rotation={Math.PI / 2} />
      {traders > 0 ? <PlaceLabel id="trade" text={whatif && params.tradeHalf ? '贸易占了一半的收入' : '粮食换铁'} at={{ x: 31, z: 11 }} ground={seaLevel} height={5} /> : null}
      {way === 'alliance' ? (
        <>
          <Asset asset="islet" variant={1} position={[northIsle.x, 0, northIsle.z]} />
          <PlaceLabel id="north" text="北边的岛：盟友" at={northIsle} ground={seaLevel} height={7} />
        </>
      ) : null}
      {conquered ? (
        <>
          <Asset asset="islet" variant={1} position={[beyond.x, 0, beyond.z]} />
          <PlaceLabel id="beyond" text="再往东，还有别的岛" at={beyond} ground={seaLevel} height={7} />
        </>
      ) : null}
      {whatif && params.longDrought ? <PlaceLabel id="drought" text="赤石岛：连续三年大旱" at={{ x: red.x, z: red.z + 6 }} ground={seaLevel} height={3} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} />
    </>
  );
}

const straitTarget: [number, number, number] = [30, 1.5, 0];

export default createScene<Params, Chapter15Result>({
  chapterId: 15,
  stage: 3,
  keys: chapter15Keys,
  defaults,
  params: [
    { key: 'wideSea', whatIf: chapter15Keys.whatIfs.wideSea, control: { kind: 'toggle', options: ['窄窄的海峡', '宽阔的大海'] } },
    { key: 'strongWalls', whatIf: chapter15Keys.whatIfs.strongWalls, control: { kind: 'toggle', options: ['旧城墙', '易守难攻'] } },
    { key: 'tradeHalf', whatIf: chapter15Keys.whatIfs.tradeHalf, control: { kind: 'toggle', options: ['偶尔做生意', '一半的收入'] } },
    { key: 'longDrought', whatIf: chapter15Keys.whatIfs.longDrought, control: { kind: 'toggle', options: ['一年大旱', '三年大旱'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先拿个主意',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
        return orbitShot(straitTarget, 0.3, 0.55, 46);
      case 'observe':
      case 'whatif':
        if (state.choice === 'alliance') return orbitShot([22, 1.5, -18], 0.45, 0.75, 62);
        if (state.choice === 'strikeFirst' || (step === 'whatif' && state.params.wideSea)) return orbitShot([46, 1.5, -2], 0.3, 0.7, 64);
        return orbitShot(straitTarget, 0.3, 0.55, 46);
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
