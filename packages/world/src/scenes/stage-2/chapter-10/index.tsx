'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { chapter10Defaults, NEWCOMERS, runChapter10, type Chapter10Result, type Way10 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { village } from '../../../island/settlements.ts';
import { Scatter } from '../../../island/Scatter.tsx';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain, type Placed } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { around, facingTo, ring, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter10Keys } from './keys.ts';

/** 第 10 章 · 为什么人会相信同一个故事：启明岛的旗，和岛另一头上岸的 20 个人 */

type Params = { rivalNarratives: boolean; disbelief: boolean; oneStoryteller: boolean; superiority: boolean };

const defaults: Params = { rivalNarratives: false, disbelief: false, oneStoryteller: false, superiority: false };
const ground = terrain.heightAt;
const ids = cast.map((c) => c.id);
const hill = village.hilltop;
/** 上岛节在集市那片空地上过：广场四周都是木屋，围不下两圈人 */
const plaza: Point = { x: spots.market.x + 1.5, z: spots.market.z + 1.5 };

/** 岛的另一头：新来的人上岸的海滩（村子在东南，他们在西北） */
const landingAngle = -2.5;
const beach: Point = {
  x: Math.cos(landingAngle) * terrain.coastRadius(landingAngle) * 0.8,
  z: Math.sin(landingAngle) * terrain.coastRadius(landingAngle) * 0.8,
};
/** 从岛心指向新来的人那一头 */
const away = { x: Math.cos(landingAngle), z: Math.sin(landingAngle) };
/** 「各过各的」时岛中间那条线：穿过山顶和海滩之间，垂直于两边的连线 */
const lineCenter: Point = { x: (hill.x + beach.x) / 2 - away.x * 1.5, z: (hill.z + beach.z) / 2 - away.z * 1.5 };
const lineStakes: Point[] = Array.from({ length: 15 }, (_, k) => {
  const t = (k - 7) * 1.5;
  return { x: lineCenter.x - away.z * t, z: lineCenter.z + away.x * t };
});

function simulate(choice: string | null, p: Params): Chapter10Result {
  return runChapter10({ ...chapter10Defaults, way: choice as Way10 | null, ...p });
}

const identityWords = ['只有原来的人', '两边各说各的', '所有人'];
const potteryWords = ['没有了', '隔着界线换', '大家都有'];
const conflictWords = ['很低', '有一些', '很高'];

function tiles(r: Chapter10Result) {
  const list = [
    { label: '一代人以后，自称启明岛人的', value: identityWords[r.sharedIdentity] },
    { label: '陶罐和果酒', value: potteryWords[r.pottery] },
    { label: '冲突的风险', value: conflictWords[r.conflict] },
    { label: '修水渠这样的大事', value: r.cooperation ? '合作得起来' : '合作不起来' },
  ];
  if (r.narrativePower) list.push({ label: '讲故事的人', value: '握着权力' });
  return list;
}

/** 围成一圈的村民（新来的 20 个人），面朝圆心 */
function villagerRing(center: Point, count: number, radius: number, start = 0): Placed[] {
  return Array.from({ length: count }, (_, k) => {
    const a = start + (k / count) * Math.PI * 2;
    const x = center.x + Math.sin(a) * radius;
    const z = center.z + Math.cos(a) * radius;
    return { asset: 'villager', variant: k % 8, x, y: ground(x, z), z, rotation: a + Math.PI, scale: 1 };
  });
}

/** 挤在一处的一群村民，面朝 toward */
function villagerGroup(front: Point, count: number, toward: Point, perRow = 5, gap = 1): Placed[] {
  const facing = facingTo(front, toward);
  const right = { x: Math.cos(facing), z: -Math.sin(facing) };
  const back = { x: -Math.sin(facing), z: -Math.cos(facing) };
  return Array.from({ length: count }, (_, k) => {
    const col = (k % perRow) - (perRow - 1) / 2;
    const rank = Math.floor(k / perRow);
    const x = front.x + right.x * col * gap + back.x * rank * gap + (rank % 2) * 0.3;
    const z = front.z + right.z * col * gap + back.z * rank * gap;
    return { asset: 'villager', variant: k % 8, x, y: ground(x, z), z, rotation: facing, scale: 1 };
  });
}

