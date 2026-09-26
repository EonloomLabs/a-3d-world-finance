'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { chapter07Defaults, runChapter07, type Chapter07Result, type Rule07 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { village } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { around, crowd, faceToFace, ring, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter07Keys } from './keys.ts';

/** 第 7 章 · 这个苹果到底是谁的：山坡上岛上的第一棵苹果树 */

type Params = { onBoundary: boolean; transferable: boolean; song: boolean; data: boolean };

const defaults: Params = { onBoundary: false, transferable: false, song: false, data: false };
const ground = terrain.heightAt;
const ids = cast.map((c) => c.id);
const tree = village.appleTree;
const square = spots.camp;
/** 镜头从树的西边（海滩那边）看过去：村里的木屋都在树的东边，从村子那边看会被房子挡住 */
const treeAzimuth = -1.25;
/** 树朝镜头的一侧：大家站在这里，镜头看得见 */
const front: Point = { x: tree.x + Math.sin(treeAzimuth) * 4, z: tree.z + Math.cos(treeAzimuth) * 4 };
/** 树前面、垂直于视线的方向：两个人面对面站在这条线上，镜头从侧面看 */
const beside = treeAzimuth + Math.PI / 2;
const argue: Point = { x: tree.x + Math.sin(treeAzimuth) * 2.2, z: tree.z + Math.cos(treeAzimuth) * 2.2 };

function simulate(choice: string | null, p: Params): Chapter07Result {
  return runChapter07({ ...chapter07Defaults, rule: choice as Rule07 | null, onBoundary: p.onBoundary, transferable: p.transferable });
}

const healthWords = ['奄奄一息', '半死不活', '没人照顾', '长得不错', '枝繁叶茂'];
const disputeWords = ['几乎不吵', '吵过几回', '吵个不停'];
const ownerWords: Record<Chapter07Result['owner'], string> = {
  none: '还没定',
  tie: '打成平手',
  ahe: '阿禾',
  carers: '照顾它的人',
  everyone: '全岛共有',
  buyer: '买下它的人',
};

function tiles(r: Chapter07Result) {
  return [
    { label: '三年后这棵树', value: healthWords[r.health] },
    { label: '岛上新种的树', value: `${r.newTrees} 棵` },
    { label: '为这棵树吵架', value: disputeWords[r.disputes] },
    { label: '树归谁', value: ownerWords[r.owner] },
  ];
}

