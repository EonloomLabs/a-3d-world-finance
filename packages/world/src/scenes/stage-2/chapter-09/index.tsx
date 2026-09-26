'use client';

import { cast, type CharacterId } from '@world-os/curriculum';
import { CANAL_DAYS, chapter09Defaults, runChapter09, type Chapter09Result, type Decider, type Way09 } from '@world-os/sim';
import { Asset } from '../../../engine/assets.tsx';
import { orbitShot } from '../../../engine/shots.ts';
import { settlement, village } from '../../../island/settlements.ts';
import { StageIsland } from '../../../island/StageIsland.tsx';
import { spots, terrain } from '../../../island/stage-one.ts';
import { createScene } from '../../../kit/createScene.tsx';
import { facingTo, ring, row, type Point, type Standings } from '../../../kit/formations.ts';
import { Cast, PlaceLabel, Pile } from '../../../kit/staging.tsx';
import type { KitWorldProps } from '../../../kit/types.ts';
import { chapter09Keys } from './keys.ts';

/** 第 9 章 · 谁来决定规则：要不要修一条从泉眼到村里的水渠，吵了三天 */

type Params = { onlyWeapon: boolean; crowded: boolean; confiscate: boolean; reelection: boolean };

const defaults: Params = { onlyWeapon: false, crowded: false, confiscate: false, reelection: false };
const ground = terrain.heightAt;
const ids = cast.map((c) => c.id);
const meeting = village.meeting;
const square = spots.camp;
/** 第二阶段的岛上画好的那条水渠：这一章修好了才出现 */
const canal = settlement(2).filter((s) => s.asset === 'channel');
const canalMiddle: Point = canal[Math.floor(canal.length / 2)];

/** 议事会：V1 选的是小泉、阿禾、老船长 */
const council: CharacterId[] = ['xiaoquan', 'ahe', 'captain'];
/** 投票时站在两边的人：6 个赞成，4 个反对（阿渔住在海边、用不上水渠，是反对的一方） */
const against: CharacterId[] = ['ayu', 'ajiang', 'azhi', 'acao'];
const inFavour = ids.filter((id) => !against.includes(id));

function simulate(choice: string | null, p: Params): Chapter09Result {
  return runChapter09({ ...chapter09Defaults, way: choice as Way09 | null, ...p });
}

const waitWords = ['当场定下', '商量了几天', '三个月还没定'];
const acceptWords = ['靠害怕', '看这个人', '服气'];
const deciderWords: Record<Decider, string> = {
  shitou: '石头',
  captain: '老船长',
  xiaosuan: '小算',
  majority: '多数人',
  council: '议事会',
  everyone: '每一个人',
  nobody: '还没定',
};

function tiles(r: Chapter09Result) {
  const list = [
    { label: '水渠', value: r.canalBuilt ? `修好了（${r.canalDays} 天）` : '没修' },
    { label: '定下来花了', value: waitWords[r.wait] },
    { label: '谁拍板', value: deciderWords[r.decider] },
    { label: '大家服不服', value: acceptWords[r.accepted] },
    { label: '少数人的东西', value: r.minoritySafe ? '安全' : '不安全' },
  ];
  if (r.votesFor + r.votesAgainst > 0) list.splice(1, 0, { label: '投票', value: `${r.votesFor} 赞成 : ${r.votesAgainst} 反对` });
  return list;
}

/** 石圈中心：拍板的人站在这里 */
const center: Point = { x: meeting.x, z: meeting.z };
/** 镜头从石圈南边看过去 */
const meetingAzimuth = 0.25;
const toCamera: Point = { x: meeting.x + Math.sin(meetingAzimuth) * 10, z: meeting.z + Math.cos(meetingAzimuth) * 10 };