/** 他们的营地：海滩往里一点 */
const theirCamp: Point = { x: beach.x - away.x * 2.5, z: beach.z - away.z * 2.5 };
/** 界线两侧交换东西的地方 */
const tradePoint: Point = lineStakes[7];

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter10Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way10 | null;
  const whatif = step === 'whatif';
  const festival = way === 'invite' || way === 'newStory';
  const arrived = step !== 'story' && step !== 'real' && step !== 'end' && step !== 'terms';

  let where: Standings = ring(hill, ids, 2.8);
  const notes: Partial<Record<CharacterId, string>> = {};
  let newcomers: Placed[] = [];
  let theirFlag: Point | null = null;

  if (step === 'story') {
    where = ring(hill, ids, 2.8);
    notes.captain = '就叫启明岛';
    notes.azhi = '缝了一面旗';
  } else if (!way) {
    where = ring(hill, ids, 2.8);
    notes.captain = '他们不是我们的人？';
    newcomers = villagerGroup(theirCamp, NEWCOMERS, hill);
    theirFlag = { x: theirCamp.x - away.x * 3, z: theirCamp.z - away.z * 3 };
  } else if (way === 'expel') {
    const front: Point = { x: beach.x - away.x * 5, z: beach.z - away.z * 5 };
    where = { ...ring(hill, ids.filter((id) => id !== 'shitou' && id !== 'ajiang'), 2.8), ...around(front, ['shitou', 'ajiang'], 1.2, beach) };
    notes.shitou = '回海滩去';
    newcomers = villagerGroup({ x: beach.x + away.x * 0.5, z: beach.z + away.z * 0.5 }, NEWCOMERS, front, 7, 0.95);
    theirFlag = { x: beach.x + away.x * 1.5, z: beach.z + away.z * 1.5 };
  } else if (way === 'divide') {
    const ours: Point = { x: tradePoint.x - away.x * 0.9, z: tradePoint.z - away.z * 0.9 };
    where = ring(hill, ids.filter((id) => id !== 'guoguo' && id !== 'shitou'), 2.8);
    where.guoguo = { ...ours, facing: facingTo(ours, tradePoint), pose: 'idle' };
    where.shitou = { x: ours.x - away.z * 1.2, z: ours.z + away.x * 1.2, facing: facingTo(ours, tradePoint), pose: 'idle' };
    notes.guoguo = '隔着线换';
    notes.shitou = '看着他们';
    const theirs: Point = { x: tradePoint.x + away.x * 0.9, z: tradePoint.z + away.z * 0.9 };
    newcomers = [
      { asset: 'villager', variant: 3, x: theirs.x, y: ground(theirs.x, theirs.z), z: theirs.z, rotation: facingTo(theirs, tradePoint), scale: 1 },
      ...villagerGroup(theirCamp, NEWCOMERS - 1, tradePoint),
    ];
    theirFlag = { x: theirCamp.x - away.x * 3, z: theirCamp.z - away.z * 3 };
  } else {
    // 上岛节：大家围着广场的篝火，老船长讲故事，两群人坐在一起
    where = ring(plaza, ids, 3.2);
    notes.captain = way === 'newStory' ? '两艘船的故事' : '讲那场风暴';
    newcomers = villagerRing(plaza, NEWCOMERS, 5.2, 0.15);
  }

  if (whatif && way) {
    if (params.rivalNarratives) {
      notes.captain = '我们的讲法';
      if (!festival) notes.shitou = '他们的讲法不对';
    }
    if (params.oneStoryteller) {
      notes.captain = '只有我能讲';
      if (festival) where.captain = { x: plaza.x + 1.2, z: plaza.z, facing: facingTo({ x: plaza.x + 1.2, z: plaza.z }, { x: 30, z: 20 }), pose: 'idle' };
    }
    if (params.superiority) {
      notes.shitou = '我们更高贵';
      if (festival) newcomers = villagerGroup({ x: plaza.x - 5, z: plaza.z - 6 }, NEWCOMERS, plaza);
    }
    if (params.disbelief) {
      notes.captain = '没人再听了';
      // 故事松了：大家不再围在一起，各干各的
      where = Object.fromEntries(ids.map((id, k) => {
        const a = k * 2.3;
        const p = { x: plaza.x + Math.sin(a) * (4 + (k % 3) * 2.5), z: plaza.z + Math.cos(a) * (4 + (k % 3) * 2.5) };
        return [id, { ...p, facing: a, pose: 'idle' as const }];
      })) as Standings;
      if (festival) newcomers = villagerGroup({ x: plaza.x - 7, z: plaza.z - 4 }, NEWCOMERS, { x: plaza.x - 20, z: plaza.z - 10 }, 5, 1.6);
    }
  }

  const flagVariant = way === 'newStory' ? 2 : 0;
  const showHillFlag = !(whatif && params.disbelief);
  const potsHere = result.pottery === 2 && way !== null;

  return (
    <>
      <StageIsland stage={2} animate={animate} hide={['flag']} sightline={sightline} />
      {showHillFlag ? <Asset asset="flag" variant={flagVariant} position={[hill.x, ground(hill.x, hill.z), hill.z]} rotation-y={0.6} /> : null}
      {festival ? <Asset asset="campfire" position={[plaza.x, ground(plaza.x, plaza.z), plaza.z]} /> : null}
      {festival ? <Asset asset="flag" variant={flagVariant} position={[plaza.x - 1.8, ground(plaza.x - 1.8, plaza.z - 1.8), plaza.z - 1.8]} rotation-y={0.6} scale={0.7} /> : null}
      {arrived && theirFlag ? <Asset asset="flag" variant={1} position={[theirFlag.x, ground(theirFlag.x, theirFlag.z), theirFlag.z]} rotation-y={0.6} /> : null}
      {arrived && newcomers.length > 0 ? <Scatter placed={newcomers} /> : null}
      {arrived && !festival && way !== 'expel' ? <Pile asset="pot" count={6} at={{ x: theirCamp.x + away.z * 2.5, z: theirCamp.z - away.x * 2.5 }} ground={ground} perRow={3} gap={0.5} /> : null}
      {potsHere ? <Pile asset="pot" count={6} at={{ x: plaza.x + 2, z: plaza.z - 1.5 }} ground={ground} perRow={3} gap={0.5} variant={1} /> : null}
      {way === 'divide'
        ? lineStakes.map((p, i) => <Asset key={i} asset="stake" position={[p.x, ground(p.x, p.z), p.z]} rotation-y={landingAngle} />)
        : null}
      {way === 'divide' ? <PlaceLabel id="line" text="岛中间的线" at={lineStakes[3]} ground={ground} height={1.8} /> : null}
      {arrived && !festival ? <PlaceLabel id="newcomers" text={`新来的 ${NEWCOMERS} 个人`} at={theirCamp} ground={ground} height={2.6} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} />
    </>
  );
}

