'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { chapter08Defaults, COMPENSATION, FIRST_THEFT, runChapter08, type Chapter08Result, type Way08 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { village } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { around, facingTo, faceToFace, ring, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter08Keys } from './keys.ts';

/** 第 8 章 · 为什么需要规则：海边晒鱼干的架子上少了 10 条 */

type Params = { harsh: boolean; guardSteals: boolean; crowded: boolean; highTrust: boolean };

const defaults: Params = { harsh: false, guardSteals: false, crowded: false, highTrust: false };
const ground = terrain.heightAt;
const ids = cast.map((c) => c.id);
const rack = village.rack;
const square = spots.camp;
const meeting = village.meeting;
/** 石头家：离鱼架最近的那间木屋（「阿渔自己去报复」时阿渔半夜去的地方） */
const shitouHome: Point = { x: 8.5, z: 6.5 };
/** 鱼架前、朝镜头的一侧 */
const rackFront: Point = { x: rack.x + 1.2, z: rack.z + 2.4 };
/** 鱼架侧面：阿渔站在这里不挡住架子 */
const rackSide: Point = { x: rack.x + 1.3, z: rack.z - 1.3 };

function simulate(choice: string | null, p: Params): Chapter08Result {
  return runChapter08({ ...chapter08Defaults, way: choice as Way08 | null, ...p });
}

const wrongfulWords = ['很低', '有一些', '很高'];

function tiles(r: Chapter08Result) {
  return [
    { label: '下个月又被偷', value: `${r.stolenNextMonth} 条鱼干` },
    { label: '阿渔还敢挂鱼干吗', value: r.hangsFish ? '敢' : '不敢' },
    { label: '每晚守夜', value: r.guardsPerNight > 0 ? `${r.guardsPerNight} 个人` : '没人守' },
    { label: '偷鱼的人赔', value: r.compensation > 0 ? `${r.compensation} 条鱼` : '没赔' },
    { label: '冤枉好人的风险', value: wrongfulWords[r.wrongful] },
  ];
}

/** 鱼架上挂着几条（模型最多画 6 条）：挂满、剩几条、空了 */
function rackFish(step: string, r: Chapter08Result, way: Way08 | null): number {
  if (step === 'story') return 2;
  if (!way) return 0;
  if (r.stolenNextMonth === 0) return 6;
  return way === 'watch' ? 3 : 0;
}