function World({ step, choice, params, result, animate, sightline }: KitWorldProps<Params, Chapter09Result>) {
  const way = (step === 'decide' || step === 'observe' || step === 'whatif' ? choice : null) as Way09 | null;
  const whatif = step === 'whatif';
  let where: Standings = ring(meeting, ids, 3.6);
  const notes: Partial<Record<CharacterId, string>> = {};
  const building = way !== null && result.canalBuilt;

  if (!way) {
    notes.xiaoquan = '必须修';
    notes.ayu = '我用不上';
    notes.ahe = '修！';
    notes.shitou = '听我的';
    notes.captain = '我来拿主意';
    notes.xiaosuan = '我算过了';
  } else if (whatif && params.onlyWeapon) {
    where = { ...ring(canalMiddle, ids.filter((id) => id !== 'shitou'), 3, 'work'), shitou: { ...center, facing: facingTo(center, toCamera), pose: 'idle' } };
    notes.shitou = '只有我有武器';
  } else if (way === 'majority' && !(whatif && params.crowded)) {
    const axis = facingTo(meeting, toCamera) + Math.PI / 2;
    const side = (sign: number): Point => ({ x: meeting.x + Math.sin(axis) * 2.4 * sign, z: meeting.z + Math.cos(axis) * 2.4 * sign });
    where = { ...row(side(-1), inFavour, 0.9, facingTo(meeting, toCamera)), ...row(side(1), against, 0.9, facingTo(meeting, toCamera)) };
    notes.xiaoquan = '赞成';
    notes.ayu = whatif && params.confiscate ? '船被没收了' : '反对';
  } else if (way === 'representatives' || (whatif && params.crowded && (way === 'majority' || way === 'unanimous'))) {
    where = { ...ring(meeting, ids.filter((id) => !council.includes(id)), 3.8), ...ring(center, council, 1.1) };
    notes.captain = whatif && params.reelection ? '5 年后重选' : '议事会';
  } else if (way === 'unanimous') {
    where = ring(meeting, ids.filter((id) => id !== 'ayu'), 3.2);
    where.ayu = { x: meeting.x + 4.6, z: meeting.z + 1.2, facing: facingTo({ x: meeting.x + 4.6, z: meeting.z + 1.2 }, center), pose: 'idle' };
    notes.ayu = '我不同意';
  } else {
    const leader: CharacterId = way === 'strongest' ? 'shitou' : way === 'eldest' ? 'captain' : 'xiaosuan';
    where = { ...ring(meeting, ids.filter((id) => id !== leader), 3.6), [leader]: { ...center, facing: facingTo(center, toCamera), pose: 'idle' } };
    notes[leader] = way === 'strongest' ? '修！' : way === 'eldest' ? '听我的' : '我算得最清楚';
    if (way === 'strongest') notes.ayu = '不服气';
    if (way === 'smartest') notes.xiaosuan = '水渠经过我家';
  }

  // 修好以后：干活的人沿着水渠排开（石头拍板时大家是被揪来干活的）
  if (building && step === 'observe') {
    const workers = ids.filter((id) => id !== (way === 'strongest' ? 'shitou' : ''));
    where = { ...where, ...Object.fromEntries(workers.map((id, k) => {
      const s = canal[Math.min(canal.length - 1, Math.round((k / workers.length) * canal.length))];
      const p = { x: s.x + (k % 2 ? 1.1 : -1.1), z: s.z + 0.4 };
      return [id, { ...p, facing: facingTo(p, s), pose: 'work' as const }];
    })) };
  }

  const crowded = whatif && params.crowded;
  return (
    <>
      <StageIsland stage={2} animate={animate} hide={['channel']} sightline={sightline} />
      {building
        ? canal.map((s, i) => <Asset key={i} asset="channel" position={[s.x, s.y, s.z]} rotation-y={s.rotation} />)
        : null}
      {way === 'majority' && !crowded && !(whatif && params.onlyWeapon) ? (
        <>
          <PlaceLabel id="for" text={`赞成 ${result.votesFor}`} at={{ x: meeting.x - 2.6, z: meeting.z + 1.2 }} ground={ground} height={2.4} />
          <PlaceLabel id="against" text={`反对 ${result.votesAgainst}`} at={{ x: meeting.x + 2.6, z: meeting.z - 0.4 }} ground={ground} height={2.4} />
        </>
      ) : null}
      {whatif && params.confiscate ? <Asset asset="boat" variant={0} position={[meeting.x + 1.2, ground(meeting.x + 1.2, meeting.z + 5), meeting.z + 5]} rotation-y={1.4} /> : null}
      {crowded ? <Pile asset="villager" count={48} at={{ x: meeting.x, z: meeting.z - 7 }} ground={ground} perRow={8} gap={1.2} variant={1} /> : null}
      {building && step === 'observe' ? <PlaceLabel id="canal" text={`${CANAL_DAYS} 天修好`} at={canalMiddle} ground={ground} height={2.2} /> : null}
      <Cast where={where} ground={ground} animate={animate} names={step !== 'real' && step !== 'end' && step !== 'terms'} notes={notes} />
    </>
  );
}

const meetingTarget: [number, number, number] = [meeting.x, ground(meeting.x, meeting.z) + 1.1, meeting.z];
const canalTarget: [number, number, number] = [canalMiddle.x, ground(canalMiddle.x, canalMiddle.z) + 0.6, canalMiddle.z];

export default createScene<Params, Chapter09Result>({
  chapterId: 9,
  stage: 2,
  keys: chapter09Keys,
  defaults,
  params: [
    { key: 'onlyWeapon', whatIf: chapter09Keys.whatIfs.onlyWeapon, control: { kind: 'toggle', options: ['人人都有', '只有石头有'] } },
    { key: 'crowded', whatIf: chapter09Keys.whatIfs.crowded, control: { kind: 'toggle', options: ['10 个人', '1 万人'] } },
    { key: 'confiscate', whatIf: chapter09Keys.whatIfs.confiscate, control: { kind: 'toggle', options: ['不会', '投票没收'] } },
    { key: 'reelection', whatIf: chapter09Keys.whatIfs.reelection, control: { kind: 'toggle', options: ['一直当', '5 年重选'] } },
  ],
  simulate,
  tiles,
  World,
  blockedHint: '先选一个办法',
  shot: (step, _part, state) => {
    switch (step) {
      case 'story':
      case 'conflict':
      case 'decide':
        return orbitShot(meetingTarget, meetingAzimuth, 0.7, 17);
      case 'observe':
        return runChapter09({ ...chapter09Defaults, way: state.choice as Way09 | null }).canalBuilt
          ? orbitShot(canalTarget, 0.9, 0.55, 20)
          : orbitShot(meetingTarget, meetingAzimuth, 0.7, 17);
      case 'whatif':
        if (state.params.onlyWeapon) return orbitShot(canalTarget, 0.9, 0.55, 20);
        if (state.params.crowded) return orbitShot(meetingTarget, meetingAzimuth, 0.7, 24);
        return orbitShot(meetingTarget, meetingAzimuth, 0.7, 17);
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