/** 「谁先看到归谁」时被插上木棍的树：果树林和山坡上的几棵 */
const stakedTrees: Point[] = [
  { x: spots.grove.x - 2, z: spots.grove.z + 1 },
  { x: spots.grove.x + 2.5, z: spots.grove.z - 1.5 },
  { x: spots.grove.x - 0.5, z: spots.grove.z - 3 },
  { x: tree.x + 3.5, z: tree.z - 3.5 },
  { x: tree.x - 2.5, z: tree.z - 4 },
  { x: tree.x + 1, z: tree.z + 4.5 },
];
/** 「谁种的归谁」时新种的果园：苹果树东边的山坡 */
const orchard: Point = { x: tree.x + 4.5, z: tree.z + 1.5 };

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter07Result>) {
  const rule = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Rule07 | null;
  let where: Standings = ring(square, ids, 3.2);
  const notes: Partial<Record<CharacterId, string>> = {};

  if (step === 'story' || step === 'conflict') {
    where = {
      ...ring(square, ids.filter((id) => !['guoguo', 'shitou', 'ahe'].includes(id)), 3.2),
      ...faceToFace(argue, 'guoguo', 'shitou', 1.8, beside),
      ...around(tree, ['ahe'], 3.4, { x: front.x + Math.sin(beside) * 3, z: front.z + Math.cos(beside) * 3 }),
    };
    notes.guoguo = '这是我的！';
    notes.shitou = '这是我的！';
    notes.ahe = '说不定是我种的';
  } else if (rule) {
    const others = ids.filter((id) => !['guoguo', 'shitou', 'ahe', 'captain', 'ayu', 'xiaoquan'].includes(id));
    where = ring(square, [...others, 'captain', 'ayu', 'xiaoquan'], 3.2);
    if (rule === 'firstSight') {
      Object.assign(where, faceToFace(argue, 'guoguo', 'shitou', 1.8, beside), around(tree, ['ahe'], 3.4, front));
      notes.guoguo = '我先看到的';
      notes.shitou = '明明是我先看到的';
    } else if (rule === 'planter') {
      Object.assign(where, around(orchard, ['ahe', 'guoguo'], 2.2, square, 'work'), around(tree, ['shitou'], 3.2, front));
      notes.ahe = '树归我，我又种了一片';
      notes.guoguo = '我也去种';
    } else if (rule === 'carer') {
      Object.assign(where, around(tree, ['guoguo', 'shitou', 'ahe'], 2.4, front, 'work'));
      notes.guoguo = '我浇了十次水';
      notes.shitou = '我赶走了虫子';
      notes.ahe = '我施了肥';
    } else if (rule === 'openAccess') {
      Object.assign(where, around(tree, ['guoguo', 'shitou', 'ahe', 'ayu'], 2.1, front, 'work'));
      notes.shitou = '趁青的先摘';
      notes.ayu = '拽下高处的树枝';
    } else {
      Object.assign(where, crowd(argue, ['guoguo', 'shitou', 'ahe', 'ayu'], tree, 2, 1.1), around(tree, ['captain'], 2.4, { x: tree.x + Math.sin(beside) * 3, z: tree.z + Math.cos(beside) * 3 }, 'work'));
      notes.guoguo = '每人每季最多 5 个';
      notes.captain = '轮到我浇水';
    }
    if (step === 'whatif' && params.transferable && result.owner === 'buyer') {
      where.ayu = around(tree, ['ayu'], 2, front, 'work').ayu;
      notes.ayu = '买下了苹果树';
    }
    if (step === 'whatif' && params.song) {
      where.ahe = { ...square, x: square.x + 0.8, facing: 0, pose: 'idle' };
      notes.ahe = '写了一首歌，大家都在唱';
    }
    if (step === 'whatif' && params.data) notes.xiaosuan = '每个人每天都在产生数据';
  }

  const threeYearsLater = rule !== null;
  return (
    <>
      <StageIsland stage={2} animate={animate} hide={['apple-tree', 'channel']} sightline={sightline} />
      <Asset asset="apple-tree" variant={threeYearsLater ? result.health : 4} position={[tree.x, ground(tree.x, tree.z), tree.z]} />
      {threeYearsLater && result.health <= 1 ? <Pile asset="debris" count={3} at={tree} ground={ground} perRow={3} gap={1.2} /> : null}
      {result.staked > 0
        ? stakedTrees.slice(0, result.staked).map((p, i) => (
            <group key={i}>
              <Asset asset="fruit-tree" variant={i % 3} position={[p.x, ground(p.x, p.z), p.z]} />
              <Asset asset="stake" position={[p.x + 0.9, ground(p.x + 0.9, p.z), p.z]} />
            </group>
          ))
        : null}
      {result.newTrees > 0 ? <Pile asset="sapling" count={result.newTrees} at={orchard} ground={ground} perRow={4} gap={1.2} /> : null}
      {step === 'whatif' && params.onBoundary
        ? [-3, -2, -1, 1, 2, 3].map((k) => <Asset key={k} asset="stake" position={[tree.x + k * 0.9, ground(tree.x + k * 0.9, tree.z), tree.z]} />)
        : null}
      {step === 'whatif' && params.onBoundary ? <PlaceLabel id="boundary" text="两家的地界" at={{ x: tree.x - 3, z: tree.z }} ground={ground} height={1.6} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} />
    </>
  );
}

const treeTarget: [number, number, number] = [argue.x, ground(tree.x, tree.z) + 1.6, argue.z];

export default createScene<Params, Chapter07Result>({
  chapterId: 7,
  stage: 2,
  keys: chapter07Keys,
  defaults,
  params: [
    { key: 'onBoundary', whatIf: chapter07Keys.whatIfs.onBoundary, control: { kind: 'toggle', options: ['在空地上', '在地界上'] } },
    { key: 'transferable', whatIf: chapter07Keys.whatIfs.transferable, control: { kind: 'toggle', options: ['不能卖', '可以卖'] } },
    { key: 'song', whatIf: chapter07Keys.whatIfs.song, control: { kind: 'toggle', options: ['没有', '有了'] } },
    { key: 'data', whatIf: chapter07Keys.whatIfs.data, control: { kind: 'toggle', options: ['今天', '以后'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先定一个规矩',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
        return orbitShot(treeTarget, treeAzimuth, 0.3, 13);
      case 'decide':
      case 'observe':
      case 'whatif':
        return state.choice === 'firstSight' || state.choice === 'planter'
          ? orbitShot([tree.x + 6, 2.5, tree.z - 2], 0.7, 0.7, 30)
          : orbitShot(treeTarget, treeAzimuth, 0.38, 14);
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