/** 那 1 万个互不认识的人：撒满集市和村里的路 */
const strangers: Point = { x: spots.market.x - 3, z: spots.market.z - 1 };

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter08Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way08 | null;
  const whatif = step === 'whatif';
  let where: Standings = ring(square, ids.filter((id) => id !== 'ayu'), 3.2);
  const notes: Partial<Record<CharacterId, string>> = {};
  /** 偷鱼的人：十位岛民以外的一个村民，查明以后才出现 */
  let thief: (Point & { facing: number }) | null = null;
  let thiefNote: string | null = null;
  let fishPile: { count: number; at: Point } | null = null;

  if (step === 'story' || step === 'conflict' || !way) {
    where.ayu = { ...rackSide, facing: facingTo(rackSide, rack), pose: 'idle' };
    notes.ayu = step === 'story' ? `少了 ${FIRST_THEFT} 条` : '不挂了';
  } else if (way === 'ignore') {
    where.ayu = around(rack, ['ayu'], 1.6, rackFront).ayu!;
    notes.ayu = `又少了 ${result.stolenNextMonth} 条`;
  } else if (way === 'revenge') {
    const door: Point = { x: shitouHome.x + 2.6, z: shitouHome.z + 1.2 };
    Object.assign(where, faceToFace(door, 'ayu', 'shitou', 1.6, Math.PI / 2));
    notes.ayu = `拿走 ${FIRST_THEFT} 条鱼`;
    notes.shitou = '我是冤枉的';
  } else if (way === 'trial') {
    where = ring(meeting, ids.filter((id) => id !== 'captain' && id !== 'ayu'), 3.6);
    where.captain = { ...meeting, x: meeting.x - 0.9, facing: 0.6, pose: 'idle' };
    where.ayu = { x: meeting.x + 1.4, z: meeting.z - 0.4, facing: -Math.PI / 2, pose: 'idle' };
    thief = { x: meeting.x - 0.2, z: meeting.z + 1.3, facing: Math.PI };
    thiefNote = '饿极了的年轻人';
    notes.captain = '主持审议';
    notes.ayu = `拿回 ${COMPENSATION} 条`;
    fishPile = { count: result.compensation, at: { x: meeting.x + 1.6, z: meeting.z + 1.4 } };
  } else if (way === 'watch') {
    Object.assign(where, around(rack, ['shitou', 'ajiang'], 1.8, rackFront));
    where.ayu = { x: square.x + 3.6, z: square.z + 0.5, facing: facingTo(square, rack), pose: 'idle' };
    notes.shitou = '今晚我守';
    notes.ajiang = whatif && params.guardSteals ? '自己拿了几条' : '我也守';
  } else {
    thief = { x: square.x, z: square.z + 0.2, facing: Math.PI / 4 };
    thiefNote = whatif && params.crowded ? '换个村子没人认得' : '当众道歉';
    where = ring(square, ids, 3.2);
    notes.ayu = '好吧';
  }

  if (whatif && params.harsh && way !== null) {
    // 太重的惩罚：偷鱼的人被押到海边，赶出小岛
    thief = { x: spots.fishing.x - 1.5, z: spots.fishing.z + 1.5, facing: Math.PI / 2 };
    thiefNote = '被赶出小岛';
  }
  if (whatif && params.highTrust && way !== null) notes.ayu = '晚上不锁门';

  const crowded = whatif && params.crowded;
  return (
    <>
      <StageIsland stage={2} animate={animate} hide={['fish-rack', 'channel']} sightline={sightline} />
      <Asset asset="fish-rack" variant={rackFish(step, result, way)} position={[rack.x, ground(rack.x, rack.z), rack.z]} rotation-y={facingTo(rack, square)} />
      {whatif && params.harsh ? <Asset asset="boat" variant={0} position={[spots.fishing.x + 3.5, 0, spots.fishing.z + 1]} rotation-y={0.3} /> : null}
      {thief ? (
        <>
          <Asset asset="villager" variant={5} position={[thief.x, ground(thief.x, thief.z), thief.z]} rotation-y={thief.facing} />
          {thiefNote ? <PlaceLabel id="thief" text={thiefNote} at={thief} ground={ground} height={2.1} /> : null}
        </>
      ) : null}
      {fishPile && fishPile.count > 0 ? <Pile asset="fish" count={fishPile.count} at={fishPile.at} ground={ground} perRow={5} gap={0.3} /> : null}
      {crowded ? <Pile asset="villager" count={60} at={strangers} ground={ground} perRow={10} gap={1.3} variant={2} /> : null}
      {way === 'revenge' ? <Asset asset="net" position={[shitouHome.x + 4.8, ground(shitouHome.x + 4.8, shitouHome.z + 2), shitouHome.z + 2]} rotation-y={0.4} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} />
    </>
  );
}

const rackTarget: [number, number, number] = [rack.x, ground(rack.x, rack.z) + 1, rack.z];
const meetingTarget: [number, number, number] = [meeting.x, ground(meeting.x, meeting.z) + 1, meeting.z];
const squareTarget: [number, number, number] = [square.x, square.y + 0.9, square.z];

export default createScene<Params, Chapter08Result>({
  chapterId: 8,
  stage: 2,
  keys: chapter08Keys,
  defaults,
  params: [
    { key: 'harsh', whatIf: chapter08Keys.whatIfs.harsh, control: { kind: 'toggle', options: ['赔偿', '赶出小岛'] } },
    { key: 'guardSteals', whatIf: chapter08Keys.whatIfs.guardSteals, control: { kind: 'toggle', options: ['守规矩', '自己偷'] } },
    { key: 'crowded', whatIf: chapter08Keys.whatIfs.crowded, control: { kind: 'toggle', options: ['10 个人', '1 万人'] } },
    { key: 'highTrust', whatIf: chapter08Keys.whatIfs.highTrust, control: { kind: 'toggle', options: ['要防着', '不锁门'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先提一个办法',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
        return orbitShot(rackTarget, 1.05, 0.32, 11);
      case 'decide':
      case 'observe':
      case 'whatif':
        if (step === 'whatif' && state.params.crowded) return orbitShot([10, 2, 8], 0.6, 0.7, 34);
        if (step === 'whatif' && state.params.harsh && state.choice) return orbitShot([rack.x + 1, 1, rack.z - 1], 0.9, 0.45, 16);
        switch (state.choice) {
          case 'trial':
            return orbitShot(meetingTarget, 0.35, 0.45, 13);
          case 'revenge':
            return orbitShot([shitouHome.x + 5, 1.8, shitouHome.z + 1], 0.35, 0.4, 15);
          case 'shame':
            return orbitShot(squareTarget, 0.9, 0.42, 12);
          case 'watch':
            return orbitShot([rack.x - 3, 1.4, rack.z], 0.75, 0.35, 16);
          default:
            return orbitShot(rackTarget, 1.05, 0.32, 11);
        }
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