const hillTarget: [number, number, number] = [hill.x, ground(hill.x, hill.z) + 1.8, hill.z];
const across: Point = { x: (hill.x + beach.x) / 2, z: (hill.z + beach.z) / 2 };
const acrossTarget: [number, number, number] = [across.x, ground(across.x, across.z) + 1, across.z];
const plazaTarget: [number, number, number] = [plaza.x, ground(plaza.x, plaza.z) + 1, plaza.z];
const squareTarget: [number, number, number] = [spots.camp.x, spots.camp.y + 1, spots.camp.z];

export default createScene<Params, Chapter10Result>({
  chapterId: 10,
  stage: 2,
  keys: chapter10Keys,
  defaults,
  params: [
    { key: 'rivalNarratives', whatIf: chapter10Keys.whatIfs.rivalNarratives, control: { kind: 'toggle', options: ['一种讲法', '两种讲法'] } },
    { key: 'disbelief', whatIf: chapter10Keys.whatIfs.disbelief, control: { kind: 'toggle', options: ['相信', '不信了'] } },
    { key: 'oneStoryteller', whatIf: chapter10Keys.whatIfs.oneStoryteller, control: { kind: 'toggle', options: ['谁都能讲', '只有一个人'] } },
    { key: 'superiority', whatIf: chapter10Keys.whatIfs.superiority, control: { kind: 'toggle', options: ['一起的', '比别人高贵'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先决定怎么对待他们',
  shot: (step, _part, state) => {
    const festival = state.choice === 'invite' || state.choice === 'newStory';
    switch (step) {
      case 'story':
        return orbitShot(hillTarget, 0.75, 0.3, 13);
      case 'conflict':
        return orbitShot(acrossTarget, 0.35, 0.55, 30);
      case 'decide':
      case 'observe':
      case 'whatif':
        if (!state.choice) return orbitShot(acrossTarget, 0.35, 0.55, 30);
        return festival ? orbitShot(plazaTarget, 0.8, 0.55, 20) : orbitShot(acrossTarget, 0.35, 0.55, 30);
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
